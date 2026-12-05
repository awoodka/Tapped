# Tapped engine: build plan

Written 2026-12-05 by the product agent (Claude) before the engine code. It turns the contract's engine semantics into code-level decisions. Where the contract leaves a choice open, this file makes it and says why.

## Goal

A UMD builder confirms a list of costs and a few team facts. The engine returns one verdict per cost (pass, fail, unknown), each tied to a quoted rule, plus a funding path. It decides from `data/rules.json` alone. It never reads the clock, so the same input and `as_of` give byte-identical output.

## Modules

All engine code is pure: no I/O, no `Date.now()`, no randomness. `as_of` is always an argument.

| File | Owns |
| --- | --- |
| `server/engine/types.ts` | Engine input and output types: `Dataset`, `Judgment`, `PlanLine`, `PlanResult`. |
| `server/engine/conditions.ts` | One registry entry per `Condition["type"]`: which inputs it needs and how it evaluates. Typed with `satisfies Record<Condition["type"], ...>` so a new condition type is a compile error until handled. |
| `server/engine/dates.ts` | `YYYY-MM-DD` parsing and day arithmetic in UTC days. |
| `server/engine/judge.ts` | `judge(ds, cost, fund, team, as_of)`, the per-fund verdict (contract steps 1 to 6). |
| `server/engine/windows.ts` | `nextWindow(ds, fund, as_of, needed_by)`, the fund's next deadline from `calendar.json`. |
| `server/engine/plan.ts` | `plan(ds, input)`: every cost against every encoded fund, window check, greedy assignment with shared `amount_max`, `not_combined_with` bans, notes, `do_this_first`, totals. `checkLine` reuses it. |
| `server/data/load.ts` | `loadDataset(dir)`: reads `data/*.json`, validates every field against `schema/types.ts` plus cross-references, and throws one error listing every problem as `file: path: message`. |

## Per-fund verdict (`judge`)

Input: one cost, one fund, team facts, `as_of`. The rules considered are those with `fund_id === fund.id` or `fund_id === "global"`, excluding `effect: "notes"` and excluding `not_combined_with` conditions (those are plan-level). Rules keep their order from `rules.json`.

1. Fund `status: "listed"` returns `not_judged`. Listed funds never reach the plan.
2. **A known fail first (request 4).** A rule whose inputs are all present and that fails the cost (an `excludes` that is true, a `requires` that is false) gives `fail` right away. More answers can't undo it, so it can't hide a green.
3. **Missing input.** For each considered rule, ask the condition registry which inputs it needs. A cost field that is `null` or absent counts as missing (`category`, `bought`, `vendor_country`, `needed_by`). A team fact absent from `team` counts as missing. `amount` is always present. If anything is missing, the verdict is `unknown` with `reason: "missing_input"` and the sorted, de-duplicated list of missing names.
   - `lead_time_days` with `amount_above` needs `needed_by` only when `cost.amount > amount_above`.
4. **Fail.** With every input present, the first rule, in file order, that is `excludes` with a true condition or `requires` with a false condition gives `fail` with `reason: "rule"`. This runs before the confidence check, as the contract orders it, so a stale exclusion still fails. Red is never a false green.
5. **Conflicting or stale.** If any considered rule of the fund has `confidence` other than `confirmed`, the verdict is `unknown` with the first such rule and `reason: "conflicting" | "stale"`. This is the literal reading, and it matches the data agent's reference engine (`pipeline/lib/verdict.ts`, `docs/requests.md` item 3). An earlier draft of this plan narrowed it to rules whose condition is true for the cost. The literal reading can only turn more lines grey, never green, so it won.
6. **Pass.** The first `covers` rule with a true condition gives `pass`.
6. Otherwise `unknown` with `reason: "no_rule"`. No rule never means pass.

### Conditions

| Type | Needs | True when |
| --- | --- | --- |
| `always` | nothing | always |
| `already_purchased` | `bought` | `cost.bought === true` |
| `category_in` | `category` | `categories` includes `cost.category` |
| `vendor_country_in` | `vendor_country` | `countries` includes `cost.vendor_country`, compared upper-case |
| `amount_above` | nothing | `cost.amount > amount` |
| `team_fact` | `team[fact]` | `team[fact] === equals` |
| `lead_time_days` | `needed_by`, only when the amount gate applies | `days_between(lead_from, needed_by) >= days`, where `lead_from` is the fund's next deadline on or after `as_of` (the one the line shows), or `as_of` when the fund has none (request 1). When `amount_above` is set and `cost.amount <= amount_above`, the rule does not apply and the condition is true. |
| `not_combined_with` | n/a | Plan-level only. See below. |

## Windows (`nextWindow`)

Deadline-like entries for a fund are calendar entries whose `fund_ids` include it with `kind` in `deadline` or `window_closes` and a `date`. A `cutoff` is not an application deadline. The real data's only cutoff is SORC's Dec 7 date for processing fall spending requests, and counting it would tell builders to apply to SGA by Dec 7 when spring applications close Feb 10.

