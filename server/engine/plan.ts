import type { CostLine, Fund, Quote, Rule } from "../../schema/types.ts";
import { holds, missingInputs, specOf, type CostInput } from "./conditions.ts";
import { assertIsoDate } from "./dates.ts";
import { conditionContext, judge } from "./judge.ts";
import type { Dataset, Judgment, PlanInput, PlanLine, PlanNote, PlanOutput, QuoteRef, Team, Window } from "./types.ts";
import { nextWindow } from "./windows.ts";

export const NO_WINDOW_MESSAGE = "No open window before you need it.";
export const NO_RULE_MESSAGE = "No encoded rule covers this cost yet.";

export const COST_INPUT_LABELS: Record<CostInput, string> = {
  category: "Cost category",
  bought: "Bought already or not",
  vendor_country: "Vendor country",
  needed_by: "Date you need it",
};

type Deadline = Window["deadline"];

interface Candidate {
  ci: number;
  fi: number;
  deadline: Deadline;
}

function byId<T extends { id: string }>(xs: T[], id: string, what: string): T {
  const x = xs.find((e) => e.id === id);
  if (!x) throw new Error(`unknown ${what} id: ${id}`);
  return x;
}

const cents = (usd: number) => Math.round(usd * 100);

function usd(n: number): string {
  const [whole, frac] = (Number.isInteger(n) ? String(n) : n.toFixed(2)).split(".");
  return "$" + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (frac ? "." + frac : "");
}

const quoteRef = (q: Quote): QuoteRef => ({ text: q.text, url: q.url, verified_on: q.verified_on });

// Dated deadlines sort before rolling funds (deadline null).
function compareDeadlines(a: Deadline, b: Deadline): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
  return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
}

function banningRule(ds: Dataset, fund_id: string, used: ReadonlySet<string>): Rule | null {
  for (const r of ds.rules) {
    if (r.effect !== "excludes" || r.condition.type !== "not_combined_with") continue;
    const listed = r.condition.fund_ids;
    const partners =
      r.fund_id === fund_id
        ? listed
        : !listed.includes(fund_id)
          ? []
          : r.fund_id === "global"
            ? listed.filter((id) => id !== fund_id)
            : [r.fund_id];
    if (partners.some((id) => used.has(id))) return r;
  }
  return null;
}

// Which fund's story a line tells when no fund pays: a quoted stop for this cost first,
// then the closest thing to a yes. See docs/evidence/engine-plan.md, "One verdict per line".
function rank(j: Judgment, coversThisCost: boolean): number {
  switch (j.reason) {
    case "rule":
      return specOf(j.rule.condition).about === "cost" ? 0 : 6;
    case "missing_input":
      return coversThisCost ? 1 : 5;
    case "conflicting":
      return 2;
    case "no_window":
    case "over_cap":
    case "not_combined":
      return 3;
    case "stale":
      return 4;
    case "no_rule":
      return 7;
    case "covered":
      return 8;
  }
}

// True when one of the fund's covers rules is about the cost and holds for it, as SGA's supplies rule does for parts.
function coversThisCost(ds: Dataset, fund_id: string, cost: CostLine, team: Team, as_of: string): boolean {
  const ctx = conditionContext(ds, ds.funds.find((f) => f.id === fund_id) ?? null, cost, team, as_of);
  return ds.rules.some(
    (r) =>
      r.fund_id === fund_id &&
      r.effect === "covers" &&
      specOf(r.condition).about === "cost" &&
      missingInputs(r.condition, ctx).length === 0 &&
      holds(r.condition, ctx),
  );
}

function missingLabel(ds: Dataset, name: string): string {
  if (Object.hasOwn(COST_INPUT_LABELS, name)) return COST_INPUT_LABELS[name as CostInput];
  return ds.team_facts.find((f) => f.id === name)?.label ?? name;
}

