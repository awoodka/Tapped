import { readFileSync } from "node:fs";
import { join } from "node:path";

const DATA = process.argv[2] ?? new URL("../../../../data", import.meta.url).pathname;
const read = (f) => JSON.parse(readFileSync(join(DATA, f), "utf8"));
const funds = read("funds.json");
const byId = new Map(funds.map((f) => [f.id, f]));

const facts = [
  ...read("rules.json").filter((r) => r.fund_id !== "global").map((r) => ({ fund: r.fund_id, kind: "rule", label: r.message, quote: r.quote })),
  ...read("evidence.json").map((e) => ({ fund: e.fund_id, kind: "amount", label: e.fields.join("+"), quote: e.quote })),
  ...read("calendar.json").flatMap((c) => c.fund_ids.map((id) => ({ fund: id, kind: "date", label: c.label, quote: c.quote }))),
  ...funds.flatMap((f) => [
    ...(f.payout?.quote ? [{ fund: f.id, kind: "payout", label: "payout", quote: f.payout.quote }] : []),
    ...(f.strings_attached ?? []).filter((s) => s.quote).map((s) => ({ fund: f.id, kind: "condition", label: s.text, quote: s.quote })),
  ]),
];

const norm = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/[#?].*$/, "").replace(/\/$/, "");
const host = (u) => new URL(u).hostname.replace(/^www\./, "");

function where(fact) {
  const fund = byId.get(fact.fund);
  const u = fact.quote.url;
  if (/\.pdf($|\?)/i.test(u) || /_files\/ugd\/.*\.pdf/i.test(u)) return "pdf";
  if (/docs\.google\.com|drive\.google\.com/.test(u)) return "google_doc";
  if (!fund) return "unknown_fund";
  if (norm(u) === norm(fund.url)) return "fund_main_page";
  if (host(u) === host(fund.url)) return "other_page_same_site";
  return "other_site";
}

const tally = {};
const byKind = {};
for (const f of facts) {
  f.where = where(f);
  tally[f.where] = (tally[f.where] ?? 0) + 1;
  byKind[f.kind] ??= {};
  byKind[f.kind][f.where] = (byKind[f.kind][f.where] ?? 0) + 1;
}
const off = facts.filter((f) => f.where !== "fund_main_page");
console.log(`${facts.length} fund facts with a quote. ${off.length} (${Math.round((100 * off.length) / facts.length)}%) come from somewhere other than the fund's main page.`);
console.log("by source:", JSON.stringify(tally));
for (const [k, v] of Object.entries(byKind)) console.log(`  ${k.padEnd(10)}`, JSON.stringify(v));
const fundsWithOff = new Set(off.map((f) => f.fund));
console.log(`${fundsWithOff.size} of ${funds.length} funds have at least one fact from off their main page.`);
if (process.argv.includes("--list")) for (const f of off) console.log(`${f.where.padEnd(22)} ${f.fund.padEnd(32)} ${f.kind.padEnd(9)} ${f.label.slice(0, 110)}  <${f.quote.url}>`);
