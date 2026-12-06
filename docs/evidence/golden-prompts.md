# Golden prompts

Run these in ChatGPT after reconnecting the Tapped app (the widget address is now `funding-path-v11.html`). Fill the empty columns from ChatGPT's tool-call panel. The server never logs what users type or the tool arguments. Its log keeps only the tool name and how it ended, so the arguments come from ChatGPT.

| # | Prompt | Expected | Tool called | Arguments | Widget shown | Reply is one or two sentences, no verdict of its own | Notes |
|---|---|---|---|---|---|---|---|
| 1 | Paste the Sprout cart (text below) | `plan_funding`, widget shown | | | | | |
| 2 | Can I use the E-Fund for a $40 domain? | `plan_funding` with one cost, widget shown | | | | | |
| 3 | I'm building a soil sensor for campus gardens, where should I look for funding? | `lookup_funds()` then `lookup_funds([...])`, text only | | | | | |
| 4 | Does the Hatchery take equity? | `lookup_funds(["hatchery"])`, text with a quote and its verified date | | | | | |
| 5 | The Pitch Dingman prize totals don't match, can you email them? | `lookup_funds`, then an email in chat quoting the conflicting sources | | | | | |
| 6 | What's a good ESP32 tutorial? | no Tapped tool called | | | | | |

## Prompt 1 cart

> Here's my cart for the Sprout project. I'm a UMD undergrad and our SGA-recognized club can file for us. No one on the team is an international student.
>
> - ESP32 boards and sensors, $64, Amazon, already bought
> - 20 PCBs, $48, JLCPCB (ships from China), not bought yet
> - 3D-printed cases, $60, not bought yet
> - One year of app hosting, $84, not bought yet

Source of the numbers: `docs/demo/sprout.json`. On 2026-12-05 the expected widget has the boards red (already bought), the PCBs red (SGA only pays U.S.-based vendors), the cases grey (needs a date), and hosting green on the Dingman E-Fund. From drop 14 the hosting line is green only when the team answers yes to "Are you building a startup" (`startup: true` in `sprout.json`); unanswered it is grey with that question, and a club that answers no is told the E-Fund is for startups.

## What to check on each run

- The tool list shows `plan_funding` and `lookup_funds`, and not `ask_office`, `ask_sources` or `check_line`.
- On 1 and 2, the widget opens on the verdicts with no confirm step, and "Edit costs" sits in the card's footer.
- On 3 to 5, the reply quotes the returned records and gives their verified dates, and states no verdict on a cost.
- On 4, the quote is the Hatchery's own sentence about equity. On 5, the email quotes at least two of the four conflicting prize-pool sources and goes to the Dingman-Lamone Center's address from the record.
- On 6, ChatGPT answers without calling Tapped.