function lineFor(ds: Dataset, cost: CostLine, j: Judgment, deadline: Deadline): PlanLine {
  const fund = byId(ds.funds, j.fund_id, "fund");
  const base: PlanLine = {
    cost_id: cost.id,
    item: cost.item,
    amount: cost.amount,
    verdict: j.verdict,
    fund_id: fund.id,
    fund_name: fund.name,
    message: "",
    fix: null,
    deadline: null,
    prerequisites: [],
    rule_ids: [],
    quote: null,
    missing: [],
    office_id: fund.office_id,
    discrepancy_ids:
      j.verdict === "unknown" ? ds.discrepancies.filter((d) => d.fund_id === fund.id).map((d) => d.id) : [],
  };
  switch (j.reason) {
    case "covered":
      return {
        ...base,
        message: j.rule.message,
        deadline: deadline && { date: deadline.date, label: deadline.label },
        prerequisites: [...(fund.payout?.prerequisites ?? [])],
        rule_ids: [j.rule.id],
        quote: quoteRef(j.rule.quote),
      };
    case "rule":
    case "not_combined":
      return { ...base, message: j.rule.message, fix: j.rule.fix ?? null, rule_ids: [j.rule.id], quote: quoteRef(j.rule.quote) };
    case "no_window":
      return { ...base, message: NO_WINDOW_MESSAGE, quote: j.entry && quoteRef(j.entry.quote) };
    case "over_cap":
      return {
        ...base,
        message:
          cost.amount > j.cap
            ? `Over the ${usd(j.cap)} cap for ${fund.name}.`
            : `Over the ${usd(j.cap)} cap for ${fund.name}, which other costs already use.`,
      };
    case "missing_input":
      return { ...base, message: `Missing: ${j.missing.map((m) => missingLabel(ds, m)).join(", ")}.`, missing: [...j.missing] };
    case "conflicting":
    case "stale":
      return { ...base, message: j.rule.message, rule_ids: [j.rule.id], quote: quoteRef(j.rule.quote) };
    case "no_rule":
      return { ...base, message: NO_RULE_MESSAGE };
  }
}

function unjudgedLine(cost: CostLine): PlanLine {
  return {
    cost_id: cost.id,
    item: cost.item,
    amount: cost.amount,
    verdict: "unknown",
    fund_id: null,
    fund_name: null,
    message: NO_RULE_MESSAGE,
    fix: null,
    deadline: null,
    prerequisites: [],
    rule_ids: [],
    quote: null,
    missing: [],
    office_id: null,
    discrepancy_ids: [],
  };
}

function run(ds: Dataset, input: PlanInput, only?: string): PlanOutput {
  const { costs, team, as_of } = input;
  assertIsoDate(as_of, "as_of");
  const seen = new Set<string>();
  for (const cost of costs) {
    if (seen.has(cost.id)) throw new Error(`duplicate cost id: ${cost.id}`);
    seen.add(cost.id);
    if (cost.needed_by != null) assertIsoDate(cost.needed_by, `cost ${cost.id} needed_by`);
  }

  const funds = ds.funds.filter((f) => f.status === "encoded" && (only === undefined || f.id === only));

  const candidates: Candidate[] = [];
  const judgments: Judgment[][] = costs.map((cost, ci) =>
    funds.map((fund, fi): Judgment => {
      const j = judge(ds, cost, fund, team, as_of);
      if (j.verdict !== "pass") return j;
      const w = nextWindow(ds, fund, as_of, cost.needed_by ?? null);
      if (!w.open) return { verdict: "fail", fund_id: fund.id, reason: "no_window", entry: w.closed_by };
      candidates.push({ ci, fi, deadline: w.deadline });
      return j;
    }),
  );

  candidates.sort((a, b) => compareDeadlines(a.deadline, b.deadline) || a.ci - b.ci || a.fi - b.fi);

  const assigned: (Candidate | null)[] = costs.map(() => null);
  const remaining = new Map<string, number>();
  const used = new Set<string>();
  for (const c of candidates) {
    if (assigned[c.ci]) continue;
    const fund = funds[c.fi];
    const amount = cents(costs[c.ci].amount);
    const cap = fund.amount_max;
    if (cap !== undefined) {
      const left = remaining.get(fund.id) ?? cents(cap);
      if (amount > left) {
        judgments[c.ci][c.fi] = { verdict: "fail", fund_id: fund.id, reason: "over_cap", cap };
        continue;
      }
    }
    const ban = banningRule(ds, fund.id, used);
    if (ban) {
      judgments[c.ci][c.fi] = { verdict: "fail", fund_id: fund.id, reason: "not_combined", rule: ban };
      continue;
    }
    assigned[c.ci] = c;
    if (cap !== undefined) remaining.set(fund.id, (remaining.get(fund.id) ?? cents(cap)) - amount);
    used.add(fund.id);
  }

  const lines = costs.map((cost, ci): PlanLine => {
    const a = assigned[ci];
    if (a) return lineFor(ds, cost, judgments[ci][a.fi], a.deadline);
    const score = (j: Judgment) =>
      rank(j, j.reason === "missing_input" && coversThisCost(ds, j.fund_id, cost, team, as_of));
    let pick: Judgment | null = null;
    for (const j of judgments[ci]) if (pick === null || score(j) < score(pick)) pick = j;
    return pick ? lineFor(ds, cost, pick, null) : unjudgedLine(cost);
  });

  return {
    result: {
      as_of,
      lines,
      do_this_first: doThisFirst(ds, costs, funds, assigned, lines),
      total: sumUsd(costs),
      total_covered: sumUsd(costs.filter((_, ci) => assigned[ci])),
      takes_equity: assigned.some((a) => a !== null && funds[a.fi].takes_equity),
      not_encoded_count: ds.funds.filter((f) => f.status === "listed").length,
      notes: notesFor(ds, costs, team, as_of, funds, assigned),
    },
    judgments: Object.fromEntries(costs.map((cost, ci) => [cost.id, judgments[ci]])),
  };
}

