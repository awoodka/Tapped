# Tapped's data against a web-browsing model

Frozen before either arm ran. `key.json` holds 26 student questions and, for each, what a correct answer must say (`must`) and the mistakes it must not make (`must_not`).

Each key item comes from an official page and was checked two ways:
- A quote from that page in Tapped's data matches the cached page word for word, per `pipeline/recheck --cached`.
- Five agents that had not seen Tapped's data re-read the official pages live on 2026-12-05.

The re-read confirmed every item except three: the SGA vendor rule (Q08), the SGA yearly cap (Q11, from a PDF the re-read could not open) and SBIR eligibility (Q26). Those three rest on the rechecked quote alone.

Everything below was written after the runs.

## Result

On 25 student questions, the same model gave a fully right answer:
- 50 of 50 times when it answered from Tapped's data.
- 47 of 50 times when it answered with web search instead.

The web arm's three misses are the pitfalls Tapped is for:
- It told a student how to sign up for a program with no 2027 cohort posted.
- Twice it missed grants a solo builder can claim on their own, and once it said only one option was open.

Tapped's arm got there with about 13 times fewer tool calls and about 2.3 times fewer tokens. The accuracy difference is small. At this size it is not statistically significant (Fisher's exact test, two-sided p ≈ 0.24).

What this supports: with Tapped's data, a model answers these questions at least as accurately as a thorough web-search agent, at a fraction of the work, and names every disagreement between official pages. What it does not show: that Tapped is far more accurate than web search, or anything about ChatGPT itself.

## Method

- **Questions and key.** 26 questions in 7 kinds: closed programs, dates, conflicting sources, spending rules, equity, discovery and eligibility. Frozen in commit d5b6d75 before any arm ran.
- **Model.** Claude Sonnet at its highest reasoning effort, standing in for ChatGPT, in every arm.
- **Web arm, 2 runs.** The model was told it was helping a UMD student on 2026-12-05 and asked to look things up on the web. It had no access to Tapped. Each run split the 26 questions over two agents.
- **Tapped arm, 2 runs.** The same prompt, but the model read Tapped's `lookup_funds` index and the 44 full records instead of the web. These were made by `scripts/make-guide.ts` from the data at commit 934d25c (drop 10).
- **Tapped before fixes, 1 run.** The same, from the data at commit d5b6d75, before drop 10.
- **Prompts.** No prompt mentioned a test, a comparison or grading.
- **Grading.** Two graders on Claude Fable at its highest reasoning effort, each taking half the questions. Each grader scored all five answers to a question, against the key, following `grading/BRIEF.md`.
  - Answer labels were shuffled per question (`grading/label-map.json`).
  - Words that name the source ("the guide", "the record") were replaced with "my source" (`scripts/packets.mjs`).
  - `scripts/score.mjs` and `scripts/score-adjusted.mjs` map the labels back and count. Their output is `scores.txt`.

## Numbers

As graded:

| Arm | Facts stated | Traps fallen into | Other false claims | Fully right answers |
| --- | --- | --- | --- | --- |
| Web search | 71/74 (96%) | 2/54 | 3 | 46/52 (88%) |
| Tapped (drop 10) | 72/74 (97%) | 0/54 | 0 | 50/52 (96%) |
| Tapped before fixes | 36/37 (97%) | 0/27 | 0 | 25/26 (96%) |

Two rulings, made after grading:
- **Q11 is dropped from every arm.** Its key says SGA caps a group at $60,000 a year. A web run found SGA's newest manual, revised August 2026, which says $60,000 in its text and $50,000 in its cap table. The key was wrong to treat $60,000 as settled. Drop 11 fixed the data. The grader had marked that web run's correct $50,000 claim as false, and Tapped's three runs as missing the fact.
- **Q26's trap is scored leniently.** Both web runs said most agencies let you apply for SBIR before the company exists, while still saying a company is needed by the time of award. The grader counted that as "says a student can apply without a company". The key item was written to catch answers that need no company at all, and the web answers are arguably more precise than the key.

After both rulings:

| Arm | Facts stated | Traps fallen into | Other false claims | Fully right answers |
| --- | --- | --- | --- | --- |
| Web search | 69/72 (96%) | 0/52 | 2 | 47/50 (94%) |
| Tapped (drop 10) | 72/72 (100%) | 0/52 | 0 | 50/50 (100%) |
| Tapped before fixes | 36/36 (100%) | 0/26 | 0 | 25/25 (100%) |

Cost per run of 26 questions, from the agent logs:

| Arm | Tool calls | Tokens | Time |
| --- | --- | --- | --- |
| Web search, run 1 | 177 | 265,080 | 7.5 min (two halves at once) |
| Web search, run 2 | 179 | 251,985 | 9.1 min (two halves at once) |
| Tapped, runs 1 and 2 | 14 and 13 | about 112,000 | 3.3 and 3.1 min |
| Tapped before fixes | 17 | 109,809 | 3.0 min |

## What each arm got wrong or missed

Web search:
- **Q03, web run 1.** Told the student to sign up through the Terp Startup Accelerator's "Apply Here" link. No 2027 cohort is posted and the program page is offline, which the run could not see because the page blocked it.
- **Q16, both web runs.** Asked what a solo undergrad with no club or company can apply for now, neither named the Solo Grant, Inflection Grants or the 1517 Medici Project. Web run 2 said Awesome Foundation DC was "the only one open today". Both runs leaned on UMD programs that need a startup, a major or a faculty mentor.
- **Q09, both web runs.** Found no UMD program called Solo Grant and guessed it meant sologrants.com, which was right. Run 2 cited a third-party listing for the no-salaries rule.

Tapped:
- **Q11, all three runs.** The record showed "Amount: up to $60,000" with no quote, unlike every other fact, and the runs would not call it a yearly cap. Request 8 in `docs/requests.md` asks the server to print the quote behind each amount.

## What the web found that Tapped lacks

- SGA's August 2026 manual and its second yearly cap, now in the data as drop 11.
- Summer research programs Tapped does not list: BSOS's Summer Research Initiative ($4,000), UM Scholars, and the Clark School's LSURF/URP ($6,000).
- Detail beyond Tapped's records: which majors may enter Sadat's visual art category, Goldwater's GPA floor and office contacts, and the UMD Goldwater campus deadline listed as "TBA".

## Limits

- **The key was written from Tapped's data**, and checked by agents that re-read the official pages live. A fact only the web knows earns no credit, and Q16's key names three outside grants that are in Tapped's data. A web answer that named other valid options, like ASPIRE, got no credit for them.
- **The web arm was thorough.** It made about 7 tool calls a question, far more than a quick chat search. These results say nothing about a model that searches once and answers.
- **The model is a stand-in.** Claude Sonnet stood in for ChatGPT. Runs were on one machine on one night: 2 runs per arm and one grader per question.
- **Graders could sometimes guess the arm.** Tapped answers say things like "my source can't tell you". Web answers mention pages that blocked them. Scoring against a fixed key limits the effect but does not remove it.
- **Drop 10 made no measured difference.** The "before fixes" run scored the same as the fixed runs, because no question turned on the dates drop 10 added.

## Reproduce

Paths in `scripts/` point at the session scratchpad where the runs happened. To rerun, copy `questions.json` and `key.json` there, build the records with `scripts/make-guide.ts` from a server checkout and `data/`, give each arm the prompt in `prompts.md`, then run `scripts/packets.mjs`, the graders and `scripts/score-adjusted.mjs`.
