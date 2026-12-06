import type { CostLine, Fund, Quote, Rule } from "../../schema/types.ts";
import { holds, missingInputs, specOf, type CostInput } from "./conditions.ts";
import { assertIsoDate } from "./dates.ts";
import { conditionContext, judge } from "./judge.ts";
import type { Dataset, FreeOption, Judgment, PaidOption, Listing, ListingCheck, PlanInput, PlanLine, PlanNote, PlanOutput, QuoteRef, Team, Window } from "./types.ts";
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

export function usd(n: number): string {
  const [whole, frac] = (Number.isInteger(n) ? String(n) : n.toFixed(2)).split(".");
  return "$" + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (frac ? "." + frac : "");
}

const quoteRef = (q: Quote): QuoteRef => ({ text: q.text, url: q.url, verified_on: q.verified_on });

// Dated deadlines sort before rolling funds (deadline null).
function compareDeadlines(a: Deadline, b: Deadline): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
  return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
}

// A prize pays for winning and a stipend for a person's time, so neither decides a cost.
const paysCosts = (f: Fund) => f.status === "encoded" && f.kind !== "prize" && f.kind !== "stipend";
export const isUmd = (f: Fund) => paysCosts(f) && f.level === "umd";
export const isOutside = (f: Fund) => paysCosts(f) && f.level !== "umd";

// A pass with no open window is a fail. The deadline comes back only with a pass.
function judgeInWindow(ds: Dataset, cost: CostLine, fund: Fund, team: Team, as_of: string): { j: Judgment; deadline: Deadline } {
  const j = judge(ds, cost, fund, team, as_of);
  if (j.verdict !== "pass") return { j, deadline: null };
  const w = nextWindow(ds, fund, as_of, cost.needed_by ?? null);
  if (!w.open) return { j: { verdict: "fail", fund_id: fund.id, reason: "no_window", entry: w.closed_by }, deadline: null };
  return { j, deadline: w.deadline };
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

// Which fund's story a line tells when no fund pays: one answer from a yes first, since that answer could still turn
// the line green, then a quoted stop for this cost, then the rest. See docs/evidence/engine-plan.md, "One verdict per line".
// A question goes last when no answer could let that fund pay for this cost: the E-Fund asking about a startup on a travel cost.
function rank(j: Judgment, fit: Fit): number {
  switch (j.reason) {
    case "rule":
      return specOf(j.rule.condition).about === "cost" ? 1 : 7.75;
    case "missing_input":
      return fit === "covers" ? 0 : fit === "maybe" ? 5 : 7.5;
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

// How a fund's covers rules meet this cost. "covers": one is about the cost and holds, as SGA's supplies rule does for parts.
// "maybe": one is about the team or can't be checked yet. "never": no answer to any question could make one hold.
type Fit = "covers" | "maybe" | "never";
function fitFor(ds: Dataset, fund_id: string, cost: CostLine, team: Team, as_of: string): Fit {
  const ctx = conditionContext(ds, ds.funds.find((f) => f.id === fund_id) ?? null, cost, team, as_of);
  const covers = ds.rules.filter((r) => r.fund_id === fund_id && r.effect === "covers");
  const aboutCost = (r: Rule) => specOf(r.condition).about === "cost";
  const checkable = (r: Rule) => missingInputs(r.condition, ctx).length === 0;
  if (covers.some((r) => aboutCost(r) && checkable(r) && holds(r.condition, ctx))) return "covers";
  if (covers.some((r) => !aboutCost(r) || !checkable(r))) return "maybe";
  return "never";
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
      j.reason === "conflicting" ? ds.discrepancies.filter((d) => d.fund_id === fund.id).map((d) => d.id) : [],
    outside_umd: fund.level !== "umd",
    free_on_campus: [],
    paid_on_campus: [],
    possible: false,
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
    outside_umd: false,
    free_on_campus: [],
    paid_on_campus: [],
    possible: false,
  };
}

function assertInput({ costs, as_of }: PlanInput) {
  assertIsoDate(as_of, "as_of");
  const seen = new Set<string>();
  for (const cost of costs) {
    if (seen.has(cost.id)) throw new Error(`duplicate cost id: ${cost.id}`);
    seen.add(cost.id);
    if (cost.needed_by != null) assertIsoDate(cost.needed_by, `cost ${cost.id} needed_by`);
  }
}

export function plan(ds: Dataset, input: PlanInput): PlanOutput {
  assertInput(input);
  const { costs, team, as_of } = input;
  const include_outside = input.include_outside === true;
  const umdCount = ds.funds.filter(isUmd).length;
  const funds = [...ds.funds.filter(isUmd), ...(include_outside ? ds.funds.filter(isOutside) : [])];
  const outside = (fi: number) => fi >= umdCount;

  // A fund from outside UMD is offered only for an item not yet bought; a student applies to it personally, before buying.
  const candidates: Candidate[] = [];
  const judgments: (Judgment | null)[][] = costs.map((cost, ci) =>
    funds.map((fund, fi): Judgment | null => {
      if (outside(fi) && cost.bought !== false) return null;
      const { j, deadline } = judgeInWindow(ds, cost, fund, team, as_of);
      if (j.verdict === "pass") candidates.push({ ci, fi, deadline });
      return j;
    }),
  );

  // UMD money first: a fund from outside UMD only takes a line no UMD fund covers.
  candidates.sort((a, b) => Number(outside(a.fi)) - Number(outside(b.fi)) || compareDeadlines(a.deadline, b.deadline) || a.ci - b.ci || a.fi - b.fi);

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
    if (a) return lineFor(ds, cost, judgments[ci][a.fi]!, a.deadline);
    // An unpaid line tells a UMD fund's story, so turning outside funds on never turns grey to red.
    const score = (j: Judgment) => rank(j, j.reason === "missing_input" ? fitFor(ds, j.fund_id, cost, team, as_of) : "maybe");
    let pick: Judgment | null = null;
    for (const j of judgments[ci].slice(0, umdCount)) if (j && (pick === null || score(j) < score(pick))) pick = j;
    // When no answer could let any fund pay, the line asks nothing: no rule covers it.
    if (pick?.reason === "missing_input" && fitFor(ds, pick.fund_id, cost, team, as_of) === "never") pick = { verdict: "unknown", fund_id: pick.fund_id, reason: "no_rule" };
    const line = pick ? lineFor(ds, cost, pick, null) : unjudgedLine(cost);
    const note = pick?.reason === "no_rule" ? costNote(ds, pick.fund_id, cost, team, as_of) : undefined;
    return {
      ...line,
      ...(note && { message: note.message, rule_ids: [note.id], quote: quoteRef(note.quote), possible: true }),
      free_on_campus: freeFor(ds, cost),
      paid_on_campus: paidFor(ds, cost),
    };
  });
  const covered = (pick: (fi: number) => boolean) => sumUsd(costs.filter((_, ci) => assigned[ci] !== null && pick(assigned[ci]!.fi)));
  const free_covered = sumUsd(costs.filter((_, ci) => assigned[ci] === null && lines[ci].free_on_campus.length > 0));

  return {
    result: {
      as_of,
      lines,
      do_this_first: doThisFirst(ds, costs, funds, assigned, lines),
      total: sumUsd(costs),
      total_covered: covered(() => true) + free_covered,
      free_covered,
      include_outside,
      outside_covered: covered(outside),
      takes_equity: assigned.some((a) => a !== null && funds[a.fi].takes_equity),
      not_encoded_count: ds.funds.filter((f) => f.status === "listed").length,
      notes: notesFor(ds, costs, team, as_of, funds, assigned),
    },
    judgments: Object.fromEntries(costs.map((cost, ci) => [cost.id, judgments[ci].filter((j) => j !== null)])),
  };
}

