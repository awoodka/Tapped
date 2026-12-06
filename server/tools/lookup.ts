import { z } from "zod";
import type { CalendarEntry, Discrepancy, Fund, Level, Office, Quote, Rule } from "../../schema/types.ts";
import type { AmountEvidence, Dataset } from "../engine/types.ts";
import { isOutside, isUmd } from "../engine/plan.ts";

// The index text stays under 8,192 bytes by cutting the longest summaries.
const INDEX_BYTE_LIMIT = 8192;

const LEVEL_ORDER: Level[] = ["umd", "state", "federal", "external"];
const LEVEL_LABEL: Record<Level, string> = { umd: "UMD", state: "Maryland", federal: "Federal", external: "External" };

export interface IndexEntry {
  id: string;
  name: string;
  level: string;
  kind: string;
  amount: string;
  status: string;
  summary: string;
}

export interface FundRecord {
  fund: Fund;
  rules: Rule[];
  calendar: CalendarEntry[];
  office: Office | null;
  discrepancies: Discrepancy[];
  amount_sources: AmountEvidence[];
}

export type LookupData =
  | { mode: "index"; index: IndexEntry[] }
  | { mode: "records"; records: FundRecord[]; global_rules: Rule[] };

export const sortedFunds = (ds: Dataset): Fund[] =>
  [...ds.funds].sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

export const fundIdEnum = (ds: Dataset) => z.enum([...ds.funds.map((f) => f.id)].sort() as [string, ...string[]]);

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function amountText({ amount_min: lo, amount_max: hi }: Fund): string {
  if (lo !== undefined && hi !== undefined) return lo === hi ? usd(lo) : `${usd(lo)} to ${usd(hi)}`;
  if (hi !== undefined) return `up to ${usd(hi)}`;
  if (lo !== undefined) return `from ${usd(lo)}`;
  return "amount not stated";
}

const statusText = (f: Fund) => (f.status === "listed" ? "listed only" : isUmd(f) ? "judged by Tapped" : isOutside(f) ? "judged if outside on" : "rules on file, not judged");

const kindText = (f: Fund) => f.kind.replace(/_/g, " ");

const bytes = (s: string) => Buffer.byteLength(s);

function cutToBytes(text: string, max: number): string {
  if (bytes(text) <= max) return text;
  const words = text.split(" ");
  while (words.length > 1 && bytes(`${words.join(" ")}…`) > max) words.pop();
  return `${words.join(" ")}…`;
}

// No spaces around the bars: on 46 funds that leaves 12 more bytes per line for summaries.
const indexLine = (e: IndexEntry) => [e.id, e.name, e.level, e.kind, e.amount, e.status, e.summary].join("|");

const INDEX_HEADER =
  "Tapped fund index. One line per fund: id|name|level|kind|amount|status|summary. 'judged by Tapped': plan_funding applies the rules; 'judged if outside on': outside UMD, judged only when the user turns outside funds on; 'rules on file, not judged': a prize or stipend, never judged; 'listed only': no rules. Call lookup_funds again with fund_ids (up to 5) for full records.";

function buildIndex(ds: Dataset): IndexEntry[] {
  const entries = sortedFunds(ds).map((f) => ({ id: f.id, name: f.name, level: LEVEL_LABEL[f.level], kind: kindText(f), amount: amountText(f), status: statusText(f), summary: f.summary }));
  const fixed = entries.reduce((n, e) => n + bytes(indexLine({ ...e, summary: "" })) + 1, bytes(INDEX_HEADER) + 1);
  const room = INDEX_BYTE_LIMIT - 1 - fixed;
  const used = (cap: number) => entries.reduce((n, e) => n + Math.min(bytes(e.summary), cap), 0);
  let cap = Math.max(...entries.map((e) => bytes(e.summary)));
  while (cap > 24 && used(cap) > room) cap -= 1;
  return entries.map((e) => ({ ...e, summary: cutToBytes(e.summary, cap) }));
}

const source = (q: Quote) => `"${q.text}" (${q.page_title}, ${q.url}, verified ${q.verified_on})`;

function recordFor(ds: Dataset, fund: Fund): FundRecord {
  return {
    fund,
    rules: ds.rules.filter((r) => r.fund_id === fund.id),
    calendar: ds.calendar.filter((c) => c.fund_ids.includes(fund.id)),
    office: ds.offices.find((o) => o.id === fund.office_id) ?? null,
    discrepancies: ds.discrepancies.filter((d) => d.fund_id === fund.id),
    amount_sources: ds.evidence.filter((e) => e.fund_id === fund.id && e.fields.some((k) => fund[k] !== undefined)),
  };
}

function ruleText(r: Rule): string {
  return `- ${r.id} [${r.effect}, ${r.confidence}]: ${r.message}${r.fix ? ` Fix: ${r.fix}` : ""}\n  Source: ${source(r.quote)}`;
}

