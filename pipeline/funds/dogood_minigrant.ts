import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const MINI = page("https://dogood.umd.edu/research-impact/projects/mini-grants", "Mini-Grants | Do Good Institute", ON);
const CONTACT = page("https://dogood.umd.edu/contact-dgi", "Contact | Do Good Institute", ON);
const CHALLENGE = page("https://dogood.umd.edu/research-impact/projects/do-good-challenge", "Do Good Challenge | Do Good Institute", ON);
const FUND_IT = page("https://innovate.umd.edu/fund-it", "Fund It | University of Maryland Innovation Gateway", ON);

const NOT_ALLOWED =
  "Mini-Grants funds cannot be used for the following: students’ personal educational costs (such as tuition, textbooks, personal computers, or other supplies), business meals or entertainment, salaries/wages, or direct donations to another organization.";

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
      status: "listed",
      listed_reason: "Closed until fall 2027; the fall 2026 window ran Aug 24 to Sep 14.",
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
        quote: MINI(
          "Mini-Grant recipients can receive funding three different ways. The options for disbursement are: Student Organization USource: This is the best option for student organizations that are SGA and SORC recognized and have been approved for prior SGA funding. For this option, your organization already needs to have a USource account number that you would use to receive your Mini-Grant funds. This method usually takes 1-2 weeks after you submit the correct paperwork to receive your grant. State-Issued Check: This is the best option for individual students, unregistered student organizations, or teams that work with a larger nonprofit. This is the method that the Do Good Institute staff can help guide students or teams to create. For this option, your organization needs an EIN (Employer Identification Number), a W9 Tax form, and a mailing address in order to receive a state-issued check. You also need to have a bank account in the name of the organization or business (not an individual team member) that you can use to cash the check. This method usually takes 6-8 weeks after you submit the correct paperwork to receive your grant. Sponsoring Office USource: This is the best option for recipients that work with a UMD office or department. For this option, you need to work closely with a department or office on campus that has a USource account (previously KFS account) and is willing to receive and manage the funds on your behalf. You must discuss this option with an advisor and/or the business manager of that office to make sure there is an understanding of how you will manage your Mini-Grant funds through their office. This method usually takes 1-2 weeks after you submit the correct paperwork to receive your grant.",
        ),
      },
      strings_attached: [
        { text: "Past grantees commonly spent it on event materials, marketing, venue rentals, speakers, transportation, food and refreshments, printing, equipment and research incentives.", quote: MINI("Common expenses of past grantees include: materials and supplies for events or service projects, marketing and outreach costs, venue rentals, guest speaker or facilitator fees, transportation, food and refreshments, printing, technology or equipment needed for program delivery, and incentives for research participants.") },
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
  evidence: [
    {"fund_id":"dogood_minigrant","fields":["amount_max"],"quote":{"text":"Receive $500 to support your efforts to do good on or off campus!","url":"https://dogood.umd.edu/research-impact/projects/mini-grants","page_title":"Mini-Grants | Do Good Institute","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
