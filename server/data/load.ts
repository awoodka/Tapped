import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { RuleCase } from "../../schema/types.ts";
import type { Dataset } from "../engine/types.ts";
import * as s from "./schema.ts";

export class DataError extends Error {
  problems: string[];
  constructor(problems: string[]) {
    super(`Invalid data, ${problems.length} problem(s):\n${problems.join("\n")}`);
    this.name = "DataError";
    this.problems = problems;
  }
}

const RULE_CASES_FILE = "tests/rule_cases.json";
const EVIDENCE_FILE = "evidence.json";
const RESOURCES_FILE = "resources.json";

const FILE: Record<Exclude<keyof Dataset, "evidence" | "resources">, string> = {
  categories: "categories.json",
  team_facts: "team_facts.json",
  offices: "offices.json",
  funds: "funds.json",
  rules: "rules.json",
  calendar: "calendar.json",
  discrepancies: "discrepancies.json",
};

const DATED_KINDS = new Set(["deadline", "window_closes", "window_opens"]);

function formatPath(p: PropertyKey[]): string {
  return p.map((k, i) => (typeof k === "number" ? `[${k}]` : i === 0 ? String(k) : `.${String(k)}`)).join("");
}

function parseFile<S extends z.ZodType>(dir: string, file: string, schema: S, problems: string[]): z.infer<S>[] | null {
  const full = path.join(dir, file);
  if (!fs.existsSync(full)) {
    problems.push(`${file}: file not found`);
    return null;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (e) {
    problems.push(`${file}: not valid JSON: ${(e as Error).message}`);
    return null;
  }
  const r = z.array(schema).safeParse(raw);
  if (r.success) return r.data;
  for (const issue of r.error.issues) {
    problems.push(issue.path.length > 0 ? `${file}: ${formatPath(issue.path)}: ${issue.message}` : `${file}: ${issue.message}`);
  }
  return null;
}

function crossCheck(ds: Dataset, cases: RuleCase[] | null): string[] {
  const problems: string[] = [];
  const add = (file: string, at: string, msg: string) => problems.push(`${file}: ${at}: ${msg}`);

  const unique = (file: string, xs: { id: string }[]) => {
    const seen = new Set<string>();
    xs.forEach((x, i) => {
      if (seen.has(x.id)) add(file, `[${i}].id`, `duplicate id "${x.id}"`);
      seen.add(x.id);
    });
  };
  for (const key of Object.keys(FILE) as (keyof typeof FILE)[]) unique(FILE[key], ds[key]);
  if (cases) unique(RULE_CASES_FILE, cases);

  const fundIds = new Set(ds.funds.map((f) => f.id));
  const officeIds = new Set(ds.offices.map((o) => o.id));
  const categoryIds = new Set(ds.categories.map((c) => c.id));
  const facts = new Map(ds.team_facts.map((f) => [f.id, f]));
  const ruleIds = new Set(ds.rules.map((r) => r.id));
  const checkFunds = (file: string, at: string, ids: string[]) =>
    ids.forEach((id, k) => {
      if (!fundIds.has(id)) add(file, `${at}[${k}]`, `unknown fund id "${id}"`);
    });

  ds.team_facts.forEach((f, i) => {
    if (f.type === "enum" && (f.options ?? []).length === 0) add("team_facts.json", `[${i}].options`, "an enum fact needs options");
  });

  ds.offices.forEach((o, i) => checkFunds("offices.json", `[${i}].fund_ids`, o.fund_ids));

  ds.funds.forEach((f, i) => {
    if (!officeIds.has(f.office_id)) add("funds.json", `[${i}].office_id`, `unknown office id "${f.office_id}"`);
    if (f.status === "listed" && f.listed_reason === undefined) {
      add("funds.json", `[${i}].listed_reason`, `required when status is "listed"`);
    }
  });

  ds.rules.forEach((r, i) => {
    const at = `[${i}]`;
    if (r.fund_id !== "global" && !fundIds.has(r.fund_id)) add("rules.json", `${at}.fund_id`, `unknown fund id "${r.fund_id}"`);
    const c = r.condition;
    if (c.type === "category_in") {
      c.categories.forEach((id, k) => {
        if (!categoryIds.has(id)) add("rules.json", `${at}.condition.categories[${k}]`, `unknown category id "${id}"`);
      });
    }
    if (c.type === "not_combined_with") checkFunds("rules.json", `${at}.condition.fund_ids`, c.fund_ids);
    if (c.type === "team_fact") {
      const fact = facts.get(c.fact);
      if (!fact) {
        add("rules.json", `${at}.condition.fact`, `unknown team fact "${c.fact}"`);
      } else if (
        fact.type === "enum"
          ? typeof c.equals !== "string" || !(fact.options ?? []).includes(c.equals)
          : typeof c.equals !== fact.type
      ) {
        const want = fact.type === "enum" ? `one of ${JSON.stringify(fact.options ?? [])}` : `a ${fact.type}`;
        add("rules.json", `${at}.condition.equals`, `must be ${want} for team fact "${fact.id}"`);
      }
    }
  });

  ds.calendar.forEach((e, i) => {
    checkFunds("calendar.json", `[${i}].fund_ids`, e.fund_ids);
    if (DATED_KINDS.has(e.kind) && e.date === undefined) add("calendar.json", `[${i}].date`, `required for kind "${e.kind}"`);
  });

  ds.evidence.forEach((e, i) => {
    if (!fundIds.has(e.fund_id)) add(EVIDENCE_FILE, `[${i}].fund_id`, `unknown fund id "${e.fund_id}"`);
  });

  ds.discrepancies.forEach((d, i) => {
    if (d.fund_id !== undefined && !fundIds.has(d.fund_id)) add("discrepancies.json", `[${i}].fund_id`, `unknown fund id "${d.fund_id}"`);
  });

  cases?.forEach((c, i) => {
    if (!ruleIds.has(c.rule_id)) add(RULE_CASES_FILE, `[${i}].rule_id`, `unknown rule id "${c.rule_id}"`);
  });

  return problems;
}

export function loadDataDir(dir: string): { dataset: Dataset; rule_cases: RuleCase[] | null } {
  const problems: string[] = [];
  const categories = parseFile(dir, FILE.categories, s.category, problems);
  const team_facts = parseFile(dir, FILE.team_facts, s.teamFact, problems);
  const offices = parseFile(dir, FILE.offices, s.office, problems);
  const funds = parseFile(dir, FILE.funds, s.fund, problems);
  const rules = parseFile(dir, FILE.rules, s.rule, problems);
  const calendar = parseFile(dir, FILE.calendar, s.calendarEntry, problems);
  const discrepancies = parseFile(dir, FILE.discrepancies, s.discrepancy, problems);
  // Older data dirs and the test fixtures have no evidence file; their amounts print without a source.
  const evidence = fs.existsSync(path.join(dir, EVIDENCE_FILE)) ? parseFile(dir, EVIDENCE_FILE, s.amountEvidence, problems) : [];
  const resources = fs.existsSync(path.join(dir, RESOURCES_FILE)) ? parseFile(dir, RESOURCES_FILE, s.resource, problems) : [];
  const hasCases = fs.existsSync(path.join(dir, RULE_CASES_FILE));
  const rule_cases = hasCases ? parseFile(dir, RULE_CASES_FILE, s.ruleCase, problems) : null;
  if (!categories || !team_facts || !offices || !funds || !rules || !calendar || !discrepancies || !evidence || !resources || problems.length > 0) {
    throw new DataError(problems);
  }

  const dataset: Dataset = { categories, team_facts, offices, funds, rules, calendar, discrepancies, evidence, resources };
  const refProblems = crossCheck(dataset, rule_cases);
  if (refProblems.length > 0) throw new DataError(refProblems);
  return { dataset, rule_cases };
}

export function loadDataset(dir: string): Dataset {
  return loadDataDir(dir).dataset;
}
