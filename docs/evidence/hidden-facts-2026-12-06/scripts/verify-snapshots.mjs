import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const HERE = join(import.meta.dirname, "..");
const norm = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/ /g, " ").replace(/\s+/g, " ").trim();

const snapshots = new Map();
for (const f of readdirSync(join(HERE, "snapshots")).filter((f) => f.endsWith(".txt"))) {
  const raw = readFileSync(join(HERE, "snapshots", f), "utf8");
  const [head, ...body] = raw.split("\n---\n");
  const meta = Object.fromEntries(head.split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
  if (!meta.url || !meta.read_on || !meta.via) throw new Error(`${f}: header needs url, read_on and via`);
  for (const u of [meta.url, meta.final_url].filter(Boolean)) snapshots.set(u, { file: f, text: norm(body.join("\n---\n")) });
}

const only = process.argv.slice(2);
let checked = 0, problems = 0;
for (const f of readdirSync(join(HERE, "proposals-chrome")).filter((f) => f.endsWith(".json"))) {
  const p = JSON.parse(readFileSync(join(HERE, "proposals-chrome", f), "utf8"));
  if (only.length && !only.includes(p.fund_id)) continue;
  p.facts.forEach((fact, i) => {
    checked++;
    const snap = snapshots.get(fact.quote.url);
    if (!snap) { problems++; console.log(`NO SNAPSHOT  ${p.fund_id}[${i}]  ${fact.quote.url}`); return; }
    if (/\.\.\.|…/.test(fact.quote.text)) { problems++; console.log(`ELLIPSIS     ${p.fund_id}[${i}]`); return; }
    if (!snap.text.includes(norm(fact.quote.text))) { problems++; console.log(`NOT IN ${snap.file}  ${p.fund_id}[${i}]  "${fact.quote.text.slice(0, 80)}"`); }
  });
}
console.log(`${checked} quotes checked against Chrome snapshots, ${problems} problems.`);
process.exit(problems ? 1 : 0);
