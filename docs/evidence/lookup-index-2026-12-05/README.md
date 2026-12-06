# Does the `lookup_funds` index lead a model to the right funds?

Run on 2026-12-05 against `main` at 34a5db2. A stand-in model (Claude Sonnet, not ChatGPT) read the index and picked fund ids for questions it saw without answers. The questions were written before any run.

| File | What it is |
| --- | --- |
| `live-index.txt` | `lookupFunds(ds)` with no ids, as live. 8,018 bytes. |
| `live-index-kind.txt` | The same index with a `kind` column. Each summary gives up about 8 characters, so it stays at 8,016 bytes. |
| `questions.json`, `heldout.json` | 37 student questions, each with the funds a good answer must include. |
| `filter-questions.json` | 8 questions that limit the answer, such as "only UMD" or "only investments". |
| `live-answers.json` | The stand-in's picks for the 37 questions from `live-index.txt`. |
| `filter-live.json`, `filter-kind.json` | Its picks for the 8 filter questions from each index. |

Rerun the scoring with `node score-index.mjs live-answers.json` and `node score-filter.mjs filter-live.json`.

| Test | Live index | With `kind` column |
| --- | --- | --- |
| 37 questions, at least one right fund | 16 of 16 and 20 of 20 | not run |
| 8 filter questions, picks inside the limits | 59 of 62 | 62 of 63 |
| "Show me only the investment funds" | 4 of 6 found | 6 of 6 found |

The F-1 question is answered by a tax note, not a fund, so it is not scored. Each filter result is one run of 8 questions, so the difference between the two indexes is small and may be noise.
