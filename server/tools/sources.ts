import type { Quote } from "../../schema/types.ts";
import type { Dataset } from "../engine/types.ts";

export interface SourceEntry {
  kind: "fund" | "rule" | "calendar" | "office" | "discrepancy";
  id: string;
  title: string;
  text: string;
  quotes: { text: string; url: string; page_title: string; verified_on: string }[];
  url: string;
  verified_on: string | null;
}

export interface SourcesAnswer {
  found: boolean;
  entries: SourceEntry[];
}

const STOP = new Set(
  "a an and are as at be by can could do does for from get go has have how i if in is it its me my of on or our pay so that the their them there these this to us was we what when where which who will with would you your umd student students fund funds funding money".split(
    " ",
  ),
);

const SYNONYMS: string[][] = [
  ["hosting", "server", "servers", "cloud", "aws", "vercel", "domain"],
  ["parts", "hardware", "components", "supplies", "materials", "equipment"],
  ["deadline", "due", "deadlines", "apply", "application", "closes", "close"],
  ["travel", "trip", "flight", "flights", "conference", "lodging", "hotel"],
  ["reimburse", "reimbursement", "reimbursed", "refund", "already", "purchased", "bought"],
  ["prize", "prizes", "award", "awards", "competition", "pitch"],
  ["equity", "stake", "investment", "invest"],
  ["incorporate", "incorporated", "llc", "company", "corporation", "ein"],
  ["visa", "f-1", "f1", "j-1", "international", "isss"],
  ["club", "sga", "organization", "group"],
  ["food", "meals", "catering"],
  ["software", "subscription", "license", "saas"],
];

const synonymIndex = new Map<string, string[]>();
for (const group of SYNONYMS) for (const word of group) synonymIndex.set(word, group);

export function tokens(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9$][a-z0-9$-]*/g) ?? []).filter((t) => !STOP.has(t) && t.length > 1);
}

function expand(words: string[]): Set<string> {
  const out = new Set<string>();
  for (const w of words) {
    out.add(w);
    for (const s of synonymIndex.get(w) ?? []) out.add(s);
  }
  return out;
}

const q = (quote: Quote) => ({ text: quote.text, url: quote.url, page_title: quote.page_title, verified_on: quote.verified_on });

function corpus(ds: Dataset): (SourceEntry & { fund_ids: string[] })[] {
  const fundName = new Map(ds.funds.map((f) => [f.id, f.name]));
  const entries: (SourceEntry & { fund_ids: string[] })[] = [];
  for (const f of ds.funds) {
    const quotes = [f.payout?.quote, ...(f.strings_attached ?? []).map((s) => s.quote)].filter((x): x is Quote => !!x).map(q);
    const parts = [
      f.summary,
      f.amount_max ? `Up to $${f.amount_max} per award${f.amount_min ? `, from $${f.amount_min}` : ""}.` : "",
      f.takes_equity ? "Takes equity." : "Takes no equity.",
      f.status === "listed" ? `Listed only, not judged by Tapped: ${f.listed_reason ?? ""}` : "",
      f.payout ? `Pays by ${f.payout.method}. Needs: ${f.payout.prerequisites.join(", ") || "nothing listed"}.` : "",
      ...(f.strings_attached ?? []).map((s) => s.text),
    ];
    entries.push({ kind: "fund", id: f.id, title: f.name, text: parts.filter(Boolean).join(" "), quotes, url: f.url, verified_on: f.verified_on, fund_ids: [f.id] });
  }
  for (const r of ds.rules) {
    const owner = r.fund_id === "global" ? "All funds" : fundName.get(r.fund_id) ?? r.fund_id;
    entries.push({
      kind: "rule",
      id: r.id,
      title: `${owner}: ${r.message}`,
      text: [r.message, r.fix ? `Fix: ${r.fix}` : "", r.confidence !== "confirmed" ? `Confidence: ${r.confidence}.` : ""].filter(Boolean).join(" "),
      quotes: [q(r.quote)],
      url: r.quote.url,
      verified_on: r.quote.verified_on,
      fund_ids: [r.fund_id],
    });
  }
  for (const c of ds.calendar) {
    const when = c.date ?? [c.start, c.end].filter(Boolean).join(" to ");
    entries.push({ kind: "calendar", id: c.id, title: c.label, text: `${c.label}: ${when}.`, quotes: [q(c.quote)], url: c.quote.url, verified_on: c.quote.verified_on, fund_ids: c.fund_ids });
  }
  for (const o of ds.offices) {
    const names = o.fund_ids.map((id) => fundName.get(id) ?? id).join(", ");
    entries.push({ kind: "office", id: o.id, title: o.name, text: `${o.name} runs ${names}.${o.email ? ` Email ${o.email}.` : ""}`, quotes: [], url: o.url, verified_on: null, fund_ids: o.fund_ids });
  }
  for (const d of ds.discrepancies) {
    entries.push({
      kind: "discrepancy",
      id: d.id,
      title: `Sources disagree: ${d.topic}`,
      text: d.claims.map((c) => c.value).join(" vs "),
      quotes: d.claims.map((c) => q(c.quote)),
      url: d.claims[0].quote.url,
      verified_on: d.claims.map((c) => c.quote.verified_on).sort()[0] ?? null,
      fund_ids: d.fund_id ? [d.fund_id] : [],
    });
  }
  return entries;
}

export function askSources(ds: Dataset, question: string, fundId?: string): SourcesAnswer {
  const wanted = expand(tokens(question));
  const scored = corpus(ds)
    .filter((e) => !fundId || e.fund_ids.includes(fundId))
    .map((e, order) => {
      const words = new Set(tokens(`${e.title} ${e.text} ${e.quotes.map((x) => x.text).join(" ")}`));
      let score = 0;
      for (const w of wanted) if (words.has(w)) score += 1;
      for (const w of tokens(e.title)) if (wanted.has(w)) score += 1;
      return { e, score, order };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 5);
  return { found: scored.length > 0, entries: scored.map(({ e: { fund_ids: _ignored, ...entry } }) => entry) };
}
