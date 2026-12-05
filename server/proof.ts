import { existsSync, readFileSync } from "node:fs";
import type { RuleCase } from "../schema/types.ts";
import { judge } from "./engine/judge.ts";
import type { Dataset } from "./engine/types.ts";
import type { Proof } from "./tool-types.ts";

export function proofFor(ds: Dataset, dataDir: string): Proof {
  const file = `${dataDir.replace(/\/$/, "")}/tests/rule_cases.json`;
  const all: RuleCase[] = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
  const globalRules = new Set(ds.rules.filter((r) => r.fund_id === "global").map((r) => r.id));
  const cases = all.filter((c) => !globalRules.has(c.rule_id));
  let passing = 0;
  for (const c of cases) {
    const rule = ds.rules.find((r) => r.id === c.rule_id);
    const fund = rule && ds.funds.find((f) => f.id === rule.fund_id);
    if (fund && judge(ds, c.cost, fund, c.team, c.as_of).verdict === c.expected) passing += 1;
  }
  const failing = cases.length - passing;
  if (failing > 0) console.error(`WARNING: ${failing} of ${cases.length} rule cases fail against this engine.`);
  return {
    rules: ds.rules.length,
    rule_cases: cases.length,
    rule_cases_passing: passing,
    funds_encoded: ds.funds.filter((f) => f.status === "encoded").length,
    funds_listed: ds.funds.filter((f) => f.status === "listed").length,
  };
}
