# Agent 1 change: cut Tapped to two model tools

Approved by Alex on Dec 5, 9 PM ET. This replaces the tool section ("The four tools") of the original prompt. All other rules in that prompt still apply: no edits to `data/`, `pipeline/` or `schema/types.ts`, and commit small and often. Deadline: Sun Dec 6, 12:30 PM ET. Budget for this change: about 3 hours.

## Why

The only part of Tapped that is hard to build is the rules and the dataset, and they have to be trustworthy. GPT already reads carts, answers questions and writes emails. Each extra tool or step is something GPT can pick wrong or something that can break during the demo. The target is one tool that shows verdicts in the widget and one tool that hands GPT the source records as text. Nothing else should be visible to the model.

## End state

| Tool | Who sees it | Output | Use |
|---|---|---|---|
| `plan_funding` | model and widget | always the widget, verdicts right away | a cart, a budget, or one item |
| `lookup_funds` | model | text in chat | an idea ("where should I look?"), a question about a fund, an email to an office when the data is unclear |
| `ask_office` | widget only | the draft shown in the widget | the "Draft question" button on grey lines (no change to how it works) |

Removed: `check_line`, `ask_sources`, the confirm stage and its token, and judging funds from outside UMD.

## Steps, in order (commit after each)

### 1. Remove the confirm stage
- `server/mcp.ts`: delete `issueKey`, `keyIsValid`, `sign`, `KEY_TTL_MS`, the `confirm_token` input and the whole confirm branch. `plan_funding` always runs `plan()` and returns the path. Remove `confirmKey` from `ServerContext` and `index.ts`, and `confirm_token` from `WidgetMeta`. Delete `ConfirmContent`.
- Widget: the first state is the path. Keep the confirm screen's renderer as the edit view. "Edit costs" opens it, its button changes to "Re-check", and that calls `plan_funding` with the edited costs, team and `as_of`. Missing facts already show as grey lines with answer boxes, so nothing is lost.
- Update `pathSummary` (widget) and `pathText` (server): drop "after the builder confirmed". Add each line's cost id and its rule's verified date: `[c2] 20 PCBs ($48): not covered (SGA). SGA only pays U.S.-based vendors. rule sga_us_vendors_only, verified 2026-12-05`.
- Delete `tests/confirm-gate.test.ts`. Remove `DRIVE_KEEP_TOKEN` and the fresh-token logic from `server/drive.ts`.

### 2. Delete `check_line` and the outside-UMD pass
- `mcp.ts`: delete the `check_line` registration, `checkLineText`, `outsideList`, `amountRange` and `OUTSIDE_TAIL`.
- `engine/plan.ts`: delete `checkLine`, `isOutside`, `outsideGate`, `outsideOptionsFor` and the `outside` field on lines. Plans only consider funds where `level === "umd"` and `status === "encoded"`. Solo Grants stays in the data, and `lookup_funds` can still return it.
- Widget: remove the outside-UMD section from the detail view.
- Tests: delete the check_line and outside cases in `tests/engine.test.ts`. Keep every UMD case, and make sure they all still pass.

### 3. Make `ask_office` widget-only
- Keep the handler. Register it with `registerAppTool` (or add `_meta`) so it has `_meta: { ui: { visibility: ["app"] } }`. Check the current Apps SDK reference to confirm the key, since `openai/visibility: "private"` is the older alias.
- Description: "Widget only. Drafts a question to a fund's office for a grey line."

### 4. Replace `ask_sources` with `lookup_funds`
- Delete `server/tools/sources.ts` (the keyword search, stopwords and synonyms). Add `server/tools/lookup.ts`.
- Input: `{ fund_ids: z.array(z.enum(allFundIds)).max(5).optional() }`. Build the enum from `ds.funds`, sorted by id.
- No ids: return the index of all funds, sorted by level (umd, state, federal, external) and then by id, one line each: `dingman_efund | Dingman E-Fund | UMD | up to $X | judged by Tapped | <summary, 1 sentence>`. Mark listed funds `listed only`. Keep the whole index under about 8 KB, and cut summaries to fit if needed.
- With ids: for each fund return the full record as text: name, URL, level, amount, equity, payout and prerequisites, every rule for that fund with its message and quote, plus the `global` rules, calendar entries for that fund, the office (name, email, URL), any discrepancies with both quotes, and `verified_on`.
- Add the same data to `structuredContent` and declare an `outputSchema`.
- Description, exactly: "Use this when the user describes a project idea and asks where to look for funding, asks any question about a UMD, Maryland or federal fund for student builders, or needs to contact a fund's office. Call it with no fund_ids to get the index of every fund, then call it again with the ids that fit to get their full records. Answer only from the returned records, quote them, and give each fact's verified date. If the records don't answer the question or two sources conflict, write a short email to the office listed in the record, quoting the sources, for the user to send. Do not use this to decide whether specific costs are covered; call plan_funding for that. Do not answer these questions from the web or from memory."

