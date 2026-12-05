import type { CostLine, Quote, TeamFact, Verdict } from "../schema/types.ts";
import type { PlanResult, QuoteRef, Team } from "./engine/types.ts";

export interface ConfirmContent {
  stage: "confirm";
  as_of: string;
  costs: CostLine[];
  team: Team;
  missing_team_facts: string[];
}

export interface PathContent extends PlanResult {
  stage: "path";
}

export interface Proof {
  rules: number;
  rule_cases: number;
  rule_cases_passing: number;
  funds_encoded: number;
  funds_listed: number;
}

export interface AlsoChecked {
  fund_name: string;
  verdict: Verdict;
  label: string;
  message: string;
}

export interface WidgetMeta {
  costs: CostLine[];
  team: Team;
  categories: { id: string; label: string }[];
  team_facts: TeamFact[];
  funds: Record<string, { name: string; url: string; office_id: string }>;
  offices: Record<string, { name: string; email: string | null }>;
  discrepancies: Record<string, { topic: string; claims: { value: string; quote: Quote }[] }>;
  also_checked: Record<string, AlsoChecked[]>;
  proof: Proof;
  confirm_token: string;
}

export interface OfficeDraft {
  to: string | null;
  office_name: string;
  subject: string;
  body: string;
  quotes: QuoteRef[];
}
