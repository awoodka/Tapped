import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import type { CalendarEntry, CostLine, Fund, Rule } from "../schema/types.ts";
import { loadDataset } from "../server/data/load.ts";
import { judge } from "../server/engine/judge.ts";
import { checkLine, plan } from "../server/engine/plan.ts";
import type { Dataset, PlanInput, Team } from "../server/engine/types.ts";
import { connectInMemory } from "../server/in-memory.ts";
import { nextWindow } from "../server/engine/windows.ts";

const ds = loadDataset(fileURLToPath(new URL("./fixtures", import.meta.url)));
const AS_OF = "2026-12-01";
const TEAM: Team = { enrolled_umd: true };

const fund = (id: string) => ds.funds.find((f) => f.id === id)!;
const rule = (id: string) => ds.rules.find((r) => r.id === id)!;
const entry = (id: string) => ds.calendar.find((e) => e.id === id)!;
const quoteOf = (q: Rule["quote"]) => ({ text: q.text, url: q.url, verified_on: q.verified_on });

function cost(over: Partial<CostLine> = {}): CostLine {
  return {
    id: "c1",
    item: "Motor boards",
    amount: 300,
    category: "hardware_parts",
    vendor_country: "US",
    bought: false,
    needed_by: "2027-01-20",
    ...over,
  };
}

const run = (costs: CostLine[], as_of = AS_OF, team: Team = TEAM, data: Dataset = ds) => plan(data, { costs, team, as_of });
const alphaOnly: Dataset = { ...ds, funds: ds.funds.filter((f) => f.id !== "fund_beta") };

test("a covered cost goes green on the fund with the soonest deadline, quoting its rule", () => {
  const { result, judgments } = run([cost()]);
  assert.deepEqual(result.lines, [
    {
      cost_id: "c1",
      item: "Motor boards",
      amount: 300,
      verdict: "pass",
      fund_id: "fund_alpha",
      fund_name: "Alpha Fund",
      message: "Alpha covers hardware parts.",
      fix: null,
      deadline: { date: "2026-12-15", label: "Alpha applications close" },
      prerequisites: ["W-9"],
      rule_ids: ["alpha_parts"],
      quote: quoteOf(rule("alpha_parts").quote),
      missing: [],
      office_id: "office_alpha",
      discrepancy_ids: [],
      outside: [],
    },
  ]);
  assert.deepEqual(result.do_this_first, { step: "Apply to Alpha Fund for Motor boards", date: "2026-12-15" });
  assert.equal(result.total, 300);
  assert.equal(result.total_covered, 300);
  assert.equal(result.takes_equity, false);
  assert.equal(result.not_encoded_count, 1);
  assert.deepEqual(
    judgments.c1.map((j) => [j.fund_id, j.verdict]),
    [
      ["fund_alpha", "pass"],
      ["fund_beta", "pass"],
    ],
  );
});

test("the soonest deadline wins over fund order", () => {
  const lateAlpha: Dataset = {
    ...ds,
    calendar: ds.calendar.map((e) => (e.id === "cal_alpha_deadline" ? { ...e, date: "2027-02-15" } : e)),
  };
  const { result } = run([cost()], AS_OF, TEAM, lateAlpha);
  assert.equal(result.lines[0].fund_id, "fund_beta");
  assert.deepEqual(result.lines[0].deadline, { date: "2027-01-31", label: "Beta applications close" });
});

test("missing input is grey and names each missing fact by its label", () => {
  assert.deepEqual(judge(ds, cost({ bought: null }), fund("fund_alpha"), {}, AS_OF), {
    verdict: "unknown",
    fund_id: "fund_alpha",
    reason: "missing_input",
    missing: ["bought", "enrolled_umd"],
  });

  const { result } = run([cost({ category: null })], AS_OF, {});
  const [line] = result.lines;
  assert.equal(line.verdict, "unknown");
  assert.equal(line.fund_id, "fund_alpha");
  assert.equal(line.message, "Missing: Cost category, Enrolled at UMD.");
  assert.deepEqual(line.missing, ["category", "enrolled_umd"]);
  assert.equal(line.office_id, "office_alpha");
  assert.deepEqual(line.discrepancy_ids, [], "a missing answer is the story; the fund's source disagreements are not");
  assert.equal(line.quote, null);
  assert.equal(result.total_covered, 0);
  assert.deepEqual(result.do_this_first, { step: "Ask Alpha Office about Motor boards", date: null });
});