// A listing takes its cost's place in the whole cart, so caps and bans across the cart still apply to it.
export function checkListings(ds: Dataset, input: PlanInput, listings: Listing[]): ListingCheck[] {
  return listings.flatMap((listing) => {
    const ci = input.costs.findIndex((c) => c.id === listing.cost_id);
    if (ci < 0) return [];
    const swapped = { ...input.costs[ci], item: listing.title, amount: listing.price, vendor: listing.seller, vendor_country: listing.seller_country, bought: false };
    const line = plan(ds, { ...input, costs: input.costs.map((c, i) => (i === ci ? swapped : c)) }).result.lines[ci];
    return [{ ...listing, verdict: line.verdict, fund_name: line.fund_name, message: line.message, possible: line.possible }];
  });
}

// When no rule decides a line, what the fund says about this kind of cost is the most useful thing to show: SGA's "subject to SORC approval" on a Raspberry Pi.
// The narrowest note wins, so a note about one category beats one about every physical item.
function costNote(ds: Dataset, fund_id: string, cost: CostLine, team: Team, as_of: string): Rule | undefined {
  const ctx = conditionContext(ds, ds.funds.find((f) => f.id === fund_id) ?? null, cost, team, as_of);
  const breadth = (r: Rule) => (r.condition.type === "category_in" ? r.condition.categories.length : Infinity);
  return ds.rules
    .filter((r) => r.fund_id === fund_id && r.effect === "notes" && specOf(r.condition).about === "cost" && missingInputs(r.condition, ctx).length === 0 && holds(r.condition, ctx))
    .sort((a, b) => breadth(a) - breadth(b))[0];
}

// Only a category that names one service matches a free service by category alone. "equipment" covers aprons and
// power supplies alike, and a free license replaces only the product it licenses. A free option's summary states any switch it needs.
const SERVICE_CATEGORIES = new Set(["three_d_printing", "ai_api"]);
const FREE_ORDER = { free: 0, free_allowance: 1 } as const;

// Campus services that cost nothing, for a line no fund pays. A paid service, or one whose price no source states, is never offered as free.
function freeFor(ds: Dataset, cost: CostLine): FreeOption[] {
  const category = cost.category;
  if (!category || !SERVICE_CATEGORIES.has(category)) return [];
  return ds.resources
    .flatMap((r) => (r.categories.includes(category) && (r.price === "free" || r.price === "free_allowance") ? [{ ...r, price: r.price }] : []))
    .sort((a, b) => FREE_ORDER[a.price] - FREE_ORDER[b.price])
    .map((r) => ({ id: r.id, name: r.name, price: r.price, summary: r.summary, url: r.url, quote: quoteRef(r.facts[0].quote), ...(r.location && { location: r.location }) }));
}

function paidFor(ds: Dataset, cost: CostLine): PaidOption[] {
  const category = cost.category;
  if (!category || !SERVICE_CATEGORIES.has(category)) return [];
  return ds.resources
    .filter((r) => r.categories.includes(category) && r.price === "paid" && r.location)
    .map((r) => ({ id: r.id, name: r.name, price: "paid", summary: r.summary, url: r.url, quote: quoteRef(r.facts[0].quote), location: r.location }));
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
    return {
      step: `Apply to ${funds[first.fi].name} for ${costs[first.ci].item}`,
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
