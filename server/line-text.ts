import type { PlanLine } from "./engine/types.ts";

const WORD = { pass: "covered", fail: "not covered", unknown: "unknown" } as const;
const dollars = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

// One line as the model reads it: the same words in the tool result and in the widget's note to the model.
export function lineText(l: PlanLine): string {
  const source = [l.rule_ids.length ? `rule ${l.rule_ids.join(", ")}` : "", l.quote ? `verified ${l.quote.verified_on}` : ""].filter(Boolean).join(", ");
  const fund = l.fund_name ? ` (${l.fund_name})` : "";
  return `[${l.cost_id}] ${l.item} (${dollars(l.amount)}): ${WORD[l.verdict]}${fund}. ${l.message}${source ? ` ${source}` : ""}`;
}
