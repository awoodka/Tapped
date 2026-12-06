import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadDataset } from "../server/data/load.ts";
import { connectInMemory } from "../server/in-memory.ts";
import type { ServerContext } from "../server/mcp.ts";
import { proofFor } from "../server/proof.ts";

const dataDir = fileURLToPath(new URL("../data/", import.meta.url));
const ds = loadDataset(dataDir);
const ctx: ServerContext = { ds, proof: proofFor(ds, dataDir), today: () => "2026-12-05" };
const demoCart = JSON.parse(readFileSync(new URL("../docs/demo/cart.json", import.meta.url), "utf8"));

type Result = { isError?: boolean; structuredContent?: Record<string, any>; _meta?: Record<string, any>; content: { type: string; text?: string }[] };
const call = async (name: string, args: Record<string, unknown>): Promise<Result> =>
  (await (await connectInMemory(ctx)).callTool({ name, arguments: args })) as Result;

test("plan_funding shows the path on the first call, with no confirm step and no token", async () => {
  const r = await call("plan_funding", { costs: demoCart.costs, team: demoCart.team });
  assert.notEqual(r.isError, true);
  assert.equal(r.structuredContent?.lines.length, 4);
  assert.equal(r.structuredContent?.total_covered, 548);
  assert.equal("confirm_token" in (r._meta ?? {}), false);
  assert.equal("stage" in (r.structuredContent ?? {}), false);
});

test("the text for the model gives each line's cost id, verdict, rule and verified date", async () => {
  const r = await call("plan_funding", { costs: demoCart.costs, team: demoCart.team });
  const text = r.content[0].text!;
  assert.match(text, /\$548 of \$3160 covered/);
  assert.match(text, /\[c1\] Motor driver boards x4 \(\$212\): not covered \(SGA student group funding\)\. Already purchased\. SGA does not reimburse\. rule \w+, verified \d{4}-\d{2}-\d{2}/);
  assert.match(text, /\[c2\] Sensors and enclosure \(\$188\): covered /);
  assert.match(text, /\[c4\] Summer in SF \(\$2,400\): unknown /);
  assert.doesNotMatch(text, /after the builder confirmed/);
});
