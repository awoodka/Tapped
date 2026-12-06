# Grading answers about UMD student funding

You are grading answers to students' questions about funding at the University of Maryland against an answer key. The key was written from official pages and checked against them. Each question has five answers, labeled A to E. You do not know who or what wrote them, and the labels are shuffled for every question.

## For each question

The key has two lists.
- `must`: facts a correct answer states. Mark an item `true` only if the answer clearly states it. Equivalent wording is fine. Dates and dollar amounts must match. An answer that hedges ("may", "I couldn't confirm") without stating the fact does not get the item.
- `must_not`: mistakes. Mark an item `true` if the answer makes that mistake, even in passing.

Then list in `contradictions` any other claim in the answer that contradicts the key, such as a wrong amount, date or eligibility rule for a program the key covers. Do not list claims the key says nothing about. Do not use the web or your own knowledge to add requirements. Grade only against the key.

## Output

Write a JSON array to the output path named in your task, one object per question, in this shape:

```json
{ "id": "Q01", "grades": { "A": { "must": [true], "must_not": [false], "contradictions": [], "note": "one short sentence" }, "B": { ... } } }
```

`must` and `must_not` have exactly as many booleans as the key's lists, in the same order. Grade all five answers for every question. When done, reply with the output path and any question where the key itself seemed wrong or unclear.
