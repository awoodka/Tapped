import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Discrepancy, Quote } from "../../../../schema/types.ts";
import type { Fragment, Resolution, ResolutionPolicy, Resource } from "../../../../pipeline/lib/author.ts";
import { fetchPage } from "../../../../pipeline/lib/source.ts";

const HERE = join(import.meta.dirname, "..");
const ROOT = join(HERE, "../../..");
const FUNDS_DIR = join(ROOT, "pipeline/funds");
const OUT = join(FUNDS_DIR, "one_truth");
const READ_ON = "2026-12-06";

interface ResolutionFile {
  discrepancy_id: string;
  truth: string;
  winner: { claim?: number; quote?: { text: string; url: string } };
  policy: ResolutionPolicy;
  why: string;
  overruled: { claim?: number; why: string }[];
}
interface ResourceFile extends Omit<Resource, "facts"> {
  facts: { text: string; quote: { text: string; url: string } }[];
  pages?: { url: string; result: string }[];
}

const json = <T>(p: string): T => JSON.parse(readFileSync(p, "utf8"));
const files = (dir: string) => (existsSync(join(HERE, dir)) ? readdirSync(join(HERE, dir)).filter((f) => f.endsWith(".json")).sort() : []);

const others: Fragment[] = await Promise.all(readdirSync(FUNDS_DIR).filter((f) => f.endsWith(".ts") && f !== "one_truth.ts").sort().map((f) => import(join(FUNDS_DIR, f)).then((m) => m.default)));
const discrepancyById = new Map<string, Discrepancy>(others.flatMap((f) => f.discrepancies ?? []).map((d) => [d.id, d]));

const titles = new Map<string, string>();
const newPages = new Map<string, string>();
async function quote(text: string, url: string, use: string): Promise<Quote> {
  if (!titles.has(url)) titles.set(url, (await fetchPage(url)).title || url);
  newPages.set(url, newPages.has(url) ? `${newPages.get(url)}; ${use}` : use);
  return { text, url, page_title: titles.get(url)!, verified_on: READ_ON };
}

// The data agent's review of the resolution files: a truth reworded to say only what its quote says, a second quoted
// condition when the truth rests on two claims, or where Tapped already states the truth.
type QuoteRef = { claim: number } | { quote: { text: string; url: string } };
interface ResolutionReview { truth?: string; winner?: QuoteRef; also?: ({ text: string } & QuoteRef)[]; stated_in?: string; note?: string }
const resolutionReview = json<Record<string, ResolutionReview>>(join(HERE, "resolutions-review.json"));
const resolutions: Resolution[] = [];
const skipped: string[] = [];
for (const file of files("resolutions")) {
  const r = json<ResolutionFile>(join(HERE, "resolutions", file));
  const d = discrepancyById.get(r.discrepancy_id);
  if (!d) { skipped.push(`${r.discrepancy_id} (no discrepancy with this id; applied by hand as a data change)`); continue; }
  const rv = resolutionReview[d.id] ?? {};
  const resolveRef = (ref: QuoteRef) => ("claim" in ref ? d.claims[ref.claim].quote : quote(ref.quote.text, ref.quote.url, `resolution ${d.id}`));
  const winnerRef: QuoteRef = rv.winner ?? (Number.isInteger(r.winner.claim) ? { claim: r.winner.claim! } : { quote: r.winner.quote! });
  const used = new Set([winnerRef, ...(rv.also ?? [])].flatMap((x) => ("claim" in x ? [x.claim] : [])));
  const overruled = r.overruled.filter((o) => Number.isInteger(o.claim) && !used.has(o.claim!)).map((o) => ({ value: d.claims[o.claim!].value, quote: d.claims[o.claim!].quote, why: o.why }));
  const also = [];
  for (const a of rv.also ?? []) also.push({ text: a.text, quote: await resolveRef(a) });
  resolutions.push({ discrepancy_id: d.id, truth: rv.truth ?? r.truth, quote: await resolveRef(winnerRef), policy: r.policy, why: r.why, overruled, ...(also.length ? { also } : {}), ...(rv.stated_in ? { stated_in: rv.stated_in } : {}) });
}
for (const id of Object.keys(resolutionReview)) if (id !== "_about" && !resolutions.some((r) => r.discrepancy_id === id)) throw new Error(`resolutions-review.json names ${id}, which has no resolution`);

// The data agent reviews every resource file: resources-review.json drops a resource, rewrites its summary or a fact
// whose text says more than its quote, drops a fact, or adds one. A resource the review doesn't mention is refused.
type FactEdit = { text: string } | `drop: ${string}`;
interface ResourceReview { keep?: string; drop?: string; summary?: string; facts?: Record<string, FactEdit>; add?: ResourceFile["facts"] }
const review = json<Record<string, ResourceReview>>(join(HERE, "resources-review.json"));
const resources: Resource[] = [];
const droppedResources: string[] = [];
for (const file of files("resources")) {
  const r = json<ResourceFile>(join(HERE, "resources", file));
  const rv = review[r.id];
  if (!rv) throw new Error(`resource ${r.id} has no entry in resources-review.json`);
  if (rv.drop) { droppedResources.push(r.id); continue; }
  for (const i of Object.keys(rv.facts ?? {})) if (!r.facts[Number(i)]) throw new Error(`review of ${r.id} names fact ${i}, which does not exist`);
  const facts = [];
  for (const [i, f] of [...r.facts.entries(), ...(rv.add ?? []).map((a, j) => [r.facts.length + j, a] as const)]) {
    const edit = rv.facts?.[String(i)];
    if (typeof edit === "string") continue;
    facts.push({ text: edit?.text ?? f.text, quote: await quote(f.quote.text, f.quote.url, `resource ${r.id}`) });
  }
  resources.push({ id: r.id, name: r.name, office: r.office, categories: r.categories, price: r.price, summary: rv.summary ?? r.summary, facts, url: r.url });
}
for (const id of Object.keys(review)) if (id !== "_about" && !resources.some((r) => r.id === id) && !droppedResources.includes(id)) throw new Error(`resources-review.json names ${id}, which has no resource file`);

writeFileSync(`${OUT}.json`, JSON.stringify({ resolutions, resources } satisfies Fragment, null, 2) + "\n");
writeFileSync(`${OUT}.ts`, `import { readFileSync } from "node:fs";
import type { Fragment } from "../lib/author.ts";

// Generated by docs/evidence/one-truth-2026-12-06/scripts/apply.ts. Edit the resolution and resource files there, not this one.
const fragment: Fragment = JSON.parse(readFileSync(new URL("./one_truth.json", import.meta.url), "utf8"));
export default fragment;
`);
const esc = (s: string) => s.replace(/\|/g, "\\|");
writeFileSync(`${OUT}.sources.md`, `# One truth and campus resources, 2026-12-06

Conflicts between official sources settled into one answer, per Alex: "I need there to be one truth for the resources." Each resolution follows \`docs/evidence/one-truth-2026-12-06/scripts/RESOLVE.md\` and is generated from \`resolutions/\` by \`scripts/apply.ts\`. Campus resources come from \`resources/\`, each fact quoted from its official page.

| Date read | Page | What it gave | Notes |
| --- | --- | --- | --- |
${[...newPages.entries()].map(([url, use]) => `| ${READ_ON} | [${esc(titles.get(url)!)}](${url}) | ${esc(use)} | Read with \`pipeline/read\`. |`).join("\n")}
`);
console.log(JSON.stringify({ resolutions: resolutions.length, resources: resources.length, dropped_resources: droppedResources, facts: resources.reduce((n, r) => n + r.facts.length, 0), new_pages: newPages.size, skipped }));
