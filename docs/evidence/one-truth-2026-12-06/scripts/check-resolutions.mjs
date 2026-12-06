import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const HERE = join(import.meta.dirname, "..");
const ROOT = join(HERE, "../../..");
const POLICIES = ["referenced_document", "governing_document", "newer", "own_office", "specific", "conservative", "both_true"];
const discrepancies = new Map(JSON.parse(readFileSync(join(ROOT, "data/discrepancies.json"), "utf8")).map((d) => [d.id, d]));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : [...discrepancies.keys()];

let problems = 0;
for (const id of ids) {
  const out = [];
  const d = discrepancies.get(id);
  const file = join(HERE, "resolutions", `${id}.json`);
  if (!d) out.push("no such discrepancy");
  else if (!existsSync(file)) out.push("no resolution file");
  else {
    const r = JSON.parse(readFileSync(file, "utf8"));
    if (r.discrepancy_id !== id) out.push("discrepancy_id does not match the file name");
    if (!r.truth || r.truth.length > 260 || /\.\.\.|…/.test(r.truth)) out.push("truth missing, over 260 characters, or has an ellipsis");
    if (!POLICIES.includes(r.policy)) out.push(`policy must be one of ${POLICIES.join(", ")}`);
    if (!r.why) out.push("why is missing");
    const w = r.winner ?? {};
    if (Number.isInteger(w.claim)) { if (!d.claims[w.claim]) out.push(`winner claim ${w.claim} does not exist`); }
    else if (!w.quote?.text || !w.quote?.url || /\.\.\.|…/.test(w.quote.text)) out.push("winner needs a claim index or a quote with text and url, no ellipsis");
    const covered = new Set([w.claim, ...(r.overruled ?? []).map((o) => o.claim)]);
    if (r.policy !== "both_true") for (let i = 0; i < d.claims.length; i++) if (!covered.has(i)) out.push(`claim ${i} is neither the winner nor overruled`);
    if (!Array.isArray(r.data_changes)) out.push("data_changes must be an array");
  }
  problems += out.length;
  console.log(`${out.length ? "FAIL" : "ok  "}  ${id}${out.length ? "\n      " + out.join("\n      ") : ""}`);
}
console.log(`\n${ids.length} checked, ${problems} problems.`);
process.exit(problems ? 1 : 0);
