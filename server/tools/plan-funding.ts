import { z } from "zod";
import type { CostLine, TeamFact } from "../../schema/types.ts";
import type { Dataset, Listing, Team } from "../engine/types.ts";
import type { Defaulted } from "../tool-types.ts";

const date = () => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD.");

// The team facts some rule reads. A fact no rule reads cannot change a verdict, so neither GPT nor the widget asks for it.
export function usedTeamFacts(ds: Dataset): TeamFact[] {
  const used = new Set(ds.rules.flatMap((r) => (r.condition.type === "team_fact" ? [r.condition.fact] : [])));
  return ds.team_facts.filter((f) => used.has(f.id));
}

function factField(f: TeamFact) {
  const type = f.type === "boolean" ? z.boolean() : f.type === "number" ? z.number() : z.enum((f.options ?? []) as [string, ...string[]]);
  return type.nullish().describe(f.question);
}

// Unknown keys are accepted here so normalizeTeam can name each one it drops, instead of failing the whole call.
const teamSchemaFor = (facts: TeamFact[]) =>
  z
    .looseObject(Object.fromEntries(facts.map((f) => [f.id, factField(f)])))
    .optional()
    .describe("Team facts the user stated in this conversation. Leave out anything you would be guessing; the builder answers the rest in the widget.");

export function planInputSchema(ds: Dataset) {
  const categories = z.enum(ds.categories.map((c) => c.id) as [string, ...string[]]);
  const categoryHelp = ds.categories.map((c) => `${c.id} (${c.examples.slice(0, 3).join(", ")})`).join("; ");
  const cost = z.object({
    id: z.string().optional().describe("Short id such as c1. Any unique string."),
    item: z.string().describe("What it is, as the cart or user says it, e.g. 'Motor driver boards x4'."),
    amount: z.number().nonnegative().describe("Total the student or club commits to, in USD. For a subscription or license, use the whole term they would pay for, such as a year at the yearly price, and name the term in item, e.g. 'Unity Pro seat, 1 year'."),
    category: categories.nullish().describe(`Best-fit category, or null if unsure. ${categoryHelp}.`),
    vendor: z.string().nullish(),
    vendor_country: z
      .string()
      .nullish()
      .describe("ISO alpha-2 country of the seller, only if the user, the cart or the listing you found states it. When the user names a seller outside the US, such as JLCPCB in China, always give its code, because leaving it out makes Tapped assume a US seller and tell the user so."),
    bought: z.boolean().nullish().describe("true if already paid for, false if not yet. Leave out if the user did not say: Tapped then assumes not bought yet and tells the user."),
    bought_on: date().nullish().describe("YYYY-MM-DD, only if already bought."),
    needed_by: date().nullish().describe("YYYY-MM-DD the builder needs it by, or null if unknown."),
    added: z.boolean().optional().describe("true only for a part you added because the project needs it and the user did not list it."),
  });
  const listing = z.object({
    cost_id: z.string().describe("The id of the cost this listing could replace."),
    title: z.string().describe("The listing's title as the store shows it."),
    seller: z.string().describe("The store or marketplace, e.g. Adafruit, DigiKey, Amazon."),
    seller_country: z.string().nullish().describe("ISO alpha-2 country the seller ships from, if the listing states it. Otherwise null."),
    price: z.number().nonnegative().describe("Listed price in USD for the quantity the cost needs."),
    url: z.string().describe("The listing's page, as you found it."),
  });
  return z.object({
    costs: z.array(cost).min(1).max(20),
    listings: z
      .array(listing)
      .max(36)
      .optional()
      .describe(
        "When the user describes a project they are building, asks for a plan, asks you to find or price items, or wants to stay within a budget: for each part to buy, 3 listings from different stores that you found on the web and that fit the user's needs and budget, each a product page where it can be bought now, including the one you chose for the cost. Tapped checks each against the funding rules and shows them in the widget's full screen view, where the builder can swap one into the plan. Leave out otherwise.",
      ),
    team: teamSchemaFor(usedTeamFacts(ds)),
    as_of: date().optional().describe("Set only by the widget's date control. Leave out."),
    include_outside: z
      .boolean()
      .optional()
      .describe("true only if the user asks to include funds from outside UMD. The widget's switch sets it otherwise. Leave out by default."),
  });
}

export type PlanInputArgs = z.infer<ReturnType<typeof planInputSchema>>;

// What the normalizers drop is named here, so the builder and GPT never lose a value without being told.
export interface Normalized<T> {
  value: T;
  ignored: string[];
}

// "April 20" with no year can come back as a date already past. That is a reading error, not a deadline the student missed,
// so the date is dropped and the widget asks for it, instead of a red "Needed too soon".
function nextSameDay(date: string, today: string): string | null {
  if (date.slice(5) === "02-29") return null;
  let year = Number(date.slice(0, 4));
  while (`${year}${date.slice(4)}` < today) year++;
  return `${year}${date.slice(4)}`;
}