test("needed_by is only required when the lead-time rule's amount gate applies", () => {
  const beta = fund("fund_beta");
  assert.deepEqual(judge(ds, cost({ amount: 500, needed_by: null }), beta, TEAM, AS_OF), {
    verdict: "unknown",
    fund_id: "fund_beta",
    reason: "missing_input",
    missing: ["needed_by"],
  });
  assert.equal(judge(ds, cost({ amount: 300, needed_by: null }), beta, TEAM, AS_OF).verdict, "pass");
  assert.equal(judge(ds, cost({ amount: 500, needed_by: "2026-12-15" }), beta, TEAM, AS_OF).verdict, "fail");
});

test("a conflicting rule turns its fund grey for every cost, but a failing rule still fails", () => {
  const shaky: Dataset = {
    ...ds,
    rules: ds.rules.map((r) => (r.id === "alpha_parts" ? { ...r, confidence: "conflicting" as const } : r)),
  };
  const alpha = fund("fund_alpha");
  const hosting = cost({ category: "hosting_cloud" });

  const j = judge(shaky, hosting, alpha, TEAM, AS_OF);
  assert.equal(j.verdict, "unknown");
  assert.equal(j.reason, "conflicting");

  const [line] = run([hosting], AS_OF, TEAM, shaky).result.lines;
  assert.equal(line.verdict, "unknown");
  assert.equal(line.fund_id, "fund_alpha");
  assert.equal(line.message, "Alpha covers hardware parts.");
  assert.deepEqual(line.rule_ids, ["alpha_parts"]);
  assert.deepEqual(line.quote, quoteOf(rule("alpha_parts").quote));
  assert.deepEqual(line.discrepancy_ids, ["disc_alpha_cap"]);

  const bought = judge(shaky, cost({ bought: true }), alpha, TEAM, AS_OF);
  assert.equal(bought.verdict, "fail");
  assert.equal(bought.reason === "rule" && bought.rule.id, "alpha_no_reimburse");

  const stale: Dataset = { ...ds, rules: ds.rules.map((r) => (r.id === "alpha_parts" ? { ...r, confidence: "stale" as const } : r)) };
  assert.equal(judge(stale, cost(), alpha, TEAM, AS_OF).reason, "stale");
});

test("moving as_of past a deadline reroutes a green line to the fund still open", () => {
  assert.equal(run([cost()], "2026-12-15").result.lines[0].fund_id, "fund_alpha");

  const { result, judgments } = run([cost()], "2026-12-16");
  const [line] = result.lines;
  assert.equal(line.verdict, "pass");
  assert.equal(line.fund_id, "fund_beta");
  assert.equal(line.message, "Beta covers parts and travel.");
  assert.deepEqual(line.deadline, { date: "2027-01-31", label: "Beta applications close" });
  assert.deepEqual(line.prerequisites, ["EIN", "Bank account"]);
  assert.equal(result.takes_equity, true);
  assert.deepEqual(judgments.c1[0], {
    verdict: "fail",
    fund_id: "fund_alpha",
    reason: "no_window",
    entry: entry("cal_alpha_deadline"),
  });
});

test("moving as_of past a deadline turns a green line red when no other fund passes", () => {
  assert.equal(run([cost()], AS_OF, TEAM, alphaOnly).result.lines[0].verdict, "pass");

  const [line] = run([cost()], "2026-12-16", TEAM, alphaOnly).result.lines;
  assert.equal(line.verdict, "fail");
  assert.equal(line.fund_id, "fund_alpha");
  assert.equal(line.message, "No open window before you need it.");
  assert.deepEqual(line.quote, quoteOf(entry("cal_alpha_deadline").quote));
  assert.equal(line.office_id, "office_alpha");
  assert.deepEqual(line.rule_ids, []);
});

