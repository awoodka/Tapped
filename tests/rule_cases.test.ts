import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadDataDir } from "../server/data/load.ts";
import { judge } from "../server/engine/judge.ts";

const dataDir = process.env.TAPPED_DATA_DIR ?? fileURLToPath(new URL("../data", import.meta.url));

if (!fs.existsSync(path.join(dataDir, "tests", "rule_cases.json"))) {
  test("rule_cases.json not landed yet", { skip: `no tests/rule_cases.json under ${dataDir}` }, () => {});
} else {
  const { dataset: ds, rule_cases } = loadDataDir(dataDir);
  for (const c of rule_cases ?? []) {
    const isGlobal = ds.rules.find((r) => r.id === c.rule_id)?.fund_id === "global";
    test(`rule case ${c.id}`, { skip: isGlobal && "global notes rule: no fund judges it, so there is no per-fund verdict" }, () => {
      const rule = ds.rules.find((r) => r.id === c.rule_id)!;
      const fund = ds.funds.find((f) => f.id === rule.fund_id && f.status === "encoded");
      assert.ok(fund, `case ${c.id}: rule ${rule.id} belongs to "${rule.fund_id}", which is not an encoded fund`);
      const actual = judge(ds, c.cost, fund, c.team, c.as_of).verdict;
      assert.equal(actual, c.expected, `case ${c.id}, rule ${rule.id}: expected ${c.expected}, got ${actual}`);
    });
  }
}
