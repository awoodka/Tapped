import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CalendarEntry, Discrepancy, Fund, Quote } from "../../../../schema/types.ts";
import type { Fragment, FundExtras } from "../../../../pipeline/lib/author.ts";
import { mentionsDay } from "../../../../pipeline/lib/mentions.ts";
import { fetchPage } from "../../../../pipeline/lib/source.ts";

const HERE = join(import.meta.dirname, "..");
const ROOT = join(HERE, "../../..");
const OUT = join(ROOT, "pipeline/funds/sweep_2026_12_06");
const READ_ON = "2026-12-06";
// Drop 8 (approved by Alex) keeps past dates off listed funds, so a past date stays a condition whose statement says it is past.
const TODAY = "2026-12-06";

interface Fact { field: string; statement: string; quote: { text: string; url: string }; source_dated?: string | null }
interface Proposal { fund_id: string; facts: Fact[]; pages?: { url: string; result: string }[] }
interface Decision { index: number; action: "keep" | "rewrite" | "drop"; statement?: string; merge_as?: "condition" | "calendar"; kind?: CalendarEntry["kind"]; date?: string; label?: string; reason?: string }

const json = <T>(p: string): T => JSON.parse(readFileSync(p, "utf8"));
// Read the hand-written fragments, not data/, so a rerun doesn't count this script's own output as already held.
const FUNDS_DIR = join(ROOT, "pipeline/funds");
const handWritten: Fragment[] = await Promise.all(readdirSync(FUNDS_DIR).filter((f) => f.endsWith(".ts") && !f.startsWith("sweep_")).sort().map((f) => import(join(FUNDS_DIR, f)).then((m) => m.default)));
const funds: Fund[] = handWritten.flatMap((f) => f.funds ?? []);
const fundById = new Map(funds.map((f) => [f.id, f]));
const existingCalendar: CalendarEntry[] = handWritten.flatMap((f) => f.calendar ?? []);
const norm = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();
const heldQuotes = new Set(funds.flatMap((f) => (f.strings_attached ?? []).map((s) => (s.quote ? norm(s.quote.text) : ""))));

