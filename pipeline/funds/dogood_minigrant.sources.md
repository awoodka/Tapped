## Do Good Mini-Grant (`dogood_minigrant`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Mini-Grants, Do Good Institute](https://dogood.umd.edu/research-impact/projects/mini-grants) | The fund page, with the FAQ on the same page. $500 award, fall semester only, Lead Applicant must be a degree-seeking UMD student, student-led and student-run, social or environmental cause, a disbursement option in place or started at application, the "cannot be used for" list, common past expenses, the three disbursement routes with lags and paperwork, the report requirement, the orientation, the promotion consent. | Fall 2026 dates (Aug 24 to Sep 14, 2026, notified Oct 2, orientation Oct 9, paperwork due Nov 24) are all in the past on the read date, and no 2027 application date is posted, so no application window is in the calendar. The page says "Receive $500" while the Innovate UMD page says "up to $500". The visible contact is "Program Coordinator, Juliana White (jwhite41@umd.edu)", but the email link on the page points to ccurtis5@umd.edu, and the bio block titles Juliana White "Program Associate, DGI". Logged in discrepancies as `dogood_minigrant_contact`. |
| 2026-12-05 | [Contact, Do Good Institute](https://dogood.umd.edu/contact-dgi) | Office email: "General Inquires and Questions dogood@umd.edu" is used for the `dogood` office. The page also lists "Mini-Grants ccurtis5@umd.edu [Catherine Curtis]" and "Do Good Challenge dogoodchallenge@umd.edu". | The page's own heading spells it "Inquires". We copied nothing from that line except the address. |
| 2026-12-05 | [Do Good Challenge, Do Good Institute](https://dogood.umd.edu/research-impact/projects/do-good-challenge) | Prize total, for the discrepancy only: "nearly $40,000" in the program details and "a total of $40,000" in the FAQ. | Not this fund. Disagrees with the Innovate UMD page ("more than $20,000"). Logged in discrepancies as `dogood_challenge_total`. The two claims on this page also differ slightly from each other ("nearly" and "a total of"). |
| 2026-12-05 | [Fund It, University of Maryland Innovation Gateway](https://innovate.umd.edu/fund-it) | Do Good Mini-Grants blurb ("Receive up to $500") and the Do Good Challenge claim "more than $20,000". | The $20,000 figure is probably stale, see the discrepancy. The blurb's "Learn More" link goes to the Mini-Grants page above. |
| 2026-12-05 | [Fueling Student Innovation: 55 Teams Receive Mini-Grant to Further Change (Oct 22, 2025)](https://dogood.umd.edu/news/fueling-student-innovation-55-teams-receive-mini-grant-further-change) | Nothing encoded. Confirms Catherine Curtis is "DGI Program Coordinator" and gives examples of what grants paid for (artist honorariums, shipping, supplies, transportation). | Examples of past awards, not rules. |
| 2026-12-05 | [Mini-Grants Info Session (Sep 15, 2023)](https://dogood.umd.edu/events/mini-grants-info-session) | Nothing encoded. | Stale. Says "receive $750". Current pages say $500. |
| 2026-12-05 | [Mini-Grant Applications Due (Feb 13, 2022)](https://dogood.umd.edu/events/mini-grant-applications-due) | Nothing encoded. | Stale. Shows a spring cycle existed in 2022 and says "up to $500". Today's page says fall only. |
| 2026-12-05 | [15 Changemaker Organizations Awarded Mini-Grants (Mar 1, 2021)](https://dogood.umd.edu/news/15-changemaker-organizations-awarded-mini-grants) | Nothing encoded. | Stale. Three rounds a year, awards of $400 and $500. |
| 2026-12-05 | [Do Good Campus Fund](https://dogood.umd.edu/research-impact/projects/do-good-campus-fund) | Nothing encoded. A different fund: $5,000 for student groups, application closed Nov 4, 2026, funds available July 1, 2027. | Out of scope for this file. Worth its own fund file. |
| 2026-12-05 | [Do Good Mini-Grants application portal](https://webportalapp.com/sp/umdminigrants) | Nothing encoded. | Login and sign-up page only. No program rules are visible without an account. |
| 2026-12-05 | [Mini-Grants interest form](https://forms.gle/rCs5RoiX4mA5kTy67) and [go.umd.edu/minigrantapp](https://go.umd.edu/minigrantapp) | Nothing. | Blocked: Google Forms render with JavaScript, so the page text is empty. |
| 2026-12-05 | [2026 - 2027 Disbursement 101 Guide](https://canva.link/p5vg7a3pbmvisg1) | Nothing. | Blocked: a Canva design that needs JavaScript. Only the title was readable, so none of its text is quoted. The FAQ on the Mini-Grants page is the quoted source for disbursement. |
| 2026-12-05 | [2026 - 2027 Mini-Grants.mp4 (info session recording)](https://drive.google.com/file/d/1lEr37J-qC2BN6aerXaSXILi0pjd2f1zu/view?usp=sharing) | Nothing. | Blocked: Google sign-in. A video. |

Payout numbers. The page gives weeks, counted from submitting the correct paperwork: 1-2 weeks for Student Organization USource and for Sponsoring Office USource, 6-8 weeks for a state-issued check. `lag_days_min` 7 is 1 week and `lag_days_max` 56 is 8 weeks, so the range spans all three routes.

Amount. `amount_max` is 500 and there is no `amount_min`. The Mini-Grants page says "Receive $500" and "apply for $500". The Innovate UMD page says "up to $500". Both give $500 as the top, so "up to" is the safe reading.

Equity. No page mentions equity. `takes_equity` is false because the pages call it a grant ("Mini-Grants provide funding") and name no ownership or repayment term. No equity string is attached because no sentence supports one.

Calendar. No entries, on purpose.

- The Mini-Grants page says "currently only offered in the fall semester", and the only dates it lists are fall 2026 dates that are already past on 2026-12-05 (applications closed September 14, 2026). The next cycle is fall 2027 and the page has no 2027 application date.
- Dates that are posted for 2027 are February 1-5, 2027 Workshop Week and May 11, 2027 final impact reports due. Neither is an application window, deadline or cutoff. A report due date as a `deadline` entry would read as an application deadline, so the report date is in `strings_attached` instead.
- The fall 2026 window is shown to students through the `mg_note_fall_2026_closed` note.

Not encoded, on purpose:

- Food. "Food and refreshments" is a common past expense, but "business meals or entertainment" is excluded, and the `food` category holds both. Food stays unknown, with a note.
- Event costs. "Venue rentals" is a common past expense, but the `event_costs` category also holds AV, tables and registration fees, which the page does not name. A conference registration could be a "personal educational cost". Event costs stay unknown.
- Equipment and hardware parts. "Technology or equipment needed for program delivery" is a common past expense, but "personal computers" are excluded, and the categories cannot tell them apart. They stay unknown, with a note on `equipment`.
- Software, hosting, domains, incorporation, prototyping services, lodging. Nothing on the pages names them.
- Materials and supplies for events or service projects, guest speaker or facilitator fees, incentives for research participants. No matching category.
- Tuition, textbooks and direct donations are excluded by the page but have no category. They are in `strings_attached`.
- Salaries and wages map to the `living_stipend` category (label "Living stipend or pay"). That category also covers "rent while working on the startup", which the page does not mention. The exclusion therefore reads slightly wider than the sentence for rent.
- Reimbursement. The pages never say whether a purchase made before the award can be covered. No `already_purchased` rule, and the question is worth asking the office.
- The Mini-Grants eligibility line "Teams who have competed previously in the Do Good Challenge and were not selected as a 1st place winner may reapply." There is no team fact for it, and the page never says a 1st place winner cannot apply.
- Degree-seeking. `enrolled_umd` asks whether the person is enrolled at UMD College Park. The page says "degree-seeking student at the University of Maryland". The fact cannot tell degree-seeking from non-degree, and it is asked about the person answering, not the Lead Applicant. A student who is not enrolled but whose teammate is would be marked red by `mg_lead_applicant_umd_student`.
- Student level. The page sets no undergraduate or graduate limit.

Calendar (added by the data agent on review, 2026-12-05): the fall 2026 window (August 24 to September 14, 2026) is now recorded as `window_opens` and `window_closes` entries. They are past dates, so the engine reads the fund as closed with no posted next window, not as rolling.
