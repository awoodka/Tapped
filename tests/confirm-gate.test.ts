import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadDataset } from "../server/data/load.ts";
import { connectInMemory } from "../server/in-memory.ts";
import type { ServerContext } from "../server/mcp.ts";
import { proofFor } from "../server/proof.ts";

const dataDir = fileURLToPath(new URL("./fixtures/", import.meta.url));
const ds = loadDataset(dataDir);
let clock = Date.parse("2026-12-05T17:00:00Z");
const ctx: ServerContext = {
  ds,
  proof: proofFor(ds, dataDir),
  today: () => "2026-12-01",
  now: () => clock,
  confirmKey: randomBytes(32),
};

const cart = {
  costs: [{ id: "c1", item: "Motor boards", amount: 300, category: "hardware_parts", vendor_country: "US", bought: false, needed_by: "2027-01-20" }],
  team: { enrolled_umd: true },
  as_of: "2026-12-01",
};

type Result = { structuredContent?: Record<string, unknown>; _meta?: Record<string, unknown>; content: { type: string; text?: string }[] };
const call = async (args: Record<string, unknown>): Promise<Result> =>
  (await (await connectInMemory(ctx)).callTool({ name: "plan_funding", arguments: args })) as Result;

test("GPT can't get verdicts from plan_funding: claiming confirmed still shows the Confirm screen", async () => {
  const r = await call({ ...cart, confirmed: true });
  assert.equal(r.structuredContent?.stage, "confirm");
  assert.equal("lines" in (r.structuredContent ?? {}), false);
});

test("the key from the Confirm screen gets the funding path, and the model never sees the key", async () => {
  const first = await call(cart);
  const key = first._meta?.confirm_token;
  assert.equal(typeof key, "string");
  assert.equal(JSON.stringify([first.content, first.structuredContent]).includes(key as string), false);

  const path = await call({ ...cart, confirm_token: key });
  assert.equal(path.structuredContent?.stage, "path");
  assert.equal(typeof path._meta?.confirm_token, "string");
});

test("a made-up or expired key shows the Confirm screen again", async () => {
  assert.equal((await call({ ...cart, confirm_token: "1765000000000.made-up" })).structuredContent?.stage, "confirm");

  const key = (await call(cart))._meta?.confirm_token;
  clock += 3 * 60 * 60 * 1000;
  assert.equal((await call({ ...cart, confirm_token: key })).structuredContent?.stage, "confirm");
});
