import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const REPO = process.argv[2] ?? new URL("../../../../", import.meta.url).pathname;
const OUT = process.argv[3] ?? new URL("../results/unread-links.json", import.meta.url).pathname;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const funds = JSON.parse(readFileSync(join(REPO, "data/funds.json"), "utf8"));
const offices = JSON.parse(readFileSync(join(REPO, "data/offices.json"), "utf8"));

const norm = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/#.*$/, "").replace(/\/$/, "").toLowerCase();
const logs = readdirSync(join(REPO, "pipeline/funds")).filter((f) => f.endsWith(".sources.md")).map((f) => readFileSync(join(REPO, "pipeline/funds", f), "utf8")).join("\n");
const logged = new Set((logs.match(/https?:\/\/[^\s)|>`"']+/g) ?? []).map(norm));

const DOC = /\.(pdf|docx?|xlsx?|pptx?)($|\?)|docs\.google\.com|drive\.google\.com|forms\.gle|\/forms\/d\//i;
const POLICY = /faq|guideline|polic|manual|handbook|eligib|apply|application|deadline|criteria|rules|terms|finance|budget|reimburs|procedure|checklist|timeline|requirement|how-to|process|award|grant|fund/i;
const SKIP = /\.(png|jpe?g|gif|svg|css|js|ico|woff2?)($|\?)|mailto:|tel:|javascript:|facebook|instagram|twitter|x\.com|linkedin|youtube|tiktok|calendar\.google|maps\.google|\/(news|events?|people|staff|directory|giving|give|donate|search|login|cas)\b/i;

async function links(url) {
  const res = await fetch(url, { headers: { "user-agent": UA }, redirect: "follow", signal: AbortSignal.timeout(25_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (!/html/i.test(res.headers.get("content-type") ?? "")) return { final: res.url, out: [] };
  const html = await res.text();
  const out = [];
  for (const m of html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let href;
    try { href = new URL(m[1].replace(/&amp;/g, "&"), res.url).href; } catch { continue; }
    if (!/^https?:/.test(href) || SKIP.test(href)) continue;
    const text = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 90);
    out.push({ href, text });
  }
  return { final: res.url, out };
}

const results = [];
const queue = funds.map((f) => f);
async function worker() {
  for (let f; (f = queue.shift()); ) {
    const seeds = [f.url];
    const site = new URL(f.url).hostname.replace(/^www\./, "");
    const found = new Map();
    let error = null;
    for (const s of seeds) {
      try {
        const { out } = await links(s);
        for (const { href, text } of out) {
          const sameSite = new URL(href).hostname.replace(/^www\./, "").endsWith(site.split(".").slice(-2).join("."));
          const isDoc = DOC.test(href);
          const isPolicy = sameSite && POLICY.test(href + " " + text) && norm(href) !== norm(f.url);
          if (!isDoc && !isPolicy) continue;
          if (logged.has(norm(href))) continue;
          found.set(norm(href), { href, text, type: isDoc ? "document" : "policy_page" });
        }
      } catch (e) { error = e.message; }
    }
    results.push({ fund: f.id, status: f.status, url: f.url, error, unread: [...found.values()] });
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
results.sort((a, b) => b.unread.length - a.unread.length);
writeFileSync(OUT, JSON.stringify(results, null, 2));
const docs = results.flatMap((r) => r.unread.filter((u) => u.type === "document"));
const pages = results.flatMap((r) => r.unread.filter((u) => u.type === "policy_page"));
console.log(`${funds.length} fund pages crawled one link deep. ${results.filter((r) => r.error).length} could not be read.`);
console.log(`Unread and unlogged: ${docs.length} documents (PDF, Google Doc, form) and ${pages.length} policy-looking pages, across ${results.filter((r) => r.unread.length).length} funds.`);
for (const r of results.filter((r) => r.unread.length || r.error)) console.log(`${String(r.unread.length).padStart(3)}  ${r.fund}${r.error ? `  (page error: ${r.error})` : ""}`);
