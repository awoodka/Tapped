import { readFileSync } from "node:fs";
import { loadDataset } from "../server/data/load.ts";
import { connectInMemory } from "../server/in-memory.ts";
import { proofFor } from "../server/proof.ts";

const root = new URL("../", import.meta.url).pathname;
const { carts } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const client = async (dir: string) => { const ds = loadDataset(dir); return connectInMemory({ ds, proof: proofFor(ds, dir), today: () => "2026-12-05" }); };
const arms = { before: await client(root + "before/data/"), after: await client(root + "data/") };
for (const cart of carts) {
  console.log(`\n## ${cart.id}. ${cart.name}\n\n| Item | Before drop 14 | After drop 14 |\n| --- | --- | --- |`);
  const out: Record<string, any[]> = {};
  for (const [arm, c] of Object.entries(arms)) {
    const team = arm === "before" ? Object.fromEntries(Object.entries(cart.team).filter(([k]) => k !== "startup")) : cart.team;
    const costs = cart.costs.map((x: any) => ({ id: x.id, item: x.item, amount: x.amount, category: x[arm], vendor_country: "US", bought: false, needed_by: cart.needed_by ?? "2027-04-15" }));
    const r: any = await c.callTool({ name: "plan_funding", arguments: { costs, team } });
    out[arm] = r.structuredContent.lines;
    out[arm + "_total"] = [r.structuredContent.total_covered];
  }
  const cell = (l: any) => `${l.verdict} (${l.fund_name ?? "no fund"})${l.message ? ": " + l.message : ""}`.replace(/\|/g, "/");
  cart.costs.forEach((x: any, i: number) => console.log(`| ${x.item}, $${x.amount} | ${cell(out.before[i])} | ${cell(out.after[i])} |`));
  console.log(`| Covered | $${out.before_total[0]} | $${out.after_total[0]} |`);
}