test("a window that opens after the cost is needed is closed", () => {
  const [line] = run([cost({ needed_by: "2026-10-20" })], "2026-10-01", TEAM, alphaOnly).result.lines;
  assert.equal(line.verdict, "fail");
  assert.equal(line.message, "No open window before you need it.");
  assert.deepEqual(line.quote, quoteOf(entry("cal_alpha_opens").quote));
});

test("a cutoff is not an application deadline and never closes a window", () => {
  const trip = cost({ category: "travel", item: "Train to pitch", amount: 200 });
  for (const as_of of ["2026-12-01", "2026-12-11"]) {
    const { result } = run([trip], as_of);
    assert.equal(result.lines[0].verdict, "pass", `as_of ${as_of}`);
    assert.equal(result.lines[0].fund_id, "fund_beta");
    assert.deepEqual(result.lines[0].deadline, { date: "2027-01-31", label: "Beta applications close" }, `as_of ${as_of}`);
    assert.equal(result.do_this_first?.date, "2027-01-31");
  }
  assert.deepEqual(nextWindow(ds, fund("fund_beta"), "2026-12-01", null).deadline, {
    date: "2027-01-31",
    label: "Beta applications close",
    entry_id: "cal_beta_closes",
  });
});

test("amount_max is one budget shared across costs, assigned by deadline with no partial coverage", () => {
  const a = cost({ id: "a", item: "Boards", amount: 700 });
  const b = cost({ id: "b", item: "Sensors", amount: 500 });
  const { result, judgments } = run([a, b], AS_OF, TEAM, alphaOnly);
  assert.equal(result.lines[0].verdict, "pass");
  assert.equal(result.lines[0].fund_id, "fund_alpha");
  assert.equal(result.lines[1].verdict, "fail");
  assert.equal(result.lines[1].fund_id, "fund_alpha");
  assert.equal(result.lines[1].message, "Over the $1,000 cap for Alpha Fund, which other costs already use.");
  assert.equal(result.lines[1].quote, null);
  assert.deepEqual(judgments.b[0], { verdict: "fail", fund_id: "fund_alpha", reason: "over_cap", cap: 1000 });
  assert.equal(result.total, 1200);
  assert.equal(result.total_covered, 700);

  const fits = run([cost({ id: "a", amount: 400 }), cost({ id: "b", amount: 600 })], AS_OF, TEAM, alphaOnly);
  assert.deepEqual(
    fits.result.lines.map((l) => [l.verdict, l.fund_id]),
    [
      ["pass", "fund_alpha"],
      ["pass", "fund_alpha"],
    ],
  );

  const alone = run([cost({ amount: 1200 })], AS_OF, TEAM, alphaOnly).result.lines[0];
  assert.equal(alone.verdict, "fail");
  assert.equal(alone.message, "Over the $1,000 cap for Alpha Fund.");
});

test("not_combined_with bans a second fund across the whole plan", () => {
  const trip = cost({ id: "trip", category: "travel", item: "Train to pitch", amount: 200 });
  assert.equal(run([trip]).result.lines[0].fund_id, "fund_beta");

  const { result } = run([cost({ id: "parts" }), trip]);
  assert.equal(result.lines[0].fund_id, "fund_alpha");
  assert.deepEqual(result.lines[1], {
    cost_id: "trip",
    item: "Train to pitch",
    amount: 200,
    verdict: "fail",
    fund_id: "fund_beta",
    fund_name: "Beta Fund",
    message: "Beta cannot be combined with Alpha.",
    fix: "Use one of the two funds.",
    deadline: null,
    prerequisites: [],
    rule_ids: ["beta_not_alpha"],
    quote: quoteOf(rule("beta_not_alpha").quote),
    missing: [],
    office_id: "office_beta",
    discrepancy_ids: [],
    outside: [],
  });
});

