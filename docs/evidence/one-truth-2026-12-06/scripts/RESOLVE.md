# Resolving conflicting sources into one truth

## Goal

Tapped is the record a careful UMD student would land on after reading every official page and settling every contradiction themselves. When two official sources disagree, Tapped must not pass the disagreement to ChatGPT. It states one answer, the one the student should act on, and keeps the losing sources in its audit trail. Alex (2026-12-06): "I need there to be one truth for the resources."

A wrong answer costs a student money or a deadline, so a resolution has to hold up for a skeptical reader who opens every source.

## Fences

- Read `data/discrepancies.json`, `data/funds.json`, `data/rules.json`, `data/calendar.json` and any page with `pipeline/read <url>` (run from `/Users/alex/Tapped`). For a Google Doc use its `export?format=txt` or `mobilebasic` URL.
- Write only `docs/evidence/one-truth-2026-12-06/resolutions/<discrepancy_id>.json`. Nothing else under the repo. No git.

## For each discrepancy

1. Read its claims and open every claim's page. Note for each source: who publishes it, whether it is the document that governs the money (rules, manual, guidelines, bylaws, solicitation) or a summary of it (web page, FAQ, news post, flyer), its date or cycle, and whether it points to another document for "full details".
2. Look once for a newer or more governing source the claims missed (the fund's current rules PDF, the current-cycle page). If you find one, quote it.
3. Pick the truth by the first test that separates the sources:
   1. `referenced_document`: a source that defers to another ("full details in the manual") loses to the one it names.
   2. `governing_document`: the document that governs the money for the current cycle beats a summary of it.
   3. `newer`: a dated source for the current cycle beats an undated or older one.
   4. `own_office`: the office that runs the money beats a third party.
   5. `specific`: a statement about this exact case beats a general one.
   6. `conservative`: if nothing separates them, take the value that is safer to plan on (the earlier deadline, the longer wait, the smaller amount, the stricter eligibility) and say that is why.
4. Sometimes both claims are true at once (different cycles, different tracks, one adds a requirement to the other). Then the truth states both in one sentence, and the policy is `both_true`.

## Output: `resolutions/<discrepancy_id>.json`

```json
{
  "discrepancy_id": "sorc_transfer_time",
  "truth": "A campus department's transfer can take up to a week to reach your group's Workday account, per SORC's 2026-27 Finance Manual.",
  "winner": { "claim": 1 },
  "policy": "governing_document",
  "why": "The SORC Finance Manual 2026-2027 governs SORC accounts this cycle and says up to a week. The undated SGR page says a month and itself defers to the manual.",
  "overruled": [{ "claim": 0, "why": "undated summary that defers to the manual" }],
  "data_changes": []
}
```

- `truth`: what a student reads. One or two plain sentences, at most 260 characters, fully supported by the winning quote. Name the cycle or year when it matters.
- `winner`: `{ "claim": <index> }` for one of the discrepancy's claims, or `{ "quote": { "text": "...", "url": "..." } }` for a better source you found. A quote is copied character for character from `pipeline/read` output, with no ellipsis.
- `overruled`: every other claim, each with a short reason.
- `data_changes`: anything else in Tapped that must change for the record to agree with the truth: an amount field, a rule's message or confidence, a calendar entry. Give the file, the id, the field and the new value, with the quote that supports it. Empty if none.

## Done means

- `node docs/evidence/one-truth-2026-12-06/scripts/check-resolutions.mjs <discrepancy_id> ...` prints `ok` for each of yours.
- Your final message lists each discrepancy's truth, policy and any data change, under 300 words.
