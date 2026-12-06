import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HERE = import.meta.dirname;
const FIELDS = ["who_can_apply", "amount", "typical_award", "dates", "pays_for", "wont_pay_for", "lead_time", "how_money_arrives", "tax", "how_to_apply", "selection", "obligations", "contact"];
const funds = JSON.parse(readFileSync(new URL("../../../../data/funds.json", import.meta.url), "utf8"));
const props = new Map(readdirSync(join(HERE, "../proposals")).filter((f) => f.endsWith(".json")).map((f) => [f.replace(/\.json$/, ""), JSON.parse(readFileSync(join(HERE, "../proposals", f), "utf8"))]));

const facts = [...props.values()].flatMap((p) => (p.facts ?? []).map((f) => ({ ...f, fund: p.fund_id })));
const count = (xs, key) => xs.reduce((m, x) => ((m[x[key] ?? "unset"] = (m[x[key] ?? "unset"] ?? 0) + 1), m), {});
console.log(`${props.size} of ${funds.length} funds swept. ${facts.length} new facts with a quote.`);
console.log("where they were hidden:", JSON.stringify(count(facts, "hidden_in")));
console.log("by field:", JSON.stringify(count(facts, "field")));
console.log(`funds with at least one new fact: ${new Set(facts.map((f) => f.fund)).size}`);
console.log(`facts that correct Tapped: ${facts.filter((f) => f.conflicts_with || f.corrects).length}`);
console.log(`leads (funds Tapped doesn't list): ${[...props.values()].flatMap((p) => p.leads ?? []).length}`);
console.log(`blocked pages: ${[...props.values()].flatMap((p) => (p.pages ?? []).filter((x) => /^blocked/.test(x.result))).length}`);

const mark = (p, field) => (p.facts ?? []).some((f) => f.field === field) ? "N" : (p.silent ?? []).some((s) => s.field === field) ? "s" : ".";
const rows = funds.map((f) => { const p = props.get(f.id); return `${f.id.padEnd(34)} ${p ? FIELDS.map((x) => mark(p, x)).join(" ") : "(not swept)"}`; });
const grid = [`N new fact found   s source checked, says nothing   . not addressed (already in Tapped or not checked)\n`, `${"".padEnd(34)} ${FIELDS.map((x) => x.slice(0, 1)).join(" ")}`, `${"".padEnd(34)} ${FIELDS.join(", ")}`, ...rows].join("\n");
writeFileSync(join(HERE, "../results/coverage-grid.txt"), grid + "\n");
console.log(`\ngrid written to ${join(HERE, "../results/coverage-grid.txt")}`);