test("not_combined_with applies in both directions", () => {
  const lateAlpha: Dataset = {
    ...ds,
    calendar: ds.calendar.map((e) => (e.id === "cal_alpha_deadline" ? { ...e, date: "2027-02-15" } : e)),
  };
  const trip = cost({ id: "trip", category: "travel", item: "Train to pitch", amount: 200 });
  const parts = cost({ id: "parts", amount: 700, needed_by: "2027-03-01" });
  const { result } = run([trip, parts], AS_OF, TEAM, lateAlpha);
  assert.equal(result.lines[0].fund_id, "fund_beta");
  assert.equal(result.lines[1].verdict, "fail");
  assert.equal(result.lines[1].fund_id, "fund_alpha");
  assert.equal(result.lines[1].message, "Beta cannot be combined with Alpha.");
});

test("notes follow the funds the plan uses and never change a verdict", () => {
  const ids = (input: CostLine[]) => run(input).result.notes.map((n) => n.rule_id);
  assert.deepEqual(ids([cost()]), ["alpha_payout_note", "global_tax_note"]);
  assert.deepEqual(ids([cost({ category: "travel" })]), ["global_tax_note"]);
});

test("listed funds are counted but never judged", () => {
  const { result, judgments } = run([cost(), cost({ id: "c2", category: "hosting_cloud" })]);
  assert.equal(result.not_encoded_count, 1);
  assert.ok(result.lines.every((l) => l.fund_id !== "fund_gamma"));
  assert.ok(Object.values(judgments).every((js) => js.every((j) => j.fund_id !== "fund_gamma")));
  assert.throws(() => judge(ds, cost(), fund("fund_gamma"), TEAM, AS_OF));
});

test("checkLine runs the plan logic on one cost, optionally for one fund", () => {
  const all = checkLine(ds, { cost: cost(), team: TEAM, as_of: AS_OF });
  assert.deepEqual(all.line, run([cost()]).result.lines[0]);
  assert.equal(all.judgments.length, 2);

  const betaOnly = checkLine(ds, { cost: cost(), team: TEAM, as_of: AS_OF, fund_id: "fund_beta" });
  assert.equal(betaOnly.line.verdict, "pass");
  assert.equal(betaOnly.line.fund_id, "fund_beta");
  assert.deepEqual(
    betaOnly.judgments.map((j) => j.fund_id),
    ["fund_beta"],
  );
  assert.throws(() => checkLine(ds, { cost: cost(), team: TEAM, as_of: AS_OF, fund_id: "fund_nope" }));
});

test("identical input and as_of give identical output", () => {
  const input: PlanInput = {
    as_of: AS_OF,
    team: TEAM,
    costs: [
      cost({ id: "a", amount: 700 }),
      cost({ id: "b", category: "travel", amount: 200 }),
      cost({ id: "c", category: null }),
      cost({ id: "d", bought: true }),
      cost({ id: "e", category: "hosting_cloud", vendor_country: "DE" }),
    ],
  };
  const before = JSON.stringify(input);
  const first = plan(ds, input);
  const second = plan(ds, input);
  assert.deepStrictEqual(first, second);
  assert.equal(JSON.stringify(first), JSON.stringify(second));
  assert.equal(JSON.stringify(input), before);
});

test("a quoted rule that rules out this cost outranks another fund's near miss", () => {
  const { result } = run([cost({ amount: 1200, vendor_country: "DE" })]);
  const [line] = result.lines;
  assert.equal(line.verdict, "fail");
  assert.equal(line.fund_id, "fund_beta");
  assert.deepEqual(line.rule_ids, ["beta_us_vendor"]);
  assert.equal(line.fix, rule("beta_us_vendor").fix ?? null);
});

const betaConflicting: Dataset = {
  ...ds,
  rules: ds.rules.map((r) => (r.id === "beta_parts_travel" ? { ...r, confidence: "conflicting" as const } : r)),
};

