# Authoring a fund

How to turn a fund's live pages into rules, calendar entries and test cases. Read this in full before writing anything. `pipeline/funds/sga.ts` and `pipeline/funds/sga.sources.md` are the worked example to copy.

## Why this is strict

Tapped tells a UMD student whether a fund pays for a cost. Every verdict traces to a sentence copied from a live page. A wrong green costs a student money they were told they would get back, so accuracy beats coverage. Six funds done right beat thirty done loosely.

## What you may write

- Only `pipeline/funds/<fund_id>.ts` and `pipeline/funds/<fund_id>.sources.md` for your fund.
- Never edit `data/` by hand. `pipeline/build` generates it. Never edit `schema/types.ts`, `pipeline/lib/`, other funds' files, `docs/`, `server/`, `widget/` or `tests/`.
- If the contract cannot express a rule, do not invent a condition type or bend another one. Leave the rule out, log why in your `.sources.md`, and report it.

## The recipe

1. Read the page with `pipeline/read <url>`. This prints the text exactly as `pipeline/recheck` will see it. Never take quote text from a summarizer, a search snippet, a web-fetch agent or memory. Earlier research quotes in this project were cut short by such a tool and are not trusted.
2. Copy each sentence behind a rule character for character into `quote.text`, including curly apostrophes and dashes, and the clause tag if the page has one, such as `(2T)`. Never paraphrase, summarize or shorten it, and never use an ellipsis. Line breaks may become single spaces. Several adjacent sentences are fine.
3. Write the rule with the narrowest condition the sentence supports, using only the condition types in `schema/types.ts`.
   - "Typically goes towards X, Y" covers X and Y only, not everything else.
   - If the sentence is ambiguous, leave the rule out and log why. Use `confidence: "conflicting"` only when official pages disagree, with a matching entry in `discrepancies`.
   - Never stretch a sentence to make a green verdict. No rule means unknown, and unknown is a fine answer.
4. Record dollar amounts and dates only when the page states them. Watch for stale pages, such as a heading that says one year and dates that say another, as on the SORC page. Log every inconsistency.
   - Every `amount_min` and `amount_max` needs an entry in the fragment's `evidence`: the fund id, the fields it backs, and a quote that states the number. `pipeline/validate` fails an amount that no evidence quote states, and `pipeline/recheck` checks evidence quotes like any other.
   - When pages disagree on a fact, decide which value to record in this order:
     1. The fund's own page beats any other page.
     2. Among pages of equal standing, a page with a stated date beats an undated one, and the newer date wins.
     3. If that still leaves two values, record neither. Leave the field blank and say why in the `.sources.md`.

     Whatever wins, add a `discrepancies` entry with every claim and its quote, so a student can see the disagreement.
5. Calendar entries: `window_opens` and `deadline` (the last day to apply), `cutoff` and `closure`. Every entry needs its own quote that contains the date.
   - The engine treats a fund with no calendar entries as rolling, meaning open every day. Leave a fund without entries only when a page says it is rolling or ad hoc.
   - A fund with yearly windows needs the most recent stated window recorded even if it is past, so the engine reads it as closed until a new window is posted.
6. Write test cases with `as_of: "2026-12-05"` and `verified_on: "2026-12-05"`.
   - Each rule needs at least two cases. For a non-notes rule, at least one must make it fire and one must not.
   - The fund needs at least one case where a missing input (a `null` category, `null` bought, a missing team fact) gives `unknown`.
   - `expected` is the verdict for the whole fund, with every rule of the fund applied, not just the rule the case is about. The reference engine in `pipeline/lib/verdict.ts` decides. Read it.
7. Log every page you opened in `<fund_id>.sources.md`, including blocked ones (404, login, needs JavaScript): the URL, title, date read, what you took and what you could not read. Copy the table layout from `sga.sources.md`. Every quote URL must appear in this file.

## Conventions

- Fund ids are lowercase snake case. Rule ids start with a short fund prefix, such as `pitch_`.
- Dingman-Lamone Center funds use exactly this office, so the build can merge it: `{ "id": "dingman", "name": "Dingman-Lamone Center for Entrepreneurship", "url": "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center", "fund_ids": ["<your fund id>"] }`. Add an `email` only if a page publishes one, and log where.
- Categories and team facts are fixed. They are in `data/categories.json` and `data/team_facts.json`. Use their ids only.
- Rule `message` is one or two short plain sentences shown on the verdict line. `fix` is a concrete next step, only on rules that can fail.

## Done means

- `pipeline/validate` exits 0. It typechecks, builds `data/`, runs every case through the reference engine, and checks that every amount has evidence and every calendar quote states its date.
- `pipeline/recheck` (live, not `--cached`) reports every quote matched.
- You committed only your two files on your branch.