export function normalizeCosts(raw: PlanInputArgs["costs"], today: string): Normalized<CostLine[]> {
  const ignored: string[] = [];
  const seen = new Set<string>();
  const value = raw.map((c, i): CostLine => {
    let id = (c.id ?? "").trim() || `c${i + 1}`;
    while (seen.has(id)) id = `${id}_${i + 1}`;
    seen.add(id);
    const country = c.vendor_country?.trim().toUpperCase();
    const validCountry = country !== undefined && /^[A-Z]{2}$/.test(country);
    if (c.vendor_country?.trim() && !validCountry) ignored.push(`${id} vendor_country "${c.vendor_country.trim()}": not a two-letter country code`);
    const past = !!c.needed_by && c.bought !== true && c.needed_by < today;
    if (past) {
      const next = nextSameDay(c.needed_by!, today);
      ignored.push(
        `${id} needed_by ${c.needed_by}: that date has passed, so the widget asks for it.${next ? ` If the user gave this date without a year, call plan_funding again with ${next}.` : ""}`,
      );
    }
    const line: CostLine = {
      id,
      item: c.item.trim(),
      amount: Math.round(c.amount * 100) / 100,
      category: c.category ?? null,
      vendor_country: validCountry ? country : null,
      bought: c.bought ?? null,
      needed_by: past ? null : (c.needed_by ?? null),
    };
    if (c.vendor?.trim()) line.vendor = c.vendor.trim();
    if (c.bought_on) line.bought_on = c.bought_on;
    return line;
  });
  return { value, ignored };
}

// What Tapped assumes when the user did not say: the item is not bought yet, and its seller is in the US.
// A country that was stated but could not be read stays unknown, so it is asked, never assumed.
export function assumeDefaults(costs: CostLine[], raw: PlanInputArgs["costs"]): { costs: CostLine[]; defaulted: Defaulted } {
  const defaulted: Defaulted = { bought: [], vendor_country: [] };
  const filled = costs.map((c, i) => {
    const bought = c.bought ?? (c.bought_on ? null : (defaulted.bought.push(c.id), false));
    const vendor_country = c.vendor_country ?? (raw[i].vendor_country?.trim() ? null : (defaulted.vendor_country.push(c.id), "US"));
    return { ...c, bought, vendor_country };
  });
  return { costs: filled, defaulted };
}

// The widget sends its costs back on every rerun, so a country it could not read goes back as written and is asked again, never assumed.
export function asStated(costs: CostLine[], raw: PlanInputArgs["costs"]): CostLine[] {
  return costs.map((c, i) => (c.vendor_country === null && raw[i].vendor_country?.trim() ? { ...c, vendor_country: raw[i].vendor_country!.trim() } : c));
}

export function normalizeListings(raw: PlanInputArgs["listings"], costs: CostLine[]): Normalized<Listing[]> {
  const ignored: string[] = [];
  const perCost = new Map<string, number>();
  const value = (raw ?? []).flatMap((l): Listing[] => {
    const name = `listing "${l.title.trim()}"`;
    if (!costs.some((c) => c.id === l.cost_id)) return ignored.push(`${name}: no cost has id ${l.cost_id}`), [];
    if (!/^https?:\/\//.test(l.url.trim())) return ignored.push(`${name}: its url is not a web address`), [];
    const n = (perCost.get(l.cost_id) ?? 0) + 1;
    if (n > 3) return ignored.push(`${name}: only 3 listings per cost`), [];
    perCost.set(l.cost_id, n);
    const country = l.seller_country?.trim().toUpperCase();
    return [{ cost_id: l.cost_id, title: l.title.trim(), seller: l.seller.trim(), seller_country: country && /^[A-Z]{2}$/.test(country) ? country : null, price: Math.round(l.price * 100) / 100, url: l.url.trim() }];
  });
  return { value, ignored };
}

export function normalizeTeam(facts: TeamFact[], raw: PlanInputArgs["team"]): Normalized<Team> {
  const known = new Set(facts.map((f) => f.id));
  const given = raw ?? {};
  const value: Team = {};
  for (const f of facts) {
    const v = given[f.id];
    if (v !== undefined && v !== null) value[f.id] = v as boolean | string | number;
  }
  const ignored = Object.keys(given)
    .filter((k) => !known.has(k))
    .map((k) => `team.${k}: no funding rule uses this fact`);
  return { value, ignored };
}

const anyObject = z.looseObject({});

// Loose on purpose: the SDK checks structuredContent against this on every call, so a field added to a line must not fail the tool.
export const pathOutputSchema = z.looseObject({
  as_of: z.string(),
  lines: z.array(
    z.looseObject({
      cost_id: z.string(),
      item: z.string(),
      amount: z.number(),
      verdict: z.enum(["pass", "fail", "unknown"]),
      fund_name: z.string().nullable(),
      message: z.string(),
    }),
  ),
  do_this_first: z.looseObject({ step: z.string(), date: z.string().nullable() }).nullable(),
  total: z.number(),
  total_covered: z.number(),
  free_covered: z.number(),
  include_outside: z.boolean(),
  outside_covered: z.number(),
  takes_equity: z.boolean(),
  not_encoded_count: z.number(),
  listings: z.array(anyObject),
  added: z.array(z.string()),
  defaulted: z.object({ bought: z.array(z.string()), vendor_country: z.array(z.string()) }),
  notes: z.array(anyObject),
  ignored: z.array(z.string()),
});
