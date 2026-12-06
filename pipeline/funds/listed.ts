import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";

const ANGELS = page(
  "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/dingman-center-angels",
  "Dingman Center Angels | Robert H. Smith School of Business",
  ON,
);
const FELLOWSHIPS = page(
  "https://www.rhsmith.umd.edu/centers-initiatives/dingman-center/initiatives-programs/stewart-dugal-fellowships",
  "Kathryn Stewart and Dugal Impact Fellowships | Robert H. Smith School of Business",
  ON,
);
const STUDENTS = page("https://innovate.umd.edu/students", "Students | University of Maryland Innovation Gateway", ON);
const SUSTAINABILITY = page("https://innovate.umd.edu/resources/sustainability-fund", "Sustainability Fund | University of Maryland Innovation Gateway", ON);
const SBIR_APPLY = page("https://www.sbir.gov/apply", "Apply | SBIR", ON);
const SBIR_ABOUT = page("https://www.sbir.gov/about", "About | SBIR", ON);
const SUSTAINABILITY_GRANTS = page("https://sustainability.umd.edu/about/grants", "Sustainability Fund Grant | SustainableUMD", ON);
const SBIR_HOME = page("https://www.sbir.gov/", "| SBIR", ON);
const HULC_NEWS = page(
  "https://www.nasa.gov/directorates/esdmd/artemis-campaign-development-division/human-landing-system-program/nasa-opens-2027-human-lander-challenge-for-lunar-communications/",
  "NASA Opens 2027 Human Lander Challenge for Lunar Communications - NASA",
  ON,
);
const DISCOVERY = page("https://innovate.umd.edu/resources/discoveryfund", "Discovery Fund | University of Maryland Innovation Gateway", ON);
const CBSCF = page("https://cbscf.umd.edu/", "Chesapeake Bay Seed Capital Fund", ON);
const MIPS = page("https://mips.umd.edu/", "Maryland Industrial Partnerships (MIPS): Home", ON);
const CHALLENGE = page("https://dogood.umd.edu/research-impact/projects/do-good-challenge", "Do Good Challenge | Do Good Institute", ON);
const ACCELERATOR = page("https://dogood.umd.edu/research-impact/projects/accelerator-fellows", "Accelerator Fellows | Do Good Institute", ON);
const SPIRE = page("https://our.umd.edu/spire", "SPIRE - STUDENT PROP INNOV&RESEARCH EXP", ON);
const E_TEAM_FAQ = page(
  "https://venturewell.org/student-grants/e-team-program-frequently-asked-questions/",
  "E-Team Program Frequently Asked Questions - VentureWell",
  ON,
);
const HULC_GUIDE = page(
  "https://hulc.nianet.org/wp-content/uploads/2027-Human-Lander-Challenge-Phase-1-Guidelines.pdf",
  "2027 HUMAN LANDER CHALLENGE PHASE 1 GUIDELINES",
  ON,
);
const DORM_ROOM = page("https://www.dormroomfund.com/how", "Dorm Room Fund | How we work", ON);

