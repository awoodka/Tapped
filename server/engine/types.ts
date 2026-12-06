import type {
  CalendarEntry,
  Category,
  CostLine,
  Discrepancy,
  Fund,
  Office,
  Quote,
  Rule,
  TeamFact,
  Verdict,
} from "../../schema/types.ts";

export type Team = Record<string, boolean | string | number>;

export interface AmountEvidence {
  fund_id: string;
  fields: ("amount_min" | "amount_max")[];
  quote: Quote;
}

export interface Resource {
  id: string;
  name: string;
  office: string;
  categories: string[];
  price: "free" | "free_allowance" | "paid" | "not_stated";
  summary: string;
  facts: { text: string; quote: Quote }[];
  url: string;
  location?: Place;
}

// Where a campus service is. Coordinates come from a cited map page, so the card can draw it.
export interface Place {
  place: string;
  lat: number;
  lon: number;
  source_url: string;
}

export interface Dataset {
  categories: Category[];
  team_facts: TeamFact[];
  offices: Office[];
  funds: Fund[];
  rules: Rule[];
  calendar: CalendarEntry[];
  discrepancies: Discrepancy[];
  evidence: AmountEvidence[];
  resources: Resource[];
}

export interface PlanInput {
  costs: CostLine[];
  team: Team;
  as_of: string;
  include_outside?: boolean;
}

export type Judgment =
  | { verdict: "pass"; fund_id: string; reason: "covered"; rule: Rule }
  | { verdict: "fail"; fund_id: string; reason: "rule"; rule: Rule }
  | { verdict: "fail"; fund_id: string; reason: "no_window"; entry: CalendarEntry | null }
  | { verdict: "fail"; fund_id: string; reason: "over_cap"; cap: number }
  | { verdict: "fail"; fund_id: string; reason: "not_combined"; rule: Rule }
  | { verdict: "unknown"; fund_id: string; reason: "missing_input"; missing: string[] }
  | { verdict: "unknown"; fund_id: string; reason: "conflicting" | "stale"; rule: Rule }
  | { verdict: "unknown"; fund_id: string; reason: "no_rule" };

export interface Window {
  open: boolean;
  deadline: { date: string; label: string; entry_id: string } | null;
  closed_by: CalendarEntry | null;
}

export interface QuoteRef {
  text: string;
  url: string;
  verified_on: string;
}

export interface PlanLine {
  cost_id: string;
  item: string;
  amount: number;
  verdict: Verdict;
  fund_id: string | null;
  fund_name: string | null;
  message: string;
  fix: string | null;
  deadline: { date: string; label: string } | null;
  prerequisites: string[];
  rule_ids: string[];
  quote: QuoteRef | null;
  missing: string[];
  office_id: string | null;
  discrepancy_ids: string[];
  outside_umd: boolean;
  free_on_campus: FreeOption[];
  // Campus services that charge, such as Terrapin Works printing by the gram. Shown with their price; they never cover a line.
  paid_on_campus: PaidOption[];
  // No rule decides this line, but the fund's own note about this kind of cost says how it might pay, such as "subject to SORC approval".
  possible: boolean;
}

// A service that costs the student nothing, offered on a line no fund pays.
export type PaidOption = Omit<FreeOption, "price"> & { price: "paid" };

export interface FreeOption {
  id: string;
  name: string;
  price: "free" | "free_allowance";
  summary: string;
  url: string;
  quote: QuoteRef;
  location?: Place;
}

export interface PlanNote {
  rule_id: string;
  message: string;
  quote: QuoteRef;
}

// A marketplace listing ChatGPT found for one cost. Tapped judges it as if the student bought it instead of that cost.
export interface Listing {
  cost_id: string;
  title: string;
  seller: string;
  seller_country: string | null;
  price: number;
  url: string;
}

export interface ListingCheck extends Listing {
  verdict: Verdict;
  fund_name: string | null;
  message: string;
  possible: boolean;
}

export interface PlanResult {
  as_of: string;
  lines: PlanLine[];
  do_this_first: { step: string; date: string | null } | null;
  total: number;
  // What the student won't pay: lines a fund pays, plus lines a free option covers.
  total_covered: number;
  free_covered: number;
  include_outside: boolean;
  outside_covered: number;
  takes_equity: boolean;
  not_encoded_count: number;
  notes: PlanNote[];
}

export interface PlanOutput {
  result: PlanResult;
  judgments: Record<string, Judgment[]>;
}