test("a fund whose sources conflict outranks another fund's near miss, so the line is grey", () => {
  const [line] = run([cost()], "2026-12-16", TEAM, betaConflicting).result.lines;
  assert.equal(line.verdict, "unknown");
  assert.equal(line.fund_id, "fund_beta");
  assert.deepEqual(line.rule_ids, ["beta_parts_travel"]);
});

test("a quoted rule that rules out this cost still outranks a fund whose sources conflict", () => {
  const [line] = run([cost({ bought: true })], AS_OF, TEAM, betaConflicting).result.lines;
  assert.equal(line.verdict, "fail");
  assert.deepEqual(line.rule_ids, ["alpha_no_reimburse"]);
});

test("a fund that covers this kind of cost and needs one answer outranks a fund whose sources disagree", () => {
  const [line] = run([cost()], AS_OF, {}, betaConflicting).result.lines;
  assert.equal(line.verdict, "unknown");
  assert.equal(line.fund_id, "fund_alpha");
  assert.deepEqual(line.missing, ["enrolled_umd"]);
});

test("a fund that needs an answer but doesn't cover this kind of cost ranks below another fund's near miss", () => {
  const trip = cost({ category: "travel", item: "Train to pitch", needed_by: "2027-03-01" });
  const [line] = run([trip], "2027-02-05", {}).result.lines;
  assert.equal(line.verdict, "fail");
  assert.equal(line.fund_id, "fund_beta");
  assert.equal(line.message, "No open window before you need it.");
});

test("a rule that already fails the cost wins over an input the builder hasn't given", () => {
  const beta = fund("fund_beta");
  const j = judge(ds, cost({ amount: 500, vendor_country: "DE", needed_by: null }), beta, TEAM, AS_OF);
  assert.equal(j.verdict, "fail");
  assert.equal(j.reason === "rule" && j.rule.id, "beta_us_vendor");
});

test("lead time counts from the fund's next deadline, not from as_of", () => {
  const beta = fund("fund_beta");
  const verdictFor = (needed_by: string, data: Dataset = ds) =>
    judge(data, cost({ amount: 500, needed_by }), beta, TEAM, AS_OF).verdict;
  assert.equal(verdictFor("2027-02-20"), "fail");
  assert.equal(verdictFor("2027-02-21"), "pass");

  const rolling: Dataset = { ...ds, calendar: ds.calendar.filter((e) => !e.fund_ids.includes("fund_beta")) };
  assert.equal(verdictFor("2026-12-21", rolling), "fail");
  assert.equal(verdictFor("2026-12-22", rolling), "pass");
});

// Funds from outside UMD: one person applies personally, so they ride beside a line and never decide it.
const quote = (text: string) => ({ text, url: "https://example.org/fixture/solo", page_title: "Fixture solo page", verified_on: "2026-11-20" });
const soloFund: Fund = {
  id: "fund_solo",
  name: "Solo Fund",
  office_id: "office_beta",
  level: "external",
  kind: "grant",
  status: "encoded",
  amount_min: 100,
  amount_max: 1000,
  takes_equity: false,
  summary: "Fixture microgrant from outside UMD.",
  url: "https://example.org/fixture/solo",
  verified_on: "2026-11-20",
};
const soloRules: Rule[] = [
  {
    id: "solo_parts",
    fund_id: "fund_solo",
    effect: "covers",
    condition: { type: "category_in", categories: ["hardware_parts"] },
    message: "Solo covers parts.",
    confidence: "confirmed",
    quote: quote("FIXTURE: Solo pays for parts."),
  },
  {
    id: "solo_no_travel",
    fund_id: "fund_solo",
    effect: "excludes",
    condition: { type: "category_in", categories: ["travel"] },
    message: "Solo does not pay for travel.",
    confidence: "confirmed",
    quote: quote("FIXTURE: Solo does not pay for travel."),
  },
  {
    id: "solo_note",
    fund_id: "fund_solo",
    effect: "notes",
    condition: { type: "always" },
    message: "Solo wires money the week it says yes.",
    confidence: "confirmed",
    quote: quote("FIXTURE: Solo wires the money."),
  },
];
const withSolo = (fundOver: Partial<Fund> = {}, calendar: CalendarEntry[] = []): Dataset => ({
  ...ds,
  funds: [...ds.funds, { ...soloFund, ...fundOver }],
  rules: [...ds.rules, ...soloRules],
  calendar: [...ds.calendar, ...calendar],
});
const solo = withSolo();
const soloIds = (data: Dataset, c: CostLine, team: Team = TEAM, as_of = AS_OF) =>
  run([c], as_of, team, data).result.lines[0].outside.map((o) => o.fund_id);
