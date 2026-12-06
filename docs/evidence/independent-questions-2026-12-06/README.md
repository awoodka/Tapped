# Tapped vs web search on questions Tapped didn't write (2026-12-06)

The 2026-12-05 comparison (`../tapped-vs-web-2026-12-05/`) used questions and an answer key written from Tapped's own data. Its main limit was that the test was built from the thing being tested. This round removes that limit. The questions came from an agent that never saw Tapped's data, and a grader checked every reply against the official page itself.

## What ran

- **Questions.**
  - 20 student questions (`questions-1.json`, `questions-2.json`; answer pages in `questions-source.json`), written by a Sonnet agent from official pages it found and read. Each comes with the page that answers it.
  - Stephen's three real club messages from his ChatGPT tests (`messages-s.json`): P1 Leatherbacks parts, P2 Food Science hot cocoa on Dec 7, P3 XR Labs headsets and Unity.
- **Two arms**, Sonnet at xhigh effort, one run each:
  - **Web:** web search and fetch only.
  - **Tapped:** only Tapped's two tools (`lookup_funds`, `plan_funding`), served in memory from the `chatgpt-calls` code (3e223e7) with drop 14 data. Tool descriptions were shown exactly as ChatGPT sees them. For the club messages it could also search the web for item prices, but not for funding.
- **Grading.**
  - Fable at xhigh effort, one grader per set, blind.
  - Each item showed two replies as X and Y, assigned by a hash (`label-map.json`). Words that name the source and the verified-date tags were rewritten before grading (`scripts/packets.mjs`).
  - For the 20 questions, the grader read each answer page and graded each reply right, partly, unanswered or wrong (`grading/BRIEF-questions.md`).
  - For the club messages, it marked a 13-item checklist built from the SORC manual, SORC purchase page, SGA manual, E-Fund, MESO and MRC pages (`grading/BRIEF-messages.md`).

## Results

**20 independent questions** (`grading/grade-1.json`, `grading/grade-2.json`; tally with `node scripts/score.mjs`):

| Arm | Right | Partly | Unanswered | Wrong | False or misleading claims |
| --- | --- | --- | --- | --- | --- |
| Web | 20 | 0 | 0 | 0 | 1 |
| Tapped | 5 | 6 | 5 | 4 | 8 |

**Stephen's three club messages** (`grading/grade-s.json`, 13 checklist items):

| Arm | Met | Missed | Contradicted | Other false or misleading claims |
| --- | --- | --- | --- | --- |
| Web | 11 | 2 (no Maryland Robotics Center; no perishables ban) | 0 | 1 |
| Tapped | 12 | 0 | 1 (headsets shown under the Dingman E-Fund) | 4 |

**Effort.** The web arms made 120 tool calls on the 20 questions, about 6 per question. The Tapped arms made 23, about 1 per question. The Tapped arms finished in about 2 minutes per 10 questions, against about 5 for web.

## Why Tapped lost the questions

- **Coverage.** Five questions were about programs Tapped didn't list: Launch UMD, SEE funding, Graduate Student Government funding, BSOS Undergraduate Experience Funds, and the Maryland Momentum Fund. The Momentum Fund was cut on purpose in drop 8. Tapped said so plainly, and the grader marked those unanswered.
- **"The page doesn't say."** Three of the four wrong answers said an official page was silent on a fact it states: Pitch Dingman takes grad students, the Hatchery needs at least two members, the sustainability mini-grant is $2,000 or less. The records lacked the fact, and the model reported the gap as the page's.
- **A stale source.** One wrong answer quoted SGA's undated per-meal food caps and missed the August 2026 manual's rule that food must be essential to the group's mission, with a $10 cap. It also missed that a group's Self-Generated Revenue can buy food and t-shirts.

## What changed because of it

- **Drop 15.** SGA's food note now quotes the August 2026 manual. Self-Generated Revenue is listed. The Do Good Mini-Grant record lists food among common expenses.
- **Drop 16.** Adds the facts the records lacked (Pitch Dingman and Do Good Challenge eligibility, Hatchery team size, the Sustainability Fund advisor rule, ArtsAMP grant types, ASPIRE and SPIRE requirements) and lists the Sustainability Mini-Grant. Launch UMD, SEE, GSG event funding and the BSOS Experience Funds are written and quoted on branch `stephen-fixes-more-funds` but held: with them the index no longer fits its limit with room for twenty more funds.
- **Request 12** (product agent, a092cff). Each record now tells the model a missing fact is one Tapped didn't record, never one the page leaves out.

Re-running these same 20 questions after those fixes would overstate the gain, because the fixes target them. A fresh question set is the honest re-test.

## Judgment calls

- **The graders flagged these as borderline:**
  - Q02 and Q08 Tapped "wrong" could be "partly", since they hedged rather than state a wrong fact.
  - P3.3 Tapped "contradicted" hedged too. The stand-in passed no team facts, so the line stayed grey on the E-Fund's startup question.
  - Flipping all three changes no headline count by more than 2.
- **The TerpLink claim** counted against both arms. The grader marked it low confidence, because SGA's own pages disagree on whether the budget form is still on TerpLink.

## Limits

- One run per arm. Replies vary between runs, so these are single samples, not rates.
- Sonnet stand-ins, not ChatGPT. The web arm was thorough, at about 6 searches and fetches per question. Real ChatGPT may search less.
- Graders could sometimes tell the arms apart by style. Tapped replies list per-item verdicts, and web replies carry prices and links.
- The question writer could not reach r/UMD, so the questions are inferred from what official pages address, not taken from real student posts.

## What it means for the claim

- Tapped does not beat a thorough web agent at general UMD funding questions, and the 2026-12-05 result (50 of 50 against 47 of 50) should not be read that way.
- On club purchases, the path Tapped was built for, the two arms were close: 12 of 13 checklist items against 11 of 13. Tapped caught the Maryland Robotics Center and the perishables ban, which the web arm missed. It also made more small misstatements.
- What Tapped clearly offers here is speed and cost (about a sixth of the tool calls), plus per-item verdicts with quotes. Whether it's more consistent across runs was not measured.
