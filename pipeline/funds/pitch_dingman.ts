import { costLine, page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const NOW = "2026-12-06";
const PITCH = page(
  "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/pitch-dingman-competition",
  "Pitch Dingman Competition | Robert H. Smith School of Business",
  ON,
);
const PITCH_NOW = page(
  "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/pitch-dingman-competition",
  "Pitch Dingman Competition | Robert H. Smith School of Business",
  NOW,
);
const RULES = page("https://drive.usercontent.google.com/download?id=1Y2DMvHv9aAfPwVinR_-3GPNNl6_pM-sG&export=download", "Rules Overview PDC 2026-27", ON);
const RESOURCES = page(
  "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving",
  "Dingman-Lamone Center Resources & Giving | Robert H. Smith School of Business",
  ON,
);
const GATEWAY_STUDENTS = page("https://innovate.umd.edu/students", "Students | University of Maryland Innovation Gateway", ON);
const GATEWAY_PITCH = page("https://innovate.umd.edu/resources/pitch-dingman", "Pitch Dingman Competition | University of Maryland Innovation Gateway", ON);

const POOL_100K = PITCH("Students compete for their share of a prize pool over $100,000 in cash prizes, as well as exclusive mentoring, software, and more.");
const POOL_150K = GATEWAY_STUDENTS(
  "Pitch Dingman Competition is an annual business competition where University of Maryland students can compete for more than $150,000 in non-dilutive funding.",
);
const SPRING_2027_OPENS =
  "Spring 2027: All Advanced Tracks Quattrone Tech, Main Street Tracks VIP Applications open: January 5 All Applications open: January 27";

const AS_OF = "2026-12-05";
const ENROLLED = { enrolled_umd: true };
const summerInSF = (id: string, category: string) => costLine(id, "Summer in SF", { amount: 2400, category, needed_by: "2027-06-01" });

export default {
  offices: [
    { id: "dingman", name: "Dingman-Lamone Center for Entrepreneurship", url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center", fund_ids: ["pitch_dingman"] },
  ],
  funds: [
    {
      id: "pitch_dingman",
      name: "Pitch Dingman Competition",
      office_id: "dingman",
      level: "umd",
      kind: "prize",
      status: "encoded",
      amount_min: 500,
      amount_max: 25000,
      takes_equity: false,
      summary: "UMD's annual venture pitch competition, run by the Dingman-Lamone Center, where student teams compete for cash prizes of $500 to $25,000 per award.",
      url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/pitch-dingman-competition",
      payout: {
        method: "Paid by the University of Maryland after the winner follows the award instructions the Center sends within 2 weeks of the event",
        prerequisites: ["Win an award", "W-9 and/or EIN forms", "Register the business and invoice as it, for awards of $5,000 or more"],
        quote: RULES(
          "When you win an award in any track of Pitch Dingman Competition, the Dingman-Lamone Team will be in touch within 2 weeks after the event with complete instructions on how to receive the award. It is expected that winners will follow those instructions in a timely manner, and that awards will be processed and sent by the University of Maryland within the next couple months.",
        ),
      },
      strings_attached: [
        { text: "No equity. UMD describes Pitch Dingman funding as non-dilutive.", quote: POOL_150K },
        {
          text: "Open to all current UMD College Park and Shady Grove students, undergraduate or graduate. Students who graduated in the most recent winter semester also qualify.",
          quote: PITCH_NOW("All current University of Maryland – College Park (UMD-CP) and UMD-CP at Shady Grove students are encouraged to apply. This includes all current undergraduate or graduate students, as well as students who graduated during the most recent winter semester."),
        },
        {
          text: "The team must be at least half Terp: at least 50% of the founders are current UMD College Park students who sit on the lead management team, or current UMD College Park students hold at least 50% of the equity.",
          quote: PITCH_NOW("Applicant teams must be at least half Terp. This means the team must have at least 50% UMD-CP student founders who are also currently serving on the lead management team (e.g., CEO, CTO); or at least 50% of the venture equity must be held by current UMD-CP students. Ventures of any industry are welcome."),
        },
        {
          text: "No prize is paid without W-9 and/or EIN forms. Awards of $5,000 or more go to a registered business that invoices for them.",
          quote: RULES(
            "Each team will be required to provide appropriate documentation to receive award payments, which include W-9 and/or EIN forms. No prizes will be awarded without the required forms submitted. Teams that are awarded $5000 or more in prizes are required to register the business and invoice for the funds as the business.",
          ),
        },
        {
          text: "Claim the award within a month. If you have not done so within 6 months or by the end of UMD's fiscal year, whichever comes first, you lose the award money.",
          quote: RULES(
            "As such, it is expected that awardees will take the necessary actions to receive their awards within a month of the competition. If the necessary steps are not taken by the awardee within 6 months of the competition event or by the end of the fiscal year– whichever comes first–, then sadly the financial award can no longer be provided.",
          ),
        },
      ],
      verified_on: ON,
    },
  ],
  rules: [
    {
      id: "pitch_prize_pool_conflicting",
      fund_id: "pitch_dingman",
      effect: "covers",
      condition: { type: "team_fact", fact: "enrolled_umd", equals: true },
      message: "UMD pages disagree on Pitch Dingman's total prize pool, from $30,000 to over $170,000. Prize money only comes if you win.",
      confidence: "conflicting",
      quote: POOL_100K,
    },
    {
      id: "pitch_requires_current_student",
      fund_id: "pitch_dingman",
      effect: "requires",
      condition: { type: "team_fact", fact: "enrolled_umd", equals: true },
      message: "Pitch Dingman's student tracks take only current UMD students. Students who graduated in the most recent winter semester also qualify.",
      fix: "Have a current UMD student on your team apply as team leader. At least half the founders, or half the equity, must belong to current UMD students.",
      confidence: "confirmed",
      quote: RULES(
        "I am a student taking a gap year or gap semester, can I still compete? No – for the student tracks, only active students during the current academic year and semester of the competition track are eligible to submit an application.",
      ),
    },
  ],
  calendar: [
    {
      id: "pitch_spring_opens_2027",
      fund_ids: ["pitch_dingman"],
      kind: "window_opens",
      label: "Pitch Dingman spring applications open (Quattrone Tech and Main Street tracks)",
      date: "2027-01-27",
      quote: PITCH(SPRING_2027_OPENS),
    },
    {
      id: "pitch_spring_deadline_2027",
      fund_ids: ["pitch_dingman"],
      kind: "deadline",
      label: "Pitch Dingman spring applications close at 11:59 p.m.",
      date: "2027-02-12",
      quote: PITCH(`${SPRING_2027_OPENS} Application deadline: February 12 at 11:59 p.m.`),
    },
  ],
  discrepancies: [
    {
      id: "pitch_dingman_total_prize_pool",
      topic: "Pitch Dingman total prize pool",
      fund_id: "pitch_dingman",
      claims: [
        { value: "$30,000", quote: RESOURCES("Additionally, student entrepreneurs who advance in our Pitch Dingman Competition may compete for a share of $30,000 in total funding.") },
        { value: "Over $100,000", quote: POOL_100K },
        { value: "More than $150,000", quote: POOL_150K },
        {
          value: "Over $170,000",
          quote: GATEWAY_PITCH(
            "Ever growing, the Pitch Dingman Competition has more prizes available than ever before– a pool of over $170,000 in cash prizes, as well as AWS credits and more.",
          ),
        },
      ],
    },
  ],
  cases: [
    { id: "pitch_sf_travel", rule_id: "pitch_prize_pool_conflicting", as_of: AS_OF, cost: summerInSF("c1", "travel"), team: ENROLLED, expected: "unknown" },
    { id: "pitch_sf_stipend", rule_id: "pitch_prize_pool_conflicting", as_of: AS_OF, cost: summerInSF("c1", "living_stipend"), team: ENROLLED, expected: "unknown" },
    { id: "pitch_pool_already_bought", rule_id: "pitch_prize_pool_conflicting", as_of: AS_OF, cost: costLine("c1", "Laptop", { amount: 1200, category: "equipment", bought: true }), team: ENROLLED, expected: "unknown" },
    { id: "pitch_pool_not_enrolled", rule_id: "pitch_prize_pool_conflicting", as_of: AS_OF, cost: summerInSF("c1", "travel"), team: { enrolled_umd: false }, expected: "fail" },

    { id: "pitch_student_not_enrolled", rule_id: "pitch_requires_current_student", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud" }), team: { enrolled_umd: false }, expected: "fail" },
    { id: "pitch_student_enrolled", rule_id: "pitch_requires_current_student", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud" }), team: ENROLLED, expected: "unknown" },
    { id: "pitch_student_unknown", rule_id: "pitch_requires_current_student", as_of: AS_OF, cost: summerInSF("c1", "travel"), team: {}, expected: "unknown" },
  ],
  evidence: [
    {"fund_id":"pitch_dingman","fields":["amount_min","amount_max"],"quote":{"text":"Grand Prize: $25,000 2nd Place: $10,000 3rd Place: $5,000 Audience Choice: $1000 Tom's Industrious Entrepreneur Award: $1000 Semifinalist Prize: $500","url":"https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/pitch-dingman-competition","page_title":"Pitch Dingman Competition | Robert H. Smith School of Business","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
