# What official sources say that Tapped didn't record (2026-12-06)

Tapped exists to do the digging a UMD student builder would otherwise do: open the finance manual, the bylaws PDF, the application form and the FAQ, and find the rule that decides whether they get the money. This sweep measured how much of that information was still left unread, and collected it with exact quotes.

A second model reviewed every fact against its quote, and the facts that survived were merged into `data/` as drop 19. See [Review and merge](#review-and-merge).

## What ran

1. `scripts/where-facts-live.mjs` counted where the quotes already in `data/` come from.
2. `scripts/unread-links.mjs` opened all 54 fund pages and listed every linked PDF, Google Doc, form and policy page that no `*.sources.md` log mentions (`results/unread-links.json`).
3. Eight agents, grouped by office, each took a batch of funds and followed `scripts/SWEEP.md`. Each one read the fund page, every page already logged for it, every unread document, one more level of links, and a web search of the sponsor's site. They wrote `proposals/<fund_id>.json` and nothing else.
4. For each fund and each of 13 things a student needs to know, an agent either proposed a fact with an exact quote or marked the field silent, listing the pages it checked. The 13 are who can apply, amount, typical award, dates, what it pays for, what it won't pay for, lead time, how the money arrives, tax, how to apply, how winners are picked, obligations and contact.
5. `scripts/verify-proposals.ts` re-fetched every page and confirmed that every quote appears on it, word for word. It ran once inside each agent and once more on all 54 files afterwards (`results/verify-all.txt`).

## Results

**Already in Tapped before the sweep.**
- 84 of the 278 quoted fund facts in `data/` (30%) come from somewhere other than the fund's own page.
- 12 of SGA's 14 fund rules come from SGA's finance manual PDF or SORC's Finance Manual Google Doc, not from a web page a student lands on.

**Linked but never read.** The 54 fund pages link to 66 documents no log mentions. Most are application forms, honor rolls and old cohort booklets. About 15 looked like rules, dates or eligibility, and the four opened first all held facts Tapped lacked.

**The sweep.**

| Measure | Count |
| --- | --- |
| Funds swept | 54 of 54 |
| Quoted facts proposed | 1,177 |
| Quotes found word for word on the live page | 1,177 |
| Quotes Tapped doesn't already hold in any form | 1,107 |
| From somewhere other than the fund's own page | 740 (63%) |
| From PDFs | 189 |
| From Google Docs | 123 |
| From forms | 24 |
| Facts that conflict with Tapped or with another official page | 17 |
| Funds Tapped doesn't list, found along the way | 59 leads |
| Pages that couldn't be read | 61 (15 sign-in, 16 JavaScript-only, 11 not found, 4 refused, 15 other) |

**Coverage.** 54 funds times 13 fields makes 702 cells (`results/coverage-grid.txt`):
- **396 cells** gained a new quoted fact.
- **207 cells** were checked and no official source states the fact, so Tapped can say the office doesn't publish it.
- **99 cells** weren't addressed. Some are already in Tapped, such as an amount, and the rest still need a look.

## Review and merge

The checker proves a quote is on its page. It doesn't prove the plain-English statement reads the quote right. So every fact went through a second review before merging.

1. **Closing the unaddressed cells.** Two more agents took the 68 cells that the first sweep left open and Tapped didn't already cover (`results/gap-cells.json`). They closed each one with a quoted fact or a record of the pages that say nothing (`proposals-gaps/`). That added 74 facts, every quote verified live.
2. **Review.** Eight reviewers on a different model from the authors followed `scripts/REVIEW.md`. For each of the 1,251 facts they chose keep, rewrite or drop, and wrote the statement a student will read (`reviews/`, `reviews-gaps/`). `scripts/check-reviews.mjs` checks every file.
3. **Conflicts.** Some statements named two official sources that disagree but carried one quote. `conflicts.json` turns those into discrepancies with one quote per side, and restates four statements to what their quotes say.
4. **Merge.** `scripts/merge.ts` writes `pipeline/funds/sweep_2026_12_06.json` and its sources log from the reviews. A fragment's new `extras` field appends the conditions to funds defined elsewhere. Future dates on listed funds become calendar entries, and past dates stay conditions that say they are past. Nothing touches rules, amounts or the fund index, so no verdict changes.

| Measure | Count |
| --- | --- |
| Facts reviewed | 1,251 |
| Kept as written | 299 |
| Rewritten because the statement claimed more than its quote, or read badly | 549 |
| Dropped (duplicate, generic, unsupported, older than a newer source, or over the per-fund cap) | 403 |
| Conditions merged, on 54 funds | 820 |
| Calendar entries merged | 8 |
| Conflicts between official sources, now shown with both quotes | 10 |
| Quotes rechecked after the merge | 1,187 |

Two of every three statements that survived needed rewording. Examples of what the reviewers caught:
- **NSF GRFP.** The statement said a master's, doctoral or terminal degree makes you ineligible, even in your first year of a PhD. The quote says only: "If you have a master's degree, you are not eligible."
- **SBIR.** The statement added that a full-time student or employee elsewhere generally can't lead. The quote only requires the principal investigator's primary employment to be with the company at award and during the project.

The review also caught a wrong fact already in Tapped. Self-Generated Revenue was described as fundraising and sales money, and its own page defines it as money from a campus department. That was fixed in drop 18.

## Facts a student would have to dig for

| Fund | What a student would miss | Where it lives |
| --- | --- | --- |
| SGA | SGA money can never pay for hotels or lodging. Only a group's own self-generated revenue can. | SORC Finance Manual (Google Doc) |
| SGA | "3D printing services are not eligible for funding from the Student Activities Fee." | SGA Funding Process manual, revised August 2026 (Google Doc) |
| SGA | Airfare is capped at $150 per student per round trip, and only beyond 300 miles. | SGA Funding Process manual (Google Doc) |
| SGA | "Getting funded does not mean your payments have been completed." Spring payment requests are due by Reading Day. | SGA Funding Process manual (Google Doc) |
| Pitch Dingman | Ventures that raised over $400,000 or earned over $100,000 last year can't enter. | Rules Overview 2026-27 (Google Drive PDF) |
| Pitch Dingman | Prize money not claimed by the July fiscal year end is forfeited. | Rules Overview 2026-27 (Google Drive PDF) |
| NASA Human Lander Challenge | International students can be on a team but can't win prize money. | 2027 Phase 1 guidelines (PDF) |
| NASA Human Lander Challenge | The faculty advisor, not the students, decides how the prize money is split, and no student may be the team's financial contact. | 2027 Phase 1 guidelines (PDF) |
| SEE Collaborations Fund | Apply at least 3 weeks before the event. | Collaborations Funding Bylaws, October 2025 (PDF) |
| GSG event funding | Gifts, prizes and capital purchases are prohibited. | Best-practices guide, 2025 (PDF) |
| NSF GRFP | NSF issues no W-2 or 1099 for the stipend, so the student has to work out the tax. | GRFP Administrative Guide, April 2025 (PDF) |
| Goldhaber Travel Grant | The matching money must be secured before you apply. | Guidelines, updated August 2025 (PDF) |
| SORC self-generated revenue | Registering a student group doesn't make it tax-exempt, and it can't use UMD's tax ID. | SORC Finance Manual (Google Doc) |
| Sustainability Mini-Grant | Routine maintenance and equipment replacement aren't funded. | Proposal guidelines, February 2026 (Google Doc) |

Each row's exact quote and URL is in that fund's proposal file.

## What this doesn't show

- **It goes live only on a server restart.** The facts are in `data/` from drop 19, and ChatGPT sees them after the product server reloads.
- **Full records got bigger.** The fund index is unchanged at 7,977 bytes. One fund's full record grew from 20 KB to 38 KB (SGA), and a five-fund lookup is bigger still.
- **One review per fact.** Each statement was checked once, by one reviewer. A scan for numbers a statement states and its quote doesn't still flags year and cycle labels taken from the page, such as "fall 2026", which the rubric asks for. The proposal files keep the authors' original wording.
- **Some facts are low value.** They restate page text or give a contact line, and they're counted here anyway. So 1,107 is an upper bound on what's worth merging.
- **The agents assigned the "where it lives" labels.** The checker doesn't check them.
- **We haven't tested whether web search finds these.** The blind test found two rules web search missed, but these new facts haven't been put to a web-search agent.
- **The sweep found a wrong verdict, now fixed.** Tapped's engine marked a 3D-printed part green under SGA, which the August 2026 manual bans. Drop 17 added a `three_d_printing` category and the SGA rule.

## Rerun

From this folder:

```sh
node scripts/where-facts-live.mjs              # where today's quotes come from
node scripts/unread-links.mjs                  # rewrites results/unread-links.json
node scripts/record.mjs <fund_id>              # what Tapped has for one fund
node scripts/verify-proposals.ts [fund_id ...] # re-checks every proposed quote live
node scripts/tally.mjs                         # counts and results/coverage-grid.txt
node scripts/check-reviews.mjs                 # checks reviews/ against proposals/
node scripts/merge.ts                          # regenerates pipeline/funds/sweep_2026_12_06.* from the reviews
```
