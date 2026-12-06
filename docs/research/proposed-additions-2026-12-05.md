# Proposed additions to Tapped's sources, 2026-12-05

**Goal.** Tapped should close the gap between UMD students who know where money is and students who don't. That covers builders, creatives, innovators and independent researchers, and it means money a student can claim as a person.

**Basis.** These proposals come from the research leads in [individual-funding-leads-2026-12-05.md](individual-funding-leads-2026-12-05.md), measured against the 28 funds in `data/funds.json` today. Nothing here enters `data/` before the 8 AM lock. Every addition goes through `pipeline/AUTHORING.md`, which means re-reading the live page and quoting it exactly.

## How each lead was judged

A lead is proposed when it passes all four tests:

1. **A UMD student can claim it personally.** Either alone, or with a mentor or nominator who is easy to get.
2. **It pays money.** Advice alone doesn't count. In-kind support counts only when it is clearly valuable.
3. **It is live.** It is open now, rolling, or on a posted yearly cycle, and its official page could be read.
4. **It is hard to find.** Something a student outside the loop would miss counts for more.

## Today's gaps, from `data/funds.json`

- **Creative work.** No money a student can claim. The one arts fund excludes enrolled students.
- **Independent research.** Only SPIRE, which is listed and needs a faculty mentor.
- **Graduate students.** Nothing aimed at them.
- **Builders who want money as a person.** Every judged builder fund needs a club, a company, selection into a cohort, or a competition win.
- **Places to ask for help.** No hub that advises students on awards.

## Tier 1. Add as listed funds (21)

Each gets a quoted `listed_reason` that tells a student who it pays and how to apply. Funds with a posted deadline also get a calendar entry. All of these fit the current contract with no schema change.

| Fund | Fills the gap | Level | Amount | Claim as a person? | Cycle |
| --- | --- | --- | --- | --- | --- |
| Vital Signs mini-grants | Creative | UMD | $500 to $1,000 | Yes | Yearly, closes early Dec |
| AADHum microgrants | Creative | UMD | $500 | Yes. Student-led only | Rolling, Aug to Apr |
| ArtsAMP grants | Creative, grad research | UMD | Up to $1,500. Up to $2,000 for grad research | Yes. Full-time students | Fall and spring |
| Sadat Arts for Justice and Peace | Creative | UMD | Prizes of $250 to $2,500 | Yes. Each category is limited by major, course or club | Feb 15, 2027 |
| 1517 Medici Project | Builder, as a person | National | At least $1,000 | Yes | Rolling |
| Inflection Grants | Builder, as a person | National | $2,000 | Yes. Under 25 | Rolling |
| Solo Grants | Builder, as a person | National | $100 to $1,000 | Yes | Rolling |
| Awesome Foundation DC | Builder or creative, local | Local | $1,000 | Yes. Must benefit DC | Monthly |
| CMNS Alumni Network summer award | Research, travel | UMD | $500 to $2,000 | Yes. Needs a faculty reference | Feb 5, 2027 |
| Honors Research Grant | Research | UMD | Up to $500 a semester | Honors thesis students | Oct and Feb |
| ASPIRE | Research | UMD | $1,200 a semester or $4,000 a summer | Clark School majors. Needs a faculty mentor | Per semester |
| Graduate School Summer Research Fellowship | Research, grad | UMD | $5,000 | No. The program nominates | Mar 3, 2027 |
| Goldhaber Travel Grant | Grad travel | UMD | $250, $400 or $600 | Yes. Needs matching money and advisor sign-off | Rolling |
| ICSSA | Grad travel | UMD | Up to $500 | Yes. Advisor sign-off | Rolling |
| ARHU grad travel award | Grad travel | UMD | Not stated | ARHU grad students | Apr 16, 2027 |
| NSF GRFP | Research, federal | Federal | $37,000 stipend plus $16,000 to the school | Yes. Seniors and first-year grad students only | Every October |
| DOE SCGSR | Research, federal | Federal | Up to $3,600 a month | No. Needs an advisor and a DOE lab | Next round tentative May 2027 |
| Goldwater | Research | National | Up to $7,500 a year | No. Needs a campus nomination | UMD date to be announced |
| Fulbright US Student | Research, abroad | National | Travel and living costs | Yes, through the UMD campus process | Sept 1 campus deadline |
| Z Fellows | Builder, venture | National | Optional $10,000 investment | Yes. It's equity, so `takes_equity: true` | Rolling |
| xFoundry competitions | Builder, venture | UMD/USM | Up to $2M SAFE | No. Teams only. `takes_equity: true` | Feb and Mar 2027 |

