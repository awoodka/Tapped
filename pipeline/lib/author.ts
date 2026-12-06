import type { CalendarEntry, CostLine, Discrepancy, Fund, Office, Quote, Rule, RuleCase } from "../../schema/types.ts";
import type { RecurringDate } from "./recurring.ts";

export type EvidenceField = "amount_min" | "amount_max";

// A quote that states the value of one or more of a fund's fields, so a number on a fund can be traced to its page and rechecked.
export interface Evidence {
  fund_id: string;
  fields: EvidenceField[];
  quote: Quote;
}

// A campus service that can stand in for a cost, such as free 3D printing. data/resources.json
export interface Resource {
  id: string;
  name: string;
  office: string;
  categories: string[];
  price: "free" | "free_allowance" | "paid" | "not_stated";
  summary: string;
  facts: { text: string; quote: Quote }[];
  url: string;
  // A physical campus place: the building and room its facts quote, at the building's OpenStreetMap centroid.
  location?: { place: string; lat: number; lon: number; source_url: string };
}

// How a disagreement between official sources was settled. Tapped states `truth` as a condition on the fund and drops the
// discrepancy; the overruled claims stay in data/resolutions.json for audit only. Policy order: docs/evidence/one-truth-2026-12-06/scripts/RESOLVE.md.
export type ResolutionPolicy = "referenced_document" | "governing_document" | "newer" | "own_office" | "specific" | "conservative" | "both_true" | "owner_ruling";
export interface Resolution {
  discrepancy_id: string;
  truth: string;
  quote: Quote;
  policy: ResolutionPolicy;
  why: string;
  overruled: { value: string; quote: Quote; why: string }[];
  // A second condition when the truth rests on two quotes (both claims hold at once).
  also?: { text: string; quote: Quote }[];
  // Alex's own words when he ruled differently from the proposal (policy owner_ruling).
  ruling?: string;
  // Where Tapped already states the truth (a rule, a field, a calendar entry), so the build adds no condition.
  stated_in?: string;
}

// Conditions for a fund defined in another fragment, appended to its strings_attached by the build.
export interface FundExtras {
  fund_id: string;
  strings_attached: NonNullable<Fund["strings_attached"]>;
}

export interface Fragment {
  offices?: Office[];
  funds?: Fund[];
  extras?: FundExtras[];
  rules?: Rule[];
  calendar?: CalendarEntry[];
  discrepancies?: Discrepancy[];
  cases?: RuleCase[];
  evidence?: Evidence[];
  recurring?: RecurringDate[];
  resources?: Resource[];
  resolutions?: Resolution[];
}

export const page =
  (url: string, page_title: string, verified_on: string) =>
  (text: string): Quote => ({ text, url, page_title, verified_on });

export const costLine = (id: string, item: string, fields: Partial<CostLine> = {}): CostLine => ({
  id,
  item,
  amount: 188,
  category: "hardware_parts",
  vendor_country: "US",
  bought: false,
  needed_by: "2027-04-15",
  ...fields,
});
