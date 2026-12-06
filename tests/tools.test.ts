import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadDataset } from "../server/data/load.ts";
import { connectInMemory } from "../server/in-memory.ts";
import type { ServerContext } from "../server/mcp.ts";
import type { PathContent } from "../server/tool-types.ts";
import type { Discrepancy } from "../schema/types.ts";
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
    const [id, , level] = l.split("|");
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
  const line = (id: string) => lines.find((l) => l.startsWith(`${id}|`))!;
  assert.match(line("dingman_efund"), /^dingman_efund\|Dingman E-Fund\|UMD\|grant\|\$250 to \$1,000\|judged by Tapped\|\S/);
  assert.match(line("hatchery"), /\|listed only\|\S/);
  assert.match(line("solo_grants"), /\|External\|.*\|judged if outside on\|\S/);
  assert.match(line("pitch_dingman"), /\|prize\|.*\|rules on file, not judged\|\S/);
});

test("each index line names the fund's kind after its level, in words", async () => {
  const { lines } = await indexOf();
  for (const f of ds.funds) {
    const kind = lines.find((l) => l.startsWith(`${f.id}|`))!.split("|")[3];
    assert.equal(kind, f.kind.replace(/_/g, " "), f.id);
  }
  assert.ok(lines.some((l) => l.split("|")[3] === "club funding"));
});

test("the index preamble explains every status its lines use", async () => {
  const { r, lines } = await indexOf();
  const preamble = r.content[0].text!.split("\n")[0];
  for (const status of new Set(lines.map((l) => l.split("|")[5]))) assert.ok(preamble.includes(`'${status}'`), status);
});

// 70 funds is the room this test guaranteed when the data had 50 funds and the check was "twenty more".
const INDEX_ROOM = 70;

test(`the index fits the limit with ${INDEX_ROOM} funds`, async () => {
  const more = ds.funds.slice(0, Math.max(0, INDEX_ROOM - ds.funds.length)).map((f) => ({ ...f, id: `extra_${f.id}` }));
  const grown: ServerContext = { ...ctx, ds: { ...ds, funds: [...ds.funds, ...more] } };
  const r = (await (await connectInMemory(grown)).callTool({ name: "lookup_funds", arguments: {} })) as Result;
  assert.equal(r.content[0].text!.split("\n").length - 1, Math.max(INDEX_ROOM, ds.funds.length));
  assert.ok(Buffer.byteLength(r.content[0].text!) < 8192);
});

