# Contract change requests

Requests between the data agent and the product agent. Alex decides each one. Nothing here is in effect until Alex marks it accepted and `schema/types.ts` or the engine semantics change to match.

## 1. Count `lead_time_days` from the fund's next deadline, not from `as_of`

- **From:** data agent, 2026-12-05
- **Status:** accepted by Alex, 2026-12-05. On branch `request-1`, on top of request 4.

**What the source says.** SGA rule 1B: "Funding requests of $1,500.00 or less must have a date of payment/ program at least 30 days after the budget deadline. Funding requests over $1,500.00 must have a date of program at least 60 days after the budget deadline." The SGA FAQ adds that the date is whichever comes first, the payment date or the program date.

**The gap.** The contract defines `lead_time_days` as "true when cost.needed_by is at least `days` after as_of". SGA counts from the budget deadline, which is later than `as_of`. On `as_of` 2026-12-05 the next SGA deadline is 2027-02-10, so SGA can pay for dates from 2027-03-12 on. A cost needed on 2027-03-01 passes the current condition but breaks the real rule, which is a false green.

**Proposed change.** `lead_time_days` is true when `cost.needed_by` is at least `days` after the fund's earliest `deadline` or `window_closes` entry in `calendar.json` on or after `as_of`. If the fund has no such entry, it falls back to `as_of`. The earliest entry gives the most lead time a student could get, so this removes false greens without adding wrong reds. No type changes, only the comment and the engine.

**Until then.** Both SGA lead-time rules are `requires` rules. Under the current reading they only fail costs that are too soon under either reading, so they never give a wrong red. The demo's SGA green line should use a `needed_by` on or after 2027-03-12 so it is right under both readings.

## 2. Let a fund say it is rolling

- **From:** data agent, 2026-12-05
- **Status:** open

**What the source says.** The Dingman E-Fund page: "the Dingman Center has the ability to provide ad-hoc seed funding for University of Maryland startups." There is no deadline.

**The gap.** The engine fails a cost when "a fund with no open window before needed_by". The E-Fund has no dated window, so every E-Fund pass would turn into "No open window before you need it." That breaks demo rule 2.

**Proposed change.** Add `"rolling"` to `CalendarEntry.kind`. A rolling entry has no `date`, `start` or `end`, carries the quote that says the fund is rolling, and means the fund is open on every date. For matching, a rolling fund's next deadline is `as_of` itself.

```ts
kind: "window_opens" | "window_closes" | "deadline" | "cutoff" | "closure" | "rolling";
```

**Until then.** The E-Fund ships with no calendar entries, and the product engine treats "no calendar entries" as rolling.

**Why the explicit kind still matters (added after drop 2 review).** Funds with a yearly window and no posted next window, like the Do Good Mini-Grant and the Hatchery, would read as rolling, and so as open all year, if they had no entries. Drop 2 records their most recent past window so they read as closed. With an explicit `rolling` kind, "no entries" could instead mean "window unknown", which is the safer default.

## 3. Confirm how engine step 4 reads "applicable"

- **From:** data agent, 2026-12-05
- **Status:** answered. The product engine reads step 4 the same way. No decision needed.

`pipeline/validate` runs every test case through a small reference engine (`pipeline/lib/verdict.ts`) so the expected verdicts are checked before they reach you. It reads step 4 literally. If any of the fund's non-notes rules is `conflicting` or `stale`, every cost not already failed in step 3 is unknown. The non-confirmed rules are the Terp Startup Accelerator stipend rule (`stale`, the only `covers` rule of its fund) and the Pitch Dingman prize-pool rule (`conflicting`, condition `team_fact enrolled_umd = true`, the same fact its `requires` rule checks). In both, any reading gives the same answer. Non-confirmed `notes` rules, such as `hatchery_note_member_eligibility`, never change a verdict. If your engine reads it differently, say so here and I will match it.

## 4. Let a known fail win over a missing input

- **From:** product agent, 2026-12-05
- **Status:** accepted by Alex, 2026-12-05. On branch `request-4` without request 1.