const sumUsd = (costs: CostLine[]) => costs.reduce((sum, c) => sum + cents(c.amount), 0) / 100;

function doThisFirst(
  ds: Dataset,
  costs: CostLine[],
  funds: Fund[],
  assigned: (Candidate | null)[],
  lines: PlanLine[],
): PlanOutput["result"]["do_this_first"] {
  let first: Candidate | null = null;
  for (const a of assigned) {
    if (a && (first === null || compareDeadlines(a.deadline, first.deadline) < 0)) first = a;
  }
  if (first) {
    const fund = funds[first.fi];
    const prereqs = fund.payout?.prerequisites ?? [];
    const step = `Apply to ${fund.name} for ${costs[first.ci].item}`;
    return {
      step: prereqs.length > 0 ? `${step} (have ready: ${prereqs.join(", ")})` : step,
      date: first.deadline?.date ?? null,
    };
  }
  const grey = lines.find((l) => l.verdict === "unknown" && l.office_id !== null);
  if (grey && grey.office_id !== null) {
    return { step: `Ask ${byId(ds.offices, grey.office_id, "office").name} about ${grey.item}`, date: null };
  }
  return null;
}

function notesFor(
  ds: Dataset,
  costs: CostLine[],
  team: Team,
  as_of: string,
  funds: Fund[],
  assigned: (Candidate | null)[],
): PlanNote[] {
  const applies = (r: Rule, cost: CostLine) => {
    const ctx = conditionContext(ds, ds.funds.find((f) => f.id === r.fund_id) ?? null, cost, team, as_of);
    return missingInputs(r.condition, ctx).length === 0 && holds(r.condition, ctx);
  };
  return ds.rules
    .filter((r) => r.effect === "notes" && r.condition.type !== "not_combined_with")
    .filter((r) => {
      const pool =
        r.fund_id === "global"
          ? costs
          : costs.filter((_, ci) => {
              const a = assigned[ci];
              return a !== null && funds[a.fi].id === r.fund_id;
            });
      return pool.some((cost) => applies(r, cost));
    })
    .map((r) => ({ rule_id: r.id, message: r.message, quote: quoteRef(r.quote) }));
}

export function plan(ds: Dataset, input: PlanInput): PlanOutput {
  return run(ds, input);
}

export function checkLine(
  ds: Dataset,
  args: { cost: CostLine; team: Team; as_of: string; fund_id?: string },
): { line: PlanLine; judgments: Judgment[] } {
  if (args.fund_id !== undefined) byId(ds.funds, args.fund_id, "fund");
  const out = run(ds, { costs: [args.cost], team: args.team, as_of: args.as_of }, args.fund_id);
  return { line: out.result.lines[0], judgments: out.judgments[args.cost.id] };
}
