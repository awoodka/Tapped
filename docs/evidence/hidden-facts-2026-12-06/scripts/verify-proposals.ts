import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fetchPage, pageContains, type Page } from "../../../../pipeline/lib/source.ts";

const FIELDS = ["who_can_apply", "amount", "typical_award", "dates", "pays_for", "wont_pay_for", "lead_time", "how_money_arrives", "tax", "how_to_apply", "selection", "obligations", "contact"];
const DATE_KINDS = ["window_opens", "deadline", "cutoff", "decision", "program_start", "program_end", "money_arrives"];
const dir = join(import.meta.dirname, "../proposals");
const only = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith(".json") && (!only.length || only.includes(f.replace(/\.json$/, ""))));

const pages = new Map<string, Promise<Page>>();
const page = (url: string) => { if (!pages.has(url)) pages.set(url, fetchPage(url, { fresh: true })); return pages.get(url)!; };

let bad = 0, good = 0;
for (const file of files) {
  const p = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const problems: string[] = [];
  if (p.fund_id !== file.replace(/\.json$/, "")) problems.push(`fund_id ${p.fund_id} does not match the file name`);
  for (const [i, f] of (p.facts ?? []).entries()) {
    const where = `fact ${i + 1} (${f.field})`;
    if (!FIELDS.includes(f.field)) problems.push(`${where}: unknown field`);
    if (!f.statement || !f.quote?.text || !f.quote?.url) { problems.push(`${where}: needs statement, quote.text and quote.url`); continue; }
    if (/…|\.\.\./.test(f.quote.text)) problems.push(`${where}: quote has an ellipsis`);
    if (f.field === "dates") {
      if (!/^\d{4}-\d\d-\d\d$/.test(f.date ?? "") || !DATE_KINDS.includes(f.date_kind)) problems.push(`${where}: dates need date YYYY-MM-DD and a date_kind`);
      else if (!f.quote.text.includes(f.date.slice(0, 4))) problems.push(`${where}: the quote does not state the year ${f.date.slice(0, 4)}`);
    }
    try {
      if (pageContains(await page(f.quote.url), f.quote.text)) good++;
      else problems.push(`${where}: quote not found on ${f.quote.url}`);
    } catch (e) { problems.push(`${where}: page unreadable (${(e as Error).message})`); }
  }
  for (const s of p.silent ?? []) if (!FIELDS.includes(s.field) || !s.checked?.length) problems.push(`silent ${s.field}: needs a known field and the URLs checked`);
  bad += problems.length;
  console.log(`${problems.length ? "FAIL" : "ok  "}  ${file}  ${(p.facts ?? []).length} facts, ${(p.silent ?? []).length} silent fields, ${(p.pages ?? []).length} pages${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
console.log(`\n${good} quotes verified on the live page, ${bad} problems.`);
process.exit(bad ? 1 : 0);