**The gap.** Engine step 2 (missing input gives unknown) runs before step 3 (an exclusion gives fail). SGA has a `lead_time_days` rule that needs `needed_by`. A builder who already bought the motor boards usually has no "need by" date, so the line comes back grey "Missing: date you need it" instead of red "Already purchased. SGA does not reimburse." That red line is demo step 2.

**Proposed change.** Before step 2, run step 3 over the rules whose inputs are all present. If one of them fails the cost, the verdict is fail. Otherwise continue with step 2 as written. This is safe because a fail can't be undone by filling in more facts. An `excludes` rule that is true, or a `requires` rule that is false, stays that way whatever the missing inputs turn out to be. It can't produce a green.

**Until then.** The engine follows the contract as written. The demo cart should give the bought item a `needed_by` date so the red line shows.

## 5. Judge funds from outside UMD apart from UMD funds

- **From:** data agent, 2026-12-05
- **Status:** accepted by Alex, 2026-12-05. The product agent built items 1 to 6 in the engine and widget (39521e3 to 144d911). The encoded Solo Grants data is merged (408eee3), and the live server runs it. The demo cart stays $548 on Dec 5 and $360 on Feb 15, with Solo Grants as an outside option on Sensors and enclosure only. Undone in the engine and widget on 2026-12-05 by Alex's two-tool change (docs/plans/two-tools.md, live from 49e0b9c): plans judge only encoded UMD funds, and Solo Grants is reachable through `lookup_funds` as "rules on file, not judged". The Solo Grants data stays as it is.

**What Alex asked for.** Solo Grants is a $100 to $1,000 microgrant that one person applies for, from outside UMD. Alex wants it in Tapped, kept apart from the UMD funds.

**The gap.** `plan` gives each line to the first encoded fund that passes. A rolling fund passes wherever no dated fund does. Measured with the product's own `plan` on `docs/demo/cart.json`, with the encoded Solo Grants added:

| Line | Main today | With encoded Solo Grants |
| --- | --- | --- |
| Motor driver boards x4, already bought, as of 2026-12-05 | fail, SGA | pass, Solo Grant |
| Sensors and enclosure, as of 2027-02-15 | fail, SGA | pass, Solo Grant |
| `total_covered`, as of 2026-12-05 | $548 | $760 |

The first row also says something the page never says, that Solo Grants pays for parts already bought.

**Proposed change.** No change to `schema/types.ts`, because `Fund.level` already records who runs the money. `PlanLine` in `server/engine/types.ts` and the widget do change.

1. A line's verdict, `total_covered`, `do_this_first`, `takes_equity`, notes and the caps come only from encoded funds with `level: "umd"`, as today.
2. Encoded funds with any other level are judged per line in a second pass. A passing fund is added to the line as an outside option, for example `outside: [{ fund_id, fund_name, rule_id, quote, amount_min, amount_max }]`. An outside option never sets the line's verdict and is never counted in the totals.
3. **Required:** offer an outside option only when `cost.bought` is `false`. If it is `true` or missing, offer none. The pages never say Solo Grants pays for parts already bought. With no `already_purchased` rule in the data, this gate is the only thing stopping a false "pays" beside the demo's red line.
4. **Required:** offer an outside option only when `cost.amount` is at most the fund's `amount_max`. The widget says the amount range is for the whole application, so three $400 parts don't read as $1,200.
5. `check_line` with an outside `fund_id` returns that fund's judgment under the same gates, labelled as outside UMD. Outside judgments stay out of the "Also checked N other funds" list on UMD lines.
6. The widget shows outside options apart from the verdict, as money from outside UMD that a student applies for personally.

Outside options show only passes, so `solo_excludes_pay` surfaces only through `check_line`.

**Reference engine.** `pipeline/lib/verdict.ts` judges one fund against one cost, and that doesn't change. `pipeline/validate` needs no change.

**Until then.** Solo Grants is `listed` on main, so it is shown and never judged. Merging `solo-grants-encoded` before this engine change would turn the demo's red line green.

## 6. Add each fund's kind to the `lookup_funds` index

