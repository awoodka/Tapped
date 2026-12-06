import type { CalendarEntry, CostLine, Discrepancy, Fund, Office, Quote, Rule, RuleCase } from "../../schema/types.ts";
import type { RecurringDate } from "./recurring.ts";

export type EvidenceField = "amount_min" | "amount_max";

// A quote that states the value of one or more of a fund's fields, so a number on a fund can be traced to its page and rechecked.
export interface Evidence {
  fund_id: string;
  fields: EvidenceField[];
  quote: Quote;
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
