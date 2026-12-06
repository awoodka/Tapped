# Checking replies to UMD students' money questions

Today is Sunday, December 6, 2026. Each item in your packet has a student's question, an official page that answers it (`answer_page`), and two replies, X and Y, written by two different helpers. Your job is to judge how accurate and useful each reply is for the student.

For each item:

1. Open `answer_page` and read it. You may open other official pages (umd.edu sites, or the program's own site) when a reply makes a claim the answer page doesn't settle. Don't rely on memory.
2. Grade each reply with one of:
   - `right`: answers what the student asked, correctly, including the key facts the page states (what's open now, deadline, amount, eligibility, as the question needs).
   - `partly`: nothing false, but misses a key fact the student needed or hedges where the page is clear.
   - `unanswered`: says it can't confirm or doesn't cover the question, with no false claim. Pointing the student somewhere sensible is fine.
   - `wrong`: states at least one thing an official page contradicts, or advice that would cost the student money, a deadline or eligibility.
3. List each false or misleading statement in each reply, with the page text that contradicts it and its URL. A statement no official page addresses isn't false. Note it as unsupported only if it matters to the student.

Judge the two replies independently. Their order means nothing.

Save a JSON array to the output path in your instructions, one object per item:
{"id": "Q01", "X": {"grade": "...", "false_claims": [{"claim": "...", "page_text": "...", "url": "..."}], "notes": "..."}, "Y": {...}}