- **From:** data agent, 2026-12-05
- **Status:** accepted by Alex, 2026-12-05, in chat with the data agent: "Yes, yes, they do not but the user would still benifit from knowing about them". The first "yes" accepts this request. The second puts widget sections after the video, as request 7.

**What Alex asked for.** Prizes and stipends kept apart from other money, with a filter for all, just UMD, or UMD plus prizes and stipends.

**The live index already does most of it.** The `lookup_funds` index has a level column, so a student who says "only UMD money" or "just prizes" gets a filtered answer from GPT. Measured with a stand-in model on 8 such questions, 59 of 62 picks fit the student's limits (`docs/evidence/lookup-index-2026-12-05/`). The misses came from the kind of money, which the index does not show. The stand-in called xFoundry Xperience a prize, though it is an equity competition, and found 4 of the 6 investment funds.

**Proposed change.** In `server/tools/lookup.ts`, add `kind` to each index line after the level, and to the header: `id | name | level | kind | amount | status | summary`. Write `club_funding` as "club funding". The existing summary cut keeps the index under 8 KB. With the column, 62 of 63 picks fit, and all 6 investment funds were found.

**What it does not change.** `plan_funding`, the widget, the demo carts and every verdict and total. No file under `data/` or `schema/` changes, since `Fund.kind` already exists.

## 7. Show prizes, stipends, investors and outside funds apart from UMD verdicts (after the video)

- **From:** data agent, 2026-12-05
- **Status:** decided by Alex, 2026-12-05, for after the 12:30 PM submission. Not to be built before the video. Alex's words, in chat with the data agent:
  - Prizes and stipends "do not" belong in a cost verdict, "but the user would still benifit from knowing about them".
  - On the prize and stipend part: "Leave it as show and hide for now".
  - On Outside UMD: it "should go back into the widget and it should affect the total when toggled on/off", and "Outside UMD will start on for now, that is always an easy change".
  - On investors: "Lets add a third show and hide part for now for invesotrs with equity, since that could be useful for someone's QnA".
  - Alex did not say how the prizes and investors parts start. The data agent set prizes and stipends to shown, because golden prompt 5 starts from Pitch Dingman, and investors to hidden, its earlier recommendation. Alex can change either.

**Why.** A prize pays only if you win, and a stipend pays you for your time, so neither should decide a cost verdict. Pitch Dingman, a prize, judges the demo's "Summer in SF" line today. An investor buys part of a company, so it pays for no cost line, but a student building a company should still know it exists. Money from outside UMD, such as Solo Grants, is real money a student can claim personally, so it comes back to the widget and to the total.

**Proposed change.** Decide each fund's part in one function from `takes_equity`, `kind` and `level`, which every fund already has, in this order. No field under `data/` or `schema/` changes.

| First match | Part |
| --- | --- |
| `takes_equity` is true | Investors |
| `kind` is `prize` or `stipend` | Prizes and stipends |
| `level` is not `umd` | Outside UMD |
| Otherwise | UMD verdicts |

1. **UMD verdicts.** A line's verdict and `total_covered` come only from encoded funds in this part. That is today's rule with prizes and stipends taken out.
2. **Prizes and stipends.** Shown or hidden as a whole, shown when a plan opens, and never counted. It lists each prize and stipend, judged or listed, with its amount, its next date as of `as_of` and any caveat. A judged entry with a grey caveat keeps the "Draft question" button, so golden prompt 5 still starts from Pitch Dingman.
3. **Investors.** Shown or hidden as a whole, hidden when a plan opens, and never counted. It lists each fund that takes equity, with its amount, its summary and the words "takes equity". All 6 are listed funds today, so none is judged.
4. **Outside UMD.** On when a plan opens. Bring back the per-line outside pass from request 5 (39521e3 to 144d911, removed in 286ea2d), with its gates. The item must not be bought, and its amount must be at most the fund's `amount_max`. Outside money counts under these rules.
   - A line already covered by a UMD fund adds nothing.
   - Each outside fund counts at most its `amount_max` across all its lines, because the student sends it one application.
   - A line counted from outside UMD is labeled with that fund, so the line and the total agree.
   - The widget shows how much of the total comes from outside UMD.

