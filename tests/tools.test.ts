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

const listTools = async () => (await (await connectInMemory(ctx)).listTools()).tools;

test("ask_office is for the widget only: app visibility, and the widget may call it", async () => {
  const tool = (await listTools()).find((t) => t.name === "ask_office")!;
  assert.deepEqual((tool._meta as any).ui.visibility, ["app"]);
  assert.equal((tool._meta as any)["openai/widgetAccessible"], true);
  assert.equal("openai/visibility" in (tool._meta as object), false);
  assert.match(tool.description!, /^Widget only\./);
});

test("plan_funding stays visible to the model and the widget", async () => {
  const tool = (await listTools()).find((t) => t.name === "plan_funding")!;
  assert.equal((tool._meta as any).ui.visibility, undefined);
  assert.equal((tool._meta as any)["openai/widgetAccessible"], true);
});

const LEVELS = ["umd", "state", "federal", "external"];
const indexOf = async () => {
  const r = await call("lookup_funds", {});
  return { r, lines: r.content[0].text!.split("\n").slice(1) };
};

test("lookup_funds with no ids returns one line per fund, under 8 KB, sorted by level then id", async () => {
  const { r, lines } = await indexOf();
  assert.notEqual(r.isError, true);
  assert.ok(Buffer.byteLength(r.content[0].text!) < 8192, `index is ${Buffer.byteLength(r.content[0].text!)} bytes`);
  assert.equal(lines.length, ds.funds.length);
  const levelLabel: Record<string, string> = { UMD: "umd", Maryland: "state", Federal: "federal", External: "external" };
  const keys = lines.map((l) => {
    const [id, , level] = l.split(" | ");
    return { id, level: LEVELS.indexOf(levelLabel[level]) };
  });
  const sorted = [...keys].sort((a, b) => a.level - b.level || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  assert.deepEqual(keys, sorted);
  assert.equal(new Set(keys.map((k) => k.id)).size, ds.funds.length);
  assert.equal(r.structuredContent?.mode, "index");
  assert.equal(r.structuredContent?.index.length, ds.funds.length);
});

test("the index marks which funds Tapped judges and which are listed only", async () => {
  const { lines } = await indexOf();
  const line = (id: string) => lines.find((l) => l.startsWith(`${id} | `))!;
  assert.match(line("dingman_efund"), /^dingman_efund \| Dingman E-Fund \| UMD \| \$250 to \$1,000 \| judged by Tapped \| /);
  assert.match(line("hatchery"), / \| listed only \| /);
  assert.match(line("solo_grants"), / \| External \| .* \| rules on file, not judged \| /);
});

test("the index still fits the limit when twenty more funds are added", async () => {
  const more = ds.funds.slice(0, 20).map((f) => ({ ...f, id: `extra_${f.id}` }));
  const grown: ServerContext = { ...ctx, ds: { ...ds, funds: [...ds.funds, ...more] } };
  const r = (await (await connectInMemory(grown)).callTool({ name: "lookup_funds", arguments: {} })) as Result;
  assert.equal(r.content[0].text!.split("\n").length - 1, ds.funds.length + 20);
  assert.ok(Buffer.byteLength(r.content[0].text!) < 8192);
});

test("lookup_funds with an id gives the full record: rules with quotes, calendar, office and every quote", async () => {
  const r = await call("lookup_funds", { fund_ids: ["sga_funding"] });
  const text = r.content[0].text!;
  assert.match(text, /^Records for 1 fund/);
  assert.match(text, /FUND sga_funding: /);
  for (const rule of ds.rules.filter((r) => r.fund_id === "sga_funding")) {
    const { quote } = rule;
    assert.ok(text.includes(`- ${rule.id} [${rule.effect}, ${rule.confidence}]: ${rule.message}`), rule.id);
    assert.ok(text.includes(`Source: "${quote.text}" (${quote.page_title}, ${quote.url}, verified ${quote.verified_on})`), rule.id);
  }
  assert.match(text, /Calendar:\n(- .+\n.+\n)*- .+ \(deadline\): 2027-02-10\./);
  assert.match(text, /Office: .+\. Email: .+\. https:\/\//);
  assert.match(text, /RULES THAT APPLY TO EVERY FUND:/);
  const sc = r.structuredContent!;
  assert.equal(sc.mode, "records");
  assert.equal(sc.records[0].fund.id, "sga_funding");
  assert.ok(sc.records[0].rules.length >= 5);
  assert.ok(sc.global_rules.length > 0);
});

test("a listed fund's record says it has no rules and keeps its quoted equity answer", async () => {
  const text = (await call("lookup_funds", { fund_ids: ["hatchery"] })).content[0].text!;
  assert.match(text, /Status: listed only/);
  assert.match(text, /Rules: none\. Tapped has no rule for this fund/);
  assert.match(text, /Takes equity: no\./);
  assert.match(text, /Our accelerator does not take equity from founding teams/);
});

test("a fund with disagreeing sources returns the discrepancy with every claim and its quote", async () => {
  const r = await call("lookup_funds", { fund_ids: ["pitch_dingman"] });
  const d = ds.discrepancies.find((x) => x.id === "pitch_dingman_total_prize_pool")!;
  const text = r.content[0].text!;
  assert.match(text, new RegExp(`Sources disagree on ${d.topic}:`));
  for (const claim of d.claims) {
    assert.ok(text.includes(claim.value), claim.value);
    assert.ok(text.includes(claim.quote.text), claim.quote.text);
  }
  assert.equal(r.structuredContent?.records[0].discrepancies[0].claims.length, d.claims.length);
});

test("lookup_funds rejects an unknown id and more than five ids, and returns each record once", async () => {
  assert.equal((await call("lookup_funds", { fund_ids: ["not_a_fund"] })).isError, true);
  assert.equal((await call("lookup_funds", { fund_ids: ds.funds.slice(0, 6).map((f) => f.id) })).isError, true);
  const twice = await call("lookup_funds", { fund_ids: ["sga_funding", "sga_funding"] });
  assert.equal(twice.structuredContent?.records.length, 1);
  assert.equal((await call("lookup_funds", { fund_ids: [] })).structuredContent?.mode, "index");
});

test("the model sees plan_funding and lookup_funds, and ask_sources and check_line are gone", async () => {
  const names = (await listTools()).map((t) => t.name).sort();
  assert.deepEqual(names, ["ask_office", "lookup_funds", "plan_funding"]);
});

test("lookup_funds returns every fund's record without an error, and declares its output schema", async () => {
  const ids = ds.funds.map((f) => f.id);
  for (let i = 0; i < ids.length; i += 5) {
    const batch = ids.slice(i, i + 5);
    const r = await call("lookup_funds", { fund_ids: batch });
    assert.notEqual(r.isError, true, r.content[0].text);
    assert.deepEqual(r.structuredContent?.records.map((x: any) => x.fund.id), batch);
  }
  const tool = (await listTools()).find((t) => t.name === "lookup_funds")!;
  assert.equal((tool.outputSchema as any).type, "object");
  assert.ok((tool.outputSchema as any).properties.mode);
});