export default {
  offices: [
    { id: "dingman", name: "Dingman-Lamone Center for Entrepreneurship", url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center", fund_ids: ["dingman_spark_fund", "dingman_center_angels", "stewart_dugal_fellowships", "fearless_founders_seed_funding"] },
    { id: "umd_sustainability", name: "UMD Office of Sustainability", email: "sustainability@umd.edu", url: "https://sustainability.umd.edu/", fund_ids: ["umd_sustainability_fund"] },
    { id: "umd_innovation", name: "UMD Office of Innovation (Innovation Gateway)", email: "innovate@umd.edu", url: "https://innovate.umd.edu/", fund_ids: ["discovery_fund"] },
    { id: "cbscf", name: "Chesapeake Bay Seed Capital Fund", email: "cbscf@umd.edu", url: "https://cbscf.umd.edu/", fund_ids: ["chesapeake_bay_seed_capital_fund"] },
    { id: "mtech", name: "Maryland Technology Enterprise Institute (Mtech), Idea Factory", email: "mtecheducation@umd.edu", url: "https://ideafactory.umd.edu/", fund_ids: ["mtech_impact_seed_fund"] },
    { id: "mips", name: "Maryland Industrial Partnerships (MIPS)", email: "mips@umd.edu", url: "https://mips.umd.edu/", fund_ids: ["mips"] },
    { id: "dogood", name: "Do Good Institute", url: "https://dogood.umd.edu", fund_ids: ["dogood_challenge", "dogood_accelerator_fellows"] },
    { id: "our", name: "Office of Undergraduate Research", email: "our-office@umd.edu", url: "https://our.umd.edu/", fund_ids: ["spire"] },
    { id: "sba_sbir", name: "America's Seed Fund (SBIR and STTR), U.S. Small Business Administration", url: "https://www.sbir.gov/", fund_ids: ["sbir_sttr"] },
    { id: "venturewell", name: "VentureWell", url: "https://venturewell.org/", fund_ids: ["venturewell_eteam"] },
    { id: "nasa_hulc", name: "NASA Human Lander Challenge (National Institute of Aerospace)", email: "HuLC@nianet.org", url: "https://hulc.nianet.org/", fund_ids: ["nasa_human_lander_challenge"] },
    { id: "dorm_room_fund", name: "Dorm Room Fund", url: "https://www.dormroomfund.com/", fund_ids: ["dorm_room_fund"] },
  ],
  funds: [
    {
      id: "dingman_spark_fund",
      name: "Dingman Spark Fund",
      office_id: "dingman",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Funds student groups' entrepreneurship events and programs.",
      takes_equity: false,
      summary: "A small supplementary grant from the Dingman-Lamone Center that supports student groups in organizing events and programs related to entrepreneurship.",
      url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving",
      verified_on: ON,
    },
    {
      id: "dingman_center_angels",
      name: "Dingman Center Angels",
      office_id: "dingman",
      level: "umd",
      kind: "investment",
      status: "listed",
      listed_reason: "Invests in mid-Atlantic companies that already show early traction.",
      amount_min: 100000,
      amount_max: 250000,
      takes_equity: true,
      summary: "A Maryland-based angel investment group that typically invests $100,000 to $250,000 in growth seed and early-stage companies, mostly in the mid-Atlantic.",
      url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/dingman-center-angels",
      strings_attached: [
        { text: "Investments come as preferred stock or convertible notes.", quote: ANGELS("$100K to $1M in series A preferred stock or convertible note") },
      ],
      verified_on: ON,
    },
    {
      id: "stewart_dugal_fellowships",
      name: "Kathryn Stewart and Dugal Impact Fellowships",
      office_id: "dingman",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays a summer internship stipend in place of a startup's salary.",
      amount_max: 5000,
      takes_equity: false,
      summary: "Fellowships that pay up to $5,000 as a summer internship salary to UMD undergraduates who intern at a qualifying startup.",
      url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-center/initiatives-programs/stewart-dugal-fellowships",
      strings_attached: [
        {
          text: "The student has to secure the internship with a qualifying startup.",
          quote: FELLOWSHIPS(
            "To be selected for a Stewart or Dugal Impact Fellowship, students must leverage their personal resources and efforts in collaboration with the Dingman-Lamone Center for Entrepreneurship to secure a summer internship with VC- or angel-funded startups OR early-stage social enterprises.",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "fearless_founders_seed_funding",
      name: "Fearless Founders seed funding",
      office_id: "dingman",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Tied to completing the New Venture Practicum course.",
      takes_equity: false,
      summary: "Seed funding that students from the Fearless Founders New Venture Practicum course become eligible for after finishing the course.",
      url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/new-venture-practicum",
      verified_on: ON,
    },
    {
      id: "umd_sustainability_fund",
      name: "University Sustainability Fund",
      office_id: "umd_sustainability",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Funds campus sustainability projects that meet the Fund's criteria.",
      takes_equity: false,
      summary: "Student-fee grants for UMD projects that promote sustainability, with grants over $2,000 and mini-grants under $2,000.",
      url: "https://sustainability.umd.edu/sustainability-fund",
      verified_on: ON,
    },
    {
      id: "discovery_fund",
      name: "Discovery Fund",
      office_id: "umd_innovation",
      level: "umd",
      kind: "investment",
      status: "listed",
      listed_reason: "Needs a company located, or willing to locate, in Prince George's County.",
      amount_max: 150000,
      takes_equity: true,
      summary: "A University of Maryland early-stage fund that makes investments of up to $150,000 and grants of up to $75,000 a year to technology companies in Prince George's County.",
      url: "https://innovate.umd.edu/resources/discoveryfund",
      strings_attached: [
        { text: "The investment side is dilutive: preferred equity, convertible debt or SAFEs.", quote: DISCOVERY("Preferred equity, convertible debt, SAFE’s etc.") },
      ],
      verified_on: ON,
    },
    {
      id: "chesapeake_bay_seed_capital_fund",
      name: "Chesapeake Bay Seed Capital Fund",
      office_id: "cbscf",
      level: "umd",
      kind: "investment",
      status: "listed",
      listed_reason: "Needs a seed-stage company past prototype that helps the Chesapeake Bay.",
      amount_max: 150000,
      takes_equity: true,
      summary: "An early-stage investment fund that backs startups developing technologies that aid in the restoration of the Chesapeake Bay, with initial investments of up to $150,000.",
      url: "https://cbscf.umd.edu/",
      strings_attached: [
        { text: "The money is dilutive capital.", quote: CBSCF("The fund provides access to dilutive capital to qualified companies and projects as described below:") },
      ],
      verified_on: ON,
    },
    {
      id: "mtech_impact_seed_fund",
      name: "Mtech Impact Seed Fund",
      office_id: "mtech",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Goes to students in Idea Factory programs, aimed at Hinman CEOs.",
      amount_min: 500,
      amount_max: 5000,
      takes_equity: false,
      summary: "Grants of $500 to $5,000 for students in Idea Factory programs who present business plans for new companies that benefit society.",
      url: "https://ideafactory.umd.edu/learning/impact-seed-fund",
      verified_on: ON,
    },
    {
      id: "mips",
      name: "Maryland Industrial Partnerships (MIPS)",
      office_id: "mips",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Needs a company and a faculty member to file one proposal together, and the last posted deadline, October 15, 2026, has passed.",
      amount_max: 100000,
      takes_equity: false,
      summary: "Grants of up to $100,000 per phase, matched by a company, for university research projects that help the company develop a new product.",
      url: "https://mips.umd.edu/",
      strings_attached: [
        { text: "The participating company has to match the funding.", quote: MIPS("MIPS provides the funding for the university side, matched by the participating company.") },
      ],
      verified_on: ON,
    },
    {
      id: "dogood_challenge",
      name: "Do Good Challenge",
      office_id: "dogood",
      level: "umd",
      kind: "prize",
      status: "listed",
      listed_reason: "A competition prize for student-led teams with a clear social or environmental impact.",
      amount_max: 10000,
      takes_equity: false,
      summary: "An annual pitch competition where student-led teams compete for $10,000, $5,000 and $2,500 prizes, with $40,000 awarded in total this year.",
      url: "https://dogood.umd.edu/research-impact/projects/do-good-challenge",
      strings_attached: [
        {
          text: "Winners must submit tax and account paperwork before a prize is paid.",
          quote: CHALLENGE("Applicants will be required to provide appropriate documentation to receive prize award payments, which typically include W-9s, EINs, and/or KFS account numbers."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "dogood_accelerator_fellows",
      name: "Do Good Accelerator Fellows",
      office_id: "dogood",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays a stipend for working 5 hours a week at the Do Good Accelerator, and the fall 2026 cycle closed September 14 with no next cycle posted.",
      amount_min: 2000,
      amount_max: 2000,
      takes_equity: false,
      summary: "A semester-long Do Good Institute program with coaching and workspace that pays Fall Fellows a $2,000 stipend.",
      url: "https://dogood.umd.edu/research-impact/projects/accelerator-fellows",
      strings_attached: [
        {
          text: "Fall Fellows work 5 hours a week at the Do Good Accelerator, and the stipend is paid on completion.",
          quote: ACCELERATOR("Fall Fellows are required to work 5-hours each week at the Do Good Accelerator and will receive a $2,000 stipend upon successful completion of their fellowship."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "spire",
      name: "SPIRE summer research award",
      office_id: "our",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Funds faculty-mentored summer research and cannot be combined with other UMD summer funding.",
      amount_min: 3000,
      amount_max: 3000,
      takes_equity: false,
      summary: "A $3,000 award for UMD undergraduates to run a self-designed, faculty-mentored research project over eight weeks of summer 2027.",
      url: "https://our.umd.edu/spire",
      strings_attached: [
        { text: "Cannot be combined with summer funding from another UMD program.", quote: SPIRE("You may not receive summer funding from both SPIRE and another UMD program.") },
        { text: "Cannot be combined with a wage for the same research project.", quote: SPIRE("You may not receive SPIRE funding and a wage for your work on a single research project.") },
      ],
      verified_on: ON,
    },
    {
      id: "sbir_sttr",
      name: "SBIR and STTR (America's Seed Fund)",
      office_id: "sba_sbir",
      level: "federal",
      kind: "grant",
      status: "listed",
      listed_reason: "Needs a for-profit U.S. company owned and controlled by U.S. citizens or permanent residents.",
      takes_equity: false,
      summary: "Federal equity-free funding for American small businesses to develop technology, awarded in Phase I and Phase II through participating agencies.",
      url: "https://www.sbir.gov/",
      verified_on: ON,
    },
    {
      id: "venturewell_eteam",
      name: "VentureWell E-Team Program",
      office_id: "venturewell",
      level: "external",
      kind: "grant",
      status: "listed",
      listed_reason: "Needs a team with a faculty advisor, and the grant is paid to the university.",
      amount_max: 25000,
      takes_equity: false,
      summary: "Up to $25,000 in non-dilutive grants, plus training and mentorship, for student invention teams with a faculty advisor.",
      url: "https://venturewell.org/e-team-program/",
      strings_attached: [
        {
          text: "The grant is paid to your university, not to the team.",
          quote: E_TEAM_FAQ("VentureWell grants are awarded to colleges and universities, not directly to individuals and/or ventures."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "nasa_human_lander_challenge",
      name: "NASA Human Lander Challenge",
      office_id: "nasa_hulc",
      level: "federal",
      kind: "prize",
      status: "listed",
      listed_reason: "The 2027 topic is lunar communications, and prizes are paid to the university.",
      amount_max: 9000,
      takes_equity: false,
      summary: "A NASA competition for college teams in which up to 12 finalist teams receive $9,000 and the top three teams share an $18,000 prize purse.",
      url: "https://hulc.nianet.org/",
      strings_attached: [
        {
          text: "Prizes are mailed to a college or university address, never to team members.",
          quote: HULC_GUIDE("Mailing address for prizes/awards: Must be a college / university address."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "dorm_room_fund",
      name: "Dorm Room Fund",
      office_id: "dorm_room_fund",
      level: "external",
      kind: "investment",
      status: "listed",
      listed_reason: "An equity investment that takes 3% of the company.",
      amount_min: 90000,
      amount_max: 500000,
      takes_equity: true,
      summary: "An investor that writes first checks of $90K to $500K to current students and recent alumni in exchange for 3% of the company.",
      url: "https://www.dormroomfund.com/",
      strings_attached: [
        {
          text: "Takes 3% of the company.",
          quote: DORM_ROOM(
            "We invest for 3% of your company, less than half of what most accelerators and early-stage programs take. Check sizes range from $90K to $500K, and we are often the first money in.",
          ),
        },
      ],
      verified_on: ON,
    },
  ],
  calendar: [
    { id: "dogood_challenge_opens_2027_01_11", fund_ids: ["dogood_challenge"], kind: "window_opens", label: "Do Good Challenge applications open", date: "2027-01-11", quote: CHALLENGE("January 11, 2027: Applications Open") },
    { id: "dogood_challenge_closes_2027_02_15", fund_ids: ["dogood_challenge"], kind: "deadline", label: "Do Good Challenge applications close", date: "2027-02-15", quote: CHALLENGE("February 15, 2027: Applications Close") },
    { id: "venturewell_spring_opens_2026_11_09", fund_ids: ["venturewell_eteam"], kind: "window_opens", label: "VentureWell E-Team Spring 2027 applications open", date: "2026-11-09", quote: E_TEAM_FAQ("Spring 2027 Applications open: November 9, 2026") },
    { id: "venturewell_spring_deadline_2027_01_25", fund_ids: ["venturewell_eteam"], kind: "deadline", label: "VentureWell E-Team Spring 2027 deadline to apply", date: "2027-01-25", quote: E_TEAM_FAQ("Deadline to apply: January 25, 2027") },
    {
      id: "hulc_proposals_due_2027_03_04",
      fund_ids: ["nasa_human_lander_challenge"],
      kind: "deadline",
      label: "NASA Human Lander Challenge proposal packages due",
      date: "2027-03-04",
      quote: HULC_NEWS("Proposal packages, including a five to seven-page proposal and a two-minute video, are due March 4, 2027."),
    },
    { id: "sustainability_priority_2026_10_15", fund_ids: ["umd_sustainability_fund"], kind: "deadline", label: "University Sustainability Fund priority deadline (October 15 each academic year)", date: "2026-10-15", quote: SUSTAINABILITY_GRANTS("There are two deadlines for applying to the Sustainability Fund each academic year: October 15th (priority deadline) and January 15th (final deadline).") },
    { id: "sustainability_final_2027_01_15", fund_ids: ["umd_sustainability_fund"], kind: "deadline", label: "University Sustainability Fund final deadline (January 15 each academic year)", date: "2027-01-15", quote: SUSTAINABILITY_GRANTS("There are two deadlines for applying to the Sustainability Fund each academic year: October 15th (priority deadline) and January 15th (final deadline).") },
    { id: "mips_deadline_2026_10_15", fund_ids: ["mips"], kind: "deadline", label: "MIPS proposal deadline (the most recent posted)", date: "2026-10-15", quote: MIPS("Next proposal deadline October 15, 2026") },
  ],
  discrepancies: [
    {
      id: "listed_sbir_phase1_ceiling",
      topic: "The largest SBIR or STTR Phase I award",
      fund_id: "sbir_sttr",
      claims: [
        { value: "$50,000 to $275,000, per the SBIR home page", quote: SBIR_HOME("Phase I. Proof of Concept 6-12 months $50,000 - $275,000") },
        { value: "$50,000 to $323,000, per the SBIR Apply page", quote: SBIR_APPLY("Award Amounts: $50,000-$323,000") },
        {
          value: "Up to $335,937 without SBA approval as of October 16, 2026, per the SBIR About page",
          quote: SBIR_ABOUT(
            "As of October 16, 2026, agencies may issue a Phase I award (including modifications) up to $335,937 and a Phase II award (including modifications) up to $2,239,578 without seeking SBA approval.",
          ),
        },
      ],
    },
    {
      id: "listed_dorm_room_fund_check",
      topic: "What a Dorm Room Fund investment looks like",
      fund_id: "dorm_room_fund",
      claims: [
        { value: "A $40,000 SAFE, per the UMD Innovation Gateway students page", quote: STUDENTS("Our standard investment is a $40,000 SAFE.") },
        {
          value: "3% of the company for checks of $90K to $500K, per Dorm Room Fund",
          quote: DORM_ROOM(
            "We invest for 3% of your company, less than half of what most accelerators and early-stage programs take. Check sizes range from $90K to $500K, and we are often the first money in.",
          ),
        },
      ],
    },
    {
      id: "listed_sustainability_fund_annual_amount",
      topic: "How much the University Sustainability Fund awards each year",
      fund_id: "umd_sustainability_fund",
      claims: [
        {
          value: "More than $300,000 annually, per the UMD Innovation Gateway students page",
          quote: STUDENTS(
            "Sustainability Fund provides more than $300,000 annually for projects that improve environmental performance of campus operations, create opportunities for UMD students to learn about and develop skills for sustainability, and/or involve research that meets the Fund criteria.",
          ),
        },
        {
          value: "Approximately $800,000 each fiscal year, per the UMD Innovation Gateway Sustainability Fund page",
          quote: SUSTAINABILITY("Approximately $800,000 is available each fiscal year in the Sustainability Fund, so consider any ideas or initiatives you'd like to propose."),
        },
      ],
    },
  ],
  evidence: [
    {"fund_id":"dingman_center_angels","fields":["amount_min","amount_max"],"quote":{"text":"Typically, DCA invests between $100,000 and $250,000 in growth seed/early-stage companies and will often participate in syndicates with other local angel groups and VC’s for capital raises up to $2 million.","url":"https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/initiatives-programs/dingman-center-angels","page_title":"Dingman Center Angels","verified_on":"2026-12-05"}},
    {"fund_id":"stewart_dugal_fellowships","fields":["amount_max"],"quote":{"text":"The Dingman-Lamone Center will offer assistance in identifying companies for internship opportunities, and provide up to a $5,000 stipend in place of a salary offered by the startup.","url":"https://www.rhsmith.umd.edu/centers-initiatives/dingman-center/initiatives-programs/stewart-dugal-fellowships","page_title":"Kathryn Stewart and Dugal Impact Fellowships","verified_on":"2026-12-05"}},
    {"fund_id":"discovery_fund","fields":["amount_max"],"quote":{"text":"Initial investment: Up to $150,000; all-in including follow on investment(s) of up to $300,000","url":"https://innovate.umd.edu/resources/discoveryfund","page_title":"Discovery Fund, UMD Innovation Gateway","verified_on":"2026-12-05"}},
    {"fund_id":"chesapeake_bay_seed_capital_fund","fields":["amount_max"],"quote":{"text":"Initial Investment Up to $150,000 all-in including follow-on investment(s) of up to $300,000","url":"https://cbscf.umd.edu/","page_title":"Chesapeake Bay Seed Capital Fund","verified_on":"2026-12-05"}},
    {"fund_id":"mtech_impact_seed_fund","fields":["amount_min","amount_max"],"quote":{"text":"The Impact Seed Fund offers grants, in $500 to $5,000 increments, to students in Idea Factory's programs who present business plans for new companies that benefit society.","url":"https://ideafactory.umd.edu/learning/impact-seed-fund","page_title":"Impact Seed Fund, Idea Factory","verified_on":"2026-12-05"}},
    {"fund_id":"mips","fields":["amount_max"],"quote":{"text":"MIPS contributes up to $100,000 per phase ($90,000 for start-ups); no cap on overall project size","url":"https://mips.umd.edu/","page_title":"Maryland Industrial Partnerships (MIPS)","verified_on":"2026-12-05"}},
    {"fund_id":"dogood_challenge","fields":["amount_max"],"quote":{"text":"Each of the three finalist teams in each track compete for a $10,000 first place prize, a $5,000 second place award, and a $2,500 third place prize.","url":"https://dogood.umd.edu/research-impact/projects/do-good-challenge","page_title":"Do Good Challenge, Do Good Institute","verified_on":"2026-12-05"}},
    {"fund_id":"dogood_accelerator_fellows","fields":["amount_min","amount_max"],"quote":{"text":"Fall Fellows are required to work 5-hours each week at the Do Good Accelerator and will receive a $2,000 stipend upon successful completion of their fellowship.","url":"https://dogood.umd.edu/research-impact/projects/accelerator-fellows","page_title":"Accelerator Fellows | Do Good Institute","verified_on":"2026-12-05"}},
    {"fund_id":"spire","fields":["amount_min","amount_max"],"quote":{"text":"The program provides an award of $3,000.","url":"https://our.umd.edu/spire","page_title":"SPIRE, Office of Undergraduate Research","verified_on":"2026-12-05"}},
    {"fund_id":"venturewell_eteam","fields":["amount_max"],"quote":{"text":"Unlock up to $25,000 to launch your venture. Our grants are competitive, recognized nationally as a source of non-dilutive funding, and empower innovators to explore commercialization.","url":"https://venturewell.org/e-team-program/","page_title":"E-Team Program, VentureWell","verified_on":"2026-12-05"}},
    {"fund_id":"nasa_human_lander_challenge","fields":["amount_max"],"quote":{"text":"Up to 12 teams will be selected to receive a $9,000 prize and advance to Phase 2, which includes a final design review at the HuLC Forum in Huntsville, Alabama in June 2027.","url":"https://hulc.nianet.org/","page_title":"HuLC, NASA's Human Lander Challenge","verified_on":"2026-12-05"}},
    {"fund_id":"dorm_room_fund","fields":["amount_min","amount_max"],"quote":{"text":"We invest for 3% of your company, less than half of what most accelerators and early-stage programs take. Check sizes range from $90K to $500K, and we are often the first money in.","url":"https://www.dormroomfund.com/how","page_title":"Dorm Room Fund | How we work","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
