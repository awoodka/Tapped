import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const RESOURCES = page(
  "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving",
  "Dingman-Lamone Center Resources & Giving | Robert H. Smith School of Business",
  ON,
);
const PROGRAM = page("https://innovate.umd.edu/resources/terpstartupaccelerator", "Terp Startup Accelerator | University of Maryland Innovation Gateway", ON);
const CENTER = page("https://innovate.umd.edu/resources/dingman", "Dingman-Lamone Center for Entrepreneurship | University of Maryland Innovation Gateway", ON);
const STUDENTS = page("https://innovate.umd.edu/students", "Students | University of Maryland Innovation Gateway", ON);
const NEWS_2024 = page(
  "https://www.rhsmith.umd.edu/news/terp-startup-accelerator-celebrates-decade-helping-student-entrepreneurs",
  "Terp Startup Accelerator Celebrates a Decade of Helping Student Entrepreneurs | Robert H. Smith School of Business",
  ON,
);
const NEWS_2023 = page(
  "https://www.rhsmith.umd.edu/news/dingman-center-announces-its-terp-startup-accelerator-2023-cohort",
  "The Dingman Center Announces Its Terp Startup Accelerator 2023 Cohort | Robert H. Smith School of Business",
  ON,
);

const STIPEND_SENTENCE = RESOURCES(
  "Currently enrolled and matriculating student entrepreneurs are eligible to participate in our Terp Startup Accelerator, where they receive a stipend of up to $5,000 to work on their business for eight weeks over the summer.",
);
const SUMMER_SENTENCE = PROGRAM(
  "Terp Startup Accelerator is a summer program that helps student entrepreneurs make progress on their startup for eight weeks in the summer in lieu of an internship.",
);
const ACCEPTED_SENTENCE = CENTER(
  "Student entrepreneurs who apply and are accepted into the Dingman-Lamone Center’s Terp Startup Accelerator program will receive access to coworking space in addition to a cash stipend of up to $5,000, access to workshops, mentors and more.",
);

export default {
  offices: [
    { id: "dingman", name: "Dingman-Lamone Center for Entrepreneurship", url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center", fund_ids: ["terp_startup_accelerator"] },
  ],
  funds: [
    {
      id: "terp_startup_accelerator",
      name: "Terp Startup Accelerator",
      office_id: "dingman",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Its program page is offline and no 2027 cohort is posted.",
      amount_max: 5000,
      takes_equity: false,
      summary: "An eight-week summer program from the Dingman-Lamone Center that pays accepted UMD student entrepreneurs a stipend of up to $5,000 to work on their business.",
      url: "https://innovate.umd.edu/resources/terpstartupaccelerator",
      strings_attached: [
        {
          text: "No equity. UMD describes this funding as non-dilutive.",
          quote: STUDENTS(
            "Currently enrolled and matriculating student entrepreneurs are eligible to participate in the Dingman-Lamone Center's Terp Startup Accelerator, where student entrepreneurs can receive a stipend of up to $5,000 to work on their business for eight weeks over the summer. Additionally, student entrepreneurs who advance in our Pitch Dingman Competition may compete for a share of $150,000 in total funding. All funding is non-dilutive.",
          ),
        },
        { text: "You have to apply and be accepted. Not every applicant gets in.", quote: ACCEPTED_SENTENCE },
        { text: "Runs for eight weeks in the summer, in lieu of an internship.", quote: SUMMER_SENTENCE },
        {
          text: "Workshops during the program are mandatory.",
          quote: PROGRAM("During the Terp Startup Accelerator, students attend mandatory workshops covering topics including marketing, funding, startup finance and more."),
        },
        {
          text: "The 2024 cohort ended with a Demo Day pitch and startup showcase.",
          quote: NEWS_2024(
            "The intense, eight-week program helps student entrepreneurs hone their business plans and build or pivot their ventures, culminating in a final Demo Day pitch and startup showcase.",
          ),
        },
      ],
      verified_on: ON,
    },
  ],
  discrepancies: [
    {
      id: "tsa_stipend_per_team_or_student",
      topic: "Whether the Terp Startup Accelerator stipend of up to $5,000 goes to each venture team or to each student",
      fund_id: "terp_startup_accelerator",
      claims: [
        {
          value: "Each student venture team receives up to $5,000 (2023 cohort announcement)",
          quote: NEWS_2023("Each student venture team will also receive a stipend of up to $5,000 and a dedicated advisor to help them grow their businesses."),
        },
        { value: "Worded as each student entrepreneur receiving up to $5,000 (current resources page)", quote: STIPEND_SENTENCE },
      ],
    },
    {
      id: "tsa_eligibility_wording",
      topic: "Who can join the Terp Startup Accelerator",
      fund_id: "terp_startup_accelerator",
      claims: [
        { value: "Currently enrolled and matriculating student entrepreneurs are eligible", quote: STIPEND_SENTENCE },
        {
          value: "Applicants who skipped Dingman's earlier programs must have done initial customer discovery",
          quote: PROGRAM("Students who have not completed Dingman Jumpstart or New Venture Practicum may apply. These students must have conducted initial customer discovery."),
        },
      ],
    },
  ],
  evidence: [
    {"fund_id":"terp_startup_accelerator","fields":["amount_max"],"quote":{"text":"Currently enrolled and matriculating student entrepreneurs are eligible to participate in the Dingman-Lamone Center's Terp Startup Accelerator, where student entrepreneurs can receive a stipend of up to $5,000 to work on their business for eight weeks over the summer. Additionally, student entrepreneurs who advance in our Pitch Dingman Competition may compete for a share of $150,000 in total funding. All funding is non-dilutive.","url":"https://innovate.umd.edu/students","page_title":"Students | University of Maryland Innovation Gateway","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
