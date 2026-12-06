# Reviewing sweep facts before they reach students

## Goal

Tapped is a ChatGPT app that does the digging a UMD student builder would otherwise do to find money they can claim. A sweep proposed 1,177 facts, each with a quote verified word for word on its live page. Each fact's `statement` is what a student will read. In a hand check of 14, two statements claimed more than their quote said. A wrong statement costs a student money or a deadline. Your job is to decide, for every fact in your funds, whether its statement may reach a student, and in what words.

## Fences

- Read `proposals/<fund_id>.json` in this folder (read only).
- Write only `reviews/<fund_id>.json`. Write nothing else.
- Judge from the quote text in the proposal. Open the page with `pipeline/read <url>` only when the quote alone is ambiguous, for example when you need to know which program or year a sentence is about.

## For each fund

1. `node scripts/record.mjs <fund_id>` prints what Tapped already says about the fund.
2. Decide every fact in the proposal's `facts` array, by its index (0-based).

## Decisions

- `keep`: the statement says nothing the quote doesn't support, it's useful, and it's new.
- `rewrite`: the fact is useful, but the statement overreaches, is vague or reads badly. Give a new `statement` that the quote fully supports.
- `drop`: give a short `reason`. Drop when:
  - the quote doesn't support any useful statement;
  - Tapped's record already says it, or another fact you keep in this fund says it (keep the most informative one);
  - it's generic ("apply online", "email us with questions") and the record already tells a student how to apply or whom to contact;
  - it describes the office, not the money ("the Center supports entrepreneurs");
  - it comes from a source dated before 2025 and a newer official source on the same point exists.

## Statement rules

- One or two short plain sentences, at most 220 characters, in present tense. Write for a student, not a lawyer.
- Every word must be supported by the quote. No added reasons, numbers, consequences or advice.
- Name the year or cycle when the quote is about one ("for the 2026-27 cycle", "in fall 2026").
- A past window says it's past: "The fall 2026 window ran August 24 to September 14, 2026."
- When two official sources disagree, the statement names both: "The FAQ says two letters are enough; the solicitation asks for three."
- A source dated before 2025 that you keep says so: "(2018 bylaws)".
- Keep the fund's own name and dollar amounts exact.

## Dates

Set `merge_as` to `calendar` only when the quote states a full date with a year and the date is one of these kinds:
- `window_opens`: applications open.
- `deadline`: the last day to apply.
- `cutoff`: the last day to submit or spend something else.
- `closure`: an office is closed.

Give `kind`, `date` (YYYY-MM-DD) and a `label` of at most 90 characters, such as "BSOS SRI recommendation letters due". Every other fact uses `merge_as: "condition"`.

## Priority and cap

Keep at most 25 facts per fund (40 for `sga_funding`). When you must cut, keep in this order: who can apply, what it won't pay for, amount caps, dates and lead times, how the money arrives, tax, obligations, selection, how to apply, contact.

## Output: `reviews/<fund_id>.json`

```json
{
  "fund_id": "see_collaborations_fund",
  "decisions": [
    { "index": 0, "action": "keep", "statement": "Apply at least 3 weeks before the event.", "merge_as": "condition" },
    { "index": 1, "action": "rewrite", "statement": "...", "merge_as": "condition", "reason": "the original said X; the quote only says Y" },
    { "index": 2, "action": "drop", "reason": "already in Tapped's record" },
    { "index": 3, "action": "keep", "statement": "...", "merge_as": "calendar", "kind": "deadline", "date": "2027-02-10", "label": "BSOS SRI applications due" }
  ]
}
```

Every index in `facts` gets exactly one decision. `statement` is required for `keep` and `rewrite`, and for `keep` it may be copied from the proposal.

## Done means

- `node scripts/check-reviews.mjs <fund_id> ...` prints `ok` for each of your funds.
- Your final message gives per fund the counts kept, rewritten and dropped, and the two most important rewrites. Under 200 words.
