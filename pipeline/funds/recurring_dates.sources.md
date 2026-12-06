# Recurring dates, 2026-12-06

Dates a page repeats every year without naming the year. Alex's rule (2026-12-06): such a date counts for its next occurrence only if the page was updated after the previous occurrence; otherwise Tapped states the date and says the year is not confirmed. `pipeline/lib/recurring.ts` resolves each entry at build time against `checked_on`, so a rerun gives the same data until someone rechecks the page.

"Updated" means a content-level signal on the page itself: a modified-time meta tag, a JSON-LD `dateModified`, visible "last updated" text or a PDF's ModDate. HTTP `Last-Modified` headers don't count. On sustainability.umd.edu, eng.umd.edu and goldwaterscholarship.gov the header was the time of the request.

| Date read | Page | What it gave | Notes |
| --- | --- | --- | --- |
| 2026-12-06 | [Grants & Awards - University of Maryland Honors College](https://honors.umd.edu/current-students/grants-awards/) | Honors Research Grant fall deadline, October 1, no year. | Updated 2026-11-02 (article:modified_time and JSON-LD dateModified), after October 1, 2026, so October 1, 2027 goes on the calendar. The page's February 26 spring deadline is already on the calendar from the dated September 2026 post. |
| 2026-12-06 | [Sustainability Fund Grant \| SustainableUMD](https://sustainability.umd.edu/about/grants) | Priority deadline October 15 and final deadline January 15, "each academic year", no year. | No content-level update signal; the Last-Modified header is the request time. Drop 12 had recorded 2026-10-15 and 2027-01-15; both now read as unconfirmed conditions. The application PDF says "last updated 7.30.24". |
| 2026-12-06 | [BSOS Undergraduate Experience Funds, BSOS](https://bsos.umd.edu/undergraduate/bsos-undergraduate-experience-funds) | Review rounds after September 15, October 15, January 15 and February 15, and an April 15 summer deadline, no year. | No content-level update signal. |
| 2026-12-06 | [Fulbright US Student Program \| UMD National Scholarships Office](https://scholarships.umd.edu/fulbright-us-student-program) | UMD campus deadline September 1, no year. | No content-level update signal. |
| 2026-12-06 | [Barry Goldwater Scholarship & Excellence in Education Foundation](https://goldwaterscholarship.gov/) | Application opens the first Tuesday in September; nomination deadline the last Friday in January, 5:00 p.m. Central. | No content-level update signal; the Last-Modified header is the request time. |
