import type { Condition, CostLine } from "../../schema/types.ts";
import { daysBetween } from "./dates.ts";
import type { Team } from "./types.ts";

export type CostInput = "category" | "bought" | "vendor_country" | "needed_by";

export interface ConditionContext {
  cost: CostLine;
  team: Team;
  // The fund's next deadline on or after as_of, or as_of when it has none (request 1).
  lead_from: string;
}

type Of<T extends Condition["type"]> = Extract<Condition, { type: T }>;

// `about` ranks a failing rule on a line: a stop tied to the cost outranks one tied to the team.
export interface ConditionSpec<T extends Condition["type"]> {
  about: "cost" | "team" | "plan";
  missing: (c: Of<T>, ctx: ConditionContext) => string[];
  holds: (c: Of<T>, ctx: ConditionContext) => boolean;
}

const none = () => [];
const needCost = (field: CostInput) => (_c: unknown, { cost }: ConditionContext) =>
  cost[field] == null ? [field] : [];

const leadTimeApplies = (c: Of<"lead_time_days">, cost: CostLine) =>
  c.amount_above === undefined || cost.amount > c.amount_above;

export const conditions = {
  always: { about: "team", missing: none, holds: () => true },
  already_purchased: {
    about: "cost",
    missing: needCost("bought"),
    holds: (_c, { cost }) => cost.bought === true,
  },
  category_in: {
    about: "cost",
    missing: needCost("category"),
    holds: (c, { cost }) => cost.category != null && c.categories.includes(cost.category),
  },
  vendor_country_in: {
    about: "cost",
    missing: needCost("vendor_country"),
    holds: (c, { cost }) => {
      const country = cost.vendor_country;
      return country != null && c.countries.some((x) => x.toUpperCase() === country.toUpperCase());
    },
  },
  amount_above: { about: "cost", missing: none, holds: (c, { cost }) => cost.amount > c.amount },
  team_fact: {
    about: "team",
    missing: (c, { team }) => (team[c.fact] === undefined ? [c.fact] : []),
    holds: (c, { team }) => team[c.fact] === c.equals,
  },
  lead_time_days: {
    about: "cost",
    missing: (c, { cost }) => (leadTimeApplies(c, cost) && cost.needed_by == null ? ["needed_by"] : []),
    holds: (c, { cost, lead_from }) =>
      !leadTimeApplies(c, cost) || (cost.needed_by != null && daysBetween(lead_from, cost.needed_by) >= c.days),
  },
  // Stacking bans are applied across the whole plan in plan.ts, never per cost.
  not_combined_with: { about: "plan", missing: none, holds: () => false },
} satisfies { [T in Condition["type"]]: ConditionSpec<T> };

export function specOf(c: Condition): ConditionSpec<Condition["type"]> {
  return conditions[c.type] as ConditionSpec<Condition["type"]>;
}

export function missingInputs(c: Condition, ctx: ConditionContext): string[] {
  return specOf(c).missing(c, ctx);
}

export function holds(c: Condition, ctx: ConditionContext): boolean {
  return specOf(c).holds(c, ctx);
}
