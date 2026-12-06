# Hidden-facts sweep

## Goal

Tapped is a ChatGPT app that does the tedious digging a UMD student builder, creative or researcher would otherwise do to find money they can claim. Its data layer is meant to hold everything official sources say about each fund, including what sits in PDFs, Google Docs, FAQs, bylaws, guidelines and application forms that a student would never open. Your job is to find every fact about your funds that official sources state and Tapped does not yet record, with an exact quote.

A sample of four unread documents found new facts in all four: SEE's bylaws (apply 3 weeks before the event), the Sustainability Mini-Grant guidelines (one-time costs only, no routine maintenance), the BSOS Experience Funds tips (typical awards $250 to $500), and the SRI instructions (letters due March 1, 2027). Expect more of the same.

## Fences

- Write only `proposals/<fund_id>.json` in this folder (`docs/evidence/hidden-facts-2026-12-06/`). Never write anything under `data/`, `pipeline/` or anything outside this folder. Never run git there.
- Official sources only: the fund's site, its office's site, the sponsor's site, and documents those link to. Reddit, news and blogs are leads, never quotes. Put leads in `leads`.
- Don't submit forms, sign in, or email anyone.

## Recipe, for each fund in your batch

1. `node docs/evidence/hidden-facts-2026-12-06/record.mjs <fund_id>` prints what Tapped already has, the pages already logged, and links on the fund page nobody has read.
2. Read pages with `pipeline/read <url>`. It prints the text exactly as Tapped's checker sees it, PDFs included. Never take quote text from WebFetch, a search snippet or memory.
   - Google Doc: read `https://docs.google.com/document/d/<id>/export?format=txt`.
   - Google Drive file: try `https://drive.google.com/uc?export=download&id=<id>`.
   - Google Form: read the `viewform` URL. Forms often state eligibility and deadlines in their header.
3. Cover, in this order:
   - the fund page and every page in its "Pages already logged" rows;
   - every `document` in the unread list, and any `policy_page` whose title suggests rules, FAQ, guidelines, eligibility, deadlines, budget or process;
   - one more level of links from those pages that look like rules, FAQ, guidelines, forms or budgets;
   - a WebSearch for the fund by name plus `deadline 2027`, `guidelines`, `FAQ`, `eligibility`, and `site:<its domain>`, to find official pages nothing links to.
4. For each fact Tapped lacks, or states wrongly, add it to `facts`. Check the record first, so you don't repeat what is there.
5. For each field below that no official page states, add it to `silent` with every URL you checked. "Silent" is a finding: it lets Tapped say the office doesn't publish it.

## Fields

`who_can_apply`, `amount`, `typical_award`, `dates`, `pays_for`, `wont_pay_for`, `lead_time`, `how_money_arrives` (up front, reimbursement, paid to a department, lag), `tax`, `how_to_apply`, `selection` (criteria, rubric, odds, how many awards), `obligations` (reports, equity, matching, events to attend), `contact`.

## Quote rules

- Copy the sentence character for character from `pipeline/read` output, including curly quotes and dashes. Line breaks may become single spaces. Adjacent sentences are fine. Never shorten, paraphrase, or use an ellipsis.
- A `dates` fact needs `date` (YYYY-MM-DD), `date_kind` (one of `window_opens`, `deadline`, `cutoff`, `decision`, `program_start`, `program_end`, `money_arrives`), and the year inside the quote. A date without a year in the quote goes in `notes`, not in `facts`. Record past windows too; say so in the statement.
- If the document shows its own date ("Last updated February 23, 2026", "Fall 2023"), copy it into `source_dated`. Older than the fund's main page is fine; say so.
- If two official sources disagree, add both as facts and set `conflicts_with` on the second to the first's statement.
- `statement` is one plain sentence a student would read. No jargon.

## Output: `proposals/<fund_id>.json`

```json
{
  "fund_id": "see_collaborations_fund",
  "facts": [
    { "field": "lead_time", "statement": "Apply at least 3 weeks before the event.",
      "quote": { "text": "Applications for all collaborations, with the exception of emergency financial collaborations, must be submitted no less than 3 weeks prior to the proposed event", "url": "https://www.see.umd.edu/_files/ugd/bf3f39_0901c7de49d64c0d8f08339951124f25.pdf" },
      "source_dated": "Last Updated October 2025", "hidden_in": "pdf" }
  ],
  "silent": [ { "field": "tax", "checked": ["https://www.see.umd.edu/funding", "https://www.see.umd.edu/_files/ugd/...pdf"] } ],
  "pages": [ { "url": "https://www.see.umd.edu/funding", "result": "used" }, { "url": "https://forms.gle/...", "result": "blocked: needs sign-in" } ],
  "notes": ["Monthly review day with no year: 'the first Monday of each month'."],
  "leads": [ { "name": "ARHU Arbuthnot Student Support Fund", "url": "https://...", "why": "a fund Tapped doesn't list" } ]
}
```

`hidden_in` is where the fact lives: `fund_page`, `other_page`, `pdf`, `google_doc`, `form`, `other_site`.

## Done means

- Every fund in your batch has a proposal file, even if `facts` is empty.
- `node docs/evidence/hidden-facts-2026-12-06/verify-proposals.ts <fund_id> ...` prints `ok` for each of your funds. Fix or drop any quote it rejects.
- Your final message lists, per fund: new facts (count and the two most surprising), silent fields, blocked pages, and leads. Keep it under 300 words.