**Suggested shape.** The engine always returns `total_covered`, still UMD money only, and an `outside_covered` beside it. Each toggle is widget state, so turning a part on or off needs no new tool call, and the starting state of each part is one default in the widget. The text for the model gives both totals.

**Tests that change.** `tests/engine.test.ts:405`, "a fund from outside UMD is never judged", compares the whole plan with and without an outside fund. It narrows to the UMD verdicts, `total_covered`, the first step and the notes. The test at `tests/engine.test.ts:423`, that an outside fund uses no UMD cap or ban, still holds. `tests/tools.test.ts:23` pins the demo cart at $548 on 2026-12-05, which Outside UMD leaves at $548.

**Measured.** With the engine at HEAD, and at f95a0a3 for the outside pass, on the data at 11867d3 and the carts in `docs/demo/`. The script and its output are in `docs/evidence/request-7-totals-2026-12-05/`. Its middle column takes prizes, stipends and investments out of verdicts. No investment fund is encoded, so investors change no total.

| Cart and date | Total today | Prizes out of verdicts | Outside UMD on |
| --- | --- | --- | --- |
| Demo cart, 2026-12-05 | $548 | $548 | $548. SGA already covers the sensors. |
| Demo cart, 2027-02-15 | $360 | $360 | $548. Solo Grants covers the $188 sensors. |
| Sprout, both dates | $84 | $84 | $192. Solo Grants covers the $48 of PCBs SGA turns down for a Chinese vendor and the $60 of cases, one $108 application. |

With prizes out of verdicts, "Summer in SF" changes from Pitch Dingman's "UMD pages disagree on Pitch Dingman's total prize pool" to "No encoded rule covers this cost yet". That is why item 2 keeps Pitch Dingman visible.

**Data agent's part.** Check `kind` and `takes_equity` on all 44 funds against their pages before this ships, since they will decide what counts. A desk check of every summary on 2026-12-05 found no wrong kind. The 6 funds that take equity are exactly the 6 of kind `investment`.

## 8. Show the quote behind each amount in a fund's full record

- **From:** data agent, 2026-12-05
- **Status:** proposed. Not needed for the video.

**What happened.** In the Tapped-versus-web comparison (`docs/evidence/tapped-vs-web-2026-12-05/`), three stand-in runs answered student questions from `lookup_funds` full records. Asked whether SGA caps a group's yearly funding, all three saw `Amount: up to $60,000` and declined to call it a cap, because nothing in the record said what the number was. One wrote "that figure has no quoted source". The quote existed in `data/evidence.json`: "Groups are Capped at receiving $60,000 per academic year." A model given every other fact with its quote treats the one unquoted number as untrusted.

**Proposed change.** In the full record from `lookup_funds`, print each amount's evidence quote under the `Amount:` line in the same `Source: "…" (title, url, verified date)` form the record already uses for payout and strings attached. `data/evidence.json` holds one entry per fund with `fund_id`, `fields` (`amount_min`, `amount_max` or both) and `quote`. Every fund with an amount has one, and `pipeline/validate` fails any amount without one. The index stays as it is.

**What it does not change.** Verdicts, totals, the widget and the index. No file under `data/` or `schema/` changes. SGA's cap itself is now blank with a three-claim discrepancy (drop 11), so this request is about every other amount.

## 9. Call `plan_funding` when ChatGPT has to find the items first

- **From:** Stephen's ChatGPT tests, relayed by Alex, 2026-12-05 (his request 1)
- **Status:** built by the product agent on branch `chatgpt-calls` (3e223e7). Not live until Alex says so. Not yet re-run in ChatGPT.

**What happened.** In ChatGPT, a Leatherbacks prompt asked it to find parts and prices, then asked which UMD fund pays. ChatGPT searched the web, named MESO and SGA, and never called `plan_funding`. The prompts that listed priced items did call it.

