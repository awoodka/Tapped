import { mkdirSync, writeFileSync } from "node:fs";
const [srv, dataDir, out] = process.argv.slice(2);
const { lookupFunds } = await import(`${srv}/server/tools/lookup.ts`);
const { loadDataset } = await import(`${srv}/server/data/load.ts`);
const ds = loadDataset(dataDir);
mkdirSync(`${out}/records`, { recursive: true });
writeFileSync(`${out}/index.txt`, lookupFunds(ds, undefined).text);
for (const f of ds.funds) writeFileSync(`${out}/records/${f.id}.txt`, lookupFunds(ds, [f.id]).text);
console.log(`${out}: index plus ${ds.funds.length} records`);
