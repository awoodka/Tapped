import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const NOW = "2026-12-06";
const FAQ = page("https://www.hatchery.umd.edu/faqs", "Community — Hatchery UMD", ON);
const APPLY = page("https://www.hatchery.umd.edu/apply", "Community — Hatchery UMD", ON);
const APPLY_NOW = page("https://www.hatchery.umd.edu/apply", "Community — Hatchery UMD", NOW);
const ABOUT = page("https://www.hatchery.umd.edu/about-hatchery", "About — Hatchery UMD", ON);
const NEWS_2026 = page("https://www.hatchery.umd.edu/news/umd-cs-announces-hatchery-teams-for-2026-2027", "UMD CS Announces Hatchery Teams for 2026-2027 — Hatchery UMD", ON);

const INCORPORATE = FAQ("Do we need to incorporate before applying? No. However, you will need to before you can receive funding.");
const FIVE_TEAMS = NEWS_2026("The University of Maryland’s Department of Computer Science has selected five student teams, Pinloop, NexFlow, Shelf, Simulace and PulseFi, for the 2026-2027 academic year of the Mokhtarzada Hatchery Program.");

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
      status: "listed",
      listed_reason: "Closed until fall 2027; the 2026 cohort was announced Oct 9.",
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
          text: "A team has two to four members, so a solo founder cannot apply.",
          quote: APPLY_NOW("Each team must include at least two members and no more than four members."),
        },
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
  evidence: [
    {"fund_id":"hatchery","fields":["amount_max"],"quote":{"text":"We offer grants up to $10,000 per team per year. We do not take equity for the grants and, as such, they are not an investment.","url":"https://www.hatchery.umd.edu/faqs","page_title":"Community — Hatchery UMD","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
