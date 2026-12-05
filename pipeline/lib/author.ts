import type { CalendarEntry, CostLine, Discrepancy, Fund, Office, Quote, Rule, RuleCase } from "../../schema/types.ts";

export interface Fragment {
  offices?: Office[];
  funds?: Fund[];
  rules?: Rule[];
  calendar?: CalendarEntry[];
  discrepancies?: Discrepancy[];
  cases?: RuleCase[];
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
