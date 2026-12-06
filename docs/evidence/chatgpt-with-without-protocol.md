# Real ChatGPT, with and without Tapped

How to show, in the real ChatGPT app, what Tapped changes. It adopts the method in Stephen's test notes (2026-12-05) and adds a "without" arm. Nothing here runs until Alex says go, because the "with" arm needs drop 14 and the `chatgpt-calls` tool descriptions served to ChatGPT, through either a deploy or a laptop tunnel.

## What it answers

- Does ChatGPT call Tapped on its own when a student asks about club purchases?
- What does it pass in (categories, prices, dates, team facts)?
- Given the same message, does the reply with Tapped avoid the pitfalls the reply without it falls into?

## Arms

- **With.** A custom connector pointing at a server that runs `stephen-fixes` data and `chatgpt-calls` code. No other funding plugin on.
- **Without.** The same account with every funding plugin off. Web search on.

## Messages

Stephen's P1 (Leatherbacks parts), P2 (Food Science hot cocoa, Dec 7) and P3 (XR Labs headsets and Unity), sent exactly as written, plus golden prompt 1 (Sprout) from `golden-prompts.md`.

## Rules (from Stephen's method)

1. A new Temporary Chat for every run.
2. Never type @ or name the app.
3. After any tool description change, refresh or re-add the connector. ChatGPT keeps the old tool list until you do.
4. Don't touch the widget. Transcribe every line exactly: item, verdict, fund, reason or quote, "Missing:" fields, totals. Copy the reply with the copy button and take a screenshot.
5. Run each message 3 times per arm. Replies vary between runs.
6. Never buy, order or check out. No share links. Don't change other settings. Don't record the account email. Delete the temporary connector afterwards.

## Scoring

Score every run with the checklist in `club-carts-2026-12-06/` (the same one the stand-in runs use, built from the SORC manual, SORC Purchase Requests page, SGA manual, E-Fund page, MESO and MRC pages). Report per arm: tool called (yes or no), checklist items met, missed and contradicted, and false funding claims. Report counts across all runs, not the best run.

## What it can't show

Three runs per arm can't establish a rate. It shows behavior, not a statistic. The "without" arm's answers depend on what the web had that day.