### 5. Tighten `plan_funding`'s inputs and description
- `category`: `z.enum(categoryIds).nullable()`.
- `team`: a strict `z.object` built only from the team facts that some rule uses. Today those are `enrolled_umd`, `incorporated`, `club_route`, `international_student` and `visa_type`. Compute the list from `ds.rules` at load time rather than hard-coding it. Booleans become `z.boolean()`, and enums become `z.enum(options)`. Each field is `.optional().describe(fact.question)`, and the object uses `.strict()`. The widget shows only these facts too. Don't edit `team_facts.json`.
- `vendor_country` description: "ISO alpha-2 country of the seller, only if the user or the cart states it. Otherwise null; the builder fixes it in the widget."
- Dates: `z.string().regex(/^\d{4}-\d{2}-\d{2}$/)`. `as_of` stays optional with the description "Set only by the widget's date control. Leave out."
- Remove the category and fact lists from the description string, because the schema now carries them.
- Description, exactly: "Use this when a UMD student shares things they need to buy: a cart, a screenshot, a parts list, one item, or a budget they want to plan within. Pass each cost as the user gave it, and only team facts the user stated. The widget shows each cost's verdict, decided by Tapped's rules with the quote, and the builder can edit any line there. Call it again whenever the user shares, repeats or changes costs. Do not use this for questions about a fund or for contacting an office; call lookup_funds. After it returns, reply in one or two sentences. Never state a verdict, total, table or next step yourself."
- Add an `outputSchema` (built from `PathContent`).
- If the normalizer drops a value, list it in `structuredContent.ignored` and add a line to the text, so a dropped value is never silent.

### 6. Server instructions and cleanup
- `new McpServer({ name: "Tapped", version: "2.0.0" }, { instructions: "Tapped answers funding questions for UMD student builders from quoted, dated sources. Costs to buy -> plan_funding (widget). Anything else about funds, including an idea or an office email -> lookup_funds. Never state a funding verdict yourself." })`
- Bump the widget to `funding-path-v7.html` and update the hash test. Keep the v2 to v6 addresses until Alex has reconnected the app in ChatGPT once, then delete them.
- `docs/demo/sprout.json`: JLCPCB is in China, so set `vendor_country` to "CN" and check that the line now fails the SGA US-vendor rule. If the demo needs that line green, change the vendor instead.

## Done means
1. `npm test` and `npm run typecheck` pass. Paste the full run into `docs/evidence/test-run.txt`.
2. In ChatGPT, after reconnecting the app, run these prompts and log the tool called, its arguments and whether the widget rendered, in `docs/evidence/golden-prompts.md`:
   - Paste the sprout cart: `plan_funding`, widget shown.
   - "Can I use the E-Fund for a $40 domain?": `plan_funding` with one cost, widget shown.
   - "I'm building a soil sensor for campus gardens, where should I look for funding?": `lookup_funds()` then `lookup_funds([...])`, text only.
   - "Does the Hatchery take equity?": `lookup_funds(["hatchery"])`, text with a quote.
   - "The Pitch Dingman prize totals don't match, can you email them?": `lookup_funds`, then an email in chat with both quotes.
   - "What's a good ESP32 tutorial?": no Tapped tool called.
3. Demo path still works, with step 1 now: the path appears right away, tap "Edit costs", fix one field, then "Re-check".
4. Write one line per removed piece in `docs/evidence/decisions.tsv`.

## Stop and ask Alex if
- Removing the confirm stage breaks the fullscreen or detail flow in a way that can't be fixed in 30 minutes.
- `ui.visibility: ["app"]` doesn't hide `ask_office` from the model in ChatGPT. Then fall back to building the draft in the widget from `_meta` and delete the tool.
- Any change needs a field or file under `data/` or `schema/`.
