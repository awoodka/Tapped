import type { ListingCheck, PlanLine, PlanResult } from "./engine/types.ts";

const WORD = { pass: "covered", fail: "not covered", unknown: "unknown" } as const;
const dollars = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

// One line as the model reads it: the same words in the tool result and in the widget's note to the model.
export function lineText(l: PlanLine): string {
  const source = [l.rule_ids.length ? `rule ${l.rule_ids.join(", ")}` : "", l.quote ? `verified ${l.quote.verified_on}` : ""].filter(Boolean).join(", ");
  const fund = l.fund_name ? ` (${l.fund_name}${l.outside_umd ? ", from outside UMD: the student applies personally" : ""})` : "";
  const free = l.free_on_campus.length
    ? ` Free instead: ${l.free_on_campus.map((o) => `${o.name}, ${o.price === "free" ? "free" : "free within an allowance"}. ${o.summary} ("${o.quote.text}" ${o.url})`).join("; ")}.`
    : "";
  const paid = l.paid_on_campus.length ? ` Paid on campus: ${l.paid_on_campus.map((o) => `${o.name}. ${o.summary} (${o.url})`).join("; ")}.` : "";
  const word = l.possible ? "possible, not decided" : WORD[l.verdict];
  return `[${l.cost_id}] ${l.item} (${dollars(l.amount)}): ${word}${fund}. ${l.message}${source ? ` ${source}` : ""}${free}${paid}`;
}

export const listingText = (l: ListingCheck) =>
  `Listing for [${l.cost_id}]: ${l.title} from ${l.seller} (${dollars(l.price)}): ${l.possible ? "possible, not decided" : WORD[l.verdict]}${l.fund_name ? ` (${l.fund_name})` : ""}. ${l.message}`;

export const freeText = (p: Pick<PlanResult, "free_covered">) =>
  p.free_covered ? `${dollars(p.free_covered)} of the covered amount is free: a free option does the job, so no fund needs to pay. Name each free option as the way to cover its line, with any condition its summary states.` : "";

// Prizes and stipends never decide a cost. Funds from outside UMD count only when the student turns them on.
export const outsideText = (p: Pick<PlanResult, "include_outside" | "outside_covered">) =>
  p.include_outside
    ? `Funds from outside UMD are on: $${p.outside_covered} of the covered amount comes from them, and the student applies to each personally.`
    : "Funds from outside UMD are off. The builder can turn them on in the widget, or ask you to include them.";
