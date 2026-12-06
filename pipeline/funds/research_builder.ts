import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";

const MEDICI = page("https://1517fund.com/medici", "1517 Fund | Medici Project - $1k Cash Grants", ON);
const INFLECTION = page("https://www.inflectiongrants.com/", "Inflection Grants", ON);
const AWESOME = page("https://www.awesomefoundation.org/en/chapters/dc", "Washington, DC - The Awesome Foundation", ON);
const ZFELLOWS = page("https://www.zfellows.com/", "Z Fellows | Get Fast-Tracked into Silicon Valley", ON);
const XPERIENCE = page("https://www.xfoundry.org/xperience", "Xperience | xFoundry", ON);
const HORIZONS = page("https://www.xfoundry.org/horizons-challenge", "Horizons Challenge | xFoundry", ON);
const XF_UMD = page("https://www.xfoundry.org/partners/university-of-maryland", "University of Maryland | xFoundry", ON);
const XCELERATE = page("https://www.xfoundry.org/xcelerate", "Xcelerate | xFoundry", ON);
const DIAMONDBACK = page(
  "https://dbknews.com/2025/09/12/umd-defenx-school-shootings-ai-toold/",
  "UMD students awarded $250,000 for school shooting detection AI tool",
  ON,
);

const XPERIENCE_DATES = XPERIENCE("Before You Share Xperience Registration Oct 20, 2026 - Feb 28, 2027 submission deadline Mar 17, 2027");
const HORIZONS_DATES = HORIZONS("Registration Open 2027 cohort B Registration Dec 01, 2026 - Mar 01, 2027 Submission deadline Mar 21, 2027");

