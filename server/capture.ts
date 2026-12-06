import { readFileSync, writeFileSync } from "node:fs";
import { rpc } from "./probe.ts";

// node capture.ts <cart.json> <fixture.json> [as_of]: one plan_funding call, saved as a widget fixture.
const [cartFile, outFile, asOf] = process.argv.slice(2);
const cart = JSON.parse(readFileSync(cartFile, "utf8"));
await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "capture", version: "1" } });
const result = await rpc("tools/call", { name: "plan_funding", arguments: { costs: cart.costs, listings: cart.listings, team: cart.team, as_of: asOf ?? cart.as_of } });
if (result.isError) throw new Error(`plan_funding failed: ${result.content?.[0]?.text}`);
writeFileSync(outFile, JSON.stringify({ structuredContent: result.structuredContent, _meta: result._meta }, null, 1));
const sc = result.structuredContent;
console.log(`as_of ${sc.as_of}: $${sc.total_covered} of $${sc.total} covered. Do this first: ${sc.do_this_first?.step ?? "none"} ${sc.do_this_first?.date ?? ""}`);
for (const l of sc.lines) console.log(`  ${l.verdict.padEnd(7)} ${l.item.padEnd(28)} ${String(l.fund_name ?? "").padEnd(28)} ${l.message}`);
if (sc.ignored?.length) console.log(`  ignored: ${sc.ignored.join("; ")}`);
