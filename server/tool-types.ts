import type { CostLine, Quote, TeamFact, Verdict } from "../schema/types.ts";
import type { ListingCheck, PlanResult, QuoteRef, Team } from "./engine/types.ts";

// `ignored` names each input Tapped dropped, so nothing GPT sent disappears silently.
export interface Defaulted {
  bought: string[];
  vendor_country: string[];
}

export interface PathContent extends PlanResult {
  listings: ListingCheck[];
  // Cost ids of parts ChatGPT added to complete the project, so the builder can tell them from their own.
  added: string[];
  // Cost ids whose fact the user did not state, so Tapped assumed it: not bought yet, and a seller in the US.
  defaulted: Defaulted;
  ignored: string[];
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
}

export interface OfficeDraft {
  to: string | null;
  office_name: string;
  subject: string;
  body: string;
  quotes: QuoteRef[];
}