## Tier 2. Encode one, after the listed pass

**Solo Grants** is the cleanest fund to encode. Its page says: "We cut a belief check — $100 to $1,000 — for the parts, compute, and materials". That supports a `covers` rule for `hardware_parts`, `prototyping_fabrication` and `hosting_cloud`. The verifying agent also wrote that it doesn't fund payroll or conference travel. If the page says that in its own words, that adds two `excludes` rules. Re-read the page before writing them.

The result would be Tapped's first green for money a student claims as a person, with no club, company or cohort. It needs no new team facts.

Other good candidates need team facts the contract doesn't have yet:

| Fund | Fact needed |
| --- | --- |
| Goldhaber, ICSSA | "Presenting at a conference". Goldhaber also needs "has matching funds" |
| CMNS award, ARHU travel, ASPIRE | The student's college |
| Honors Research Grant | "Honors thesis student" |
| Inflection Grants | Age under 25 |

These would go to `docs/requests.md` as one request, for Alex to decide.

## Tier 3. Add help offices (4)

These are places a student can ask, not funds. They go in `offices.json` with `fund_ids: []`, the same way `sorc_finance` is recorded. Then Tapped's `ask_office` tool can draft a question to them. An email goes in only where a page publishes one.

- **National Scholarships Office** (scholarships.umd.edu). It advises on about 90 national awards. Its own page warns that awards "may not be well-suited to those seeking financial assistance for regular studies at UMD in short time frames".
- **Office of Undergraduate Research** (our.umd.edu). It runs SPIRE and its funding pages.
- **Graduate School fellowships office.** It publishes a monthly calendar of external fellowships. The calendar has no years, so it's a pointer, not a source of dates.
- **Arts for All** (arts.umd.edu/create/opportunities). It's the hub for campus arts grants.

## Hold until a page can be read or a cycle is posted

| Lead | Why it's held |
| --- | --- |
| Emergent Ventures | Every page returned HTTP 403 |
| Montgomery County arts grants | Probably excludes full-time students. That claim failed verification |
| Prince George's County arts fellowships | FY27 isn't announced, and student eligibility is unclear |
| BSOS Summer Scholars | No official page found. The 2027 call isn't posted |
| Pollination Project | Social-change projects only. No grant amount on the pages read |
| Awesome Foundation Baltimore | Must benefit Baltimore City. Next date not posted |
| National accelerators such as YC and Telora | Not researched yet. Whether venture money belongs in scope is Alex's call |

## Skip

| Lead | Why it's skipped |
| --- | --- |
| Graduate Student Government funds | Registered groups only |
| Maryland Higher Education Commission | Tuition aid only |
| DC Arts and Humanities Fellowship | Needs a year of DC residency |
| MPower Early Scholars Investment Fund | Nominated, not applied for. No current call |
| EDSI travel grants | The posted cycle ended in August 2026 |
| The Graduate School calendar's individual listings | Dozens of discipline-specific fellowships with no dates. The calendar covers them as a pointer |

## Order of work, after submission

1. **Re-check the live pages.** Re-read the Tier 1 and Tier 3 pages with `pipeline/read`. Then add them in one fragment, as `listed.ts` was added. The estimate is one agent and about 30 minutes.
2. **Encode Solo Grants.** Use 6 or more test cases. Run `pipeline/validate` and the live `pipeline/recheck`.
3. **File the team-facts request.** Put the facts above in one request in `docs/requests.md`. If Alex accepts, encode Goldhaber, ICSSA and the CMNS award.
4. **Decide on venture scope.** If venture money is in, run a focused research pass on accelerators open to students, quoting their equity terms.

## What changes for a student

- Tapped currently lists 22 funds it doesn't judge. With Tier 1 that becomes 43.
- Creative students and graduate students go from no options to several.
- A builder gets money they can claim with no club or company. Encoding Solo Grants takes that from listed to judged.
