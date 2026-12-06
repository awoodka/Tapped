import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { Ajv } from "ajv";
import { createGenerator } from "ts-json-schema-generator";
import type { CalendarEntry, Category, Discrepancy, Fund, Office, Quote, Rule, RuleCase, TeamFact } from "../schema/types.ts";
import type { Evidence, EvidenceField, Resolution as SourceResolution, Resource } from "./lib/author.ts";
import { mentionsAmount, mentionsDay } from "./lib/mentions.ts";
import { DATA, ROOT } from "./lib/paths.ts";
import { quoteStates, resolve, type RecurringDate, type Resolution } from "./lib/recurring.ts";
import { fires, judge, leadTimeFrom, missingInput } from "./lib/verdict.ts";

const problems: string[] = [];
const fail = (where: string, msg: string) => problems.push(`${where}: ${msg}`);

const FILES = {
  "categories.json": "Category",
  "team_facts.json": "TeamFact",
  "offices.json": "Office",
  "funds.json": "Fund",
  "rules.json": "Rule",
  "calendar.json": "CalendarEntry",
  "discrepancies.json": "Discrepancy",
  "tests/rule_cases.json": "RuleCase",
} as const;

const schema = createGenerator({ path: join(ROOT, "schema", "types.ts"), type: "*", skipTypeCheck: true }).createSchema("*");
const ajv = new Ajv({ allErrors: true, strict: false });
ajv.addSchema(schema, "types");

const load = <T>(file: keyof typeof FILES): T[] => {
  const path = join(DATA, file);
  if (!existsSync(path)) {
    fail(file, "missing");
    return [];
  }
  const value = JSON.parse(readFileSync(path, "utf8"));
  const check = ajv.compile({ type: "array", items: { $ref: `types#/definitions/${FILES[file]}` } });
  if (!check(value)) for (const e of check.errors ?? []) fail(file, `${e.instancePath || "/"} ${e.message}`);
  return Array.isArray(value) ? value : [];
};

const categories = load<Category>("categories.json");
const facts = load<TeamFact>("team_facts.json");
const offices = load<Office>("offices.json");
const funds = load<Fund>("funds.json");
const rules = load<Rule>("rules.json");
const calendar = load<CalendarEntry>("calendar.json");
const recurringFile = join(DATA, "recurring.json");
const recurringById = new Map<string, RecurringDate & { resolution: Resolution }>(existsSync(recurringFile) ? JSON.parse(readFileSync(recurringFile, "utf8")).map((r: RecurringDate & { resolution: Resolution }) => [r.id, r]) : []);
const discrepancies = load<Discrepancy>("discrepancies.json");
const cases = load<RuleCase>("tests/rule_cases.json");

for (const [file, items] of Object.entries({ categories, facts, offices, funds, rules, calendar, discrepancies, cases })) {
  const seen = new Set<string>();
  for (const { id } of items as { id: string }[]) {
    if (seen.has(id)) fail(file, `duplicate id ${id}`);
    seen.add(id);
  }
}

const categoryIds = new Set(categories.map((c) => c.id));
const factById = new Map(facts.map((f) => [f.id, f]));
const officeById = new Map(offices.map((o) => [o.id, o]));
const fundById = new Map(funds.map((f) => [f.id, f]));
const ruleById = new Map(rules.map((r) => [r.id, r]));

const isDate = (s: unknown) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);
const checkDate = (where: string, field: string, s: unknown, required = false) => {
  if (s === undefined || s === null) {
    if (required) fail(where, `${field} is required`);
  } else if (!isDate(s)) fail(where, `${field} "${s}" is not a real YYYY-MM-DD date`);
};

const sourcesLog = existsSync(join(DATA, "SOURCES.md")) ? readFileSync(join(DATA, "SOURCES.md"), "utf8") : (fail("SOURCES.md", "missing"), "");
if (!existsSync(join(DATA, "CHANGELOG.md"))) fail("CHANGELOG.md", "missing");

