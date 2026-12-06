import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const REPO = new URL("../../../../", import.meta.url).pathname;
const id = process.argv[2];
const read = (f) => JSON.parse(readFileSync(join(REPO, "data", f), "utf8"));
const fund = read("funds.json").find((f) => f.id === id);
if (!fund) { console.error(`no fund ${id}`); process.exit(1); }

const show = (label, rows) => { if (rows.length) { console.log(`\n## ${label}`); rows.forEach((r) => console.log(`- ${r}`)); } };
console.log(`# ${fund.name} (${id})\nurl: ${fund.url}\nstatus: ${fund.status}${fund.listed_reason ? ` (${fund.listed_reason})` : ""}\nkind: ${fund.kind}, level: ${fund.level}, equity: ${fund.takes_equity}`);
console.log(`amount: ${fund.amount_min ?? "?"} to ${fund.amount_max ?? "?"}\nsummary: ${fund.summary}`);
if (fund.payout) console.log(`payout: ${JSON.stringify(fund.payout).slice(0, 400)}`);
show("Conditions already recorded (strings_attached)", (fund.strings_attached ?? []).map((s) => `${s.text}  <${s.quote?.url ?? "no quote"}>`));
show("Dates already recorded", read("calendar.json").filter((c) => c.fund_ids.includes(id)).map((c) => `${c.date ?? `${c.start} to ${c.end}`} ${c.kind}: ${c.label}`));
show("Amount evidence", read("evidence.json").filter((e) => e.fund_id === id).map((e) => `${e.fields.join("+")}: "${e.quote.text.slice(0, 160)}"`));
show("Engine rules", read("rules.json").filter((r) => r.fund_id === id).map((r) => `${r.id} (${r.effect}): ${r.message}`));
show("Discrepancies", read("discrepancies.json").filter((d) => d.id.includes(id.split("_")[0])).map((d) => `${d.id}: ${d.topic}`));

const logs = readdirSync(join(REPO, "pipeline/funds")).filter((f) => f.endsWith(".sources.md"));
const words = [id, ...fund.name.split(/[^A-Za-z]+/).filter((w) => w.length > 4)].slice(0, 4);
const host = new URL(fund.url).hostname.replace(/^www\./, "");
const lines = logs.flatMap((f) => readFileSync(join(REPO, "pipeline/funds", f), "utf8").split("\n").filter((l) => l.startsWith("|") && (l.includes(host) || words.some((w) => l.includes(w)))).map((l) => `${f}: ${l.slice(0, 400)}`));
show("Pages already logged (sources.md rows that mention this fund or its site)", lines);

const unread = JSON.parse(readFileSync(join(import.meta.dirname, "../results/unread-links.json"), "utf8")).find((r) => r.fund === id);
show("Linked from the fund page and never logged (from unread-links.json; policy_page entries are noisy)", (unread?.unread ?? []).map((u) => `${u.type}: ${u.text || "-"} <${u.href}>`));
