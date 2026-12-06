import { readFileSync, existsSync } from "node:fs";
const S = new URL(".", import.meta.url).pathname.replace(/\/$/, "");
const REPO = new URL("../../..", import.meta.url).pathname.replace(/\/$/, "");
const { fetchPage, pageContains } = await import(`${REPO}/pipeline/lib/source.ts`);
const keymap: Record<string, string> = JSON.parse(readFileSync(`${S}/keymap.json`, "utf8"));
const load = (n: string) => JSON.parse(readFileSync(`${REPO}/data/${n}.json`, "utf8"));
const funds = load("funds"), cal = load("calendar"), disc = load("discrepancies");
const outs = [1, 2, 3, 4, 5].filter((k) => existsSync(`${S}/out-${k}.json`)).flatMap((k) => JSON.parse(readFileSync(`${S}/out-${k}.json`, "utf8")));

let quotes = 0, verbatim = 0, uncached = 0;
const check = async (q?: string, url?: string) => {
  if (!q || !url || q === "not stated") return "-";
  quotes++;
  try { const p = await fetchPage(url); if (pageContains(p, q)) { verbatim++; return "verbatim"; } return "NOT ON CACHED PAGE"; }
  catch { uncached++; return "page not cached"; }
};

const rows: string[] = [];
for (const r of outs) {
  const id = keymap[r.key];
  const f = funds.find((x: any) => x.id === id);
  const dates = cal.filter((c: any) => c.fund_ids.includes(id)).map((c: any) => c.date ?? c.end).filter((d: string) => d >= "2026-12-05").sort();
  const amt = r.amount ?? {};
  const amountAgree = (amt.max ?? null) === (f.amount_max ?? null) && ((amt.min ?? null) === (f.amount_min ?? null) || amt.min == null || f.amount_min == null);
  const dl = r.next_deadline?.value;
  const deadlineAgree = dl === "not stated" ? (dates.length ? "they found none" : "both none") : dates.includes(dl) ? "agree" : `DIFFER (ours ${dates[0] ?? "none"})`;
  const eq = r.takes_equity?.value;
  const equityAgree = eq === "not stated" ? "not stated" : (eq === "yes") === f.takes_equity ? "agree" : "DIFFER";
  const theirConflicts = (r.conflicts ?? []).map((c: any) => c.topic);
  const ourConflicts = disc.filter((d: any) => d.fund_id === id).map((d: any) => d.topic);
  const qa = await check(r.amount?.quote, r.amount?.url);
  const qd = await check(r.next_deadline?.quote, r.next_deadline?.url);
  rows.push([
    `## ${id}`,
    `  open now: ${r.open_now?.value}  | ours: ${f.listed_reason ?? "(judged fund)"}`,
    `  amount: theirs ${amt.min ?? "-"}..${amt.max ?? "-"} ${amt.per ?? ""} | ours ${f.amount_min ?? "-"}..${f.amount_max ?? "-"} | ${amountAgree ? "agree" : "DIFFER"} | quote ${qa}`,
    `  next deadline: theirs ${dl} | ${deadlineAgree} | quote ${qd}`,
    `  equity: theirs ${eq} | ours ${f.takes_equity} | ${equityAgree}`,
    `  conflicts: theirs [${theirConflicts.join("; ")}] | ours [${ourConflicts.join("; ")}]`,
  ].join("\n"));
}
console.log(rows.join("\n"));
console.log(`\n${outs.length} funds read. Quotes checked against our cached pages: ${quotes}, verbatim ${verbatim}, page not cached ${uncached}.`);