- No deadline-like entries at all: the fund is rolling. It's open with `deadline: null`.
- Otherwise the next deadline is the earliest deadline-like `date >= as_of`. None left means closed.
- If `needed_by` is set and the latest `window_opens` date on or before that deadline is after `needed_by`, the window does not open in time. That's also closed.
- Closed means a `fail` with `reason: "no_window"` and the message "No open window before you need it." It quotes the calendar entry that closed it: the last past deadline or the late `window_opens`.

## The plan

1. Encoded funds only. `not_encoded_count` is the number of listed funds.
2. For every cost, judge every encoded fund. A `pass` then goes through `nextWindow`. A closed window turns it into `fail` / `no_window`.
3. **Assignment, greedy by deadline.** Collect every (cost, fund) pair that passed with an open window. Sort by deadline ascending, rolling last, then by cost input order, then fund order in `funds.json`. Walk the list. Assign the pair when:
   - the cost is not assigned yet;
   - the cost amount fits the fund's remaining `amount_max` (no `amount_max` means no cap), with no partial coverage;
   - the fund is not banned with any fund already used in the plan. A ban is any `excludes` rule whose condition is `not_combined_with`, applied in both directions.
   A cost whose candidates were all skipped gets `fail` with `reason: "over_cap"` ("Over the $N cap for Fund, which other costs already use.") or `reason: "not_combined"` (the ban rule's message and quote).
4. **One verdict per line when nothing is assigned.** The line tells one fund's story, chosen by this table, with ties broken by fund order. The rule is a quoted stop for this cost first, then the closest thing to a yes. This order was revised twice on real data; `docs/evidence/decisions.tsv` has the trail.

   | Rank | Judgment | Why |
   | --- | --- | --- |
   | 0 | fail from a rule about the cost (`already_purchased`, `category_in`, `vendor_country_in`, `amount_above`, `lead_time_days`) | A quoted hard stop for this cost is what the builder must hear ("Already purchased. SGA does not reimburse."). |
   | 1 | unknown, missing input, on a fund with a covers rule about the cost that holds for it | One answer away from a fund that names this kind of cost, as with SGA and parts when the vendor country is blank. Found in the first ChatGPT run, where the sensors line showed Pitch Dingman instead. |
   | 2 | unknown, conflicting | A fund might pay, but two sources disagree, so ask the office (the Pitch Dingman line). |
   | 3 | `no_window`, `over_cap`, `not_combined` | A near miss: the fund's rules accept the cost, but timing, its cap or a ban stops it. |
   | 4 | unknown, stale | The fund's source can't be re-checked, as with the Terp Startup Accelerator, whose page is offline. |
   | 5 | unknown, missing input, on a fund that doesn't name this cost | An answer would only let the fund's other rules run. Nothing says it pays for this kind of cost. |
   | 6 | fail from a rule about the team (`team_fact`, `always`) | This fund isn't for this team. |
   | 7 | unknown, no rule | Nothing known. |

5. **Notes.** A `notes` rule whose inputs are present and whose condition is true is added once to the plan's `notes`, in file order. A fund's notes rules count only when the fund is used in the plan. Global notes always count. A note never changes a verdict.
6. **Do this first.** This is the assigned line with the earliest dated deadline (rolling after dated, then input order). Its step is "Apply to {fund} for {item}", and its date is the deadline. The line's card lists the prerequisites, so the step stays one line. With no green line it's the first grey line with an office ("Ask {office} about {item}", no date). With neither it's `null`.
7. **Totals.** `total` is the sum of amounts. `total_covered` is the sum of assigned amounts. `takes_equity` is true if any assigned fund takes equity.

Output order: lines keep the input cost order. Every list the engine emits is in a fixed order. Sorting uses plain `<` comparisons, never `localeCompare`.

## Loader

`loadDataset(dir)` validates with zod schemas that mirror `schema/types.ts`. A compile-time assertion keeps the zod types and the contract types in step. On top of the shapes it checks the following:

- every id is unique within its file;
- `rule.fund_id` is a fund id or `"global"`; `fund.office_id` and `office.fund_ids` resolve; calendar `fund_ids` and `discrepancy.fund_id` resolve;
- `category_in` categories exist in `categories.json`; `team_fact.fact` exists in `team_facts.json`, and `equals` matches the fact's type and options;
- `listed` funds have `listed_reason`;
- every date field is a real `YYYY-MM-DD` date;
- every `quote.text` is non-empty and contains no ellipsis (`...` or `…`), because the contract forbids shortened quotes;
- every discrepancy has at least two claims;
- every rule case names a real rule.

Any problem throws, and the server does not start. Bad data never reaches the engine, so it can never produce a green line.

## Tests (`node --test`)

- `tests/rule_cases.test.ts` loads `data/tests/rule_cases.json` and asserts `judge(...)` against `rule.fund_id` equals `expected` for every case. It skips loudly when the data drop has not landed.
- `tests/engine.test.ts` runs against `tests/fixtures/` (two hand-written funds) and covers missing input, conflicting confidence, a deadline passed, a shared `amount_max`, `not_combined_with`, determinism (two runs give `deepStrictEqual` output and identical JSON), and moving `as_of` forward turning a green line red.
- `tests/load.test.ts` checks that the real `data/` loads, and that corrupted copies fail with the file and field named.