test("lookup_funds with an id gives the full record: rules with quotes, calendar, office and every quote", async () => {
  const r = await call("lookup_funds", { fund_ids: ["sga_funding"] });
  const text = r.content[0].text!;
  assert.match(text, /^Records for 1 fund/);
  assert.match(text, /A fact missing here is one Tapped didn't record, not one the source leaves out: say Tapped's records don't include it and give the fund's URL\. Never say the page or program is silent on it or doesn't allow it\./);
  assert.match(text, /FUND sga_funding: /);
  for (const rule of ds.rules.filter((r) => r.fund_id === "sga_funding")) {
    const { quote } = rule;
    assert.ok(text.includes(`- ${rule.id} [${rule.effect}, ${rule.confidence}]: ${rule.message}`), rule.id);
    assert.ok(text.includes(`Source: "${quote.text}" (${quote.page_title}, ${quote.url}, verified ${quote.verified_on})`), rule.id);
  }
  assert.match(text, /Calendar:\n(- .+\n.+\n)*- .+ \(deadline\): 2027-02-10\./);
  assert.match(text, /Office: .+\. Email: .+\. https:\/\//);
  assert.match(text, /TAX AND VISA NOTES FOR ANY FUND\. Mention one only if the user's situation matches it/);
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

// The data settles every disagreement before the server sees it, so these tests add one the way an unsettled drop would.
const disputed: Discrepancy = {
  id: "sga_fixture_food_cap",
  fund_id: "sga_funding",
  topic: "SGA's per-person food cap at a general body meeting (SGA, SORC)",
  claims: [
    { value: "$10 per person", quote: { text: "FIXTURE: food is capped at $10 per person.", url: "https://example.org/a", page_title: "Fixture A", verified_on: "2026-12-05" } },
    { value: "$30 per person", quote: { text: "FIXTURE: food is capped at $30 per person.", url: "https://example.org/b", page_title: "Fixture B", verified_on: "2026-12-05" } },
  ],
};
const callDisputed = async (name: string, args: Record<string, unknown>) =>
  (await (await connectInMemory({ ...ctx, ds: { ...ds, discrepancies: [...ds.discrepancies, disputed] } })).callTool({ name, arguments: args })) as Result;

test("a fund with disagreeing sources returns the discrepancy with every claim and its quote", async () => {
  const r = await callDisputed("lookup_funds", { fund_ids: ["sga_funding"] });
  const text = r.content[0].text!;
  assert.ok(text.includes(`Sources disagree: ${disputed.topic}\n`));
  assert.ok(text.indexOf("Sources disagree:") < text.indexOf("Strings attached:"), "conflicts come before the fund's conditions");
  for (const claim of disputed.claims) {
    assert.ok(text.includes(claim.value), claim.value);
    assert.ok(text.includes(claim.quote.text), claim.quote.text);
  }
  assert.equal(r.structuredContent?.records[0].discrepancies.at(-1).claims.length, disputed.claims.length);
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

const sproutCart = JSON.parse(readFileSync(new URL("../docs/demo/sprout.json", import.meta.url), "utf8"));
const factsUsedByRules = [...new Set(ds.rules.flatMap((r) => (r.condition.type === "team_fact" ? [r.condition.fact] : [])))].sort();
const oneItem = { costs: [{ item: "Domain name", amount: 40, category: "domain", vendor_country: "US", bought: false }], team: {} };

const carts: [string, Record<string, unknown>][] = [
  ["the demo cart", { costs: demoCart.costs, team: demoCart.team }],
  ["the Sprout cart", { costs: sproutCart.costs, team: sproutCart.team }],
  ["one item", oneItem],
  ["an empty team", { costs: demoCart.costs, team: {} }],
  ["no team at all", { costs: demoCart.costs }],
  ["an unknown team key", { costs: oneItem.costs, team: { enrolled_umd: true, team_size: 3 } }],
  ["null for an unknown fact, vendor and date", { costs: [{ item: "Hosting", amount: 84, category: "hosting_cloud", vendor: null, vendor_country: null, bought: null, needed_by: null }], team: { visa_type: null } }],
  ["twenty costs", { costs: Array.from({ length: 20 }, (_, i) => ({ item: `Part ${i}`, amount: 10 + i, category: null })), team: {} }],
];

for (const [name, args] of carts) {
  test(`plan_funding comes back with no error for ${name}, and its structuredContent passes the output schema`, async () => {
    const r = await call("plan_funding", args);
    assert.notEqual(r.isError, true, r.content[0].text);
    const lines = r.structuredContent!.lines as { cost_id: string }[];
    assert.equal(lines.length, (args.costs as unknown[]).length);
    assert.equal(new Set(lines.map((l) => l.cost_id)).size, lines.length);
    assert.ok(Array.isArray(r.structuredContent!.ignored));
    assert.ok(r.content[0].text!.startsWith("Funding path as of 2026-12-05"));
  });
}

test("the team schema holds exactly the facts some rule reads, computed from the rules", async () => {
  const tool = (await listTools()).find((t) => t.name === "plan_funding")!;
  const team = (tool.inputSchema as any).properties.team;
  const props = (team.anyOf ? team.anyOf.find((x: any) => x.type === "object") : team).properties;
  assert.deepEqual(Object.keys(props).sort(), factsUsedByRules);
  assert.ok(factsUsedByRules.length > 0);
  for (const id of factsUsedByRules) assert.equal(props[id].description, ds.team_facts.find((f) => f.id === id)!.question);
  const visa = props.visa_type.anyOf?.find((x: any) => x.enum) ?? props.visa_type;
  assert.deepEqual(visa.enum, ds.team_facts.find((f) => f.id === "visa_type")!.options);
  assert.equal((tool.outputSchema as any).type, "object");
  assert.ok((tool.outputSchema as any).properties.ignored);
});

test("an unknown team key is dropped, named in ignored and in the text, and changes no verdict", async () => {
  const plain = await call("plan_funding", { costs: oneItem.costs, team: { enrolled_umd: true } });
  const extra = await call("plan_funding", { costs: oneItem.costs, team: { enrolled_umd: true, team_size: 3, favorite_color: "teal" } });
  assert.notEqual(extra.isError, true);
  assert.deepEqual(extra.structuredContent!.ignored, ["team.team_size: no funding rule uses this fact", "team.favorite_color: no funding rule uses this fact"]);
  assert.match(extra.content[0].text!, /Tapped left out: team\.team_size: .*; team\.favorite_color: /);
  assert.deepEqual(extra.structuredContent!.lines, plain.structuredContent!.lines);
  assert.deepEqual(extra._meta!.team, { enrolled_umd: true });
  assert.deepEqual(plain.structuredContent!.ignored, []);
  assert.doesNotMatch(plain.content[0].text!, /left out/);
});

test("a vendor country that is not two letters is dropped and named, so the line asks the builder", async () => {
  const r = await call("plan_funding", { costs: [{ id: "c1", item: "20 PCBs", amount: 48, category: "hardware_parts", vendor_country: "China", bought: false }], team: {} });
  assert.deepEqual(r.structuredContent!.ignored, ['c1 vendor_country "China": not a two-letter country code']);
  assert.equal(r._meta!.costs[0].vendor_country, "China", "the widget keeps the country as written");
  const rerun = await call("plan_funding", { costs: r._meta!.costs, team: {} });
  assert.equal(rerun.structuredContent!.lines[0].missing.includes("vendor_country"), true, "a widget rerun asks again instead of assuming US");
  assert.deepEqual(r.structuredContent!.lines[0].missing.includes("vendor_country"), true, "a country stated but unreadable is asked, never assumed US");
  assert.deepEqual(r.structuredContent!.defaulted, { bought: [], vendor_country: [] });
  assert.equal((await call("plan_funding", { costs: [{ item: "x", amount: 1, vendor_country: "cn" }] }))._meta!.costs[0].vendor_country, "CN");
});

test("an item the user did not say was bought is assumed not bought, from a US seller, and the result says so", async () => {
  const costs = [
    { id: "c1", item: "Sensors", amount: 188, category: "hardware_parts", needed_by: "2027-03-15" },
    { id: "c2", item: "Boards", amount: 212, category: "hardware_parts", vendor_country: "CN", bought: true },
  ];
  const r = await call("plan_funding", { costs, team: { enrolled_umd: true, club_route: true }, as_of: "2026-12-05" });
  const [sensors, boards] = r.structuredContent!.lines;
  assert.deepEqual(r.structuredContent!.defaulted, { bought: ["c1"], vendor_country: ["c1"] });
  assert.equal(sensors.verdict, "pass", "sensors no one called bought, from no stated seller, are judged as not bought from a US seller");
  assert.equal(boards.verdict, "fail", "a stated fact is never overridden by the default");
  assert.deepEqual(r._meta!.costs.map((c: { bought: boolean | null; vendor_country: string | null }) => [c.bought, c.vendor_country]), [[null, null], [true, "CN"]], "the widget keeps what the user said, so a rerun assumes again");
  assert.match(r.content[0].text!, /Tapped assumed: not bought yet \(\[c1\]\); sold by a seller in the US \(\[c1\]\)/);
  const all = await call("plan_funding", { costs: [costs[0]], team: { enrolled_umd: true, club_route: true }, as_of: "2026-12-05" });
  assert.match(all.content[0].text!, /not bought yet \(every item\)/);
});

test("plan_funding refuses a category that is not in the list, a malformed date and more than 20 costs", async () => {
  const bad = async (cost: Record<string, unknown>) => (await call("plan_funding", { costs: [{ item: "x", amount: 1, ...cost }] })).isError;
  assert.equal(await bad({ category: "snacks" }), true);
  assert.equal(await bad({ needed_by: "March 5" }), true);
  assert.equal(await bad({ category: "food", needed_by: "2027-03-05" }), undefined);
  assert.equal((await call("plan_funding", { costs: oneItem.costs, as_of: "12/05/2026" })).isError, true);
  assert.equal((await call("plan_funding", { costs: Array.from({ length: 21 }, () => ({ item: "x", amount: 1 })) })).isError, true);
});

test("the widget gets only the team facts some rule reads", async () => {
  const r = await call("plan_funding", { costs: oneItem.costs, team: {} });
  assert.deepEqual(r._meta!.team_facts.map((f: { id: string }) => f.id).sort(), factsUsedByRules);
});

test("the Sprout cart's PCB line from a Chinese vendor fails SGA's U.S.-vendor rule, and the cart gives it no way around", async () => {
  const pcb = sproutCart.costs.find((c: { item: string }) => c.item.includes("PCB"));
  assert.equal(pcb.vendor_country, "CN");
  const usRule = ds.rules.find((r) => r.fund_id === "sga_funding" && r.condition.type === "vendor_country_in")!;
  const r = await call("plan_funding", { costs: sproutCart.costs, team: sproutCart.team });
  const line = r.structuredContent!.lines.find((l: { item: string }) => l.item.includes("PCB"));
  assert.equal(line.verdict, "fail");
  assert.deepEqual(line.rule_ids, [usRule.id]);
  assert.match(r.content[0].text!, new RegExp(`\\[${line.cost_id}\\] 20 PCBs \\(\\$48\\): not covered \\(.+\\)\\. ${usRule.message.replace(/[.]/g, "\\.")} rule ${usRule.id}, verified \\d{4}-\\d{2}-\\d{2}`));
});

test("the server tells the model what Tapped is for and which tool does what", async () => {
  const instructions = (await connectInMemory(ctx)).getInstructions()!;
  assert.match(instructions, /Things to buy, including ones you are finding or pricing for the user -> plan_funding/);
  assert.match(instructions, /lookup_funds/);
  assert.match(instructions, /Never state a funding verdict yourself/);
});

test("an office email keeps every disagreement's topic exactly as written, names and acronyms included", async () => {
  const r = await callDisputed("ask_office", { fund_id: disputed.fund_id, topic: "A cost", discrepancy_id: disputed.id });
  const body = (r.structuredContent as { body: string }).body;
  assert.ok(body.includes(`disagree about this:\n${disputed.topic}\n- "`), body);
});

test("a full record gives the quote behind every amount, and an amount Tapped doesn't state gets none", async () => {
  const quoted = [...new Set(ds.evidence.map((e) => e.fund_id))];
  assert.ok(quoted.length >= 30);
  for (let i = 0; i < quoted.length; i += 5) {
    const text = (await call("lookup_funds", { fund_ids: quoted.slice(i, i + 5) })).content[0].text!;
    for (const e of ds.evidence.filter((x) => quoted.slice(i, i + 5).includes(x.fund_id))) {
      assert.ok(text.includes(`: "${e.quote.text}" (${e.quote.page_title}, ${e.quote.url}, verified ${e.quote.verified_on})`), e.fund_id);
    }
  }
  const hatchery = (await call("lookup_funds", { fund_ids: ["hatchery"] })).content[0].text!.split("\n");
  const at = hatchery.findIndex((l) => l.includes("Amount: up to $10,000."));
  assert.ok(hatchery[at + 1].startsWith('Amount source: "We offer grants up to $10,000 per team per year.'));
  const sga = (await call("lookup_funds", { fund_ids: ["sga_funding"] })).content[0].text!;
  assert.match(sga, /Amount: amount not stated\./);
  assert.ok(!sga.includes("Amount source"));
});

test("Alex's robot-arm cart: servos covered, 3D printing points to free campus printing, the Pi reads as subject to SORC approval", async () => {
  const costs = [
    { id: "c1", item: "4 servo motors and a driver board", amount: 45, category: "hardware_parts", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
    { id: "c2", item: "Arm parts 3D printed at a print shop", amount: 35, category: "three_d_printing", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
    { id: "c3", item: "Raspberry Pi 5 to run the camera and arm", amount: 80, category: "data_device", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
    { id: "c4", item: "OpenAI API credits", amount: 20, category: "software_subscription", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
  ];
  const r = await call("plan_funding", { costs, team: { club_route: true, enrolled_umd: true, startup: false } });
  const [servos, printing, pi, credits] = (r.structuredContent as unknown as PathContent).lines;
  assert.deepEqual([servos.verdict, servos.fund_id], ["pass", "sga_funding"]);
  assert.deepEqual([printing.verdict, printing.fund_id], ["fail", "sga_funding"]);
  assert.equal(printing.free_on_campus[0]?.id, "jsg_makerspace");
  assert.deepEqual(printing.paid_on_campus.map((o) => [o.id, o.location?.place]), [["terrapin_works_basic_3d_printing", "Clark Hall 2123"]], "a paid campus service shows with its place");
  assert.equal(r.structuredContent!.free_covered, 35, "a paid service never counts as covered");
  assert.ok(printing.free_on_campus.every((o) => o.price === "free" || o.price === "free_allowance"));
  assert.deepEqual([pi.verdict, pi.fund_id, pi.rule_ids, pi.possible], ["unknown", "sga_funding", ["sga_note_data_devices"], true]);
  assert.deepEqual([servos.possible, printing.possible, credits.possible], [false, false, false]);
  assert.match(pi.message, /^Subject to SORC approval/);
  assert.deepEqual([credits.verdict, credits.free_on_campus], ["fail", []]);
  assert.match(r.content[0].text!, /Free instead: John and Stella Graves Makerspace/);
  assert.deepEqual([r.structuredContent!.total_covered, r.structuredContent!.free_covered, r.structuredContent!.total], [80, 35, 180]);
  assert.match(r.content[0].text!, /^Funding path as of .*\$80 of \$180 covered\.$/m);
  assert.match(r.content[0].text!, /^\$35 of the covered amount is free: a free option does the job/m);
  assert.match(r.content[0].text!, /^No fund Tapped judges pays \[c3\], \[c4\]\. Tapped also lists 50 funds it does not judge\. If the user asked what else could pay, call lookup_funds now for the index\. Shortlist up to five funds whose name or summary fits what the project is for/m);
  assert.match(r.content[0].text!, /\[c3\] Raspberry Pi 5 to run the camera and arm \(\$80\): possible, not decided \(SGA student group funding\)/);
});

test("a grey line never asks a question whose answer couldn't let its fund pay for that cost", async () => {
  const noTeam = JSON.parse(readFileSync(new URL("../docs/demo/cart-noteam.json", import.meta.url), "utf8"));
  const r = await call("plan_funding", { costs: noTeam.costs, team: {} });
  const lines = (r.structuredContent as unknown as PathContent).lines;
  const summer = lines.find((l) => l.item === "Summer in SF")!;
  assert.equal(summer.verdict, "unknown");
  assert.deepEqual(summer.missing, [], "no UMD fund that pays costs covers travel, so no answer helps");
  const hosting = lines.find((l) => l.item.startsWith("Hosting"))!;
  assert.equal(hosting.fund_id, "dingman_efund");
  assert.deepEqual(hosting.missing, ["startup"]);
});

test("store listings are judged in place of their cost, and bad ones are named, not dropped silently", async () => {
  const costs = [
    { id: "c1", item: "4 servo motors and a driver board", amount: 45, category: "hardware_parts", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
    { id: "c3", item: "Raspberry Pi 5 to run the camera and arm", amount: 80, category: "data_device", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
  ];
  const listing = (cost_id: string, title: string, seller: string, seller_country: string | null, price: number) => ({ cost_id, title, seller, seller_country, price, url: `https://${seller.toLowerCase()}.example/${price}` });
  const listings = [
    listing("c1", "MG996R servo 4-pack with PCA9685 driver", "Adafruit", "US", 42),
    listing("c1", "MG996R servo 4-pack with PCA9685 driver", "AliExpress", "CN", 19),
    listing("c1", "SG90 micro servo 4-pack and driver", "SparkFun", "us", 30),
    listing("c1", "A fourth servo listing", "Amazon", "US", 40),
    listing("c9", "Listing for a cost that isn't there", "Amazon", "US", 10),
    listing("c3", "Raspberry Pi 5 4GB", "Adafruit", "US", 60),
  ];
  const r = await call("plan_funding", { costs, listings, team: { club_route: true, enrolled_umd: true, startup: false } });
  const p = r.structuredContent as unknown as PathContent;
  assert.deepEqual(
    p.listings.map((l) => [l.seller, l.verdict, l.fund_name]),
    [
      ["Adafruit", "pass", "SGA student group funding"],
      ["AliExpress", "fail", "SGA student group funding"],
      ["SparkFun", "pass", "SGA student group funding"],
      ["Adafruit", "unknown", "SGA student group funding"],
    ],
  );
  assert.equal(p.listings[2].seller_country, "US");
  assert.equal(p.listings[3].possible, true);
  assert.deepEqual([p.total, p.lines.map((l) => l.item)], [125, [costs[0].item, costs[1].item]], "listings never change the plan itself");
  assert.ok(p.ignored.some((i) => /A fourth servo listing.*only 3 listings per cost/.test(i)));
  assert.ok(p.ignored.some((i) => /no cost has id c9/.test(i)));
  assert.match(r.content[0].text!, /^Listing for \[c1\]: MG996R servo 4-pack with PCA9685 driver from AliExpress \(\$19\): not covered \(SGA student group funding\)\. SGA only pays U\.S\.-based vendors/m);
});

test("a date already past on a cost not yet bought is asked for, never read as too soon", async () => {
  const costs = [
    { id: "c1", item: "4 servo motors and a driver board", amount: 45, category: "hardware_parts", vendor_country: "US", bought: false, needed_by: "2026-04-20" },
    { id: "c2", item: "Motor driver boards x4", amount: 212, category: "hardware_parts", vendor_country: "US", bought: true, bought_on: "2026-10-01", needed_by: "2026-10-15" },
  ];
  const r = await call("plan_funding", { costs, team: { club_route: true, enrolled_umd: true, startup: false } });
  const p = r.structuredContent as unknown as PathContent;
  assert.equal(p.lines[0].verdict, "unknown");
  assert.ok(!/Needed too soon/.test(p.lines[0].message));
  assert.ok(p.ignored.some((i) => /^c1 needed_by 2026-04-20: that date has passed.*call plan_funding again with 2027-04-20/.test(i)));
  assert.ok(!p.ignored.some((i) => i.startsWith("c2 needed_by")), "a bought cost keeps its past date");
  assert.equal((r._meta as { costs: { needed_by: string | null }[] }).costs[0].needed_by, null);
});

test("API credits filed as ai_api go green on the free Gemini tier, with its condition in ChatGPT's text", async () => {
  const costs = [
    { id: "c1", item: "4 servo motors and a driver board", amount: 45, category: "hardware_parts", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
    { id: "c4", item: "OpenAI API credits, $20 a month", amount: 20, category: "ai_api", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
  ];
  const r = await call("plan_funding", { costs, team: { club_route: true, enrolled_umd: true, startup: false } });
  const p = r.structuredContent as unknown as PathContent;
  const credits = p.lines[1];
  assert.deepEqual([credits.verdict, credits.fund_id, credits.free_on_campus.map((o) => o.id)], ["fail", "sga_funding", ["gemini_api_free_tier"]]);
  assert.deepEqual([p.total_covered, p.free_covered], [65, 20]);
  assert.match(r.content[0].text!, /\[c4\].*Free instead: Gemini API free tier \(Google AI Studio\), free\. .*only if your code calls Gemini instead of another model/);
  assert.ok(!/No fund Tapped judges pays/.test(r.content[0].text!), "a line a free option covers is not sent to lookup_funds");
});

test("parts ChatGPT added to complete the project are named in the result and the text", async () => {
  const costs = [
    { id: "c1", item: "4 servo motors and a driver board", amount: 45, category: "hardware_parts", vendor_country: "US", bought: false, needed_by: "2027-04-20" },
    { id: "c5", item: "Raspberry Pi Camera Module 3", amount: 25, category: "hardware_parts", vendor_country: "US", bought: false, needed_by: "2027-04-20", added: true },
  ];
  const r = await call("plan_funding", { costs, team: { club_route: true, enrolled_umd: true, startup: false } });
  assert.deepEqual((r.structuredContent as unknown as PathContent).added, ["c5"]);
  assert.match(r.content[0].text!, /^You added \[c5\] to complete the project\./m);
  const plain = await call("plan_funding", { costs: [costs[0]], team: { club_route: true, enrolled_umd: true, startup: false } });
  assert.deepEqual((plain.structuredContent as unknown as PathContent).added, []);
  assert.ok(!/You added/.test(plain.content[0].text!));
});
