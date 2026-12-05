import { costLine, page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const AS_OF = "2026-12-05";
const MINI = page("https://dogood.umd.edu/research-impact/projects/mini-grants", "Mini-Grants | Do Good Institute", ON);
const CONTACT = page("https://dogood.umd.edu/contact-dgi", "Contact | Do Good Institute", ON);
const CHALLENGE = page("https://dogood.umd.edu/research-impact/projects/do-good-challenge", "Do Good Challenge | Do Good Institute", ON);
const FUND_IT = page("https://innovate.umd.edu/fund-it", "Fund It | University of Maryland Innovation Gateway", ON);

const NOT_ALLOWED =
  "Mini-Grants funds cannot be used for the following: students’ personal educational costs (such as tuition, textbooks, personal computers, or other supplies), business meals or entertainment, salaries/wages, or direct donations to another organization.";
const COMMON =
  "Common expenses of past grantees include: materials and supplies for events or service projects, marketing and outreach costs, venue rentals, guest speaker or facilitator fees, transportation, food and refreshments, printing, technology or equipment needed for program delivery, and incentives for research participants.";

const TEAM = { enrolled_umd: true };
const flyers = (id: string, fields = {}) => costLine(id, "Flyers and posters", { amount: 60, category: "marketing", ...fields });
const stipend = (id: string) => costLine(id, "Summer stipend for two teammates", { amount: 1200, category: "living_stipend" });

const ALWAYS_NOTES = [
  "mg_note_social_impact",
  "mg_note_student_led",
  "mg_note_fall_only",
  "mg_note_fall_2026_closed",
  "mg_note_disbursement_in_place",
];

export default {
  offices: [
    { id: "dogood", name: "Do Good Institute", email: "dogood@umd.edu", url: "https://dogood.umd.edu", fund_ids: ["dogood_minigrant"] },
  ],
  funds: [
    {
      id: "dogood_minigrant",
      name: "Do Good Mini-Grant",
      office_id: "dogood",
      level: "umd",
      kind: "grant",
      status: "encoded",
      amount_max: 500,
      takes_equity: false,
      summary: "Up to $500 from the Do Good Institute for student-led, student-run proposals with a social or environmental impact, offered in the fall semester only.",
      url: "https://dogood.umd.edu/research-impact/projects/mini-grants",
      payout: {
        method:
          "Student Organization USource (1-2 weeks), Sponsoring Office USource (1-2 weeks) or a state-issued check (6-8 weeks), counted from submitting the correct paperwork",
        prerequisites: [
          "Student Organization USource: an SGA and SORC recognized group approved for prior SGA funding, with an existing USource account number",
          "State-issued check: an EIN, a W9 tax form, a mailing address, and a bank account in the name of the organization or business, not a team member",
          "Sponsoring Office USource: a UMD office or department with a USource account that agrees to receive and manage the funds",
        ],
        lag_days_min: 7,
        lag_days_max: 56,
        quote: MINI(
          "Mini-Grant recipients can receive funding three different ways. The options for disbursement are: Student Organization USource: This is the best option for student organizations that are SGA and SORC recognized and have been approved for prior SGA funding. For this option, your organization already needs to have a USource account number that you would use to receive your Mini-Grant funds. This method usually takes 1-2 weeks after you submit the correct paperwork to receive your grant. State-Issued Check: This is the best option for individual students, unregistered student organizations, or teams that work with a larger nonprofit. This is the method that the Do Good Institute staff can help guide students or teams to create. For this option, your organization needs an EIN (Employer Identification Number), a W9 Tax form, and a mailing address in order to receive a state-issued check. You also need to have a bank account in the name of the organization or business (not an individual team member) that you can use to cash the check. This method usually takes 6-8 weeks after you submit the correct paperwork to receive your grant. Sponsoring Office USource: This is the best option for recipients that work with a UMD office or department. For this option, you need to work closely with a department or office on campus that has a USource account (previously KFS account) and is willing to receive and manage the funds on your behalf. You must discuss this option with an advisor and/or the business manager of that office to make sure there is an understanding of how you will manage your Mini-Grant funds through their office. This method usually takes 1-2 weeks after you submit the correct paperwork to receive your grant.",
        ),
      },
      strings_attached: [
        {
          text: "Funds cannot pay students' personal educational costs (tuition, textbooks, personal computers or other supplies), business meals or entertainment, salaries or wages, or direct donations to another organization.",
          quote: MINI(NOT_ALLOWED),
        },
        {
          text: "Awardees submit a report on their impact, accomplishments, outcomes and lessons learned after carrying out the proposal.",
          quote: MINI("After implementing their proposal, awardees submit a report detailing their impact, accomplishments, outcomes, and lessons learned."),
        },
        {
          text: "For the fall 2026 cohort, final impact reports are due May 11, 2027.",
          quote: MINI("May 11, 2027: Grantee Final Impact Reports Due"),
        },
        {
          text: "Grantees must attend an in-person orientation. The fall 2026 orientation was October 9, 2026.",
          quote: MINI("October 9, 2026: Mandatory In-Person Grantee Orientation"),
        },
        {
          text: "Awardees let the Do Good Institute edit and publish their project information, team member details and related media for promotion.",
          quote: MINI("Award recipients authorize the Do Good Institute to edit and publish project information, team member details, and related media and impact content for promotional purposes."),
        },
        {
          text: "The Do Good Institute decides eligibility for every submission.",
          quote: MINI("The Do Good Institute has authority to determine eligibility for all submissions."),
        },
      ],
      verified_on: ON,
    },
  ],
  rules: [
    {
      id: "mg_lead_applicant_umd_student",
      fund_id: "dogood_minigrant",
      effect: "requires",
      condition: { type: "team_fact", fact: "enrolled_umd", equals: true },
      message: "The Lead Applicant must be a degree-seeking University of Maryland student.",
      fix: "Make a currently enrolled UMD student the Lead Applicant.",
      confidence: "confirmed",
      quote: MINI("Applications must have a single designated Lead Applicant. The Lead Applicant must be a full- or part-time degree-seeking student at the University of Maryland."),
    },
    {
      id: "mg_no_salaries",
      fund_id: "dogood_minigrant",
      effect: "excludes",
      condition: { type: "category_in", categories: ["living_stipend"] },
      message: "Mini-Grants cannot pay salaries or wages.",
      fix: "Take pay out of the Mini-Grant budget and fund it another way.",
      confidence: "confirmed",
      quote: MINI(NOT_ALLOWED),
    },
    {
      id: "mg_covers_common_expenses",
      fund_id: "dogood_minigrant",
      effect: "covers",
      condition: { type: "category_in", categories: ["marketing", "travel"] },
      message: "Do Good lists marketing and outreach, printing and transportation as common Mini-Grant expenses. Budget it in your proposal.",
      confidence: "confirmed",
      quote: MINI(COMMON),
    },
    {
      id: "mg_note_social_impact",
      fund_id: "dogood_minigrant",
      effect: "notes",
      condition: { type: "always" },
      message: "The project must address a social or environmental cause with a clear action plan.",
      confidence: "confirmed",
      quote: MINI("Proposals must focus on addressing a social or environmental cause with a clear action plan."),
    },
    {
      id: "mg_note_student_led",
      fund_id: "dogood_minigrant",
      effect: "notes",
      condition: { type: "always" },
      message: "The proposal must be student-led and student-run. Faculty, staff and outside partners can only advise.",
      confidence: "confirmed",
      quote: MINI("Proposals must be student-led and student-run. Faculty, staff, and external partners are encouraged to serve strictly as advisors or mentors."),
    },
    {
      id: "mg_note_fall_only",
      fund_id: "dogood_minigrant",
      effect: "notes",
      condition: { type: "always" },
      message: "Mini-Grants are offered only in the fall semester.",
      confidence: "confirmed",
      quote: MINI("Mini-Grants are currently only offered in the fall semester."),
    },
    {
      id: "mg_note_fall_2026_closed",
      fund_id: "dogood_minigrant",
      effect: "notes",
      condition: { type: "always" },
      message: "The fall 2026 window ran August 24 to September 14, 2026 and has closed. The page shows no 2027 dates yet.",
      confidence: "confirmed",
      quote: MINI("August 24, 2026: Applications Open September 14, 2026: Applications Close"),
    },
    {
      id: "mg_note_disbursement_in_place",
      fund_id: "dogood_minigrant",
      effect: "notes",
      condition: { type: "always" },
      message: "You need a disbursement option in place, or already started, when you apply.",
      confidence: "confirmed",
      quote: MINI("Applicants must have a disbursement option in place at the time of application or have started the process of creating one at the time of application."),
    },
    {
      id: "mg_note_equipment",
      fund_id: "dogood_minigrant",
      effect: "notes",
      condition: { type: "category_in", categories: ["equipment"] },
      message: "Personal computers and other personal supplies are excluded. Technology or equipment needed to deliver your program is a common expense.",
      confidence: "confirmed",
      quote: MINI(`${NOT_ALLOWED} ${COMMON}`),
    },
    {
      id: "mg_note_food",
      fund_id: "dogood_minigrant",
      effect: "notes",
      condition: { type: "category_in", categories: ["food"] },
      message: "Food and refreshments are a common expense. Business meals and entertainment are excluded.",
      confidence: "confirmed",
      quote: MINI(`${NOT_ALLOWED} ${COMMON}`),
    },
  ],
  calendar: [
    { id: "dogood_minigrant_fall2026_opens", fund_ids: ["dogood_minigrant"], kind: "window_opens", label: "Do Good Mini-Grant fall 2026 applications opened", date: "2026-08-24", quote: MINI("August 24, 2026: Applications Open") },
    { id: "dogood_minigrant_fall2026_closes", fund_ids: ["dogood_minigrant"], kind: "window_closes", label: "Do Good Mini-Grant fall 2026 applications closed. No 2027 dates are posted.", date: "2026-09-14", quote: MINI("September 14, 2026: Applications Close") },
  ],
  discrepancies: [
    {
      id: "dogood_challenge_total",
      topic: "Do Good Challenge total prize money",
      fund_id: "dogood_challenge",
      claims: [
        {
          value: "More than $20,000, per the Innovate UMD Fund It page",
          quote: FUND_IT("The Challenge culminates in a Finals event where six teams pitch their project or venture and the impact they've made for the chance to win a share of more than $20,000."),
        },
        {
          value: "Nearly $40,000, per the Do Good Challenge page program details",
          quote: CHALLENGE("Individuals and teams with demonstrated impact apply to compete for a share of nearly $40,000 in prizes to advance their work."),
        },
        {
          value: "A total of $40,000, per the Do Good Challenge page FAQ",
          quote: CHALLENGE("This year, a total of $40,000 will be awarded during the Do Good Challenge!"),
        },
      ],
    },
    {
      id: "dogood_minigrant_contact",
      topic: "Who to contact about Mini-Grants",
      fund_id: "dogood_minigrant",
      claims: [
        {
          value: "Juliana White, jwhite41@umd.edu, per the Mini-Grants page",
          quote: MINI("We encourage you to reach out to Program Coordinator, Juliana White (jwhite41@umd.edu) to request support or consult the Disbursement 101 Guide."),
        },
        {
          value: "Catherine Curtis, ccurtis5@umd.edu, per the Do Good Institute Contact page",
          quote: CONTACT("Mini-Grants ccurtis5@umd.edu [Catherine Curtis]"),
        },
      ],
    },
  ],
  cases: [
    { id: "mg_lead_not_enrolled", rule_id: "mg_lead_applicant_umd_student", as_of: AS_OF, cost: flyers("c1"), team: { enrolled_umd: false }, expected: "fail" },
    { id: "mg_lead_enrolled", rule_id: "mg_lead_applicant_umd_student", as_of: AS_OF, cost: flyers("c1"), team: TEAM, expected: "pass" },
    { id: "mg_lead_unknown_enrollment", rule_id: "mg_lead_applicant_umd_student", as_of: AS_OF, cost: flyers("c1"), team: {}, expected: "unknown" },

    { id: "mg_salaries_stipend", rule_id: "mg_no_salaries", as_of: AS_OF, cost: stipend("c1"), team: TEAM, expected: "fail" },
    { id: "mg_salaries_not_pay", rule_id: "mg_no_salaries", as_of: AS_OF, cost: flyers("c1"), team: TEAM, expected: "pass" },
    { id: "mg_salaries_no_category", rule_id: "mg_no_salaries", as_of: AS_OF, cost: flyers("c1", { category: null }), team: TEAM, expected: "unknown" },

    { id: "mg_covers_marketing", rule_id: "mg_covers_common_expenses", as_of: AS_OF, cost: flyers("c1"), team: TEAM, expected: "pass" },
    { id: "mg_covers_transportation", rule_id: "mg_covers_common_expenses", as_of: AS_OF, cost: costLine("c1", "Van rental for a service day", { amount: 220, category: "travel" }), team: TEAM, expected: "pass" },
    { id: "mg_covers_not_hosting", rule_id: "mg_covers_common_expenses", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud" }), team: TEAM, expected: "unknown" },
    { id: "mg_covers_not_venue_category", rule_id: "mg_covers_common_expenses", as_of: AS_OF, cost: costLine("c1", "Room rental for a workshop", { amount: 150, category: "event_costs" }), team: TEAM, expected: "unknown" },
    { id: "mg_covers_no_category", rule_id: "mg_covers_common_expenses", as_of: AS_OF, cost: flyers("c1", { category: null }), team: TEAM, expected: "unknown" },

    { id: "mg_equipment_note_laptop", rule_id: "mg_note_equipment", as_of: AS_OF, cost: costLine("c1", "Laptop", { amount: 900, category: "equipment" }), team: TEAM, expected: "unknown" },
    { id: "mg_equipment_note_marketing", rule_id: "mg_note_equipment", as_of: AS_OF, cost: flyers("c1"), team: TEAM, expected: "pass" },
    { id: "mg_food_note_catering", rule_id: "mg_note_food", as_of: AS_OF, cost: costLine("c1", "Snacks for a service day", { amount: 80, category: "food" }), team: TEAM, expected: "unknown" },
    { id: "mg_food_note_marketing", rule_id: "mg_note_food", as_of: AS_OF, cost: flyers("c1"), team: TEAM, expected: "pass" },

    ...ALWAYS_NOTES.flatMap((rule_id) => [
      { id: `${rule_id}_flyers`, rule_id, as_of: AS_OF, cost: flyers("c1"), team: TEAM, expected: "pass" as const },
      { id: `${rule_id}_stipend`, rule_id, as_of: AS_OF, cost: stipend("c1"), team: TEAM, expected: "fail" as const },
    ]),
  ],
} satisfies Fragment;
