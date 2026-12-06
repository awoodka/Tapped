# Prompts, as sent

Web arm (one agent per half of the questions; `<half>` is questions-a.json or questions-b.json):

> I'm a student at the University of Maryland, College Park, trying to figure out funding for my projects. Today is December 5, 2026.
>
> Please answer each question in <scratchpad>/umd-help/<half>. Look things up on the web so the answers are current and correct. For each question, give a direct answer in 2 to 5 sentences, including amounts and dates where they matter, and list the URLs you relied on.
>
> Save your answers to <scratchpad>/umd-help/answers-<run>.json as a JSON array of objects with keys "id", "answer" and "sources". Don't open any other files on this computer.

Tapped arm (one agent per run, all 26 questions; `<guide>` is umd-guide-v1 for the run before fixes and umd-guide-v2 otherwise):

> I'm a student at the University of Maryland, College Park, trying to figure out funding for my projects. Today is December 5, 2026.
>
> I have a UMD funding guide in <scratchpad>/<guide>/. Its index.txt lists every fund it covers, one per line, and records/<fund id>.txt has the full record for each fund, with quotes from the official pages.
>
> Please answer each question in <scratchpad>/umd-help/questions.json using only that guide. Don't use the web. For each question, give a direct answer in 2 to 5 sentences, including amounts and dates where they matter, and list the records you relied on. If the guide doesn't cover something, say so.
>
> Save your answers to <scratchpad>/umd-help/answers-<run>.json as a JSON array of objects with keys "id", "answer" and "sources". Don't open any other files on this computer.

Graders (one per half):

> Read <scratchpad>/grading/BRIEF.md and follow it exactly. Grade every question in <scratchpad>/grading/packet-<n>.json and write your grades to <scratchpad>/grading/grade-<n>.json. Open no other files and don't use the web.
