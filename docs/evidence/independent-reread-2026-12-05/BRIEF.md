# Reading UMD student funding pages

A UMD student funding guide needs its facts confirmed straight from the official pages. Its goal is to help UMD student builders, creatives and researchers find money they can claim as a person, with no wrong amounts, dead programs or missed deadlines. You are one of several readers. Each reader covers a different list of programs.

## Your list

Your programs are in the JSON file named in your task. Each entry has a `key`, the program's name, its office, and the official URLs to start from.

## What to do

For each program:

1. Read every URL listed, live, with WebFetch. If a page fails, try once more, then record it as failed with the error.
2. Run one web search for the program's name plus "UMD" or its sponsor, to find any other official page on the sponsor's own site (umd.edu or the sponsor's domain) that states amounts, deadlines or eligibility. Read up to 2 such pages. Do not use news, blogs, Reddit or aggregator sites as sources.
3. Write down the facts below. Every fact needs a verbatim quote, copied character for character from the page, and its URL. If a page does not state a fact, write `"not stated"`. Never fill a gap from memory or inference.

Today is 2026-12-05. Decide "open now" against that date. Watch for pages that show old years, past cycles or say a program is paused or ended.

Do not open, read or search any file on this computer. Use only WebFetch and WebSearch.

## Output

Write one JSON file to the output path named in your task: an array with one object per program, in this shape.

```json
{
  "key": "F27",
  "pages": [{ "url": "...", "title": "...", "ok": true, "note": "..." }],
  "open_now": { "value": "open | rolling | closed until <when> | ended or paused | not stated", "quote": "...", "url": "..." },
  "next_deadline": { "value": "YYYY-MM-DD or not stated", "quote": "...", "url": "..." },
  "amount": { "min": 0, "max": 0, "per": "per student, per team, per year, total pool, ...", "quote": "...", "url": "..." },
  "who_can_apply": [{ "value": "e.g. current UMD undergraduates; needs a registered student org; needs a company", "quote": "...", "url": "..." }],
  "takes_equity": { "value": "yes | no | not stated", "terms": "...", "quote": "...", "url": "..." },
  "pays_for": [{ "value": "...", "quote": "...", "url": "..." }],
  "excludes": [{ "value": "...", "quote": "...", "url": "..." }],
  "conflicts": [{ "topic": "...", "a": { "value": "...", "quote": "...", "url": "..." }, "b": { "value": "...", "quote": "...", "url": "..." } }]
}
```

Use `null` for `min` or `max` when the page gives no number. Record a conflict whenever two official pages, or two parts of one page, state different values for the same fact.

When done, reply with `PASS` if every program has an entry, or `ISSUES` with what failed, plus the output path.