// Pages read in Chrome because a plain fetch gets nothing: their title and text come from the saved snapshot.
interface Snapshot { url: string; final_url?: string; title: string; read_on: string; via: string; file: string }
const SNAPSHOTS = join(HERE, "snapshots");
const snapshots: Snapshot[] = existsSync(SNAPSHOTS) ? readdirSync(SNAPSHOTS).filter((f) => f.endsWith(".txt")).sort().map((file) => {
  const head = readFileSync(join(SNAPSHOTS, file), "utf8").split("\n---\n")[0];
  const meta = Object.fromEntries(head.split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
  return { url: meta.url, final_url: meta.final_url, title: meta.title, read_on: meta.read_on, via: meta.via, file };
}) : [];
const snapshotByUrl = new Map(snapshots.flatMap((s) => [[s.url, s], ...(s.final_url ? [[s.final_url, s] as const] : [])]));

const titles = new Map<string, string>(snapshots.map((s) => [s.url, s.title || s.url]));
async function quote(text: string, url: string): Promise<Quote> {
  if (!titles.has(url)) titles.set(url, (await fetchPage(url)).title || url);
  return { text, url, page_title: titles.get(url)!, verified_on: READ_ON };
}

type FactRef = [set: string, index: number];
interface Conflicts {
  discrepancies: { id: string; fund_id: string; topic: string; replaces: [string, number, string?][]; claims: { value: string; fact?: FactRef; quote?: { text: string; url: string } }[] }[];
  restate: { set: string; fund_id: string; index: number; statement: string }[];
}
const conflicts = json<Conflicts>(join(HERE, "conflicts.json"));
const key = (set: string, fund: string, index: number) => `${set}|${fund}|${index}`;
const override = new Map<string, string | null>();
for (const d of conflicts.discrepancies) for (const [set, index, restated] of d.replaces) override.set(key(set, d.fund_id, index), restated ?? null);
for (const r of conflicts.restate) override.set(key(r.set, r.fund_id, r.index), r.statement);
const overridden = new Set<string>();
const proposalCache = new Map<string, Proposal>();
const proposalOf = (set: string, fund: string) => proposalCache.get(key(set, fund, 0)) ?? (proposalCache.set(key(set, fund, 0), json<Proposal>(join(HERE, set, `${fund}.json`))), proposalCache.get(key(set, fund, 0))!);

const extras: FundExtras[] = [];
const calendar: CalendarEntry[] = [];
const used = new Map<string, { fund: string; conditions: number; dates: number; claims: number }>();
const blocked: { fund: string; url: string; result: string }[] = [];
const counts = { kept: 0, rewritten: 0, dropped: 0, already_held: 0, calendar: 0, dates_as_conditions: 0, moved_to_discrepancies: 0, restated: 0 };
const discrepancies: Discrepancy[] = [];

const SETS = [["proposals", "reviews"], ["proposals-gaps", "reviews-gaps"], ["proposals-chrome", "reviews-chrome"]] as const;
const reviewed = SETS.filter(([, r]) => existsSync(join(HERE, r))).flatMap(([p, r]) => readdirSync(join(HERE, r)).filter((f) => f.endsWith(".json")).sort().map((file) => ({ file, p, r })));
const extrasByFund = new Map<string, FundExtras>();

for (const { file, p: pdir, r: rdir } of reviewed) {
  const review = json<{ fund_id: string; decisions: Decision[] }>(join(HERE, rdir, file));
  const proposal = json<Proposal>(join(HERE, pdir, file));
  const fund = fundById.get(review.fund_id);
  if (!fund) throw new Error(`review for unknown fund ${review.fund_id}`);
  for (const p of proposal.pages ?? []) if (/^blocked/i.test(p.result)) blocked.push({ fund: fund.id, url: p.url, result: p.result });

  const strings: FundExtras["strings_attached"] = [];
  for (const d of [...review.decisions].sort((a, b) => a.index - b.index)) {
    if (d.action === "drop") { counts.dropped++; continue; }
    const fact = proposal.facts[d.index];
    const k = key(pdir, fund.id, d.index);
    if (override.has(k)) {
      overridden.add(k);
      const restated = override.get(k);
      if (restated === null) { counts.moved_to_discrepancies++; continue; }
      d.statement = restated;
      counts.restated++;
    }
    if (heldQuotes.has(norm(fact.quote.text))) { counts.already_held++; continue; }
    heldQuotes.add(norm(fact.quote.text));
    counts[d.action === "keep" ? "kept" : "rewritten"]++;
    const q = await quote(fact.quote.text, fact.quote.url);
    const log = used.get(q.url) ?? { fund: fund.id, conditions: 0, dates: 0, claims: 0 };
    used.set(q.url, log);

    const dated = d.merge_as === "calendar" && d.kind && d.date && d.date >= TODAY && mentionsDay(fact.quote.text, d.date);
    const duplicateDate = dated && existingCalendar.some((c) => c.fund_ids.includes(fund.id) && c.kind === d.kind && c.date === d.date);
    if (dated && fund.status === "listed" && !duplicateDate) {
      calendar.push({ id: `sweep_${fund.id}_${d.kind}_${d.date!.replaceAll("-", "_")}`, fund_ids: [fund.id], kind: d.kind!, label: d.label!, date: d.date!, quote: q });
      counts.calendar++;
      log.dates++;
      continue;
    }
    if (d.merge_as === "calendar") counts.dates_as_conditions++;
    if (duplicateDate) continue;
    strings.push({ text: d.statement!, quote: q });
    log.conditions++;
  }
  if (strings.length) {
    const x = extrasByFund.get(fund.id) ?? { fund_id: fund.id, strings_attached: [] };
    x.strings_attached.push(...strings);
    if (!extrasByFund.has(fund.id)) { extrasByFund.set(fund.id, x); extras.push(x); }
  }
}

for (const k of override.keys()) if (!overridden.has(k)) throw new Error(`conflicts.json names ${k}, which no review keeps`);
for (const d of conflicts.discrepancies) {
  const claims: Discrepancy["claims"] = [];
  for (const c of d.claims) {
    const src = c.quote ?? proposalOf(c.fact![0], d.fund_id).facts[c.fact![1]].quote;
    const q = await quote(src.text, src.url);
    const log = used.get(q.url) ?? { fund: d.fund_id, conditions: 0, dates: 0, claims: 0 };
    used.set(q.url, log);
    log.claims++;
    claims.push({ value: c.value, quote: q });
  }
  discrepancies.push({ id: d.id, topic: d.topic, fund_id: d.fund_id, claims });
}

const ids = new Set<string>();
for (const c of calendar) { if (ids.has(c.id)) throw new Error(`duplicate calendar id ${c.id}`); ids.add(c.id); }

writeFileSync(`${OUT}.json`, JSON.stringify({ extras, calendar, discrepancies }, null, 2) + "\n");
const browserPages = [...used.keys()].filter((url) => snapshotByUrl.has(url)).sort().map((url) => {
  const s = snapshotByUrl.get(url)!;
  return { url, read_on: s.read_on, via: s.via, snapshot: `docs/evidence/hidden-facts-2026-12-06/snapshots/${s.file}` };
});
writeFileSync(join(ROOT, "pipeline/browser_pages.json"), JSON.stringify(browserPages, null, 2) + "\n");
writeFileSync(`${OUT}.ts`, `import { readFileSync } from "node:fs";
import type { Fragment } from "../lib/author.ts";

// Generated by docs/evidence/hidden-facts-2026-12-06/scripts/merge.ts from the reviewed sweep. Edit the reviews, not this file.
const fragment: Fragment = JSON.parse(readFileSync(new URL("./sweep_2026_12_06.json", import.meta.url), "utf8"));
export default fragment;
`);

const esc = (s: string) => s.replace(/\|/g, "\\|");
const rows = [...used.entries()].filter(([, u]) => u.conditions + u.dates + u.claims > 0).sort((a, b) => a[1].fund.localeCompare(b[1].fund) || a[0].localeCompare(b[0])).map(([url, u]) => `| ${READ_ON} | [${esc(titles.get(url)!)}](${url})${snapshotByUrl.has(url) ? " (read in Chrome; snapshot in the evidence folder)" : ""} | ${u.fund}: ${u.conditions} condition${u.conditions === 1 ? "" : "s"}${u.dates ? `, ${u.dates} date${u.dates === 1 ? "" : "s"}` : ""}${u.claims ? `, ${u.claims} conflict claim${u.claims === 1 ? "" : "s"}` : ""} | Read with \`pipeline/read\` by the hidden-facts sweep; each statement reviewed against its quote. |`);
const blockedRows = blocked.map((b) => `| ${READ_ON} | ${b.url} | ${b.fund}: nothing | BLOCKED: ${esc(b.result.replace(/^blocked:?\s*/i, ""))} |`);
writeFileSync(`${OUT}.sources.md`, `# Hidden-facts sweep, 2026-12-06

Conditions and dates for funds defined in other fragments, from the sweep in \`docs/evidence/hidden-facts-2026-12-06/\`. Agents proposed each fact with a quote copied from \`pipeline/read\` output; \`verify-proposals.ts\` found every quote on its live page; a second model reviewed each statement against its quote (\`reviews/\`); \`scripts/merge.ts\` generated \`sweep_2026_12_06.json\` from the kept facts. Dates on the four funds the engine judges go in as conditions, not calendar entries, so no verdict changes. Statements that named two disagreeing official sources become discrepancies with one quote per side (\`conflicts.json\`).

| Date read | Page | What it gave | Notes |
| --- | --- | --- | --- |
${[...rows, ...blockedRows].join("\n")}
`);

console.log(JSON.stringify({ ...counts, discrepancies: discrepancies.length, funds_with_new_conditions: extras.length, conditions: extras.reduce((n, x) => n + x.strings_attached.length, 0), pages: used.size, blocked: blocked.length }));
