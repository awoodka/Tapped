import type {
  CalendarEntry,
  Category,
  CostLine,
  Discrepancy,
  Fund,
  Office,
  Rule,
  TeamFact,
  Verdict,
} from "../../schema/types.ts";

export type Team = Record<string, boolean | string | number>;

export interface Dataset {
  categories: Category[];
  team_facts: TeamFact[];
  offices: Office[];
  funds: Fund[];
  rules: Rule[];
  calendar: CalendarEntry[];
  discrepancies: Discrepancy[];
}

export interface PlanInput {
  costs: CostLine[];
  team: Team;
  as_of: string;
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

export interface OutsideOption {
  fund_id: string;
  fund_name: string;
  rule_ids: string[];
  message: string;
  quote: QuoteRef | null;
  amount_min: number | null;
  amount_max: number | null;
  deadline: { date: string; label: string } | null;
  office_id: string | null;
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
  outside: OutsideOption[];
}

export interface PlanNote {
  rule_id: string;
  message: string;
  quote: QuoteRef;
}

export interface PlanResult {
  as_of: string;
  lines: PlanLine[];
  do_this_first: { step: string; date: string | null } | null;
  total: number;
  total_covered: number;
  takes_equity: boolean;
  not_encoded_count: number;
  notes: PlanNote[];
}

export interface CheckLineResult {
  line: PlanLine;
  judgments: Judgment[];
  outside_umd: boolean;
}

export interface PlanOutput {
  result: PlanResult;
  judgments: Record<string, Judgment[]>;
}
