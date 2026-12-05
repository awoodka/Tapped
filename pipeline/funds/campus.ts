import { costLine, page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const AS_OF = "2026-12-05";

const EXST = page("https://exst.umd.edu/incoming-current-visiting-students/winter-session/winter-session-academic-financial-calendars", "Academic and Financial Deadlines | University of Maryland Extended Studies", ON);
const UHR = page("https://uhr.umd.edu/employee-resources/holiday-calendar", "Holiday Calendar | University Human Resources", ON);
const REGISTRAR = page("https://registrar.umd.edu/node/136603", "Winter Break | Office of the University Registrar", ON);
const RESLIFE = page("https://reslife.umd.edu/moving-breaks/winter-break", "Winter Break | Department of Resident Life | Division of Student Affairs", ON);
const P515 = page("https://www.irs.gov/publications/p515", "Publication 515 (2026), Withholding of Tax on Nonresident Aliens and Foreign Entities | Internal Revenue Service", ON);
const I1099 = page("https://www.irs.gov/instructions/i1099mec", "Instructions for Forms 1099-MISC and 1099-NEC (12/2026) | Internal Revenue Service", ON);
const TC307 = page("https://www.irs.gov/taxtopics/tc307", "Topic no. 307, Backup withholding | Internal Revenue Service", ON);
const DHS = page("https://studyinthestates.dhs.gov/international-students-and-entrepreneurship", "International Students and Entrepreneurship | Study in the States", ON);

const payout = (id: string) => costLine(id, "Motor driver boards x4");

export default {
  calendar: [
    {
      id: "campus_winter_closure_2026_27",
      fund_ids: [],
      kind: "closure",
      label: "UMD winter break: the university is closed",
      start: "2026-12-25",
      end: "2027-01-01",
      quote: EXST("Winter Break, University Closed 12/25/2026 - 1/1/2027"),
    },
    {
      id: "campus_mlk_closure_2027",
      fund_ids: [],
      kind: "closure",
      label: "UMD Martin Luther King Holiday: the university is closed",
      start: "2027-01-18",
      end: "2027-01-18",
      quote: EXST("Martin Luther King Holiday, University Closed 1/18/2027"),
    },
    {
      id: "campus_spring_break_closure_2027",
      fund_ids: [],
      kind: "closure",
      label: "UMD spring break university holidays (Mar 15 and 16, plus Election Day observed Mar 17)",
      start: "2027-03-15",
      end: "2027-03-17",
      quote: UHR(
        "Spring Break - University Holiday March 15, 2027 March 15, 2027 Spring Break - University Holiday March 16, 2027 March 16, 2027 Spring Break- Election Day** November 3, 2026 March 17, 2027",
      ),
    },
    {
      id: "campus_memorial_day_closure_2027",
      fund_ids: [],
      kind: "closure",
      label: "UMD Memorial Day holiday",
      start: "2027-05-31",
      end: "2027-05-31",
      quote: UHR("Memorial Day May 31, 2027 May 31, 2027"),
    },
  ],
  discrepancies: [
    {
      id: "campus_winter_closure_end",
      topic: "Last day of the 2026-27 UMD winter closure",
      claims: [
        { value: "Closed through Friday, January 1, 2027", quote: EXST("Winter Break, University Closed 12/25/2026 - 1/1/2027") },
        { value: "Closed through January 3, with the year printed as 2026", quote: REGISTRAR("Winter Break - University closed Start Date: 12-25-2026 End Date: 01-03-2026") },
        {
          value: "Closed through Sunday, January 3, 2027",
          quote: RESLIFE("The university will be closed from Friday, December 25, 2026–Sunday, January 3, 2027 so please contact your service desk during those times with urgent matters."),
        },
      ],
    },
  ],
  rules: [
    {
      id: "global_note_nra_prize_withholding",
      fund_id: "global",
      effect: "notes",
      condition: { type: "team_fact", fact: "international_student", equals: true },
      message: "Prizes paid to nonresident aliens are generally withheld at 30% for federal tax, unless a treaty or the tax code exempts them.",
      confidence: "confirmed",
      quote: P515(
        "Use this category to report U.S. source FDAP income that is not reportable under any of the other income categories. Examples of income that may be reportable under this category are commissions, insurance proceeds, patronage distributions, prizes, and racing purses. As discussed earlier under Amounts Subject to Chapter 3 Withholding, every kind of FDAP income from U.S. sources that is not effectively connected with a U.S. trade or business is subject to chapter 3 withholding unless the income is specifically exempt under the Internal Revenue Code or a tax treaty. You must generally withhold at the 30% rate on this income.",
      ),
    },
    {
      id: "global_note_f1_own_startup",
      fund_id: "global",
      effect: "notes",
      condition: { type: "team_fact", fact: "visa_type", equals: "F-1" },
      message: "F-1 students need work authorization (optional practical training) before working for their own startup, and the work must relate to their program of study.",
      confidence: "confirmed",
      quote: DHS(
        "Because starting your own business constitutes work, while in F-1 status a student must qualify and apply for optional practical training (OPT) if they plan to do so. OPT, and thus the business, must relate to a student’s program of study and can occur either before (pre-completion OPT) or after the completion of a program of study (post-completion OPT).",
      ),
    },
    {
      id: "global_note_1099_prizes",
      fund_id: "global",
      effect: "notes",
      condition: { type: "team_fact", fact: "international_student", equals: false },
      message: "The payer reports prizes and awards of $2,000 or more to the IRS on Form 1099-MISC.",
      confidence: "confirmed",
      quote: I1099(
        "At least $2,000 in: Rents (box 1); Prizes and awards, including certain non-government grants (box 3);",
      ),
    },
    {
      id: "global_note_backup_withholding",
      fund_id: "global",
      effect: "notes",
      condition: { type: "team_fact", fact: "international_student", equals: false },
      message: "On payments reported on a Form 1099, the payer must withhold a flat 24% if you do not give it your TIN, usually on a Form W-9.",
      confidence: "confirmed",
      quote: TC307(
        "When you open a new account, make an investment, or begin to receive payments reportable on Form 1099, you must provide your TIN. For certain types of payments, you must provide the TIN in writing and certify under penalties of perjury that it's correct. In those cases, the bank or business will give you Form W-9, Request for Taxpayer Identification Number and Certification or a similar form. If your account or investment will earn interest or dividends, you must also certify that you're not subject to backup withholding due to previous underreporting of interest or dividends. You may be subject to backup withholding and the payer must withhold at a flat 24% rate when: you don't give the payer your TIN in the required manner;",
      ),
    },
  ],
  cases: [
    { id: "global_nra_prize_intl", rule_id: "global_note_nra_prize_withholding", as_of: AS_OF, cost: payout("c1"), team: { international_student: true, visa_type: "F-1" }, expected: "unknown" },
    { id: "global_nra_prize_not_intl", rule_id: "global_note_nra_prize_withholding", as_of: AS_OF, cost: payout("c1"), team: { international_student: false, visa_type: "none" }, expected: "unknown" },

    { id: "global_f1_startup_f1", rule_id: "global_note_f1_own_startup", as_of: AS_OF, cost: payout("c1"), team: { international_student: true, visa_type: "F-1" }, expected: "unknown" },
    { id: "global_f1_startup_j1", rule_id: "global_note_f1_own_startup", as_of: AS_OF, cost: payout("c1"), team: { international_student: true, visa_type: "J-1" }, expected: "unknown" },
    { id: "global_f1_startup_none", rule_id: "global_note_f1_own_startup", as_of: AS_OF, cost: payout("c1"), team: { international_student: false, visa_type: "none" }, expected: "unknown" },

    { id: "global_1099_us_team", rule_id: "global_note_1099_prizes", as_of: AS_OF, cost: payout("c1"), team: { international_student: false }, expected: "unknown" },
    { id: "global_1099_intl_team", rule_id: "global_note_1099_prizes", as_of: AS_OF, cost: payout("c1"), team: { international_student: true, visa_type: "F-1" }, expected: "unknown" },

    { id: "global_backup_us_team", rule_id: "global_note_backup_withholding", as_of: AS_OF, cost: payout("c1"), team: { international_student: false }, expected: "unknown" },
    { id: "global_backup_intl_team", rule_id: "global_note_backup_withholding", as_of: AS_OF, cost: payout("c1"), team: { international_student: true, visa_type: "J-1" }, expected: "unknown" },
  ],
} satisfies Fragment;
