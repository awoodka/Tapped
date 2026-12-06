import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const NOW = "2026-12-06";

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
const SUSTAINABILITY_NOW = page("https://innovate.umd.edu/resources/sustainability-fund", "Sustainability Fund | University of Maryland Innovation Gateway", NOW);
const SBIR_APPLY = page("https://www.sbir.gov/apply", "Apply | SBIR", ON);
const SBIR_ABOUT = page("https://www.sbir.gov/about", "About | SBIR", ON);
const SUSTAINABILITY_GRANTS = page("https://sustainability.umd.edu/about/grants", "Sustainability Fund Grant | SustainableUMD", ON);
const SBIR_HOME = page("https://www.sbir.gov/", "| SBIR", ON);
const HULC_NEWS = page(
  "https://www.nasa.gov/directorates/esdmd/artemis-campaign-development-division/human-landing-system-program/nasa-opens-2027-human-lander-challenge-for-lunar-communications/",
  "NASA Opens 2027 Human Lander Challenge for Lunar Communications - NASA",
  ON,
);
const MESO = page("https://eng.umd.edu/meso", "MESO | A. James Clark School of Engineering, University of Maryland", ON);
const MRC = page("https://robotics.umd.edu/opportunities/student-teams", "Student Teams | Maryland Robotics Center", ON);
const DISCOVERY = page("https://innovate.umd.edu/resources/discoveryfund", "Discovery Fund | University of Maryland Innovation Gateway", ON);
const CBSCF = page("https://cbscf.umd.edu/", "Chesapeake Bay Seed Capital Fund", ON);
const MIPS = page("https://mips.umd.edu/", "Maryland Industrial Partnerships (MIPS): Home", ON);
const CHALLENGE = page("https://dogood.umd.edu/research-impact/projects/do-good-challenge", "Do Good Challenge | Do Good Institute", ON);
const ACCELERATOR = page("https://dogood.umd.edu/research-impact/projects/accelerator-fellows", "Accelerator Fellows | Do Good Institute", ON);
const SPIRE = page("https://our.umd.edu/spire", "SPIRE - STUDENT PROP INNOV&RESEARCH EXP", ON);
const CHALLENGE_NOW = page("https://dogood.umd.edu/research-impact/projects/do-good-challenge", "Do Good Challenge | Do Good Institute", NOW);
const SUSTAINABILITY_GRANTS_NOW = page("https://sustainability.umd.edu/about/grants", "Sustainability Fund Grant | SustainableUMD", NOW);
const SPIRE_NOW = page("https://our.umd.edu/spire", "SPIRE - STUDENT PROP INNOV&RESEARCH EXP", NOW);
const MINI_GRANT = page(
  "https://sustainability.umd.edu/sustainability-grants/umd-sustainability-mini-grant",
  "UMD Sustainability Mini-Grant | SustainableUMD",
  NOW,
);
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
    { id: "meso", name: "Maryland Engineering Student Org (MESO) network, Clark School of Engineering", email: "meso@umd.edu", url: "https://eng.umd.edu/meso", fund_ids: ["meso_grants"] },
    { id: "mrc", name: "Maryland Robotics Center", email: "robotics@umd.edu", url: "https://robotics.umd.edu/", fund_ids: ["mrc_robotics_team_sponsorship"] },
    { id: "sga_sustainability", name: "SGA Sustainability Committee, Mini-Grant Coordinator", email: "sustainability-mini-grant@umd.edu", url: "https://sustainability.umd.edu/sustainability-grants/umd-sustainability-mini-grant", fund_ids: ["umd_sustainability_mini_grant"] },
  ],
  funds: [
    {
      id: "meso_grants",
      name: "MESO Grants",
      office_id: "meso",
      level: "umd",
      kind: "club_funding",
      status: "listed",
      listed_reason: "Only for engineering student orgs recognized by MESO, with a worktag and an advisor in Maryland Engineering.",
      amount_min: 200,
      amount_max: 10000,
      takes_equity: false,
      summary: "Clark School grants of $200 to $10,000 for MESO-recognized engineering student orgs, toward events, conferences, competitions and materials.",
      url: "https://eng.umd.edu/meso",
      strings_attached: [
        { text: "Eligible orgs are current MESO members or STEM affiliates that have a worktag and at least one advisor in Maryland Engineering.", quote: MESO("Student Org Eligibility Recognized as a current MESO Member or STEM Affiliate Has a Worktag (internal UMD finance account): You will need this number to apply At least 1 of your org advisors is within Maryland Engineering") },
        { text: "Orgs must spend the grant by the cycle's spend date or lose access to it.", quote: MESO("*Orgs must spend their funds by the spend date; otherwise they will no longer have access to this money.") },
      ],
      verified_on: ON,
    },
    {
      id: "mrc_robotics_team_sponsorship",
      name: "Maryland Robotics Center Team Sponsorship",
      office_id: "mrc",
      level: "umd",
      kind: "club_funding",
      status: "listed",
      listed_reason: "Only for UMD robotics student teams entering robotics competitions, and no amount is posted.",
      takes_equity: false,
      summary: "Sponsorship from the Maryland Robotics Center for UMD robotics student teams in competitions, toward travel, materials and other competition costs.",
      url: "https://robotics.umd.edu/opportunities/student-teams",
      strings_attached: [
        { text: "Request it by emailing robotics@umd.edu a statement describing the team, the competition and how the funds would be used.", quote: MRC("How to Apply: Send a request to robotics@umd.edu with a statement describing the team, the robotics competition, and how MRC funds would be used.") },
        { text: "Sponsored teams should acknowledge the Maryland Robotics Center in their presentation or competition materials.", quote: MRC("Recipients of MRC Conference Travel Awards and Robotics Team Sponsorships should acknowledge the Maryland Robotics Center where applicable in their presentation and/or competition materials.") },
      ],
      verified_on: ON,
    },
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
      strings_attached: [
        {
          text: "A student applicant must have a faculty or staff advisor for the project, whether the student applies for a student organization or for their own project.",
          quote: SUSTAINABILITY_GRANTS_NOW("Students who apply for funds can do so on behalf of a student organization or to fund their own projects, however, a student applicant must have a faculty or staff advisor for his/her project."),
        },
        {
          text: "A student or student organization must name a faculty or staff sponsor or advisor who will advise through the whole project, and a business officer who will oversee the funds.",
          quote: SUSTAINABILITY_GRANTS_NOW("Campus Affiliation - Only UMD students, staff members, and/or faculty members can propose projects. Individual students or student organizations proposing a project must include the name and contact information for a faculty or staff sponsor/advisor who is committed to advising throughout the project implementation. All proposers must include the name and contact information for a business officer who will oversee the use of funds for the project."),
        },
        {
          text: "A request must be at least $2,000. Smaller requests go to the Sustainability Mini Grant from the SGA Sustainability Committee.",
          quote: SUSTAINABILITY_GRANTS_NOW("Minimum Request - The proposer requests no less than $2,000 and no more than the total amount available in the Sustainability Fund. Proposers seeking less than $2,000 can request a Sustainability Mini Grant from the Student Government Association’s Sustainability Committee."),
        },
      ],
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
          text: "Graduate students can apply. The primary applicant may be an undergraduate or graduate student, full- or part-time and degree- or certificate-seeking at UMD College Park, and may have to show proof of enrollment.",
          quote: CHALLENGE_NOW("Primary Applicants must be currently enrolled as a full- or part-time, degree- or certificate-seeking student at the University of Maryland, College Park. Primary Applicants may be undergraduate or graduate students. Primary Applicants may be required to provide proof of enrollment, such as transcripts."),
        },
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
        { text: "Open to all UMD undergraduates, regardless of major.", quote: SPIRE_NOW("All UMD undergraduates, regardless of major, can apply.") },
        { text: "The student must already have a UMD research mentor who agrees to work with them over the summer. SPIRE does not match students with mentors.", quote: SPIRE_NOW("Students must have an existing relationship with a UMD-based research mentor who will agree to work with them over the summer. SPIRE is not for students seeking a research mentor.") },
        { text: "The mentor must be a UMD faculty member, or someone at UMD in a position of comparable expertise or responsibility.", quote: SPIRE_NOW("Your SPIRE mentor must be a faculty member (or an individual holding a position of comparable expertise/responsibility) from the University of Maryland.") },
        { text: "The student must be a current College Park undergraduate who finishes no earlier than December 2027 and has completed at least 12 course credits at UMD by the application deadline, not counting AP or IB credits.", quote: SPIRE_NOW("Be a currently enrolled undergraduate at the University of Maryland, College Park who will finish their undergraduate degree no earlier than December 2027. Have completed at least 12 or more course credits (not including AP or IB credits) at the University of Maryland, College Park by the application deadline.") },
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
    {
      id: "umd_sustainability_mini_grant",
      name: "UMD Sustainability Mini-Grant",
      office_id: "sga_sustainability",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Funds campus sustainability projects of $2,000 or less, and the 2026-27 application opening is delayed until after the Fall 2026 SGA elections.",
      amount_max: 2000,
      takes_equity: false,
      summary: "Grants of $2,000 or less from the SGA Sustainability Committee for projects that make UMD's campus more sustainable or teach students about it.",
      url: "https://sustainability.umd.edu/sustainability-grants/umd-sustainability-mini-grant",
      payout: {
        method: "Transferred to a USource account of a UMD office or department. The student works with that account's business manager to pay for purchases",
        prerequisites: ["A USource account number to receive the transfer"],
        quote: MINI_GRANT("The funds allocated for your project will be transferred to the USource account number you provide. You will have to work directly with the business manager responsible for the account to help pay for the items/services you wish to purchase with your funds."),
      },
      strings_attached: [
        {
          text: "Students, faculty and staff can apply. The SGA Sustainability Committee reviews applications as they arrive and decides within 30 days of a complete application.",
          quote: MINI_GRANT("Students, faculty, and staff are encouraged to apply. The SGA Sustainability Committee will review applications as they are received and applicants will receive a funding decision within 30 days of submitting a complete application."),
        },
        {
          text: "$10,000 is available each semester. A request of more than $2,000 must go to the University Sustainability Fund instead.",
          quote: MINI_GRANT("A total of $10,000 is available each semester. Projects requesting more than $2,000 must apply through the University Sustainability Fund."),
        },
        {
          text: "Money arrives one to two weeks after the proposal is approved.",
          quote: MINI_GRANT("Allow one to two weeks after your proposal has been approved to receive funding."),
        },
        {
          text: "The project's faculty or staff advisor should be able to give the student the contact for their office's or department's business manager.",
          quote: MINI_GRANT("The faculty/staff advisor that is helping with your project should be able to provide you with the contact information of their office or department's business manager."),
        },
        {
          text: "Every project submits a final report with a budget of how the money was spent, a short description of outcomes, and photographs and short testimonials from undergraduates if applicable.",
          quote: MINI_GRANT("Under the approved guidelines, all projects must submit a final project report at the conclusion of the project that includes: A budget detailing how you spent the funds A brief description of the project’s outcomes Photographs of your project in action and short testimonials from undergraduate students if applicable"),
        },
        {
          text: "Applications typically open September 1 and close at the end of April, or when the year's budget is spent.",
          quote: MINI_GRANT("The Mini-grant application typically opens September 1st and closes at the end of April, or, once the allocated budget for the year is spent."),
        },
        {
          text: "The 2026-27 application opening is delayed until Fall 2026 SGA elections are over.",
          quote: MINI_GRANT("The 2026-2027 application opening will be delayed until the conclusion of Fall 2026 SGA elections."),
        },
      ],
      verified_on: NOW,
    },
  ],
  calendar: [
    { id: "meso_spring_a_opens_2027_01_27", fund_ids: ["meso_grants"], kind: "window_opens", label: "MESO Grants spring cycle A opens", date: "2027-01-27", quote: MESO("MESO Grant Cycles: 2026-2027 Academic Year Cycle Apps Open Apps Closed Date Grantees Are Notified Date Grantees Would Receive Funds Spend Grant Fall August 31 September 17 Week of October 5 Mid-October End of December Spring Cycle A January 27 February 16") },
    { id: "meso_spring_a_closes_2027_02_16", fund_ids: ["meso_grants"], kind: "deadline", label: "MESO Grants spring cycle A closes", date: "2027-02-16", quote: MESO("MESO Grant Cycles: 2026-2027 Academic Year Cycle Apps Open Apps Closed Date Grantees Are Notified Date Grantees Would Receive Funds Spend Grant Fall August 31 September 17 Week of October 5 Mid-October End of December Spring Cycle A January 27 February 16") },
    { id: "meso_spring_b_opens_2027_03_19", fund_ids: ["meso_grants"], kind: "window_opens", label: "MESO Grants spring cycle B (smaller) opens", date: "2027-03-19", quote: MESO("MESO Grant Cycles: 2026-2027 Academic Year Cycle Apps Open Apps Closed Date Grantees Are Notified Date Grantees Would Receive Funds Spend Grant Fall August 31 September 17 Week of October 5 Mid-October End of December Spring Cycle A January 27 February 16 Week of March 8 Mid-March May 28 Spring Cycle B (smaller cycle) March 19 April 2") },
    { id: "meso_spring_b_closes_2027_04_02", fund_ids: ["meso_grants"], kind: "deadline", label: "MESO Grants spring cycle B (smaller) closes", date: "2027-04-02", quote: MESO("MESO Grant Cycles: 2026-2027 Academic Year Cycle Apps Open Apps Closed Date Grantees Are Notified Date Grantees Would Receive Funds Spend Grant Fall August 31 September 17 Week of October 5 Mid-October End of December Spring Cycle A January 27 February 16 Week of March 8 Mid-March May 28 Spring Cycle B (smaller cycle) March 19 April 2") },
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
      id: "listed_sustainability_grant_boundary",
      topic: "Where the University Sustainability Fund ends and the Sustainability Mini-Grant begins",
      fund_id: "umd_sustainability_mini_grant",
      claims: [
        { value: "Mini-Grants are $2,000 or less, per the Sustainability Mini-Grant page", quote: MINI_GRANT("Sustainability Mini Grants are intended to provide small grants ($2,000 or less) to encourage the development or maintenance of projects or programs that improve the sustainability of the UMD campus and/or enhance opportunities for students to learn about sustainability issues.") },
        { value: "The Fund takes requests of no less than $2,000, per the Sustainability Fund grant page", quote: SUSTAINABILITY_GRANTS_NOW("Minimum Request - The proposer requests no less than $2,000 and no more than the total amount available in the Sustainability Fund. Proposers seeking less than $2,000 can request a Sustainability Mini Grant from the Student Government Association’s Sustainability Committee.") },
        { value: "Fund grants are over $2,000 and Mini-Grants are less than $2,000, per the UMD Innovation Gateway", quote: SUSTAINABILITY_NOW("Sustainability Fund Grants (over $2,000) Sustainability Fund Mini-Grants (less than $2,000)") },
      ],
    },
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
    { fund_id: "umd_sustainability_mini_grant", fields: ["amount_max"], quote: MINI_GRANT("Sustainability Mini Grants are intended to provide small grants ($2,000 or less) to encourage the development or maintenance of projects or programs that improve the sustainability of the UMD campus and/or enhance opportunities for students to learn about sustainability issues.") },
    { fund_id: "meso_grants", fields: ["amount_min", "amount_max"], quote: MESO("Student orgs that are recognized by the Maryland Engineering Student Org (MESO) network are invited to apply for MESO grant funding! Grants ranging from $200-$10,000 are awarded towards org events, conferences, competitions, and materials.") },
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
