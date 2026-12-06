import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";

const SUMMER = page(
  "https://gradschool.umd.edu/funding/student-fellowships-awards/gs-summer-fellowships",
  "Summer Research Fellowship | The Graduate School",
  ON,
);
const TRAVEL_URL = "https://gradschool.umd.edu/funding/student-fellowships-awards/graduate-school-travel-grants";
const TRAVEL = page(TRAVEL_URL, "Graduate School Travel Grants | The Graduate School", ON);
const GOLDHABER_GUIDE = page(
  "https://gradschool.umd.edu/sites/default/files/2025-09/GHB_guidelines%20and%20application_Updated%20Aug%202025_0.pdf",
  "Jacob K. Goldhaber Travel Award (guidelines and application PDF)",
  ON,
);
const ICSSA_GUIDE = page(
  "https://gradschool.umd.edu/sites/default/files/2025-09/ICSSA_guidelines%20and%20application_Updated%20Aug%202025.pdf",
  "International Conference Student Support Award (ICSSA) (guidelines and application PDF)",
  ON,
);
const GRFP_SOLICITATION = page(
  "https://www.nsf.gov/funding/opportunities/grfp-nsf-graduate-research-fellowship-program/nsf26-526/solicitation",
  "NSF 26-526: NSF Graduate Research Fellowship Program (GRFP) | NSF - U.S. National Science Foundation",
  ON,
);
const SCGSR_ELIGIBILITY = page("https://science.osti.gov/wdts/scgsr/Eligibility", "SCGSR Eligibility | U.S. DOE Office of Science (SC)", ON);
const SCGSR_BENEFITS = page("https://science.osti.gov/wdts/scgsr/Benefits", "SCGSR Benefits | U.S. DOE Office of Science (SC)", ON);