const withoutOutside = (r: ReturnType<typeof run>["result"]) => ({ ...r, lines: r.lines.map(({ outside: _, ...l }) => l) });

test("an outside fund that covers a cost rides on the line and never sets its verdict or fund", () => {
  const { result, judgments } = run([cost()], AS_OF, TEAM, solo);
  const [line] = result.lines;
  assert.equal(line.fund_id, "fund_alpha");
  assert.equal(line.verdict, "pass");
  assert.deepEqual(line.outside, [
    {
      fund_id: "fund_solo",
      fund_name: "Solo Fund",
      rule_ids: ["solo_parts"],
      message: "Solo covers parts.",
      quote: quoteOf(soloRules[0].quote),
      amount_min: 100,
      amount_max: 1000,
      deadline: null,
      office_id: "office_beta",
    },
  ]);
  assert.ok(Object.values(judgments).every((js) => js.every((j) => j.fund_id !== "fund_solo")));
});

test("a red or grey line from UMD funds still carries the outside option", () => {
  const alphaAndSolo: Dataset = { ...alphaOnly, funds: [...alphaOnly.funds, soloFund], rules: solo.rules };

  const red = run([cost()], "2026-12-16", TEAM, alphaAndSolo);
  assert.equal(red.result.lines[0].verdict, "fail");
  assert.equal(red.result.lines[0].fund_id, "fund_alpha");
  assert.deepEqual(red.result.lines[0].outside.map((o) => o.fund_id), ["fund_solo"]);
  assert.equal(red.result.total_covered, 0);

  const grey = run([cost()], AS_OF, {}, alphaAndSolo).result.lines[0];
  assert.equal(grey.verdict, "unknown");
  assert.equal(grey.fund_id, "fund_alpha");
  assert.deepEqual(grey.outside.map((o) => o.fund_id), ["fund_solo"]);
});

test("with no UMD fund encoded, an outside fund still leaves the line grey and unjudged", () => {
  const onlySolo: Dataset = { ...solo, funds: solo.funds.filter((f) => f.id === "fund_solo" || f.status === "listed") };
  const { result } = run([cost()], AS_OF, TEAM, onlySolo);
  const [line] = result.lines;
  assert.equal(line.verdict, "unknown");
  assert.equal(line.fund_id, null);
  assert.equal(line.message, "No encoded rule covers this cost yet.");
  assert.deepEqual(line.outside.map((o) => o.fund_id), ["fund_solo"]);
  assert.equal(result.total_covered, 0);
  assert.equal(result.do_this_first, null);
});

test("an outside fund is offered only for an item that is not yet bought", () => {
  assert.deepEqual(soloIds(solo, cost({ bought: false })), ["fund_solo"]);
  assert.deepEqual(soloIds(solo, cost({ bought: true })), []);
  assert.deepEqual(soloIds(solo, cost({ bought: null })), []);
  assert.equal(judge(solo, cost({ bought: true }), solo.funds.find((f) => f.id === "fund_solo")!, TEAM, AS_OF).verdict, "pass", "only the gate holds it back");
});

