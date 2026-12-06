import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const HERE = join(import.meta.dirname, "..");
const PROPOSALS = process.env.PROPOSALS ?? join(HERE, "proposals");
const REVIEWS = process.env.REVIEWS ?? join(HERE, "reviews");
const KINDS = ["window_opens", "deadline", "cutoff", "closure"];
const only = process.argv.slice(2);
const ids = (only.length ? only : readdirSync(PROPOSALS).map((f) => f.replace(/\.json$/, ""))).sort();

let problems = 0;
const tally = { keep: 0, rewrite: 0, drop: 0, calendar: 0 };
for (const id of ids) {
  const out = [];
  const p = JSON.parse(readFileSync(join(PROPOSALS, `${id}.json`), "utf8"));
  const file = join(REVIEWS, `${id}.json`);
  if (!existsSync(file)) { console.log(`MISSING ${id}`); problems++; continue; }
  const r = JSON.parse(readFileSync(file, "utf8"));
  const seen = new Map();
  for (const d of r.decisions ?? []) {
    if (seen.has(d.index)) out.push(`index ${d.index} decided twice`);
    seen.set(d.index, d);
    const f = p.facts[d.index];
    if (!f) { out.push(`index ${d.index} is not a fact`); continue; }
    if (!["keep", "rewrite", "drop"].includes(d.action)) out.push(`index ${d.index}: unknown action ${d.action}`);
    if (d.action === "drop") { if (!d.reason) out.push(`index ${d.index}: drop needs a reason`); continue; }
    if (!d.statement || d.statement.length > 260) out.push(`index ${d.index}: statement missing or over 260 characters`);
    if (/…|\.\.\./.test(d.statement ?? "")) out.push(`index ${d.index}: statement has an ellipsis`);
    if (d.merge_as === "calendar") {
      tally.calendar++;
      if (!KINDS.includes(d.kind) || !/^\d{4}-\d\d-\d\d$/.test(d.date ?? "") || !d.label || d.label.length > 90) out.push(`index ${d.index}: calendar needs kind, date and a label of at most 90 characters`);
      else if (!f.quote.text.includes(d.date.slice(0, 4))) out.push(`index ${d.index}: quote does not state ${d.date.slice(0, 4)}`);
    } else if (d.merge_as !== "condition") out.push(`index ${d.index}: merge_as must be condition or calendar`);
  }
  for (let i = 0; i < p.facts.length; i++) if (!seen.has(i)) out.push(`index ${i} has no decision`);
  const kept = [...seen.values()].filter((d) => d.action !== "drop").length;
  const cap = id === "sga_funding" ? 40 : 25;
  if (kept > cap) out.push(`${kept} kept, cap is ${cap}`);
  for (const d of seen.values()) tally[d.action] = (tally[d.action] ?? 0) + 1;
  problems += out.length;
  console.log(`${out.length ? "FAIL" : "ok  "}  ${id}  ${p.facts.length} facts, ${kept} kept${out.length ? "\n      " + out.join("\n      ") : ""}`);
}
console.log(`\n${JSON.stringify(tally)}; ${problems} problems.`);
process.exit(problems ? 1 : 0);
