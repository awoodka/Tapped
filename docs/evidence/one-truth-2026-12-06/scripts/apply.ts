import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Discrepancy, Quote } from "../../../../schema/types.ts";
import type { Fragment, Resolution, ResolutionPolicy, Resource } from "../../../../pipeline/lib/author.ts";
import { fetchPage } from "../../../../pipeline/lib/source.ts";
const browserPages = new Set((JSON.parse(readFileSync(join(import.meta.dirname, "../../../../pipeline/browser_pages.json"), "utf8")) as { url: string }[]).map((p) => p.url));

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
interface ResolutionReview { truth?: string; winner?: QuoteRef; also?: ({ text: string; stated_in?: string } & QuoteRef)[]; stated_in?: string; policy?: "owner_ruling"; ruling?: string; overruled_why?: string }
const resolutionReview = json<Record<string, ResolutionReview>>(join(HERE, "resolutions-review.json"));

// Alex rules on every conflict (alex-rulings.json, copied from the conflicts page). A kept proposal must match the
// proposal word for word; an answer he wrote needs the data agent's quoted wording, marked owner_ruling, in the review.
interface Ruling { id: string; choice: "proposal" | "own" | `claim:${number}`; truth: string }
const rulingsFile = json<{ rulings: Ruling[]; not_ruled: string[]; changes: { id: string; keep: boolean }[] }>(join(HERE, "alex-rulings.json"));
const rulingById = new Map(rulingsFile.rulings.map((r) => [r.id, r]));
const undone = rulingsFile.changes.filter((c) => !c.keep).map((c) => c.id);
if (undone.length) throw new Error(`Alex undid ${undone.join(", ")}: reverse those in the fragments first, then mark them kept`);
const ruledOn = new Set<string>();
function checkRuling(id: string, proposed: string, rv: ResolutionReview) {
  const ruling = rulingById.get(id);
  if (!ruling) throw new Error(`${id} has no ruling from Alex`);
  ruledOn.add(id);
  if (ruling.choice === "proposal" && ruling.truth.trim() !== proposed) throw new Error(`${id}: Alex kept the proposal but its text differs from the proposal`);
  if (ruling.choice !== "proposal" && (rv.policy !== "owner_ruling" || rv.ruling !== ruling.truth)) throw new Error(`${id}: Alex ruled ${ruling.choice}; the review needs policy owner_ruling and his words in ruling`);
}
const resolutions: Resolution[] = [];
const skipped: string[] = [];
for (const file of files("resolutions")) {
  const r = json<ResolutionFile>(join(HERE, "resolutions", file));
  const d = discrepancyById.get(r.discrepancy_id);
  if (!d) { checkRuling(r.discrepancy_id, r.truth, resolutionReview[r.discrepancy_id] ?? {}); skipped.push(`${r.discrepancy_id} (no discrepancy with this id; Tapped already states the truth)`); continue; }
  const rv = resolutionReview[d.id] ?? {};
  checkRuling(d.id, rv.policy === "owner_ruling" ? "" : rv.truth ?? r.truth, rv);
  const resolveRef = (ref: QuoteRef) => ("claim" in ref ? d.claims[ref.claim].quote : quote(ref.quote.text, ref.quote.url, `resolution ${d.id}`));
  const winnerRef: QuoteRef = rv.winner ?? (Number.isInteger(r.winner.claim) ? { claim: r.winner.claim! } : { quote: r.winner.quote! });
  const used = new Set([winnerRef, ...(rv.also ?? [])].flatMap((x) => ("claim" in x ? [x.claim] : [])));
  const agentWhy = new Map(r.overruled.filter((o) => Number.isInteger(o.claim)).map((o) => [o.claim!, o.why]));
  const overruled = d.claims.flatMap((c, i) => (used.has(i) ? [] : [{ value: c.value, quote: c.quote, why: rv.overruled_why ?? agentWhy.get(i) ?? "the proposed answer rests on another claim" }]));
  const also = [];
  for (const a of rv.also ?? []) if (!a.stated_in) also.push({ text: a.text, quote: await resolveRef(a) });
  resolutions.push({ discrepancy_id: d.id, truth: rv.truth ?? r.truth, quote: await resolveRef(winnerRef), policy: rv.policy ?? r.policy, why: rv.policy === "owner_ruling" ? `Alex ruled: "${rv.ruling}". Agents had proposed: ${r.truth}` : r.why, overruled, ...(rv.ruling ? { ruling: rv.ruling } : {}), ...(also.length ? { also } : {}), ...(rv.stated_in ? { stated_in: rv.stated_in } : {}) });
}
for (const id of Object.keys(resolutionReview)) if (id !== "_about" && !ruledOn.has(id)) throw new Error(`resolutions-review.json names ${id}, which has no resolution`);
for (const id of rulingById.keys()) if (!ruledOn.has(id)) throw new Error(`alex-rulings.json rules on ${id}, which has no resolution`);

// The data agent reviews every resource file: resources-review.json drops a resource, rewrites its summary or a fact
// whose text says more than its quote, drops a fact, or adds one. A resource the review doesn't mention is refused.
type FactEdit = { text: string } | `drop: ${string}`;
interface ResourceReview { keep?: string; drop?: string; summary?: string; facts?: Record<string, FactEdit>; add?: ResourceFile["facts"] }
const review = json<Record<string, ResourceReview>>(join(HERE, "resources-review.json"));
const { locations } = json<{ locations: Record<string, NonNullable<Resource["location"]>> }>(join(HERE, "locations.json"));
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
  resources.push({ id: r.id, name: r.name, office: r.office, categories: r.categories, price: r.price, summary: rv.summary ?? r.summary, facts, url: r.url, ...(locations[r.id] ? { location: locations[r.id] } : {}) });
}
for (const id of Object.keys(locations)) if (!resources.some((r) => r.id === id)) throw new Error(`locations.json places ${id}, which is not a kept resource`);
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
${[...newPages.entries()].map(([url, use]) => `| ${READ_ON} | [${esc(titles.get(url)!)}](${url}) | ${esc(use)} | ${browserPages.has(url) ? "Read in Chrome; snapshot in docs/evidence/hidden-facts-2026-12-06/snapshots/." : "Read with \`pipeline/read\`."} |`).join("\n")}
`);
console.log(JSON.stringify({ resolutions: resolutions.length, resources: resources.length, dropped_resources: droppedResources, facts: resources.reduce((n, r) => n + r.facts.length, 0), new_pages: newPages.size, skipped }));