const checkQuote = (where: string, q: Quote) => {
  if (!q.text.trim()) fail(where, "quote.text is empty");
  if (/\.\.\.|…/.test(q.text)) fail(where, "quote.text contains an ellipsis; quotes are never shortened");
  if (!/^https?:\/\//.test(q.url)) fail(where, `quote.url "${q.url}" is not a web address`);
  if (!q.page_title.trim()) fail(where, "quote.page_title is empty");
  checkDate(where, "quote.verified_on", q.verified_on, true);
  if (!sourcesLog.includes(q.url)) fail(where, `quote.url ${q.url} is not logged in SOURCES.md`);
};

for (const o of offices) {
  for (const id of o.fund_ids) {
    if (!fundById.has(id)) fail(`office ${o.id}`, `fund_ids names unknown fund ${id}`);
    else if (fundById.get(id)!.office_id !== o.id) fail(`office ${o.id}`, `lists ${id}, but that fund's office_id is ${fundById.get(id)!.office_id}`);
  }
}

for (const f of funds) {
  const where = `fund ${f.id}`;
  if (!officeById.has(f.office_id)) fail(where, `office_id ${f.office_id} does not exist`);
  else if (!officeById.get(f.office_id)!.fund_ids.includes(f.id)) fail(where, `office ${f.office_id} does not list this fund in fund_ids`);
  if (f.status === "listed" && !f.listed_reason?.trim()) fail(where, "listed fund needs a listed_reason");
  if (f.status === "encoded" && !rules.some((r) => r.fund_id === f.id)) fail(where, "encoded fund has no rules");
  if (f.amount_min !== undefined && f.amount_max !== undefined && f.amount_min > f.amount_max) fail(where, "amount_min is above amount_max");
  checkDate(where, "verified_on", f.verified_on, true);
  if (f.payout?.quote) checkQuote(`${where} payout`, f.payout.quote);
  f.strings_attached?.forEach((s, i) => s.quote && checkQuote(`${where} strings_attached[${i}]`, s.quote));
}

for (const r of rules) {
  const where = `rule ${r.id}`;
  const fund = fundById.get(r.fund_id);
  if (r.fund_id !== "global" && !fund) fail(where, `fund_id ${r.fund_id} does not exist`);
  if (fund?.status === "listed") fail(where, `fund ${r.fund_id} is listed, so its rules are never judged`);
  if (r.fund_id === "global" && r.effect !== "notes") fail(where, "global rules may only add notes");
  checkQuote(where, r.quote);
  const c = r.condition;
  if (c.type === "category_in") for (const id of c.categories) if (!categoryIds.has(id)) fail(where, `unknown category ${id}`);
  if (c.type === "vendor_country_in") for (const cc of c.countries) if (!/^[A-Z]{2}$/.test(cc)) fail(where, `country ${cc} is not ISO 3166 alpha-2`);
  if (c.type === "not_combined_with") for (const id of c.fund_ids) if (!fundById.has(id)) fail(where, `not_combined_with names unknown fund ${id}`);
  if (c.type === "team_fact") {
    const fact = factById.get(c.fact);
    if (!fact) fail(where, `unknown team fact ${c.fact}`);
    else if (fact.type === "enum" ? !fact.options?.includes(String(c.equals)) : typeof c.equals !== fact.type) fail(where, `team fact ${c.fact} cannot equal ${JSON.stringify(c.equals)}`);
  }
}

for (const e of calendar) {
  const where = `calendar ${e.id}`;
  for (const id of e.fund_ids) if (!fundById.has(id)) fail(where, `fund_ids names unknown fund ${id}`);
  const single = e.date !== undefined;
  const range = e.start !== undefined || e.end !== undefined;
  if (single === range) fail(where, "needs either date, or both start and end");
  checkDate(where, "date", e.date);
  checkDate(where, "start", e.start, range);
  checkDate(where, "end", e.end, range);
  if (e.start && e.end && e.start > e.end) fail(where, "start is after end");
  checkQuote(where, e.quote);
  if (recurringById.has(e.id)) continue;
  for (const k of ["date", "start", "end"] as const) {
    const day = e[k];
    if (isDate(day) && !mentionsDay(e.quote.text, day!)) fail(where, `quote does not state the ${k} ${day}`);
  }
}

// One truth (Alex, 2026-12-06): Tapped settles every disagreement between sources before ChatGPT sees it. A conflict
// is resolved in a fragment's `resolutions` (policy: docs/evidence/one-truth-2026-12-06/scripts/RESOLVE.md).
for (const d of discrepancies) fail(`discrepancy ${d.id}`, "unresolved: add a resolution that states one truth");
for (const r of rules) if (r.confidence !== "confirmed") fail(`rule ${r.id}`, `confidence is ${r.confidence}; settle the sources and make it confirmed`);

const loadOptional = <T>(file: string): T[] => (existsSync(join(DATA, file)) ? JSON.parse(readFileSync(join(DATA, file), "utf8")) : []);
const PRICES = new Set(["free", "free_allowance", "paid", "not_stated"]);
for (const r of loadOptional<Resource>("resources.json")) {
  const where = `resource ${r.id}`;
  if (!PRICES.has(r.price)) fail(where, `price ${r.price} is not one of ${[...PRICES].join(", ")}`);
  for (const c of r.categories) if (!categoryIds.has(c)) fail(where, `unknown category ${c}`);
  if (!r.facts.length) fail(where, "needs at least one quoted fact");
  r.facts.forEach((f, i) => checkQuote(`${where} fact ${i + 1}`, f.quote));
  if (r.location) {
    const { place, lat, lon, source_url } = r.location;
    if (!(lat > 38.98 && lat < 39.0 && lon > -76.96 && lon < -76.93)) fail(where, `location ${lat},${lon} is off the College Park campus`);
    if (!source_url.startsWith("https://www.openstreetmap.org/")) fail(where, "location source_url must be the OpenStreetMap page the coordinates came from");
    const quoted = r.facts.map((f) => f.quote.text).join(" ");
    const marks = place.match(/\d+/g) ?? place.match(/\b[A-Z][A-Za-z]{3,}\b/g) ?? [];
    for (const m of marks) if (!quoted.includes(m)) fail(where, `location place "${place}": "${m}" is not in any of its quotes`);
  }
}
for (const r of loadOptional<SourceResolution & { topic: string }>("resolutions.json")) {
  const where = `resolution ${r.discrepancy_id}`;
  checkQuote(where, r.quote);
  r.overruled.forEach((o, i) => checkQuote(`${where} overruled ${i + 1}`, o.quote));
  (r.also ?? []).forEach((a, i) => checkQuote(`${where} also ${i + 1}`, a.quote));
  if (!r.truth || /\.\.\.|…/.test(r.truth)) fail(where, "truth is missing or has an ellipsis");
}

for (const r of recurringById.values()) {
  const where = `recurring ${r.id}`;
  checkQuote(where, r.quote);
  for (const id of r.fund_ids) if (!fundById.has(id)) fail(where, `fund_ids names unknown fund ${id}`);
  if (!quoteStates(r.quote.text, r.recurs)) fail(where, "quote does not state the recurring date");
  if (JSON.stringify(resolve(r)) !== JSON.stringify(r.resolution)) fail(where, "stored resolution differs from a fresh resolve; run pipeline/build");
  const entry = calendar.find((c) => c.id === r.id);
  if (r.resolution.status === "current" && entry?.date !== r.resolution.date) fail(where, `resolved to ${r.resolution.date} but calendar.json has ${entry?.date ?? "no entry"}`);
  if (r.resolution.status === "unconfirmed" && entry) fail(where, "unconfirmed, so it must not be on the calendar");
}

const AMOUNT_FIELDS: readonly EvidenceField[] = ["amount_min", "amount_max"];
const evidence: Evidence[] = existsSync(join(DATA, "evidence.json")) ? JSON.parse(readFileSync(join(DATA, "evidence.json"), "utf8")) : (fail("evidence.json", "missing"), []);
evidence.forEach((e, i) => {
  const where = `evidence[${i}] ${e.fund_id}`;
  const fund = fundById.get(e.fund_id);
  if (!fund) fail(where, `fund_id ${e.fund_id} does not exist`);
  if (!e.fields.length || e.fields.some((k) => !AMOUNT_FIELDS.includes(k))) fail(where, `fields must be one or more of ${AMOUNT_FIELDS.join(", ")}`);
  checkQuote(where, e.quote);
  for (const k of e.fields) {
    const n = fund?.[k];
    if (n === undefined) fail(where, `backs ${k}, but the fund has no ${k}`);
    else if (!mentionsAmount(e.quote.text, n)) fail(where, `quote does not state ${k} ${n}`);
  }
});
for (const f of funds) {
  for (const k of AMOUNT_FIELDS) {
    if (f[k] !== undefined && !evidence.some((e) => e.fund_id === f.id && e.fields.includes(k))) fail(`fund ${f.id}`, `${k} ${f[k]} has no evidence quote that states it`);
  }
}

for (const d of discrepancies) {
  const where = `discrepancy ${d.id}`;
  if (d.fund_id && !fundById.has(d.fund_id)) fail(where, `fund_id ${d.fund_id} does not exist`);
  if (d.claims.length < 2) fail(where, "needs two or more claims");
  if (new Set(d.claims.map((c) => c.value)).size < 2) fail(where, "claims must disagree");
  d.claims.forEach((c, i) => checkQuote(`${where} claim ${i}`, c.quote));
}

for (const t of cases) {
  const where = `case ${t.id}`;
  const rule = ruleById.get(t.rule_id);
  checkDate(where, "as_of", t.as_of, true);
  checkDate(where, "cost.bought_on", t.cost.bought_on);
  checkDate(where, "cost.needed_by", t.cost.needed_by);
  if (t.cost.category !== null && !categoryIds.has(t.cost.category)) fail(where, `unknown category ${t.cost.category}`);
  for (const [k, v] of Object.entries(t.team)) {
    const fact = factById.get(k);
    if (!fact) fail(where, `unknown team fact ${k}`);
    else if (fact.type === "enum" ? !fact.options?.includes(String(v)) : typeof v !== fact.type) fail(where, `team fact ${k} cannot be ${JSON.stringify(v)}`);
  }
  if (!rule) {
    fail(where, `rule_id ${t.rule_id} does not exist`);
    continue;
  }
  const fund = fundById.get(rule.fund_id);
  if (!fund) continue;
  const got = judge(fund, rules, t.cost, t.team, leadTimeFrom(fund.id, calendar, t.as_of));
  if (got.verdict !== t.expected) {
    const why = got.missing ? `missing ${got.missing}` : got.rule_id ? `decided by ${got.rule_id}` : "no rule decided it";
    fail(where, `expected ${t.expected}, but the reference engine says ${got.verdict} (${why})`);
  }
}

for (const r of rules) {
  const own = cases.filter((t) => t.rule_id === r.id);
  if (own.length < 2) {
    fail(`rule ${r.id}`, `has ${own.length} test case(s); needs at least 2`);
    continue;
  }
  if (r.effect === "notes" || r.condition.type === "not_combined_with") continue;
  const firing = own.filter((t) => fires(r, t.cost, t.team, leadTimeFrom(r.fund_id, calendar, t.as_of))).length;
  if (firing === 0) fail(`rule ${r.id}`, "no test case makes this rule fire");
  if (firing === own.length && r.condition.type !== "always") fail(`rule ${r.id}`, "every test case makes this rule fire; add one where it does not");
}

for (const f of funds.filter((f) => f.status === "encoded")) {
  const own = cases.filter((t) => ruleById.get(t.rule_id)?.fund_id === f.id);
  const hasMissing = own.some((t) => t.expected === "unknown" && rules.some((r) => r.fund_id === f.id && r.effect !== "notes" && missingInput(r.condition, t.cost, t.team)));
  if (!hasMissing) fail(`fund ${f.id}`, "needs a test case with a missing input that expects unknown");
}

const encoded = funds.filter((f) => f.status === "encoded").length;
const summary = `${funds.length} funds (${encoded} encoded, ${funds.length - encoded} listed), ${rules.length} rules, ${cases.length} cases, ${calendar.length} calendar entries, ${discrepancies.length} discrepancies, ${evidence.length} evidence quotes, ${offices.length} offices`;
if (problems.length) {
  console.error(problems.map((p) => `  FAIL ${p}`).join("\n"));
  console.error(`\npipeline/validate: ${problems.length} problem(s). ${summary}`);
  process.exit(1);
}
console.log(`pipeline/validate: OK. ${summary}. Every case matches the reference engine.`);