test("an outside fund is offered only when the item fits its maximum per application", () => {
  assert.deepEqual(soloIds(solo, cost({ amount: 1000 })), ["fund_solo"]);
  assert.deepEqual(soloIds(solo, cost({ amount: 1000.01 })), []);
  assert.deepEqual(soloIds(solo, cost({ amount: 300 })), ["fund_solo"]);
  const noMax = withSolo({ amount_max: undefined });
  assert.deepEqual(soloIds(noMax, cost({ amount: 50000 })), ["fund_solo"]);
  assert.equal(run([cost({ amount: 50000 })], AS_OF, TEAM, noMax).result.lines[0].outside[0].amount_max, null);
});

test("an outside fund's failing or unknown verdict is not shown on a line", () => {
  const trip = cost({ category: "travel", item: "Train to pitch", amount: 200 });
  assert.deepEqual(soloIds(solo, trip), []);
  assert.deepEqual(soloIds(solo, cost({ category: null })), []);
  assert.deepEqual(soloIds(solo, cost({ category: "hosting_cloud" })), []);
});

test("an outside fund with no open window is not offered, and its deadline shows when it has one", () => {
  const closes = (date: string): CalendarEntry => ({
    id: "cal_solo_closes",
    fund_ids: ["fund_solo"],
    kind: "deadline",
    label: "Solo applications close",
    date,
    quote: quote("FIXTURE: Solo closes."),
  });
  const dated = withSolo({}, [closes("2026-12-20")]);
  assert.deepEqual(run([cost()], AS_OF, TEAM, dated).result.lines[0].outside[0].deadline, { date: "2026-12-20", label: "Solo applications close" });
  assert.deepEqual(soloIds(dated, cost(), TEAM, "2026-12-21"), []);
});

test("adding an outside fund changes no verdict, total, first step, equity flag, note or judgment", () => {
  const costs = [
    cost({ id: "a", amount: 700 }),
    cost({ id: "b", category: "travel", amount: 200 }),
    cost({ id: "c", category: null }),
    cost({ id: "d", bought: true }),
    cost({ id: "e", category: "hosting_cloud", vendor_country: "DE" }),
    cost({ id: "f", amount: 100 }),
  ];
  for (const as_of of [AS_OF, "2026-12-16"]) {
    const before = run(costs, as_of);
    const after = run(costs, as_of, TEAM, solo);
    assert.deepEqual(withoutOutside(after.result), withoutOutside(before.result), `as_of ${as_of}`);
    assert.deepEqual(after.judgments, before.judgments, `as_of ${as_of}`);
    assert.ok(after.result.lines.some((l) => l.outside.length > 0), "the outside fund is seen");
  }
  const { result } = run(costs, AS_OF, TEAM, solo);
  assert.ok(!result.notes.some((n) => n.rule_id === "solo_note"));
  assert.equal(result.not_encoded_count, 1);
});

test("an outside fund does not use up a UMD fund's cap or trigger its not_combined ban", () => {
  const both = [cost({ id: "a", amount: 700 }), cost({ id: "b", amount: 500 })];
  const alphaAndSolo: Dataset = { ...alphaOnly, funds: [...alphaOnly.funds, soloFund], rules: solo.rules };
  const { result } = run(both, AS_OF, TEAM, alphaAndSolo);
  assert.deepEqual(result.lines.map((l) => l.verdict), ["pass", "fail"]);
  assert.equal(result.total_covered, 700);
  assert.deepEqual(result.lines.map((l) => l.outside.length), [1, 1]);
});

