import { readFileSync } from "node:fs";
import { loadDataset } from "./server/data/load.ts";
import { connectInMemory } from "./server/in-memory.ts";
import { proofFor } from "./server/proof.ts";

const dir = new URL("./data/", import.meta.url).pathname;
const ds = loadDataset(dir);
const client = await connectInMemory({ ds, proof: proofFor(ds, dir), today: () => "2026-12-06" });
const [cmd, ...rest] = process.argv.slice(2);
const show = (r: any) => console.log(r.content.map((c: any) => c.text ?? "").join("\n"));
if (cmd === "help") {
  const { tools } = await client.listTools();
  for (const t of tools) console.log(`# ${t.name}\n${t.description}\n\nInput schema:\n${JSON.stringify(t.inputSchema, null, 1)}\n`);
} else if (cmd === "lookup") {
  show(await client.callTool({ name: "lookup_funds", arguments: rest.length ? { fund_ids: rest } : {} }));
} else if (cmd === "plan") {
  show(await client.callTool({ name: "plan_funding", arguments: JSON.parse(readFileSync(0, "utf8")) }));
} else {
  console.log("usage: umd.ts help | lookup [fund_id ...] | plan < input.json");
}
process.exit(0);