export default {
  offices: [
    { id: "fund_1517", name: "1517 Fund", email: "info@1517fund.com", url: "https://1517fund.com/medici", fund_ids: ["medici_project"] },
    { id: "inflection_grants", name: "Inflection Grants", email: "grants@edgecity.live", url: "https://www.inflectiongrants.com/", fund_ids: ["inflection_grants"] },
    { id: "awesome_foundation_dc", name: "Awesome Foundation Washington, DC chapter", url: "https://www.awesomefoundation.org/en/chapters/dc", fund_ids: ["awesome_foundation_dc"] },
    { id: "z_fellows", name: "Z Fellows", url: "https://www.zfellows.com/", fund_ids: ["z_fellows"] },
    { id: "xfoundry", name: "xFoundry", email: "info@xfoundry.org", url: "https://www.xfoundry.org/", fund_ids: ["xfoundry_xperience", "xfoundry_horizons_challenge"] },
  ],
  funds: [
    {
      id: "medici_project",
      name: "1517 Medici Project",
      office_id: "fund_1517",
      level: "external",
      kind: "grant",
      status: "listed",
      listed_reason: "Gives high school students, college students and dropouts at least $1,000 for a project, with no equity taken, but the project cannot be for school or a grade.",
      amount_min: 1000,
      takes_equity: false,
      summary: "A venture firm's no-strings grant of at least $1,000 to students and dropouts for a project they can't stop thinking about, applied for by email with a five-minute Loom video.",
      url: "https://1517fund.com/medici",
      strings_attached: [
        {
          text: "The project cannot be for school, a grade or admission to other programs.",
          quote: MEDICI(
            "1517 Medici Project works with high school, college students, and dropouts to launch projects to make humanity better. These projects should not be for school, a grade, admissions to other programs, etc.",
          ),
        },
        {
          text: "1517 cannot issue grants to teams based outside North America.",
          quote: MEDICI(
            "1517 supports hackers and makers all over the world through community and mentorship but unfortunately due to international regulations and rules, we are unable to issue grants to teams based outside of North America.",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "inflection_grants",
      name: "Inflection Grants",
      office_id: "inflection_grants",
      level: "external",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays $2,000 in cash to people under 25 for learning, research, building or art, and the program picks who gets it.",
      amount_min: 2000,
      amount_max: 2000,
      takes_equity: false,
      summary: "A $2,000 cash grant for people under 25 with an unusual idea, reviewed on a rolling basis.",
      url: "https://www.inflectiongrants.com/",
      strings_attached: [
        {
          text: "The cash is meant for personal growth, such as learning, research, building and art.",
          quote: INFLECTION("Use it to learn new skills, research, build things, make art, do science, push boundaries, and improve yourself."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "awesome_foundation_dc",
      name: "Awesome Foundation Washington, DC chapter",
      office_id: "awesome_foundation_dc",
      level: "external",
      kind: "grant",
      status: "listed",
      listed_reason: "Gives $1,000 to individuals and small groups for a project that directly benefits Washington, DC, and prefers projects only a month or two from starting.",
      amount_min: 1000,
      amount_max: 1000,
      takes_equity: false,
      summary: "A volunteer giving circle that awards a $1,000 grant every month to a new, small DC project.",
      url: "https://www.awesomefoundation.org/en/chapters/dc",
      strings_attached: [
        {
          text: "The project must directly benefit the city of Washington, DC.",
          quote: AWESOME(
            "#2 - Does it directly benefit the city of Washington DC? (We put heavy weight on supporting our tiny city/state and the awesomeness within. Fyi, there are Awesome North Virginia and Baltimore chapters, so if your project is focused on those regions you might consider applying there.)",
          ),
        },
        {
          text: "The chapter heavily prefers projects that are a month or two away.",
          quote: AWESOME(
            "#4 - Is it immediately actionable? (Similar to the actual impact, we heavily prefer projects that are a month or two away, so that the money can create immediate awesome impact in the community. If your project is a year away, wait to apply for a better chance at getting the grant.)",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "z_fellows",
      name: "Z Fellows",
      office_id: "z_fellows",
      level: "external",
      kind: "investment",
      status: "listed",
      listed_reason: "An optional $10,000 investment for technical builders that converts into company stock at your next priced round, so it takes equity.",
      amount_max: 10000,
      takes_equity: true,
      summary: "A one-week program that connects early technical builders of any age with founders of billion-dollar companies, with an optional $10,000 investment at a $1B valuation cap.",
      url: "https://www.zfellows.com/",
      strings_attached: [
        {
          text: "The optional $10,000 is an investment at a $1B valuation cap that converts into stock at your next priced round.",
          quote: ZFELLOWS(
            "Do you take equity in my company? It's up to you. You can participate without money or we can give you a $10,000 investment at a $1B valuation cap. You can tell your friends your company is worth $1B ;). This $10,000 investment will convert into stock at your next priced round.",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "xfoundry_xperience",
      name: "xFoundry Xperience",
      office_id: "xfoundry",
      level: "umd",
      kind: "investment",
      status: "listed",
      listed_reason: "A team competition for 3 to 6 students from at least three disciplines, where the winning team can be offered a SAFE investment, which is equity and not a grant.",
      takes_equity: true,
      summary:
        "A 12 to 18 month competition run by xFoundry, a University of Maryland program, in which student teams build an MVP; in Before You Share Xperience one qualifying winning team can get a proposed, conditional SAFE investment of up to $1M.",
      url: "https://www.xfoundry.org/xperience",
      strings_attached: [
        {
          text: "The prize is a SAFE investment, which is equity.",
          quote: XPERIENCE("Up to $2M SAFE investment"),
        },
        {
          text: "Investment is not guaranteed, because an investor panel decides.",
          quote: XCELERATE(
            "Teams that meet investment-readiness standards present to the Xponential investor panel. Xponential independently evaluates each opportunity and makes all investment decisions. Investment is not guaranteed.",
          ),
        },
        {
          text: "Teams spend 12 to 18 months building a minimum viable product.",
          quote: XPERIENCE("Multidisciplinary teams spend 12 to 18 months turning a validated need into an industry-backed, revenue-generating MVP."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "xfoundry_horizons_challenge",
      name: "xFoundry Horizons Challenge",
      office_id: "xfoundry",
      level: "umd",
      kind: "prize",
      status: "listed",
      listed_reason: "A team competition for 2 to 5 college students in which the winning team shares one $2,040 cash prize.",
      amount_max: 2040,
      takes_equity: false,
      summary: "A one-semester nationwide student competition run by xFoundry in which teams define a problem from NASA focus areas, and the winning team receives a $2,040 cash prize.",
      url: "https://www.xfoundry.org/horizons-challenge",
      strings_attached: [
        {
          text: "The prize is one sum split among the whole team.",
          quote: HORIZONS(
            "Does the $2,040 prize go to each individual team member or is it a single sum to be split among the entire team? The $2,040 prize is a single sum split amongst the entire team.",
          ),
        },
      ],
      verified_on: ON,
    },
  ],
  calendar: [
    {
      id: "builder_awesome_dc_deadline_2026_12_06",
      fund_ids: ["awesome_foundation_dc"],
      kind: "deadline",
      label: "Awesome Foundation DC monthly grant deadline",
      date: "2026-12-06",
      quote: AWESOME("Next grant deadline: Sunday, December 6, 2026"),
    },
    {
      id: "builder_awesome_dc_deadline_2027_01_17",
      fund_ids: ["awesome_foundation_dc"],
      kind: "deadline",
      label: "Awesome Foundation DC monthly grant deadline",
      date: "2027-01-17",
      quote: AWESOME("(Fysa, upcoming future monthly grant deadline: January 17, 2027.)"),
    },
    {
      id: "builder_xperience_registration_closes_2027_02_28",
      fund_ids: ["xfoundry_xperience"],
      kind: "window_closes",
      label: "Before You Share Xperience registration closes",
      date: "2027-02-28",
      quote: XPERIENCE_DATES,
    },
    {
      id: "builder_xperience_submission_deadline_2027_03_17",
      fund_ids: ["xfoundry_xperience"],
      kind: "deadline",
      label: "Before You Share Xperience submissions due",
      date: "2027-03-17",
      quote: XPERIENCE_DATES,
    },
    {
      id: "builder_horizons_registration_closes_2027_03_01",
      fund_ids: ["xfoundry_horizons_challenge"],
      kind: "window_closes",
      label: "Horizons Challenge II cohort B registration closes",
      date: "2027-03-01",
      quote: HORIZONS_DATES,
    },
    {
      id: "builder_horizons_submission_deadline_2027_03_21",
      fund_ids: ["xfoundry_horizons_challenge"],
      kind: "deadline",
      label: "Horizons Challenge II cohort B submissions due",
      date: "2027-03-21",
      quote: HORIZONS_DATES,
    },
  ],
  discrepancies: [
    {
      id: "builder_xfoundry_safe_amount",
      topic: "How large the xFoundry Xperience SAFE investment is",
      fund_id: "xfoundry_xperience",
      claims: [
        { value: "Up to $2M, per the xFoundry Xperience page", quote: XPERIENCE("Up to $2M SAFE investment") },
        {
          value: "Up to $1M for Before You Share Xperience, per the xFoundry University of Maryland page",
          quote: XF_UMD(
            "Build a digital product that helps people recover the sources and missing context behind digital content. Teams of 3–6 students from 3+ disciplines compete for up to a $1M proposed SAFE investment from Xponential Venture Fund.",
          ),
        },
        {
          value: "$250K for the 2025 School Safety Xperience winner, per the xFoundry Xperience page",
          quote: XPERIENCE("Prize $250K SAFE investment opportunity"),
        },
        {
          value: "$250,000 won by the 2025 School Safety Xperience winner, per The Diamondback",
          quote: DIAMONDBACK(
            "A team of 12 University of Maryland students won $250,000 Thursday after placing first in a competition to design artificial intelligence software that automatically reports school shootings to authorities.",
          ),
        },
      ],
    },
  ],
  evidence: [
    {"fund_id":"medici_project","fields":["amount_min"],"quote":{"text":"As part of 1517 Medici Project, you and your collaborators will be granted a minimum $1K stipend to further your project.","url":"https://1517fund.com/medici","page_title":"1517 Fund, Medici Project","verified_on":"2026-12-05"}},
    {"fund_id":"inflection_grants","fields":["amount_min","amount_max"],"quote":{"text":"If you’re under 25 and $2,000 or less can meaningfully change your life, we want to hear from you.","url":"https://www.inflectiongrants.com/","page_title":"Inflection Grants","verified_on":"2026-12-05"}},
    {"fund_id":"awesome_foundation_dc","fields":["amount_min","amount_max"],"quote":{"text":"Have an idea to make DC more awesome? Watch this grant applicant guide, read our example grant guide, and apply for a $1,000 grant!","url":"https://www.awesomefoundation.org/en/chapters/dc","page_title":"Washington, DC - The Awesome Foundation","verified_on":"2026-12-05"}},
    {"fund_id":"z_fellows","fields":["amount_max"],"quote":{"text":"Do you take equity in my company? It's up to you. You can participate without money or we can give you a $10,000 investment at a $1B valuation cap. You can tell your friends your company is worth $1B ;). This $10,000 investment will convert into stock at your next priced round.","url":"https://www.zfellows.com/","page_title":"Z Fellows | Get Fast-Tracked into Silicon Valley","verified_on":"2026-12-05"}},
    {"fund_id":"xfoundry_horizons_challenge","fields":["amount_max"],"quote":{"text":"Does the $2,040 prize go to each individual team member or is it a single sum to be split among the entire team? The $2,040 prize is a single sum split amongst the entire team.","url":"https://www.xfoundry.org/horizons-challenge","page_title":"Horizons Challenge | xFoundry","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
