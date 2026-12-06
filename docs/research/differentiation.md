# What makes Tapped better than a general agent with web search

Written 2026-12-05 by the data agent, from the blind comparison in `docs/evidence/tapped-vs-web-2026-12-05/`. Each point says whether it has been measured.

## Where Tapped stands out

1. **Every fact has a receipt.** Each amount, date and rule in a Tapped answer carries a quote from an official page and the date it was checked. Quotes are rechecked live, and where official pages disagree the record shows each claim. *Measured:* in 75 graded answers built from Tapped's data, the grader found 0 false claims. In 50 web-search answers it found 2. One was a link to apply for a program with no 2027 cohort, and the other said only one option was open. The web did find one disagreement Tapped had missed, SGA's two yearly caps, which drop 11 now records.
2. **It finds money a solo student can claim.** Asked what a solo builder with no club or company can apply for, all three Tapped runs named the Solo Grant, Inflection Grants and the 1517 Medici Project. Neither web run named any of them. *Measured, but only on one question.*
3. **It knows what's open and what's closed.** Closed programs are marked closed, with the last window and the next one when a page states it. *Measured:* no Tapped answer told a student to apply to a closed program.
4. **It decides cost by cost.** `plan_funding` tells a student which fund pays for each item in a cart, with the rule and its quote. A general agent has to read the SGA manual and guess. *Not measured yet.* It is the largest difference and the next thing to test.
5. **It's fast.** The same 26 questions took 13 to 17 tool calls from Tapped's data and about 178 with web search. *Measured.*

## Making it better

| Part | Merit | Status |
| --- | --- | --- |
| Add the programs the web found that Tapped lacked | Measured gap: two summer stipends and Sadat's eligibility rules | Drop 13 is on branch `data-drop-13`. It waits on the index byte budget: the index now has room for 18 more funds, and the product test asks for 20. |
| Show the quote behind each amount (request 8) | Measured gap: all three Tapped runs distrusted SGA's figure because it was the only fact with no quote | The product agent is building it, to go live with drop 13 before the golden prompts are recorded |
| Let ChatGPT add web results for funds Tapped doesn't list, labeled as unverified | Unmeasured. It trades some of point 1 for coverage, and Tapped answers already say when Tapped doesn't list something. | Not built. A decision for Alex after submission. |

## What to measure next

1. **Carts.** Give students' carts to ChatGPT with web search, and to ChatGPT with Tapped. Score each line's verdict against the quoted rule. This tests point 4.
2. **The golden prompts in real ChatGPT,** with the app connected and without. This is the only test on the product itself.
3. **Questions Tapped didn't write.** An agent that never sees Tapped writes questions from what students ask. Agents reading official pages blind build the key, and any valid program an answer names counts for it. This removes the bias of a key written from Tapped's data.
