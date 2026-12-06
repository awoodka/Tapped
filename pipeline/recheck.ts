import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CalendarEntry, Discrepancy, Fund, Quote, Rule } from "../schema/types.ts";
import type { Evidence, Resource } from "./lib/author.ts";
import { DATA, ROOT } from "./lib/paths.ts";
import { fetchPage, pageContains, type Page } from "./lib/source.ts";

type Status = "matched" | "changed" | "unreachable" | "browser_only";
interface Result {
  where: string;
  url: string;
  status: Status;
  verified_on: string;
  text: string;
  error?: string;
}

const cached = process.argv.includes("--cached");

// Pages that render only in a browser. Their quotes were checked against a Chrome snapshot, so a plain fetch that misses them is expected, not a change.
const BROWSER_PAGES = join(ROOT, "pipeline", "browser_pages.json");
const browserRead = new Map<string, { read_on: string; snapshot: string }>(existsSync(BROWSER_PAGES) ? JSON.parse(readFileSync(BROWSER_PAGES, "utf8")).map((p: { url: string; read_on: string; snapshot: string }) => [p.url, p]) : []);
const read = <T>(file: string): T[] => JSON.parse(readFileSync(join(DATA, file), "utf8"));

const quotes: { where: string; quote: Quote }[] = [
  ...read<Rule>("rules.json").map((r) => ({ where: `rule ${r.id}`, quote: r.quote })),
  ...read<CalendarEntry>("calendar.json").map((e) => ({ where: `calendar ${e.id}`, quote: e.quote })),
  ...read<Discrepancy>("discrepancies.json").flatMap((d) => d.claims.map((c, i) => ({ where: `discrepancy ${d.id} claim ${i + 1}`, quote: c.quote }))),
  ...read<Evidence>("evidence.json").map((e) => ({ where: `evidence ${e.fund_id} ${e.fields.join("+")}`, quote: e.quote })),
  ...(existsSync(join(DATA, "resources.json")) ? read<Resource>("resources.json").flatMap((r) => r.facts.map((f, i) => ({ where: `resource ${r.id} fact ${i + 1}`, quote: f.quote }))) : []),
  ...read<Fund>("funds.json").flatMap((f) => [
    ...(f.payout?.quote ? [{ where: `fund ${f.id} payout`, quote: f.payout.quote }] : []),
    ...(f.strings_attached ?? []).flatMap((s, i) => (s.quote ? [{ where: `fund ${f.id} strings_attached ${i + 1}`, quote: s.quote }] : [])),
  ]),
];

const pages = new Map<string, Promise<Page>>();
const page = (url: string) => {
  if (!pages.has(url)) pages.set(url, fetchPage(url, { fresh: !cached }));
  return pages.get(url)!;
};

const results: Result[] = [];
for (const { where, quote } of quotes) {
  const base = { where, url: quote.url, verified_on: quote.verified_on, text: quote.text };
  try {
    const found = pageContains(await page(quote.url), quote.text);
    results.push({ ...base, status: found ? "matched" : browserRead.has(quote.url) ? "browser_only" : "changed" });
  } catch (e) {
    results.push({ ...base, status: browserRead.has(quote.url) ? "browser_only" : "unreachable", error: (e as Error).message });
  }
}

const count = (s: Status) => results.filter((r) => r.status === s).length;
const totals = { checked: results.length, matched: count("matched"), changed: count("changed"), unreachable: count("unreachable"), browser_only: count("browser_only") };
const checked_on = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });

if (!cached) writeFileSync(join(DATA, "recheck_report.json"), JSON.stringify({ checked_on, pages: pages.size, totals, results }, null, 2) + "\n");

const MARK: Record<Status, string> = { matched: "ok     ", changed: "CHANGED", unreachable: "NO PAGE", browser_only: "BROWSER" };
const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
for (const r of results) {
  const snippet = r.text.replace(/\s+/g, " ");
  console.log(`${MARK[r.status]}  ${r.where.padEnd(44)} ${host(r.url).padEnd(28)} "${snippet.length > 70 ? snippet.slice(0, 70) + "…" : snippet}"${r.error ? `  (${r.error})` : ""}`);
}
console.log(
  `\nQuote re-check ${cached ? "(cached pages)" : `on ${checked_on}`}: ${totals.checked} quotes on ${pages.size} pages. ${totals.matched} still on the page, ${totals.changed} changed, ${totals.unreachable} unreachable, ${totals.browser_only} on browser-only pages (checked against Chrome snapshots, not rechecked here).${cached ? "" : " Report: data/recheck_report.json"}`,
);
process.exit(totals.changed + totals.unreachable === 0 ? 0 : 1);
