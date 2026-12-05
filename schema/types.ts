// A verbatim sentence copied from a live page. Never paraphrased, never shortened.
export interface Quote {
  text: string;          // exact sentence(s) as they appear on the page
  url: string;           // page or PDF the text was copied from
  page_title: string;
  verified_on: string;   // YYYY-MM-DD the text was last confirmed on the live page
}

export interface Category {      // data/categories.json
  id: string;                    // e.g. "hosting_cloud"
  label: string;                 // e.g. "Hosting and cloud services"
  description: string;           // one line, used by GPT to pick a category
  examples: string[];            // e.g. ["AWS", "Vercel", "domain renewal"]
}

export interface TeamFact {      // data/team_facts.json
  id: string;                    // e.g. "incorporated"
  type: "boolean" | "enum" | "number";
  options?: string[];            // for enum
  label: string;                 // shown on the Confirm screen
  question: string;              // how GPT or the widget asks for it if missing
}

export interface Office {        // data/offices.json
  id: string;                    // e.g. "dingman"
  name: string;
  email?: string;
  url: string;
  fund_ids: string[];
}

export type Level = "umd" | "state" | "federal" | "external";
export type FundKind = "grant" | "prize" | "stipend" | "club_funding" | "in_kind" | "investment";

export interface Fund {          // data/funds.json
  id: string;                    // e.g. "dingman_efund"
  name: string;
  office_id: string;
  level: Level;
  kind: FundKind;
  status: "encoded" | "listed";  // listed = shown, never judged
  listed_reason?: string;        // required when status is "listed", e.g. "Needs a formed Maryland company"
  amount_min?: number;           // USD
  amount_max?: number;           // USD, per award
  takes_equity: boolean;
  summary: string;               // one plain sentence
  url: string;
  payout?: {
    method: string;                      // e.g. "USource transfer or state check"
    prerequisites: string[];             // e.g. ["W-9", "EIN", "Incorporate first"]
    lag_days_min?: number;
    lag_days_max?: number;
    quote?: Quote;
  };
  strings_attached?: { text: string; quote?: Quote }[];   // equity, reporting, conditions on use
  verified_on: string;
}

// The fixed list of condition types. The engine implements exactly these.
export type Condition =
  | { type: "always" }
  | { type: "already_purchased" }                              // cost.bought === true
  | { type: "category_in"; categories: string[] }              // cost.category in list
  | { type: "vendor_country_in"; countries: string[] }         // ISO 3166 alpha-2, e.g. ["US"]
  | { type: "amount_above"; amount: number }                   // cost.amount > amount
  | { type: "team_fact"; fact: string; equals: boolean | string | number }
  | { type: "lead_time_days"; days: number; amount_above?: number }
      // true when cost.needed_by is at least `days` after as_of
      // (if amount_above is set, applies only to costs above that amount)
  | { type: "not_combined_with"; fund_ids: string[] };         // plan-level stacking ban

export type Effect =
  | "covers"     // condition true -> this fund can pay for this cost
  | "excludes"   // condition true -> fail
  | "requires"   // condition false -> fail
  | "notes";     // never changes the verdict; adds a note (payout, tax, visa)

export interface Rule {          // data/rules.json
  id: string;                    // e.g. "sga_no_reimbursement"
  fund_id: string;               // or "global" for payout/tax/visa notes
  effect: Effect;
  condition: Condition;
  message: string;               // short, plain, shown on the line: "Already purchased. SGA does not reimburse."
  fix?: string;                  // shown on a red line when there is one: "Buy from a US vendor"
  confidence: "confirmed" | "conflicting" | "stale";
  quote: Quote;                  // every rule has one. No quote, no rule.
}

export interface CalendarEntry { // data/calendar.json
  id: string;
  fund_ids: string[];            // which funds it applies to; [] for campus-wide
  kind: "window_opens" | "window_closes" | "deadline" | "cutoff" | "closure";
  label: string;                 // e.g. "Pitch Dingman spring applications close"
  date?: string;                 // single date
  start?: string; end?: string;  // ranges, e.g. closures
  quote: Quote;
}

export interface Discrepancy {   // data/discrepancies.json
  id: string;
  topic: string;                 // e.g. "Pitch Dingman total prize pool"
  fund_id?: string;
  claims: { value: string; quote: Quote }[];   // two or more conflicting claims
}

export interface RuleCase {      // data/tests/rule_cases.json
  id: string;
  rule_id: string;
  as_of: string;
  cost: CostLine;
  team: Record<string, boolean | string | number>;
  expected: "pass" | "fail" | "unknown";       // expected verdict for this cost against rule.fund_id
}

// ---- Engine input and output (owned by the product agent, listed here so both agree) ----

export interface CostLine {
  id: string;
  item: string;                  // "Motor driver boards x4"
  amount: number;                // USD
  category: string | null;       // a Category id, or null if unknown
  vendor?: string;
  vendor_country?: string | null;
  bought: boolean | null;        // null = not known yet
  bought_on?: string;
  needed_by?: string | null;
}

export type Verdict = "pass" | "fail" | "unknown";
