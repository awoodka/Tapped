import { readFileSync, writeFileSync } from "node:fs";
import { rpc } from "./probe.ts";

const [cartFile, outFile, asOf] = process.argv.slice(2);
const cart = JSON.parse(readFileSync(cartFile, "utf8"));
await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "capture", version: "1" } });
const args = { costs: cart.costs, team: cart.team, as_of: asOf ?? cart.as_of };
let result = await rpc("tools/call", { name: "plan_funding", arguments: args });
if (cart.confirmed !== false) {
  result = await rpc("tools/call", { name: "plan_funding", arguments: { ...args, confirm_token: result._meta.confirm_token } });
}
writeFileSync(outFile, JSON.stringify({ structuredContent: result.structuredContent, _meta: result._meta }, null, 1));
const sc = result.structuredContent;
if (sc.stage === "path") {
  console.log(`as_of ${sc.as_of}: $${sc.total_covered} of $${sc.total} covered. Do this first: ${sc.do_this_first?.step ?? "none"} ${sc.do_this_first?.date ?? ""}`);
  for (const l of sc.lines) {
    const outside = l.outside.map((o: { fund_id: string }) => o.fund_id).join(", ");
    console.log(`  ${l.verdict.padEnd(7)} ${l.item.padEnd(28)} ${String(l.fund_name ?? "").padEnd(28)} outside [${outside}]  ${l.message}`);
  }
} else {
  console.log(`confirm stage with ${sc.costs.length} costs; missing team facts: ${sc.missing_team_facts.join(", ")}`);
}
