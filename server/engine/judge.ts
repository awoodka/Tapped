import type { CostLine, Fund, Rule } from "../../schema/types.ts";
import { holds, missingInputs, type ConditionContext } from "./conditions.ts";
import type { Dataset, Judgment, Team } from "./types.ts";
import { nextWindow } from "./windows.ts";

export function conditionContext(ds: Dataset, fund: Fund | null, cost: CostLine, team: Team, as_of: string): ConditionContext {
  const deadline = fund ? nextWindow(ds, fund, as_of, null).deadline : null;
  return { cost, team, lead_from: deadline?.date ?? as_of };
}

export function judgedRules(ds: Dataset, fund_id: string): Rule[] {
  return ds.rules.filter(
    (r) =>
      (r.fund_id === fund_id || r.fund_id === "global") &&
      r.effect !== "notes" &&
      r.condition.type !== "not_combined_with",
  );
}

const fails = (r: Rule, ctx: ConditionContext) =>
  (r.effect === "excludes" && holds(r.condition, ctx)) || (r.effect === "requires" && !holds(r.condition, ctx));

export function judge(ds: Dataset, cost: CostLine, fund: Fund, team: Team, as_of: string): Judgment {
  if (fund.status === "listed") throw new Error(`judge: fund ${fund.id} is listed, and listed funds are never judged`);
  const fund_id = fund.id;
  const rules = judgedRules(ds, fund_id);
  const ctx = conditionContext(ds, fund, cost, team, as_of);

  // Request 4: a fail can't be undone by answering more questions, so it wins over a missing input.
  const failing = rules.find((r) => missingInputs(r.condition, ctx).length === 0 && fails(r, ctx));
  if (failing) return { verdict: "fail", fund_id, reason: "rule", rule: failing };

  const missing = [...new Set(rules.flatMap((r) => missingInputs(r.condition, ctx)))].sort();
  if (missing.length > 0) return { verdict: "unknown", fund_id, reason: "missing_input", missing };

  const shaky = rules.find((r) => r.confidence !== "confirmed");
  if (shaky && shaky.confidence !== "confirmed") {
    return { verdict: "unknown", fund_id, reason: shaky.confidence, rule: shaky };
  }

  const covering = rules.find((r) => r.effect === "covers" && holds(r.condition, ctx));
  if (covering) return { verdict: "pass", fund_id, reason: "covered", rule: covering };

  return { verdict: "unknown", fund_id, reason: "no_rule" };
}
