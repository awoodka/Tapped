import { z } from "zod";
import type * as T from "../../schema/types.ts";
import { isIsoDate } from "../engine/dates.ts";

export const isoDate = z.string().refine(isIsoDate, "not a real YYYY-MM-DD date");

export const quote = z.strictObject({
  text: z
    .string()
    .refine((s) => s.trim().length > 0, "empty quote text")
    .refine((s) => !s.includes("...") && !s.includes("…"), "contains an ellipsis, but quotes must be whole and verbatim"),
  url: z.url(),
  page_title: z.string(),
  verified_on: isoDate,
});

// data/evidence.json: the quote behind a fund's amount_min, amount_max or both. Not in schema/types.ts; the server only prints it.
export const amountEvidence = z.strictObject({
  fund_id: z.string(),
  fields: z.array(z.enum(["amount_min", "amount_max"])).min(1),
  quote,
});

// data/resources.json: a campus service a student can use instead of buying, typed in pipeline/lib/author.ts. Not in schema/types.ts.
export const resource = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  office: z.string(),
  categories: z.array(z.string()),
  price: z.enum(["free", "free_allowance", "paid", "not_stated"]),
  summary: z.string(),
  facts: z.array(z.strictObject({ text: z.string(), quote })).min(1),
  url: z.url(),
  location: z
    .strictObject({ place: z.string().min(1), lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180), source_url: z.url() })
    .optional(),
});

export const category = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string(),
  examples: z.array(z.string()),
});

export const teamFact = z.strictObject({
  id: z.string().min(1),
  type: z.enum(["boolean", "enum", "number"]),
  options: z.array(z.string()).optional(),
  label: z.string().min(1),
  question: z.string().min(1),
});

export const office = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().optional(),
  url: z.url(),
  fund_ids: z.array(z.string()),
});

export const fund = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  office_id: z.string(),
  level: z.enum(["umd", "state", "federal", "external"]),
  kind: z.enum(["grant", "prize", "stipend", "club_funding", "in_kind", "investment"]),
  status: z.enum(["encoded", "listed"]),
  listed_reason: z.string().min(1).optional(),
  amount_min: z.number().nonnegative().optional(),
  amount_max: z.number().nonnegative().optional(),
  takes_equity: z.boolean(),
  summary: z.string(),
  url: z.url(),
  payout: z
    .strictObject({
      method: z.string(),
      prerequisites: z.array(z.string()),
      lag_days_min: z.number().optional(),
      lag_days_max: z.number().optional(),
      quote: quote.optional(),
    })
    .optional(),
  strings_attached: z.array(z.strictObject({ text: z.string(), quote: quote.optional() })).optional(),
  verified_on: isoDate,
});

export const condition = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("always") }),
  z.strictObject({ type: z.literal("already_purchased") }),
  z.strictObject({ type: z.literal("category_in"), categories: z.array(z.string()).min(1) }),
  z.strictObject({ type: z.literal("vendor_country_in"), countries: z.array(z.string()).min(1) }),
  z.strictObject({ type: z.literal("amount_above"), amount: z.number() }),
  z.strictObject({
    type: z.literal("team_fact"),
    fact: z.string(),
    equals: z.union([z.boolean(), z.string(), z.number()]),
  }),
  z.strictObject({
    type: z.literal("lead_time_days"),
    days: z.number().int().nonnegative(),
    amount_above: z.number().optional(),
  }),
  z.strictObject({ type: z.literal("not_combined_with"), fund_ids: z.array(z.string()).min(1) }),
]);

export const rule = z.strictObject({
  id: z.string().min(1),
  fund_id: z.string(),
  effect: z.enum(["covers", "excludes", "requires", "notes"]),
  condition,
  message: z.string().min(1),
  fix: z.string().min(1).optional(),
  confidence: z.enum(["confirmed", "conflicting", "stale"]),
  quote,
});

export const calendarEntry = z.strictObject({
  id: z.string().min(1),
  fund_ids: z.array(z.string()),
  kind: z.enum(["window_opens", "window_closes", "deadline", "cutoff", "closure"]),
  label: z.string().min(1),
  date: isoDate.optional(),
  start: isoDate.optional(),
  end: isoDate.optional(),
  quote,
});

export const discrepancy = z.strictObject({
  id: z.string().min(1),
  topic: z.string(),
  fund_id: z.string().optional(),
  claims: z.array(z.strictObject({ value: z.string(), quote })).min(2, "needs at least two claims"),
});

export const costLine = z.strictObject({
  id: z.string().min(1),
  item: z.string(),
  amount: z.number().nonnegative(),
  category: z.string().nullable(),
  vendor: z.string().optional(),
  vendor_country: z.string().nullable().optional(),
  bought: z.boolean().nullable(),
  bought_on: isoDate.optional(),
  needed_by: isoDate.nullable().optional(),
});

export const team = z.record(z.string(), z.union([z.boolean(), z.string(), z.number()]));

export const ruleCase = z.strictObject({
  id: z.string().min(1),
  rule_id: z.string(),
  as_of: isoDate,
  cost: costLine,
  team,
  expected: z.enum(["pass", "fail", "unknown"]),
});

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Assert<X extends true> = X;

export type SchemasMatchContract = [
  Assert<Same<z.infer<typeof quote>, T.Quote>>,
  Assert<Same<z.infer<typeof category>, T.Category>>,
  Assert<Same<z.infer<typeof teamFact>, T.TeamFact>>,
  Assert<Same<z.infer<typeof office>, T.Office>>,
  Assert<Same<z.infer<typeof fund>, T.Fund>>,
  Assert<Same<z.infer<typeof condition>, T.Condition>>,
  Assert<Same<z.infer<typeof rule>, T.Rule>>,
  Assert<Same<z.infer<typeof calendarEntry>, T.CalendarEntry>>,
  Assert<Same<z.infer<typeof discrepancy>, T.Discrepancy>>,
  Assert<Same<z.infer<typeof costLine>, T.CostLine>>,
  Assert<Same<z.infer<typeof ruleCase>, T.RuleCase>>,
];
