import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import type { CostLine, Fund, Rule } from "../schema/types.ts";
import { loadDataset } from "../server/data/load.ts";
import { judge } from "../server/engine/judge.ts";
import { plan } from "../server/engine/plan.ts";
import type { Dataset, PlanInput, Resource, Team } from "../server/engine/types.ts";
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
      outside_umd: false,
      free_on_campus: [],
      paid_on_campus: [],
      possible: false,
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
    outside_umd: false,
    free_on_campus: [],
    paid_on_campus: [],
    possible: false,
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

// Funds from outside UMD: one person applies personally, so they count only when the student turns them on.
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
const solo: Dataset = { ...ds, funds: [...ds.funds, soloFund], rules: [...ds.rules, ...soloRules] };

test("with outside funds off, as by default, a fund from outside UMD changes no verdict, total, first step, equity flag, note or judgment", () => {
  const costs = [
    cost({ id: "a", amount: 700 }),
    cost({ id: "b", category: "travel", amount: 200 }),
    cost({ id: "c", category: null }),
    cost({ id: "d", bought: true }),
    cost({ id: "e", category: "hosting_cloud", vendor_country: "DE" }),
    cost({ id: "f", amount: 100 }),
  ];
  for (const as_of of [AS_OF, "2026-12-16"]) {
    assert.deepEqual(run(costs, as_of, TEAM, solo), run(costs, as_of), `as_of ${as_of}`);
    assert.deepEqual(plan(solo, { costs, team: TEAM, as_of, include_outside: false }), run(costs, as_of), `as_of ${as_of}, off`);
  }
  const { result } = run(costs, AS_OF, TEAM, solo);
  assert.ok(!result.notes.some((n) => n.rule_id === "solo_note"));
  assert.equal(result.not_encoded_count, 1);
});

test("an encoded fund from outside UMD does not use up a UMD fund's cap or trigger its not_combined ban", () => {
  const both = [cost({ id: "a", amount: 700 }), cost({ id: "b", amount: 500 })];
  const alphaAndSolo: Dataset = { ...alphaOnly, funds: [...alphaOnly.funds, soloFund], rules: solo.rules };
  const { result } = run(both, AS_OF, TEAM, alphaAndSolo);
  assert.deepEqual(result.lines.map((l) => l.verdict), ["pass", "fail"]);
  assert.equal(result.total_covered, 700);
});

test("with outside funds on, a fund from outside UMD pays only a not-yet-bought line no UMD fund pays, and the total says how much", () => {
  const costs = [
    cost({ id: "a", amount: 700 }),
    cost({ id: "b", amount: 500, vendor_country: "DE" }),
    cost({ id: "c", bought: true }),
    cost({ id: "d", category: "travel", amount: 200 }),
    cost({ id: "e", amount: 200, vendor_country: "DE", bought: null }),
  ];
  const off = run(costs, AS_OF, TEAM, solo).result;
  const on = plan(solo, { costs, team: TEAM, as_of: AS_OF, include_outside: true }).result;
  assert.deepEqual(
    on.lines.map((l) => [l.cost_id, l.verdict, l.fund_id, l.outside_umd]),
    [
      ["a", "pass", "fund_alpha", false],
      ["b", "pass", "fund_solo", true],
      ["c", "fail", "fund_alpha", false],
      ["d", "fail", "fund_beta", false],
      ["e", "unknown", "fund_alpha", false],
    ],
  );
  assert.deepEqual([off.total_covered, off.outside_covered, off.include_outside], [700, 0, false]);
  assert.deepEqual([on.total_covered, on.outside_covered, on.include_outside], [1200, 500, true]);
  for (const i of [0, 2, 3, 4]) assert.deepEqual(on.lines[i], off.lines[i], `line ${costs[i].id} keeps its UMD story`);
});

test("a line one answer from a yes asks that question before another fund's quoted stop", () => {
  const [line] = run([cost({ vendor_country: "DE" })], AS_OF, {}).result.lines;
  assert.deepEqual([line.verdict, line.fund_id, line.missing], ["unknown", "fund_alpha", ["enrolled_umd"]]);
  const [answered] = run([cost({ vendor_country: "DE" })], AS_OF, { enrolled_umd: false }).result.lines;
  assert.deepEqual([answered.verdict, answered.fund_id], ["fail", "fund_beta"], "once answered no, the quoted stop shows");
});

test("a line no fund pays offers free campus services for its category, free before free-within-an-allowance, never a paid one", () => {
  const resource = (id: string, price: Resource["price"], categories: string[]): Resource => ({
    id,
    name: id,
    office: "Fixture office",
    categories,
    price,
    summary: `${id} summary`,
    facts: [{ text: `${id} fact`, quote: quote(`FIXTURE: ${id}.`) }],
    url: `https://example.org/${id}`,
  });
  const data: Dataset = {
    ...ds,
    resources: [
      resource("allowance", "free_allowance", ["three_d_printing"]),
      resource("paid", "paid", ["three_d_printing"]),
      resource("unstated", "not_stated", ["three_d_printing"]),
      { ...resource("free", "free", ["three_d_printing", "equipment", "software_subscription"]), location: { place: "Fixture Hall 101", lat: 38.99, lon: -76.94, source_url: "https://example.org/map" } },
    ],
  };
  const [unpaid, paid, software, broad] = run(
    [
      cost({ id: "a", category: "three_d_printing", vendor_country: "DE" }),
      cost({ id: "b" }),
      cost({ id: "c", category: "software_subscription" }),
      cost({ id: "d", category: "equipment" }),
    ],
    AS_OF,
    { enrolled_umd: false },
    data,
  ).result.lines;
  assert.deepEqual(unpaid.free_on_campus.map((o) => [o.id, o.price]), [["free", "free"], ["allowance", "free_allowance"]]);
  assert.equal(unpaid.free_on_campus[0].quote.text, "FIXTURE: free.");
  assert.deepEqual(unpaid.free_on_campus.map((o) => o.location?.place ?? null), ["Fixture Hall 101", null], "a place's location reaches the card; a service with none has none");
  assert.deepEqual(paid.free_on_campus, [], "a covered line needs no alternative");
  assert.deepEqual(software.free_on_campus, [], "a free license is not matched by category alone");
  assert.deepEqual(broad.free_on_campus, [], "equipment is too broad to match a service");
});

test("a prize or a stipend never decides a line, even with a rule that covers it", () => {
  for (const kind of ["prize", "stipend"] as const) {
    const data: Dataset = { ...ds, funds: ds.funds.map((f) => (f.id === "fund_alpha" ? { ...f, kind } : f)) };
    const { result, judgments } = run([cost()], AS_OF, TEAM, data);
    assert.equal(result.lines[0].fund_id, "fund_beta", kind);
    assert.ok(!judgments.c1.some((j) => j.fund_id === "fund_alpha"), kind);
  }
});
