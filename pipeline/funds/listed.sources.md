## Listed funds (`status: "listed"`, never judged)

Every fund below is shown with a one-line `listed_reason` and no rules, so Tapped can say "not yet encoded, because ...". The verbatim sentence behind each reason is in the "What we took" column, after `Quote:`, copied from `pipeline/read <url>` output. A reason that says "Not yet reviewed" has no supporting sentence yet.

`takes_equity` is `false` where the page describes a grant, prize or stipend and names no equity, and `true` where the page names stock, convertible notes, SAFEs, dilutive capital or an "investment". Where a page only says "investment" and names no instrument (Maryland Momentum Fund, TEDCO), `true` is the cautious reading, logged below.

No dollar amount is recorded unless a page states it. Amounts are left out where two pages disagree.

### Dingman Spark Fund (`dingman_spark_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Dingman-Lamone Center Resources & Giving](https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving) | Reason: funds student groups' entrepreneurship events. Quote: `The Spark Fund is a small supplementary grant created to support student groups in organizing events and programs related to entrepreneurship.` Quote: `Funding typically goes towards event needs such as room reservation, catering, equipment needs, marketing, etc.` | No amount or deadline stated. The page calls it a grant and names no equity. |
| 2026-12-05 | [Fund It, UMD Innovation Gateway](https://innovate.umd.edu/fund-it) | Names it "Dingman Spark Fund" and repeats the sentence: `The Spark Fund is a small supplementary grant created to support student groups in organizing events and programs related to entrepreneurship.` | |
| 2026-12-05 | https://dingman.umd.edu/dl/sparkfund (the resources page's "application form" link) | Nothing. | BLOCKED: returns HTTP 404. Requirements and amounts are unknown. |

### Dingman Center Angels (`dingman_center_angels`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Dingman Center Angels](https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/dingman-center-angels) | Reason: mid-Atlantic companies with early traction. Quote: `Generally, we are looking for innovative startup companies that have developed a product or service that addresses a significant market opportunity or need and demonstrated some early evidence of traction.` Quote: `To be eligible to apply, the company should be located in the mid-Atlantic region (we give preference to companies in Maryland, D.C., Virginia, or Delaware).` Amounts: `Typically, DCA invests between $100,000 and $250,000 in growth seed/early-stage companies and will often participate in syndicates with other local angel groups and VC’s for capital raises up to $2 million.` Equity: `$100K to $1M in series A preferred stock or convertible note` | The page says "DCA is not a fund and does not invest as a group", so each member decides. We list it because Fund It names it under Private Investment. The $100,000 to $250,000 range is "typically", not a limit. |
| 2026-12-05 | [Fund It, UMD Innovation Gateway](https://innovate.umd.edu/fund-it) | Names Dingman Center Angels under Private Investment. | The "Learn More" link points at the old /centers-initiatives/dingman-center/ path, so we read the current /dingman-lamone-center/ page instead. |

### Kathryn Stewart and Dugal Impact Fellowships (`stewart_dugal_fellowships`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Kathryn Stewart and Dugal Impact Fellowships](https://www.rhsmith.umd.edu/centers-initiatives/dingman-center/initiatives-programs/stewart-dugal-fellowships) | Reason: the stipend replaces a startup's salary. Quote: `The Dingman-Lamone Center will offer assistance in identifying companies for internship opportunities, and provide up to a $5,000 stipend in place of a salary offered by the startup.` Quote: `To be selected for a Stewart or Dugal Impact Fellowship, students must leverage their personal resources and efforts in collaboration with the Dingman-Lamone Center for Entrepreneurship to secure a summer internship with VC- or angel-funded startups OR early-stage social enterprises.` Quote: `The Kathryn Stewart Fellowship and the Dugal Impact Fellowship programs are for undergraduate students who are interested in entrepreneurship and want to intern at a startup.` | One fund entry covers both fellowships because they share one page, one amount and one process. The page is under the old /dingman-center/ path; the /dingman-lamone-center/ version of the URL returns 404. |
| 2026-12-05 | [Students, UMD Innovation Gateway](https://innovate.umd.edu/students) | Names both fellowships. Quote: `Dugal Impact Fellowship is a program that provides a stipend for two undergraduate students to spend their summers interning at early-stage social enterprises.` | |
| 2026-12-05 | https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/stewart-dugal-fellowships | Nothing. | BLOCKED: returns HTTP 404. This is the link the resources page nav gives; the working page is the /dingman-center/ one above. |

### Fearless Founders seed funding (`fearless_founders_seed_funding`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [New Venture Practicum](https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/new-venture-practicum) | Reason: tied to completing the course. Quote: `Upon completion of the program, students from the New Venture Practicum class will be eligible for seed funding and are strongly encouraged to apply for our Terp Startup summer accelerator.` Quote: `We accept about 20 students every fall.` | The page gives no amount, deadline or application path for the seed funding. Course entry is permission-only. |
| 2026-12-05 | [Dingman-Lamone Center Resources & Giving](https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving) | Calls the money "grants": `This funding can be in addition to any grants received through Fearless Founders funding.` That is the basis for takes_equity false. | The resources page never describes the Fearless Founders grants on their own. |

### University Sustainability Fund (`umd_sustainability_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Sustainability Fund, UMD Innovation Gateway](https://innovate.umd.edu/resources/sustainability-fund) | Reason: campus sustainability projects. Quote: `The Sustainability Fund provides grants for projects that improve environmental performance of campus operations, create opportunities for UMD students to learn about and develop skills for sustainability, and/or involve research that meets the Fund criteria.` Quote: `Any student, faculty, or staff at UMD can receive funding for initiatives and projects that benefit sustainability!` Quote: `Sustainability Fund Grants (over $2,000) Sustainability Fund Mini-Grants (less than $2,000)` Quote: `The Fund is supported by the Student Sustainability Fee and administered through a student-majority committee of the University Sustainability Council.` Quote: `Proposals are due by October 15th or January 15th, each year.` Contact: sustainability@umd.edu is in the page's contact block. | Annual size disagrees with the students page, so no amount is recorded. Logged in discrepancies. The listing is a mirror page; the fund's own site is blocked (below). |
| 2026-12-05 | [Students, UMD Innovation Gateway](https://innovate.umd.edu/students) | Quote: `Sustainability Fund provides more than $300,000 annually for projects that improve environmental performance of campus operations, create opportunities for UMD students to learn about and develop skills for sustainability, and/or involve research that meets the Fund criteria.` | Says more than $300,000 a year. The Sustainability Fund page says approximately $800,000. |
| 2026-12-05 | [Dingman-Lamone Center Resources & Giving](https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving) | Quote: `The University Sustainability Fund provides funding for projects that promote environmental sustainability, and positively impact and enhance the student experience at UMD.` | |
| 2026-12-05 | https://sustainability.umd.edu/sustainability-fund | Nothing. | BLOCKED: returns HTTP 403 to the reader. We link it as the fund's `url` because it is the owner's page, but took no text from it. |

### Maryland Momentum Fund (`maryland_momentum_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Dingman-Lamone Center Resources & Giving](https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving) | Reason: seed investment for technology ventures. Quote: `The $10 million University System of Maryland (USM) Maryland Momentum Fund provides early-stage seed investment funding for promising technology ventures that come out of any of the 12 constituent USM institutions, its research parks, and its students, faculty, or graduates.` | The page says "investment" and names no instrument, so `takes_equity: true` is the cautious reading. Eligibility and amounts are not on this page. |
| 2026-12-05 | [Fund It, UMD Innovation Gateway](https://innovate.umd.edu/fund-it) | Quote: `A pre-seed to late-seed stage investment fund, the Maryland Momentum Fund helps promising early-stage companies bridge from grant funding and angel investment to a Series A round of investment.` | |
| 2026-12-05 | https://momentum.usmd.edu/ | Nothing. | BLOCKED: `pipeline/read` fails with an HTTP/2 stream error (NGHTTP2_PROTOCOL_ERROR). The page loads in curl, but recheck cannot read it, so we quote only the two UMD pages above. |

### USM Launch Fund (`usm_launch_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Students, UMD Innovation Gateway](https://innovate.umd.edu/students) | Reason: none beyond "Not yet reviewed". Amounts and equity: `This capital is flexible and early, in the form of grants (non-dilutive) and investments (dilutive) ranging from less than $2,000 microgrants to grants and investments of generally up to $50,000.` Description: `USM Launch Fund connects early stage entrepreneurs — builders, creators, and innovators — to existing resources, mentorship, and capital.` | Grants and investments are mixed, so `takes_equity: true` with a strings_attached note. The page gives no eligibility. |
| 2026-12-05 | https://www.usmd.edu/launch/ (the students page's link) | Nothing. | BLOCKED: `pipeline/read` fails with UNABLE_TO_VERIFY_LEAF_SIGNATURE (the site does not send its intermediate certificate). `NODE_OPTIONS=--use-system-ca` did not help. Eligibility, deadlines and who may apply are unknown. |

### Discovery Fund (`discovery_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Discovery Fund, UMD Innovation Gateway](https://innovate.umd.edu/resources/discoveryfund) | Reason: Prince George's County. Quote: `Companies need to be located/(willing to locate) in Prince Georges County, Maryland` Quote: `Companies must be growth-focused start-ups (versus lifestyle small businesses)` Description: `The Discovery Fund is an early-stage investment fund formed to encourage the development and location of University of Maryland created or sponsored technology companies in Prince George’s County, Maryland.` Amounts: `Initial investment: Up to $150,000; all-in including follow on investment(s) of up to $300,000` and `Grants up to $75,000 annually; can re-apply annually.` Equity: `Preferred equity, convertible debt, SAFE’s etc.` Rolling: `Applications are accepted on a rolling basis.` | The page spells the county "Prince George’s" in one place and "Prince Georges" in another. Our `amount_max` is the $150,000 initial investment, not the $75,000 grants. |
| 2026-12-05 | [Fund It, UMD Innovation Gateway](https://innovate.umd.edu/fund-it) | Names the fund. Contact: innovate@umd.edu in the footer. | The footer email is the Innovation Gateway's, not the fund's. |

### Chesapeake Bay Seed Capital Fund (`chesapeake_bay_seed_capital_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Chesapeake Bay Seed Capital Fund](https://cbscf.umd.edu/) | Reason: seed-stage past prototype, Bay impact. Quote: `Seed stage: companies in early commercialization development stages (i.e., advanced beyond prototype)` Quote: `Company can demonstrate a positive impact on the Chesapeake Bay as a result of their solution` Quote: `50% of full-time employees must be located in Maryland` Description: `The Chesapeake Bay Seed Capital Fund is an investment fund that supports early-stage startup companies developing technologies that aid in the restoration of the Chesapeake Bay.` Amounts: `Initial Investment Up to $150,000 all-in including follow-on investment(s) of up to $300,000` Equity: `The fund provides access to dilutive capital to qualified companies and projects as described below:` Contact: `Applications are accepted on a rolling basis. Questions? cbscf@umd.edu` | Fund It links it as www.cbscf.umd.edu. |
| 2026-12-05 | [Fund It, UMD Innovation Gateway](https://innovate.umd.edu/fund-it) | Names the fund under Private Investment. | |

### Mtech Impact Seed Fund (`mtech_impact_seed_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Impact Seed Fund, Idea Factory](https://ideafactory.umd.edu/learning/impact-seed-fund) | Reason: students in Idea Factory programs, aimed at Hinman CEOs. Quote: `The Impact Seed Fund offers grants, in $500 to $5,000 increments, to students in Idea Factory's programs who present business plans for new companies that benefit society.` Quote: `Among the programs that the Impact Seed Fund is targeted towards is Hinman CEOs, the nation's first living-learning entrepreneurship program, which places entrepreneurially-minded students from all academic disciplines in a unique living community to explore new ventures.` Quote: `Proposals are accepted on a rolling basis.` Contact: `Interested? Email mtecheducation@umd.edu` | The page lists Hinman CEOs as one targeted program, not the only one. The lead said "limited to Hinman CEOs students". The Idea Factory students page says "Seed funding for Hinman CEOs students". Two official pages, two scopes. We kept the broader wording of the fund's own page. |
| 2026-12-05 | [Students, Idea Factory (Mtech)](https://ideafactory.umd.edu/students) | Lists the program: `Seed funding for Hinman CEOs students` | Found by following the Idea Factory students page after the old URL failed. |
| 2026-12-05 | https://mtech.umd.edu/learning/mtech-impact-seed-fund-apply | Nothing. | BLOCKED: returns HTTP 404 (Mtech's site moved to ideafactory.umd.edu, which also has no /learning/mtech-impact-seed-fund-apply). The current page is /learning/impact-seed-fund, above. |

### Maryland Industrial Partnerships (`mips`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Maryland Industrial Partnerships (MIPS)](https://mips.umd.edu/) | Reason: company and faculty member file together. Quote: `The company and faculty member file one proposal together in the online application system.` Quote: `Academic-industrial partnerships: proposals filed jointly by the company and the faculty member, with matching funds` Quote: `MIPS provides the funding for the university side, matched by the participating company.` Amount: `MIPS contributes up to $100,000 per phase ($90,000 for start-ups); no cap on overall project size` Contact: `Call (301) 405-3891 or email mips@umd.edu to talk through the project with a MIPS staff member.` | The page calls it "Grants for technology product development" and names no equity. Fund It links it as mips.umd.edu. |

### MEI2 Energy Seed Grant (`mei2_energy_seed_grant`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Energy Seed Grant, Maryland Energy Innovation Institute](https://energy.umd.edu/energy-seed-grant) | Reason: eligibility is faculty and their companies. Quote: `Eligibility: All full-time tenure-track or professional track faculty members at any higher education institution with graduate program(s) and relevance to energy technology within the state of Maryland or Maryland based companies affiliated with and commercializing inventions created by those faculty.` Amounts: `The annual call supports multiple seed grant awards with a maximum award ceiling of $100,000 USD as well as potential Phase 2 awards with a maximum ceiling of $200,000 USD for those projects that received a prior seed grant.` | The FY27 call opened Aug 1, 2026 and closed Nov 8, 2026 (`The deadline is November 8, 2026.`), so it is shut. Fund It still quotes the FY24 total of $650,000, which we did not use. The page also describes an Energy Bridge Fund for former seed grantees; not listed. |
| 2026-12-05 | [Fund It, UMD Innovation Gateway](https://innovate.umd.edu/fund-it) | Names the program. | |

### Do Good Challenge (`dogood_challenge`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Do Good Challenge, Do Good Institute](https://dogood.umd.edu/research-impact/projects/do-good-challenge) | Reason: student-led, social or environmental impact. Quote: `Applications to the Do Good Challenge must have a clear social or environmental impact.` Quote: `The organization, project, initiative, or venture must be student-led and student-run.` Amounts: `This year, a total of $40,000 will be awarded during the Do Good Challenge!` and `Each of the three finalist teams in each track compete for a $10,000 first place prize, a $5,000 second place award, and a $2,500 third place prize.` Paperwork: `Applicants will be required to provide appropriate documentation to receive prize award payments, which typically include W-9s, EINs, and/or KFS account numbers.` Dates: `Applications are due before 11:59 pm on February 15, 2027 to be considered.` | The page says past finalists were "well into the implementation phase", and points idea-stage teams to Mini-Grants, which another agent owns. |
| 2026-12-05 | [Fund It, UMD Innovation Gateway](https://innovate.umd.edu/fund-it) | Quote: `The Challenge culminates in a Finals event where six teams pitch their project or venture and the impact they've made for the chance to win a share of more than $20,000.` | Says "more than $20,000". The Do Good page says $40,000 this year. Logged in discrepancies. |

### Do Good Accelerator Fellows (`dogood_accelerator_fellows`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Accelerator Fellows, Do Good Institute](https://dogood.umd.edu/research-impact/projects/accelerator-fellows) | Reason: a stipend for hours worked at the Accelerator. Quote: `Fall Fellows are required to work 5-hours each week at the Do Good Accelerator and will receive a $2,000 stipend upon successful completion of their fellowship.` Quote: `The Accelerator Fellows program is open to all current University of Maryland, College Park students.` | The $2,000 is stated only for Fall Fellows. The Fall 2026 application closed September 14 and the page says "Applications Not Currently Open? Complete This Interest Form". The students page names the program but not the stipend. |
| 2026-12-05 | [Students, UMD Innovation Gateway](https://innovate.umd.edu/students) | Names the program under Accelerators, Incubators & Programs. | |

### SPIRE summer research award (`spire`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [SPIRE, Office of Undergraduate Research](https://our.umd.edu/spire) (redirected from /smrp) | Reason: faculty-mentored research, no stacking. Quote: `SPIRE student researchers develop their own plan for a faculty-mentored research project and then pursue their project during an intensive eight-week period of summer research.` Quote: `You may not receive summer funding from both SPIRE and another UMD program.` Quote: `You may not receive SPIRE funding and a wage for your work on a single research project.` Amount: `The program provides an award of $3,000.` Dates: `Students will work during any eight-week period between June 1 and August 13, 2027.` Eligibility: `Be a currently enrolled undergraduate at the University of Maryland, College Park who will finish their undergraduate degree no earlier than December 2027.` | The lead called it a "stipend". The page calls it an "award of $3,000"; we use `kind: "stipend"` because it replaces a wage. The page says only "eligible to participate" through December 2027 graduation; applications open November 2026 with pre-proposals in February 2027. Contact our-office@umd.edu is in the FAQ text: `please inquire with OUR (our-office@umd.edu)`. |

### UMD I-Corps (`umd_icorps`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [UMD I-Corps](https://icorps.umd.edu/) | Reason: free training, no cash at the UMD tier. Quote: `Discover the commercial potential of your innovation through an NSF-backed program, for free.` Quote: `UMD I-Corps provides real world professional development training on how to incorporate research innovations into market ready solutions to solve societal problems.` Quote: `Open to UMD faculty, staff, postdocs, and students. Also open to University System of Maryland and regional researchers, deep tech entrepreneurs, and companies.` Grant: `Cost Free — team receives up to $50,000 Requires NSF lineage or a Hub nomination` | The $50,000 belongs to the separate National NSF I-Corps Teams tier. The page lists UMD I-Corps as "Free" with no payment to participants, so "no cash" is read from what the page lists, not from a sentence that says it. The page names no equity. |
| 2026-12-05 | [I-Corps: Customer Discovery Training, UMD Innovation Gateway](https://innovate.umd.edu/resources/icorps) | Quote: `I-Corps provides entrepreneurial training to STEM researchers with inventions and innovative ideas.` Contact: `i-corps@umd.edu` | The innovate page does not say the training is free. |

### TEDCO funds (`tedco_funds`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [2025FY Operating Budget Analysis, Maryland Technology Development Corporation](https://mgaleg.maryland.gov/pubs/budgetfiscal/2025fy-budget-docs-operating-T50T01-Maryland-Technology-Development-Corporation.pdf) (PDF, Maryland Department of Legislative Services) | Reason: invests in Maryland-based technology companies. Quote: `The Maryland Technology Development Corporation (TEDCO) was launched in 1998 with the mission to provide early investment and to help build Maryland-based technology companies.` | A fiscal 2025 legislative analysis, not a TEDCO page. It says "early investment" and names no instrument; `takes_equity: true` is the cautious reading. It describes the Builder Fund and Inclusion Fund as investments for disadvantaged-background founders, which we did not encode. |
| 2026-12-05 | [Dingman-Lamone Center Resources & Giving](https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving) | Quote: `TEDCO was created by the Maryland State Legislature in 1998 to facilitate the transfer and commercialization of technology from Maryland's research universities and federal labs into the marketplace and to assist in the creation and growth of technology-based businesses in all regions of the State.` | Describes the agency, not a fund. |
| 2026-12-05 | https://www.tedcomd.com/, /funding, /social-impact-funds, /social-impact-funds/pre-seed-builder-fund, /seed-funds and a fact-sheet PDF under /sites/default/files/ | Nothing. | BLOCKED: every page returns HTTP 403 (Cloudflare challenge). Fund names, eligibility, amounts and deadlines are unknown. The lead "Needs a formed Maryland company" is unconfirmed. |
| 2026-12-05 | https://tedco.org/ | Nothing. | Not Maryland's TEDCO. It is TEDCO Business Support Ltd in North East England. Do not use. |
| 2026-12-05 | https://tedco.tfaforms.net/28 | Nothing. | Says the application "has moved to MyTEDCO" at https://my.tedco.app, which has no readable text. |

### Maryland State Arts Council Grants for Artists (`msac_grants_for_artists`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [GFA FY 2027 Grant Guidelines](https://msac.org/sites/default/files/2026-10/GFA%20FY%202027%20Grant%20Guidelines%20Final.pdf) (PDF) | Reason: enrolled students are not eligible. Quote: `Enrolled in any matriculated high school, undergraduate or graduate degree program at the time of application and through June 30, 2027.` Amount: `GFA grants are $2,500 and are available annually.` | The sentence is a bullet under "Applicants must not be:". The guidelines also require Maryland residents aged 18 or older, an independent artist with a sustained practice, and a wait of two fiscal years after a previous award. The deadline was Nov 20, 2026, so the cycle is closed. |
| 2026-12-05 | [Grants for Artists, Maryland State Arts Council](https://msac.org/programs/grants-artists/grants-artists) | Description: `The purpose of the Grants for Artists program is to contribute to the sustainability of artists’ livelihoods by providing funds that support working or living expenses.` Quote: `Eligible applicants must be an independent artist, an artist making work unaffiliated with an institution or an organization, and meet the requirements listed below.` | The web page's eligibility list does not mention enrollment. Only the PDF does. The page shows "Application Closed". |
| 2026-12-05 | https://msac.maryland.gov/ and https://msac.org/programs/independent-artist-award | Nothing. | BLOCKED: msac.maryland.gov does not resolve (DNS ENOTFOUND). The Independent Artist Award page returns HTTP 403. The lead's "individual grants" is read as Grants for Artists, the program the current MSAC page describes. |

### SBIR and STTR (`sbir_sttr`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [Apply, SBIR](https://www.sbir.gov/apply) | Reason: for-profit U.S. company, owned by U.S. persons. Quote: `Is a for-profit entity located in the U.S.` Quote: `Is owned and controlled by U.S. citizens or permanent residents.` Quote: `Some additional restrictions apply with venture capital ownership. See full eligibility guidelines for more details.` | The lead said "majority US-person ownership". The page says "owned and controlled by U.S. citizens or permanent residents" and refers to the full guidelines PDF, which we did not read. Phase I "Award Amounts: $50,000-$323,000" here, but the About page says up to $335,937 without a waiver, so no amount is recorded. |
| 2026-12-05 | [About, SBIR](https://www.sbir.gov/about) | Equity: `SBIR provides equity free funding through federal agencies to American small businesses` Amounts: `As of October 16, 2026, agencies may issue a Phase I award (including modifications) up to $335,937 and a Phase II award (including modifications) up to $2,239,578 without seeking SBA approval.` | The two sbir.gov pages give different Phase I ceilings. |
| 2026-12-05 | https://www.sbir.gov/faqs/eligibility and https://www.sbir.gov/about/eligibility | Nothing. | BLOCKED: both return HTTP 404. |

### VentureWell E-Team Program (`venturewell_eteam`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [E-Team Program, VentureWell](https://venturewell.org/e-team-program/) | Reason: faculty advisor, grant paid to the university. Quote: `Student Team Identified: Teams that include two or more students and a faculty advisor.` Amount and equity: `Unlock up to $25,000 to launch your venture. Our grants are competitive, recognized nationally as a source of non-dilutive funding, and empower innovators to explore commercialization.` | The $25,000 is Pioneer's $5,000 plus Propel's $20,000. The next deadline is January 25, 2027. The page says "faculty advisor"; the FAQ says a Principal Investigator, an Administrative Contact and a Department Chair must verify support. |
| 2026-12-05 | [E-Team Program FAQ, VentureWell](https://venturewell.org/student-grants/e-team-program-frequently-asked-questions/) | Quote: `VentureWell grants are awarded to colleges and universities, not directly to individuals and/or ventures.` Quote: `No, VentureWell grant funding is awarded to your college or university.` | |

### NASA Human Lander Challenge (`nasa_human_lander_challenge`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [HuLC, NASA's Human Lander Challenge](https://hulc.nianet.org/) | Reason: lunar communications topic. Quote: `2027 CHALLENGE THEME: LUNAR COMMUNICATIONS` Amounts: `Up to 12 teams will be selected to receive a $9,000 prize and advance to Phase 2, which includes a final design review at the HuLC Forum in Huntsville, Alabama in June 2027.` and `The overall top three placing teams will share a total prize purse of $18,000.` | `amount_max` is the $9,000 finalist prize; the $18,000 purse is shared by the top three. |
| 2026-12-05 | [2027 Human Lander Challenge Phase 1 Guidelines](https://hulc.nianet.org/wp-content/uploads/2027-Human-Lander-Challenge-Phase-1-Guidelines.pdf) (PDF) | Reason: prizes go to a university address. Quote: `Mailing address for prizes/awards: Must be a college / university address.` Quote: `Awards cannot be mailed to team members or residential addresses.` Quote: `One faculty advisor with a university/college affiliation at a U.S.-based institution, and` Contact: `For HuLC inquiries, please contact the NIA HuLC Program Team at HuLC@nianet.org.` | Foreign national students cannot win a prize; the guidelines require at least two U.S. citizen or permanent resident students. Proposals are due March 4, 2027. |
| 2026-12-05 | [FAQs, HuLC](https://hulc.nianet.org/faqs/) | Quote: `If selected as a finalist, the joint team will receive a single award issued to the lead institution, which will determine any distribution among partner universities.` Quote: `Students and Students Clubs cannot fill out the W9 or vendor form.` | |
| 2026-12-05 | [NASA Opens 2027 Human Lander Challenge for Lunar Communications](https://www.nasa.gov/directorates/esdmd/artemis-campaign-development-division/human-landing-system-program/nasa-opens-2027-human-lander-challenge-for-lunar-communications/) | Quote: `The 2027 competition invites United States-based collegiate teams and their faculty advisers to develop innovative, systems-level solutions to better understand, establish, and optimize lunar communications for landers and surface operations that can be implemented within three to five years.` | The URL https://www.usa.gov/challenges/nasa-human-lander-challenge only redirects to tts.gsa.gov and has no text. |

### Dorm Room Fund (`dorm_room_fund`)

| Read on | Page | What we took | Problems |
| --- | --- | --- | --- |
| 2026-12-05 | [How we work, Dorm Room Fund](https://www.dormroomfund.com/how) | Reason: equity, 3%. Quote: `We invest for 3% of your company, less than half of what most accelerators and early-stage programs take. Check sizes range from $90K to $500K, and we are often the first money in.` Quote: `We invest in current students and recent alumni, generally up to two years post-graduation.` | Its own check size contradicts the UMD students page. Logged in discrepancies. |
| 2026-12-05 | [Dorm Room Fund home](https://www.dormroomfund.com/) | Quote: `We write the first check for founders still in school or just out.` | |
| 2026-12-05 | [Students, UMD Innovation Gateway](https://innovate.umd.edu/students) | Quote: `Our standard investment is a $40,000 SAFE.` | Stale or wrong against Dorm Room Fund's own page: 3% of the company for $90K to $500K, no SAFE named. |
| 2026-12-05 | https://www.dormroomfund.com/apply | Nothing. | BLOCKED: returns HTTP 404. The page's Apply button goes to an Airtable form. |

Not listed, on purpose:

- ASPIRE (https://aspire.umd.edu/) pays $1,200 a semester or $4,000 a summer to Clark School engineering majors doing faculty-mentored research. It is not named on the Innovation Gateway pages, so it is left out. Mtech's students page links it.
- Terp Startup Fellows is named on the students page as a Dingman-Lamone Center fellowship, with no funding described, so it is left out.
- Do Good Impact Interns (paid internships with partner organizations), Federal Fellows, Global Fellows, Global Consulting Fellows, Rawlings Undergraduate Leadership Fellows and the Terrapin Innovation Leadership Program are named on the students page. None describes a payment a student builder can apply to a cost.
- Hinman CEOs, Startup Shell, Mtech Ventures, the Maryland Smith Blockchain Accelerator, Terp Marketplace, Bitcamp and the other hackathons and makerspaces are programs or places with no funding described. Hatchery, Terp Startup Accelerator, Pitch Dingman, Dingman E-Fund, Do Good Mini-Grants and SGA funding belong to other agents.
- The Fearless Founders "grants" have no page of their own. They appear only as seed-funding eligibility on the New Venture Practicum page.