function amountSourceText(e: AmountEvidence, split: boolean): string {
  const which = !split || e.fields.length === 2 ? "" : e.fields[0] === "amount_min" ? " (lowest)" : " (highest)";
  return `Amount source${which}: ${source(e.quote)}`;
}

function recordText({ fund: f, rules, calendar, office, discrepancies, amount_sources }: FundRecord): string {
  const lines = [
    `FUND ${f.id}: ${f.name}`,
    `URL: ${f.url}`,
    `Level: ${LEVEL_LABEL[f.level]}. Kind: ${kindText(f)}. Status: ${statusText(f)}. Amount: ${amountText(f)}. Takes equity: ${f.takes_equity ? "yes" : "no"}. Verified on ${f.verified_on}.`,
    ...amount_sources.map((e) => amountSourceText(e, amount_sources.length > 1)),
    `Summary: ${f.summary}`,
  ];
  if (f.listed_reason) lines.push(`Why it is only listed: ${f.listed_reason}`);
  lines.push(office ? `Office: ${office.name}. Email: ${office.email ?? "none on file"}. ${office.url}` : "Office: none on file.");
  for (const d of discrepancies) {
    lines.push(`Sources disagree: ${d.topic}`, ...d.claims.map((c) => `- ${c.value}\n  Source: ${source(c.quote)}`));
  }
  if (f.payout) {
    const lag = f.payout.lag_days_min !== undefined || f.payout.lag_days_max !== undefined ? ` Pays ${[f.payout.lag_days_min, f.payout.lag_days_max].filter((d) => d !== undefined).join(" to ")} days after approval.` : "";
    lines.push(`Payout: ${f.payout.method.replace(/\.$/, "")}. Needs: ${f.payout.prerequisites.join("; ") || "nothing listed"}.${lag}${f.payout.quote ? `\n  Source: ${source(f.payout.quote)}` : ""}`);
  }
  if (f.strings_attached?.length) {
    lines.push("Strings attached:", ...f.strings_attached.map((s) => `- ${s.text}${s.quote ? `\n  Source: ${source(s.quote)}` : ""}`));
  }
  lines.push(rules.length ? `Rules (${rules.length}):` : "Rules: none. Tapped has no rule for this fund, so plan_funding does not judge it.", ...rules.map(ruleText));
  if (calendar.length) {
    lines.push("Calendar:", ...calendar.map((c) => `- ${c.label} (${c.kind}): ${c.date ?? [c.start, c.end].filter(Boolean).join(" to ")}.\n  Source: ${source(c.quote)}`));
  }
  return lines.join("\n");
}

export function lookupFunds(ds: Dataset, ids: readonly string[] | undefined): { text: string; data: LookupData } {
  if (!ids?.length) {
    const index = buildIndex(ds);
    return { text: [INDEX_HEADER, ...index.map(indexLine)].join("\n"), data: { mode: "index", index } };
  }
  const records = [...new Set(ids)].map((id) => {
    const fund = ds.funds.find((f) => f.id === id);
    if (!fund) throw new Error(`Unknown fund id "${id}". Call lookup_funds with no fund_ids for the index.`);
    return recordFor(ds, fund);
  });
  const global_rules = ds.rules.filter((r) => r.fund_id === "global");
  const text = [
    `Records for ${records.length} fund${records.length === 1 ? "" : "s"}, from Tapped's dated, quoted sources. Quote them and give each fact's verified date. A fact missing here is one Tapped didn't record, not one the source leaves out: say Tapped's records don't include it and give the fund's URL. Never say the page or program is silent on it or doesn't allow it.`,
    ...records.map(recordText),
    ...(global_rules.length ? [`TAX AND VISA NOTES FOR ANY FUND. Mention one only if the user's situation matches it, such as a prize paid to the student or an F-1 student working on their own startup:\n${global_rules.map(ruleText).join("\n")}`] : []),
  ].join("\n\n");
  return { text, data: { mode: "records", records, global_rules } };
}

const anyObject = z.looseObject({});

// Loose on purpose: the SDK checks structuredContent against this on every call, so a field added to a record must not fail the tool.
export const lookupOutputSchema = z.looseObject({
  mode: z.enum(["index", "records"]),
  index: z
    .array(z.looseObject({ id: z.string(), name: z.string(), level: z.string(), kind: z.string(), amount: z.string(), status: z.string(), summary: z.string() }))
    .optional(),
  records: z
    .array(
      z.looseObject({
        fund: z.looseObject({ id: z.string(), name: z.string(), url: z.string(), level: z.string(), status: z.string() }),
        rules: z.array(anyObject),
        calendar: z.array(anyObject),
        office: anyObject.nullable(),
        discrepancies: z.array(anyObject),
      }),
    )
    .optional(),
  global_rules: z.array(anyObject).optional(),
});
