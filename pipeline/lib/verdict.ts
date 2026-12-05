import type { Condition, CostLine, Fund, Rule, Verdict } from "../../schema/types.ts";

export type Team = Record<string, boolean | string | number>;

export interface Judgement {
  verdict: Verdict;
  rule_id?: string;
  missing?: string;
}

const DAY_MS = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

export function missingInput(c: Condition, cost: CostLine, team: Team): string | undefined {
  switch (c.type) {
    case "already_purchased":
      return cost.bought == null ? "bought" : undefined;
    case "category_in":
      return cost.category == null ? "category" : undefined;
    case "vendor_country_in":
      return cost.vendor_country == null ? "vendor_country" : undefined;
    case "team_fact":
      return team[c.fact] === undefined ? c.fact : undefined;
    case "lead_time_days":
      if (c.amount_above !== undefined && cost.amount <= c.amount_above) return undefined;
      return cost.needed_by == null ? "needed_by" : undefined;
    default:
      return undefined;
  }
}

export function holds(c: Condition, cost: CostLine, team: Team, as_of: string): boolean {
  switch (c.type) {
    case "always":
      return true;
    case "already_purchased":
      return cost.bought === true;
    case "category_in":
      return cost.category != null && c.categories.includes(cost.category);
    case "vendor_country_in":
      return cost.vendor_country != null && c.countries.includes(cost.vendor_country);
    case "amount_above":
      return cost.amount > c.amount;
    case "team_fact":
      return team[c.fact] === c.equals;
    case "lead_time_days":
      if (c.amount_above !== undefined && cost.amount <= c.amount_above) return true;
      return cost.needed_by != null && daysBetween(as_of, cost.needed_by) >= c.days;
    case "not_combined_with":
      return false;
  }
}

const judged = (r: Rule) => r.effect !== "notes" && r.condition.type !== "not_combined_with";

export function fires(r: Rule, cost: CostLine, team: Team, as_of: string): boolean {
  if (missingInput(r.condition, cost, team)) return false;
  const h = holds(r.condition, cost, team, as_of);
  return r.effect === "requires" ? !h : h;
}

export function judge(fund: Fund, rules: Rule[], cost: CostLine, team: Team, as_of: string): Judgement {
  if (fund.status === "listed") return { verdict: "unknown" };
  const live = rules.filter((r) => r.fund_id === fund.id && judged(r));

  for (const r of live) {
    const missing = missingInput(r.condition, cost, team);
    if (missing) return { verdict: "unknown", rule_id: r.id, missing };
  }
  for (const r of live) {
    if ((r.effect === "excludes" || r.effect === "requires") && fires(r, cost, team, as_of)) return { verdict: "fail", rule_id: r.id };
  }
  const shaky = live.find((r) => r.confidence !== "confirmed");
  if (shaky) return { verdict: "unknown", rule_id: shaky.id };
  const cover = live.find((r) => r.effect === "covers" && fires(r, cost, team, as_of));
  if (cover) return { verdict: "pass", rule_id: cover.id };
  return { verdict: "unknown" };
}
