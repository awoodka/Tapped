import { costLine, page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const AS_OF = "2026-12-05";
const FAQ = page("https://www.hatchery.umd.edu/faqs", "Community — Hatchery UMD", ON);
const APPLY = page("https://www.hatchery.umd.edu/apply", "Community — Hatchery UMD", ON);
const ABOUT = page("https://www.hatchery.umd.edu/about-hatchery", "About — Hatchery UMD", ON);
const NEWS_2026 = page("https://www.hatchery.umd.edu/news/umd-cs-announces-hatchery-teams-for-2026-2027", "UMD CS Announces Hatchery Teams for 2026-2027 — Hatchery UMD", ON);

const SPEND = FAQ("What can we spend the funding on? Business-related expenses (not personnel). Funding cannot be used for salary/payroll for yourself.");
const INCORPORATE = FAQ("Do we need to incorporate before applying? No. However, you will need to before you can receive funding.");
const FIVE_TEAMS = NEWS_2026("The University of Maryland’s Department of Computer Science has selected five student teams, Pinloop, NexFlow, Shelf, Simulace and PulseFi, for the 2026-2027 academic year of the Mokhtarzada Hatchery Program.");

const INC = { incorporated: true };
const board = (id: string, fields = {}) => costLine(id, "Motor driver boards x4", fields);
const salary = costLine("c1", "Founder salary, June to August", { amount: 6000, category: "living_stipend" });

export default {
  offices: [
    { id: "hatchery", name: "Mokhtarzada Hatchery", email: "hatchery@umd.edu", url: "https://www.hatchery.umd.edu/", fund_ids: ["hatchery"] },
  ],
  funds: [
    {
      id: "hatchery",
      name: "Mokhtarzada Hatchery",
      office_id: "hatchery",
      level: "umd",
      kind: "grant",
      status: "encoded",
      amount_max: 10000,
      takes_equity: false,
      summary: "Grants of up to $10,000 per team per year, with a dedicated workspace and mentors, for startup teams the Mokhtarzada Hatchery selects each fall. It takes no equity.",
      url: "https://www.hatchery.umd.edu/apply",
      payout: {
        method: "Not published. The Hatchery pages do not say how or when grant money is paid.",
        prerequisites: ["Company formed (LLC or corporation) before receiving funding", "Selected to join the Hatchery"],
        quote: INCORPORATE,
      },
      strings_attached: [
        {
          text: "No equity, but the team signs a pledge to pay it forward if or when the company has liquidity.",
          quote: FAQ("Our accelerator does not take equity from founding teams, but does require them to sign a pledge to “pay it forward” if/when their company has liquidity."),
        },
        {
          text: "The grant is not an investment.",
          quote: FAQ("We offer grants up to $10,000 per team per year. We do not take equity for the grants and, as such, they are not an investment."),
        },
        {
          text: "Teams meet their mentors every two weeks and attend Hatchery events through the year.",
          quote: FAQ("Teams must engage in Hatchery programs and events, as well as actively share and learn with other founders in the program. Additionally, teams are required to meet bi-weekly with the mentors and attend other Hatchery events throughout the year."),
        },
        {
          text: "Teams present their progress at the annual showcase at the end of the spring semester.",
          quote: NEWS_2026("Each team is expected to present its progress at the program’s annual showcase at the end of the spring semester."),
        },
      ],
      verified_on: ON,
    },
  ],
  rules: [
    {
      id: "hatchery_requires_incorporation",
      fund_id: "hatchery",
      effect: "requires",
      condition: { type: "team_fact", fact: "incorporated", equals: true },
      message: "The Hatchery pays only a team that has formed a company.",
      fix: "Form an LLC or corporation first. You do not need one to apply, only to receive funding.",
      confidence: "confirmed",
      quote: INCORPORATE,
    },
    {
      id: "hatchery_no_salary",
      fund_id: "hatchery",
      effect: "excludes",
      condition: { type: "category_in", categories: ["living_stipend"] },
      message: "The Hatchery does not pay salaries or other personnel costs, for you or your teammates.",
      fix: "Use the Hatchery grant for business expenses and find another source for pay.",
      confidence: "confirmed",
      quote: SPEND,
    },
    {
      id: "hatchery_covers_business_costs",
      fund_id: "hatchery",
      effect: "covers",
      condition: { type: "category_in", categories: ["hardware_parts", "equipment", "software_subscription", "hosting_cloud", "domain", "prototyping_fabrication"] },
      message: "The Hatchery funds business-related expenses that are not personnel costs.",
      confidence: "confirmed",
      quote: SPEND,
    },
    {
      id: "hatchery_note_selected_teams",
      fund_id: "hatchery",
      effect: "notes",
      condition: { type: "always" },
      message: "Hatchery funding goes to teams it selects to join, each fall.",
      confidence: "confirmed",
      quote: FAQ("How can we get funding for our startup? New startups will be selected to join the Hatchery each fall semester."),
    },
    {
      id: "hatchery_note_team_size",
      fund_id: "hatchery",
      effect: "notes",
      condition: { type: "always" },
      message: "A team has two to four members.",
      confidence: "confirmed",
      quote: APPLY("Each team must include at least two members and no more than four members."),
    },
    {
      id: "hatchery_note_member_eligibility",
      fund_id: "hatchery",
      effect: "notes",
      condition: { type: "always" },
      message: "At least one teammate must be a current degree-seeking UMD student. The FAQ says that teammate must study Computer Science.",
      confidence: "conflicting",
      quote: APPLY("At least one team member must be a current degree-seeking student at the University of Maryland. The other team members can be current students or students who graduated from UMD the spring before the team applies to the Hatchery."),
    },
  ],
  calendar: [
    {
      id: "hatchery_2026_cohort_selected",
      fund_ids: ["hatchery"],
      kind: "window_closes",
      label: "Hatchery 2026-2027 teams announced Oct 9, 2026, so this year's applications are closed. The next round opens before fall 2027.",
      date: "2026-10-09",
      quote: NEWS_2026("UMD CS Announces Hatchery Teams for 2026-2027 Oct 9"),
    },
  ],
  discrepancies: [
    {
      id: "hatchery_cs_requirement",
      topic: "Whether a team member must study Computer Science",
      fund_id: "hatchery",
      claims: [
        { value: "At least one team member must be a UMD Computer Science student", quote: FAQ("Do all of my team members have to be current UMD students? No. At least one team member must be a Computer Science student at the University of Maryland.") },
        { value: "At least one team member must be a current degree-seeking UMD student, in any major", quote: APPLY("At least one team member must be a current degree-seeking student at the University of Maryland.") },
      ],
    },
    {
      id: "hatchery_tech_only",
      topic: "Whether the Hatchery funds only tech startups",
      fund_id: "hatchery",
      claims: [
        { value: "Only tech startups, with a broad definition of tech", quote: FAQ("Do you only fund tech startups? Yes, but we have a broad definition of “tech.”") },
        { value: "Technology companies get preference", quote: APPLY("Preference will be given to technology companies.") },
      ],
    },
    {
      id: "hatchery_team_count",
      topic: "How many teams the Hatchery selects each year",
      fund_id: "hatchery",
      claims: [
        { value: "A maximum of four teams a year", quote: ABOUT("A maximum of four teams are selected to join the Hatchery each year.") },
        { value: "Five teams selected for 2026-2027", quote: FIVE_TEAMS },
      ],
    },
    {
      id: "hatchery_latest_cohort",
      topic: "Which cohort is the most recent",
      fund_id: "hatchery",
      claims: [
        { value: "The most recent cohort joined in Fall 2025 (2025-2026)", quote: ABOUT("The most recent cohort of student startups joined the Mokhtarzada Hatchery in Fall 2025. Application rounds for 2025-2026 is now closed.") },
        { value: "Teams were selected for 2026-2027", quote: FIVE_TEAMS },
      ],
    },
  ],
  cases: [
    { id: "hatchery_inc_yes", rule_id: "hatchery_requires_incorporation", as_of: AS_OF, cost: board("c1"), team: INC, expected: "pass" },
    { id: "hatchery_inc_no", rule_id: "hatchery_requires_incorporation", as_of: AS_OF, cost: board("c1"), team: { incorporated: false }, expected: "fail" },
    { id: "hatchery_inc_unknown", rule_id: "hatchery_requires_incorporation", as_of: AS_OF, cost: board("c1"), team: {}, expected: "unknown" },

    { id: "hatchery_salary_founder", rule_id: "hatchery_no_salary", as_of: AS_OF, cost: salary, team: INC, expected: "fail" },
    { id: "hatchery_salary_teammate_stipend", rule_id: "hatchery_no_salary", as_of: AS_OF, cost: costLine("c1", "Teammate summer stipend", { amount: 3000, category: "living_stipend" }), team: INC, expected: "fail" },
    { id: "hatchery_salary_not_pay", rule_id: "hatchery_no_salary", as_of: AS_OF, cost: board("c1"), team: INC, expected: "pass" },
    { id: "hatchery_salary_no_category", rule_id: "hatchery_no_salary", as_of: AS_OF, cost: board("c1", { category: null }), team: INC, expected: "unknown" },

    { id: "hatchery_covers_hardware", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: board("c1"), team: INC, expected: "pass" },
    { id: "hatchery_covers_hosting", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud", vendor: "Vercel" }), team: INC, expected: "pass" },
    { id: "hatchery_covers_equipment", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "Oscilloscope", { amount: 400, category: "equipment" }), team: INC, expected: "pass" },
    { id: "hatchery_covers_software", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "Figma team plan", { amount: 180, category: "software_subscription" }), team: INC, expected: "pass" },
    { id: "hatchery_covers_fabrication", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "PCB fabrication, 10 boards", { amount: 250, category: "prototyping_fabrication" }), team: INC, expected: "pass" },
    { id: "hatchery_covers_domain", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "Domain renewal", { amount: 15, category: "domain" }), team: INC, expected: "pass" },
    { id: "hatchery_covers_travel_not_named", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "Flight to a pitch competition", { amount: 420, category: "travel" }), team: INC, expected: "unknown" },
    { id: "hatchery_covers_marketing_not_named", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "Flyers", { amount: 40, category: "marketing" }), team: INC, expected: "unknown" },
    { id: "hatchery_covers_incorporation_fee_not_named", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: costLine("c1", "Maryland LLC filing fee", { amount: 100, category: "incorporation_legal" }), team: INC, expected: "unknown" },
    { id: "hatchery_covers_no_category", rule_id: "hatchery_covers_business_costs", as_of: AS_OF, cost: board("c1", { category: null }), team: INC, expected: "unknown" },

    { id: "hatchery_selected_note_pass", rule_id: "hatchery_note_selected_teams", as_of: AS_OF, cost: board("c1"), team: INC, expected: "pass" },
    { id: "hatchery_selected_note_unknown", rule_id: "hatchery_note_selected_teams", as_of: AS_OF, cost: costLine("c1", "Summer in SF", { amount: 2400, category: "travel" }), team: INC, expected: "unknown" },
    { id: "hatchery_size_note_pass", rule_id: "hatchery_note_team_size", as_of: AS_OF, cost: board("c1"), team: { incorporated: true, team_size: 3 }, expected: "pass" },
    { id: "hatchery_size_note_solo_still_pass", rule_id: "hatchery_note_team_size", as_of: AS_OF, cost: board("c1"), team: { incorporated: true, team_size: 1 }, expected: "pass" },
    { id: "hatchery_eligibility_note_pass", rule_id: "hatchery_note_member_eligibility", as_of: AS_OF, cost: board("c1"), team: { incorporated: true, enrolled_umd: false }, expected: "pass" },
    { id: "hatchery_eligibility_note_salary_fails", rule_id: "hatchery_note_member_eligibility", as_of: AS_OF, cost: salary, team: { incorporated: true, enrolled_umd: true }, expected: "fail" },
  ],
} satisfies Fragment;
