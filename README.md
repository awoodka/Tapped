# Tapped

Tapped is a ChatGPT app for UMD student builders. Paste what you plan to buy, and Tapped shows, for each item, which fund can pay for it, what to do first and by when. Its one rule for students is to ask before you buy.

## The problem

UMD, Maryland and outside programs set money aside for students who build things. Tapped tracks 49 of these funds, run by 36 offices that share no calendar. Some funds never pay for a purchase already made, so a student who buys first and asks later can pay out of pocket for something a fund would have covered.

## Code decides, GPT explains

ChatGPT reads the student's cart and calls `plan_funding`. The rules engine in `server/engine/` decides every line from `data/rules.json`:

- **Green.** A fund covers it. The card names the fund, its deadline and the step to take before buying.
- **Red.** A rule rules it out. The card quotes the rule and links its source.
- **Grey.** Tapped can't decide yet, and the card says why.

GPT never decides a verdict. The server instructions, the `plan_funding` description, its result text and the widget description each tell the model not to state a verdict of its own. The same cart, team facts and date always give the same card.

Every fact Tapped uses carries a verbatim quote, its source URL and the date it was verified. `pipeline/recheck` fetches every quoted page again and checks that each quote is still on it.

## Missing data turns grey, never green

A line goes grey for one of three reasons, and each reason comes with a next step:

- **A fact is missing**, such as the date the student needs the item or whether a student group can file. The card offers one button, **Answer N quick questions**, and each answer runs the rules again. One date answer can cover several items. A date filled in that way is labelled "assumed", and the student can change it.
- **No rule covers the cost.** The card drafts a question to the fund's office.
- **Official pages disagree.** Tapped records 20 such conflicts. The card shows the conflicting quotes with their dates and drafts an email to the office.

Tapped sends nothing. The student decides whether to send the email.

## One verified result

The red line "SGA does not reimburse" comes from one sentence on the SGA finance committee's FAQ page. [The rule compiler example](docs/evidence/rule-compiler-example.md) follows that sentence into the rule the engine runs and the test cases that prove it, copied from the committed data.

[The comparison with web search](docs/evidence/tapped-vs-web-2026-12-05/README.md) froze 26 student questions and an answer key before either side ran. On 25 of them, the same model gave a fully right answer 50 of 50 times from Tapped's data and 47 of 50 times with web search. One web-search miss told a student how to sign up for a program with no 2027 cohort posted. The gap is not statistically significant (p ≈ 0.24), and Tapped's side used about 13 times fewer tool calls. Claude Sonnet stood in for ChatGPT on both sides.

[Three real UMD club carts](docs/evidence/club-carts-2026-12-06/README.md), from a combat robotics team, a food science club and an XR lab, show the verdicts before and after a data update. The robotics team's LiPo battery now goes red, quoting the SORC Finance Manual's ban on hazardous materials.

## The limitation

The engine has rules for 4 of the 49 funds: SGA student group funding, the Dingman E-Fund, the Pitch Dingman Competition and the Solo Grant. That is 20 rules, plus 4 tax and visa notes that aren't tied to one fund. A cost those rules don't cover comes out grey with a question to the office, never a guess. For the other 45 funds, `lookup_funds` answers from their quoted, dated records.

## Privacy

Tapped is advisory. It submits nothing, sends nothing and stores nothing. It has no accounts and no database. The server log records which tool ran and how it ended, never what the student typed.

## A plan, a diff and test output

Tapped was built with Claude Code agents.

- **Plan.** [The engine build plan](docs/evidence/engine-plan.md) was written before the engine code. [The two-tools plan](docs/plans/two-tools.md) cut the app down to two tools the model can call.
- **Diff.** [The first ChatGPT run fix](docs/evidence/fix-first-chatgpt-run.diff). In that run a blank vendor country hid SGA behind Pitch Dingman.
- **Test output.** [The test run](docs/evidence/test-run.txt) shows 126 tests passing and the type check passing. The 9 skipped tests are rule cases for the tax and visa notes, which no fund judges. That makes 63 rule cases checked through the engine.
- **Decisions.** [The decision log](docs/evidence/decisions.tsv) records each product decision and its reason.

## Run it

You need Node 24 or later.

```sh
cd server
npm install
npm test
npm start
```

The server listens on `http://localhost:3001/mcp`. To use it in ChatGPT, serve that address over HTTPS, turn on developer mode in ChatGPT's settings, and add the HTTPS URL as a connector.

## What's where

| Folder | What it holds |
| --- | --- |
| `server/` | The MCP server: the rules engine, `plan_funding`, `lookup_funds` and the office email draft |
| `widget/` | The card ChatGPT shows. `widget/drive/` holds the click-through scripts that test it. |
| `data/` | Funds, rules, calendar, conflicts and offices, each fact with its quote, source URL and verified date |
| `pipeline/` | Builds the data and rechecks every quote against its live page |
| `schema/types.ts` | The contract between the data and the engine |
| `tests/` | Engine, tool, data and rule tests |
| `docs/` | Plans, demo carts, research and evidence |