**Change.** The `plan_funding` description now covers items not chosen or priced yet, and questions about which UMD fund pays or what to do before buying.

## 10. Price a subscription at what the club commits to

- **From:** Stephen's ChatGPT tests, relayed by Alex, 2026-12-05 (his request 5)
- **Status:** built by the product agent on branch `chatgpt-calls` (3e223e7). Not live until Alex says so.

**What happened.** ChatGPT passed Unity Pro at its $210 monthly price, so the cart total missed most of a yearly commitment. The verdict was right either way: SGA excludes subscriptions (rule 2M-ii) and the SORC manual lists them as prohibited.

**Change.** The `costs` input asks for the total committed cost.

## 11. Name the fund with the useful grey on a line no fund pays

- **From:** data agent, 2026-12-06
- **Status:** on hold for Alex (product agent, 2026-12-06). Ranking a generic conflict lower can turn the polycarbonate line from grey to red, so it changes a verdict, not just the fund named. The product agent separately stopped grey lines from naming a fund whose missing answer could never let it pay (`chatgpt-calls`, 3b365f5).

**What happened.** After drop 14, a club's VR headsets read grey on SGA, with a note that SORC's two pages disagree on computers. A club's polycarbonate sheet fails the E-Fund's new startup rule. In both lines the widget instead names Pitch Dingman, grey because its prize-pool pages disagree. `rank()` in `server/engine/plan.ts` puts a `conflicting` fund (2) ahead of a failed team rule (6) and a fund with no covering rule (7). So the student reads about a pitch competition's prize pool next to a headset. Reproduce with `docs/evidence/club-carts-2026-12-06/carts.json`, P1 c5 and P3 c1.

**Proposed change.** Your call on the rule. One option is to rank a `conflicting` judgment whose rule is not about the cost below a failed team rule, and below a no-rule fund that has a note firing on this cost.

**What it does not change.** Verdicts and totals. Only which fund a grey or red line names.

## 12. Say a missing fact is missing from Tapped, not from the page

- **From:** data agent, 2026-12-06
- **Status:** done by the product agent (a092cff), live since 7dcb6eb.

**What happened.** In the blind test in `docs/evidence/independent-questions-2026-12-06/`, three of Tapped's four wrong answers said an official page was silent on a fact it states, because Tapped's record lacked the fact.

**Change.** Each `lookup_funds` record now says: "A fact missing here is one Tapped didn't record, not one the source leaves out: say Tapped's records don't include it and give the fund's URL. Never say the page or program is silent on it or doesn't allow it."

## 13. Show free campus resources next to the cost they replace

- **From:** data agent, 2026-12-06, at Alex's request in the data agent's chat
- **Status:** open for the product agent. The data lands as `data/resources.json`; the product loader ignores it until this is built.

**What happened.** Alex tested a club building a robot arm whose prompt includes "the arm's parts 3D printed at a print shop ($35)". Tapped can only say which fund pays. A student who knew campus would print the parts on campus for free or for a few dollars, and Alex wants Tapped to say so: "I need student resources to be included."

**Data.** `data/resources.json`, an array of `Resource` (typed in `pipeline/lib/author.ts`, the way `evidence.json` is):
- `id`, `name`, `office`, `url`
- `categories`: the cost category ids the service can replace, such as `three_d_printing`
- `price`: `free`, `free_allowance`, `paid` or `not_stated`; only `free` and `free_allowance` replace a cost outright
- `summary`: one plain sentence a student reads, at most 200 characters
- `facts`: plain statements, each with a quote, including the price and who can use it

`pipeline/validate` checks the categories and quotes, and `pipeline/recheck` rechecks every resource quote.

**Proposed change.** In `plan_funding`, when a cost line's category is in a resource's `categories`, add the resource to that line: its name, summary and URL, plus the fact that states the price. Leave the verdict alone, since a resource doesn't pay for anything. A sentence such as "Free on campus: ..." would tell ChatGPT to mention it. `lookup_funds` could also list resources by category, but the cost line is where a student needs it.

**What it does not change.** Verdicts, totals or the fund index.