export default {
  offices: [
    {
      id: "umd_grad_school",
      name: "UMD Graduate School",
      email: "gradschool@umd.edu",
      url: "https://gradschool.umd.edu/",
      fund_ids: ["gs_summer_research_fellowship", "goldhaber_travel_grant", "icssa"],
    },
    {
      id: "nsf_grfp",
      name: "NSF Graduate Research Fellowship Program (GRFP), U.S. National Science Foundation",
      email: "grfp@nsf.gov",
      url: "https://www.nsf.gov/funding/opportunities/grfp-nsf-graduate-research-fellowship-program",
      fund_ids: ["nsf_grfp"],
    },
    {
      id: "doe_scgsr",
      name: "DOE Office of Science Graduate Student Research (SCGSR) Program",
      email: "sc.scgsr@doe.gov",
      url: "https://science.osti.gov/wdts/scgsr",
      fund_ids: ["doe_scgsr"],
    },
  ],
  funds: [
    {
      id: "gs_summer_research_fellowship",
      name: "Graduate School Summer Research Fellowship",
      office_id: "umd_grad_school",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays mid-career PhD students a $5,000 summer stipend, but only if your PhD program nominates you and shares the cost.",
      amount_max: 5000,
      takes_equity: false,
      summary:
        "A $5,000 summer stipend, shared $2,500 and $2,500 by the Graduate School and your program, for UMD doctoral students at mid-career who need a summer of focused research to reach a key benchmark in their program.",
      url: "https://gradschool.umd.edu/funding/student-fellowships-awards/gs-summer-fellowships",
      strings_attached: [
        {
          text: "Your PhD program nominates you, and each program can nominate only two students.",
          quote: SUMMER("Each University of Maryland Ph.D. program may nominate up to two (2) eligible students for the Summer Research Fellowship."),
        },
        {
          text: "Your program pays half of the stipend.",
          quote: SUMMER("The Fellowship stipend of $5,000 is shared on a $2,500 / $2,500 basis by the Graduate School and the program making a nomination."),
        },
        {
          text: "You must be relieved of your graduate assistantship for the summer.",
          quote: SUMMER("Students who receive the Summer Research Fellowship must be relieved of their graduate assistantship over the summer."),
        },
        {
          text: "The fellowship pays no tuition remission.",
          quote: SUMMER("The Summer Research Fellowships carry no tuition remission"),
        },
      ],
      verified_on: ON,
    },
    {
      id: "goldhaber_travel_grant",
      name: "Goldhaber Travel Grant",
      office_id: "umd_grad_school",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Matches up to $250, $400 or $600 for UMD graduate students presenting at a conference, but you must secure other matching funds first and paying yourself does not count.",
      amount_max: 600,
      takes_equity: false,
      summary:
        "A matching grant of up to $250, $400 or $600, depending on the conference location, for UMD graduate students who have been accepted to present their research at a professional conference.",
      url: TRAVEL_URL,
      strings_attached: [
        {
          text: "The amount is $250, $400 or $600 depending on where the conference is.",
          quote: TRAVEL("The Goldhaber will provide a match of up to $250, $400, or $600 (depending on the location of the conference)."),
        },
        {
          text: "You have to secure matching funds before you apply.",
          quote: TRAVEL("Students must secure matching funds before applying."),
        },
        {
          text: "Paying the match yourself does not count.",
          quote: TRAVEL("Self funding is not eligible to be a matching grant."),
        },
        {
          text: "The application cover sheet is signed by you, your advisor and your department.",
          quote: GOLDHABER_GUIDE("The Goldhaber Application Cover Sheet (signed by the student, the student’s advisor, and department)"),
        },
        {
          text: "It is a reimbursement, so you apply before you travel and your unit pays you first.",
          quote: TRAVEL(
            "Students must submit applications before the travel dates. Students, please inform your department's business office about your travel grant application. The Goldhaber and the ICSSA are reimbursement awards.",
          ),
        },
        {
          text: "You can receive it once during your graduate education at UMD.",
          quote: TRAVEL("Students may receive each award once during their graduate education at UMD."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "icssa",
      name: "International Conference Student Support Award (ICSSA)",
      office_id: "umd_grad_school",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Reimburses only the conference registration fee, up to $500, for UMD graduate students accepted to present at an international conference.",
      amount_max: 500,
      takes_equity: false,
      summary:
        "A reimbursement of the conference registration fee, with a $500 maximum, for UMD graduate students who have been accepted to present research at an international professional conference.",
      url: TRAVEL_URL,
      strings_attached: [
        {
          text: "It reimburses the registration fee up to $500.",
          quote: TRAVEL("The ICSSA will reimburse the student for the cost of the conference registration. The award maximum is $500."),
        },
        {
          text: "It does not cover travel, lodging or student membership fees.",
          quote: ICSSA_GUIDE("The Award does not cover travel, lodging, or student membership fees."),
        },
        {
          text: "The conference must be held outside the US.",
          quote: ICSSA_GUIDE(
            "To be eligible, a graduate student must be presenting a paper, poster, or other research or creative material at a major, international scholarly, scientific, or professional conference that is held outside of the US.",
          ),
        },
        {
          text: "It is a reimbursement, so you apply before you travel and your unit pays you first.",
          quote: TRAVEL(
            "Students must submit applications before the travel dates. Students, please inform your department's business office about your travel grant application. The Goldhaber and the ICSSA are reimbursement awards.",
          ),
        },
        {
          text: "You can receive it once during your graduate education at UMD.",
          quote: TRAVEL("Students may receive each award once during their graduate education at UMD."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "nsf_grfp",
      name: "NSF Graduate Research Fellowship Program (GRFP)",
      office_id: "nsf_grfp",
      level: "federal",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays seniors and first-year graduate students in research-based STEM degrees who are U.S. citizens, nationals or permanent residents, and the 2026 deadlines have passed.",
      takes_equity: false,
      summary:
        "Three years of support over a five-year period, with a $37,000 stipend and a $16,000 allowance paid to the school in place of tuition and fees each year, for first-year graduate students and seniors in research-based STEM degrees.",
      url: "https://www.nsf.gov/funding/opportunities/grfp-nsf-graduate-research-fellowship-program",
      strings_attached: [
        {
          text: "Three years of support over five years, with a $37,000 stipend and a $16,000 allowance to the school each year.",
          quote: GRFP_SOLICITATION(
            "Each Fellowship provides three years of support over a five-year Fellowship period. For each of the three years of support, NSF provides a $37,000 stipend and a $16,000 Cost of Education allowance provided to the institution of higher education (IHE) in lieu of all tuition and mandatory fees for each Fellow using the support in a Fellowship year.",
          ),
        },
        {
          text: "You apply on your own, but the money goes to your school, which pays the stipend to you.",
          quote: GRFP_SOLICITATION(
            "While the Fellowship is offered to the individual, the Fellowship funds are awarded to the IHE at which a Fellow is enrolled, and the IHE is responsible for disbursement of the stipend to the Fellow.",
          ),
        },
        {
          text: "You must be a U.S. citizen, national or permanent resident.",
          quote: GRFP_SOLICITATION(
            "Applicants must be U.S. citizens, nationals, or permanent residents (\"green card\" holders) by the application deadline, and if offered a fellowship, at the time of acceptance.",
          ),
        },
        {
          text: "Second-year graduate students cannot apply.",
          quote: GRFP_SOLICITATION("Second-year graduate students are not eligible to apply."),
        },
        {
          text: "Only research-based master's and doctoral degrees with a thesis are supported.",
          quote: GRFP_SOLICITATION("Only eligible research-based master's and doctoral degrees in STEM that include a thesis will be supported by GRFP."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "doe_scgsr",
      name: "DOE Office of Science Graduate Student Research (SCGSR) Program",
      office_id: "doe_scgsr",
      level: "federal",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays PhD candidates a monthly stipend to do thesis research at a DOE lab, but you need your advisor's letter and a lab scientist partner, and the next round (May 2027) is only tentative.",
      takes_equity: false,
      summary:
        "Supplemental awards of 3 to 12 months for U.S. PhD candidates who are citizens or lawful permanent residents to do part of their thesis research at a DOE National Laboratory, with a living stipend of up to $3,600 a month and up to $3,000 for travel.",
      url: "https://science.osti.gov/wdts/scgsr",
      strings_attached: [
        {
          text: "The primary thesis advisor must write a Letter of Support.",
          quote: SCGSR_ELIGIBILITY("The applicant’s primary graduate thesis advisor must provide a Letter of Support."),
        },
        {
          text: "You and your advisor must find a scientist at a DOE laboratory to collaborate with.",
          quote: SCGSR_ELIGIBILITY(
            "The applicant and their primary graduate thesis advisor are responsible for identifying a collaborating research scientist at a DOE laboratory and jointly developing the research proposal as part of the SCGSR application process.",
          ),
        },
        {
          text: "You must already have passed PhD candidacy with a defined thesis project.",
          quote: SCGSR_ELIGIBILITY(
            "At the time of application, applicants must have obtained the Ph.D. candidacy at their home institution, and must have established a defined graduate thesis project and graduate thesis advisor.",
          ),
        },
        {
          text: "You must be a U.S. citizen or lawful permanent resident.",
          quote: SCGSR_ELIGIBILITY(
            "Applicants must be U.S. Citizens or Lawful Permanent Residents (LPR) at the time of application and be at least 18 years of age at the time of applying.",
          ),
        },
        {
          text: "The stipend is up to $3,600 a month while you are at the DOE laboratory.",
          quote: SCGSR_BENEFITS(
            "Awardees are eligible to receive a monthly stipend in the amount of up to $3,600 for general living expenses while at the host DOE laboratory/facility during the award period.",
          ),
        },
        {
          text: "Travel is reimbursed up to $3,000 per award, for transportation only.",
          quote: SCGSR_BENEFITS(
            "The reimbursement applies to transportation costs only (i.e. not other relocation costs) and is limited to a total travel benefit of up to $3,000 per award.",
          ),
        },
      ],
      verified_on: ON,
    },
  ],
  calendar: [
    {
      id: "gs_summer_research_nomination_deadline_2027",
      fund_ids: ["gs_summer_research_fellowship"],
      kind: "deadline",
      label: "Summer Research Fellowship: PhD programs' nominations due at noon (ask your department for its earlier internal deadline)",
      date: "2027-03-03",
      quote: SUMMER("NOMINATION DEADLINE: Noon, Wednesday, March 3, 2027."),
    },
  ],
  evidence: [
    {"fund_id":"gs_summer_research_fellowship","fields":["amount_max"],"quote":{"text":"The Fellowship stipend of $5,000 is shared on a $2,500 / $2,500 basis by the Graduate School and the program making a nomination.","url":"https://gradschool.umd.edu/funding/student-fellowships-awards/gs-summer-fellowships","page_title":"Summer Research Fellowship | The Graduate School","verified_on":"2026-12-05"}},
    {"fund_id":"goldhaber_travel_grant","fields":["amount_max"],"quote":{"text":"The Goldhaber will provide a match of up to $250, $400, or $600 (depending on the location of the conference).","url":"https://gradschool.umd.edu/funding/student-fellowships-awards/graduate-school-travel-grants","page_title":"Graduate School Travel Grants | The Graduate School","verified_on":"2026-12-05"}},
    {"fund_id":"icssa","fields":["amount_max"],"quote":{"text":"The ICSSA will reimburse the student for the cost of the conference registration. The award maximum is $500.","url":"https://gradschool.umd.edu/funding/student-fellowships-awards/graduate-school-travel-grants","page_title":"Graduate School Travel Grants | The Graduate School","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