test("check_line for an outside fund is labelled outside UMD and blocked by the gates", () => {
  const ask = (c: CostLine, fund_id = "fund_solo") => checkLine(solo, { cost: c, team: TEAM, as_of: AS_OF, fund_id });

  const pass = ask(cost());
  assert.equal(pass.outside_umd, true);
  assert.equal(pass.line.verdict, "pass");
  assert.equal(pass.line.fund_id, "fund_solo");
  assert.equal(pass.line.message, "Solo covers parts.");
  assert.deepEqual(pass.line.quote, quoteOf(soloRules[0].quote));
  assert.deepEqual(pass.judgments.map((j) => [j.fund_id, j.verdict]), [["fund_solo", "pass"]]);

  const bought = ask(cost({ bought: true }));
  assert.equal(bought.outside_umd, true);
  assert.equal(bought.line.verdict, "unknown");
  assert.equal(bought.line.fund_id, "fund_solo");
  assert.match(bought.line.message, /already bought/);

  const unknown = ask(cost({ bought: null }));
  assert.equal(unknown.line.verdict, "unknown");
  assert.match(unknown.line.message, /whether this item is already bought/);

  const over = ask(cost({ amount: 1200 }));
  assert.equal(over.line.verdict, "unknown");
  assert.equal(over.line.message, "This item costs $1,200, over Solo Fund's $1,000 maximum per application.");

  const ruledOut = ask(cost({ category: "travel", item: "Train to pitch" }));
  assert.equal(ruledOut.line.verdict, "fail");
  assert.deepEqual(ruledOut.line.rule_ids, ["solo_no_travel"]);
  assert.equal(ruledOut.outside_umd, true);

  assert.throws(() => ask(cost({ needed_by: "soon" })));
});

test("check_line without a fund_id is decided by UMD funds and carries the outside options", () => {
  const all = checkLine(solo, { cost: cost(), team: TEAM, as_of: AS_OF });
  assert.equal(all.outside_umd, false);
  assert.equal(all.line.fund_id, "fund_alpha");
  assert.deepEqual(all.line.outside.map((o) => o.fund_id), ["fund_solo"]);
  assert.deepEqual(all.judgments.map((j) => j.fund_id), ["fund_alpha", "fund_beta"]);

  const alphaOnlyCheck = checkLine(solo, { cost: cost(), team: TEAM, as_of: AS_OF, fund_id: "fund_alpha" });
  assert.equal(alphaOnlyCheck.outside_umd, false);
  assert.deepEqual(alphaOnlyCheck.line.outside, []);
});

test("plan_funding keeps outside funds out of also-checked and names them apart in the text for the model", async () => {
  const ctx = {
    ds: solo,
    proof: { rules: solo.rules.length, rule_cases: 0, rule_cases_passing: 0, funds_encoded: 3, funds_listed: 1 },
    today: () => AS_OF,
    now: () => Date.parse("2026-12-05T17:00:00Z"),
    confirmKey: randomBytes(32),
  };
  const client = await connectInMemory(ctx);
  type Result = { structuredContent?: Record<string, any>; _meta?: Record<string, any>; content: { type: string; text?: string }[] };
  const args = { costs: [cost()], team: TEAM, as_of: AS_OF };
  const first = (await client.callTool({ name: "plan_funding", arguments: args })) as Result;
  const path = (await client.callTool({ name: "plan_funding", arguments: { ...args, confirm_token: first._meta!.confirm_token } })) as Result;

  assert.equal(path.structuredContent!.stage, "path");
  assert.deepEqual(path.structuredContent!.lines[0].outside.map((o: { fund_id: string }) => o.fund_id), ["fund_solo"]);
  const also = path._meta!.also_checked.c1 as { fund_name: string }[];
  assert.deepEqual(also.map((a) => a.fund_name), ["Beta Fund"]);

  const text = path.content[0].text!;
  assert.match(text, /\$300 of \$300 covered/);
  assert.match(text, /Also from outside UMD, apply personally, not counted in the total: Solo Fund \(\$100 to \$1,000 per application\)\./);

  const checked = (await client.callTool({ name: "check_line", arguments: { cost: cost(), team: TEAM, as_of: AS_OF, fund_id: "fund_solo" } })) as Result;
  assert.equal(checked.structuredContent!.outside_umd, true);
  assert.match(checked.content[0].text!, /Solo Fund is from outside UMD\. You apply to it personally, and no total counts it\./);
  const blocked = (await client.callTool({ name: "check_line", arguments: { cost: cost({ bought: true }), team: TEAM, as_of: AS_OF, fund_id: "fund_solo" } })) as Result;
  assert.equal(blocked.structuredContent!.line.verdict, "unknown");
  assert.match(blocked.content[0].text!, /already bought/);
});
