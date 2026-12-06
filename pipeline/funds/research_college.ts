import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const NOW = "2026-12-06";

const CMNS = page(
  "https://cmns.umd.edu/undergraduate/current-students/scholarships/undergraduate-summer-research-travel-and-educational",
  "Undergraduate Summer Research, Travel, and Educational Enrichment Award | College of Computer, Mathematical, and Natural Sciences | University of Maryland",
  ON,
);
const HONORS = page("https://honors.umd.edu/current-students/grants-awards/", "Grants & Awards - University of Maryland Honors College", ON);
const HONORS_POST = page(
  "https://honors.umd.edu/2026/09/apply-for-an-honors-research-grant/",
  "Apply for an Honors Research Grant - University of Maryland Honors College",
  ON,
);
const ASPIRE = page("https://aspire.umd.edu/", "ASPIRE Program", ON);
const ASPIRE_NOW = page("https://aspire.umd.edu/", "ASPIRE Program", NOW);
const ARHU = page(
  "https://arhu.umd.edu/academics/graduate-studies/fellowships-grants-awards",
  "Graduate Fellowships, Grants & Awards | College of Arts and Humanities",
  ON,
);
const GOLDWATER = page("https://scholarships.umd.edu/goldwater-scholarship", "Goldwater Scholarship | UMD National Scholarships Office", ON);
const FULBRIGHT = page("https://scholarships.umd.edu/fulbright-us-student-program", "Fulbright US Student Program | UMD National Scholarships Office", ON);
const FULBRIGHT_NATIONAL = page("https://us.fulbrightonline.org/", "US Fulbright Program - Home Page", ON);

const ARHU_ROUNDS =
  "College deadline (for students and departments to submit materials online): Round I: Friday, October 16, 2026 Round II: Friday, December 4, 2026 Round III: Friday, April 16, 2027";
const ASPIRE_DEADLINE = "Deadline 4:00 p.m. February 10, 2027 (Spring 2027)";

const BSOS_SRI = page("https://bsos.umd.edu/diversity/summer-research-initiative", "Summer Research Initiative | The College of Behavioral and Social Sciences", ON);
const LSURF = page("https://eng.umd.edu/cmse/student-programs/lsamp/research", "Undergraduate Research Program | A. James Clark School of Engineering, University of Maryland", ON);

export default {
  offices: [
    { id: "cmns", name: "College of Computer, Mathematical, and Natural Sciences (CMNS)", url: "https://cmns.umd.edu/", fund_ids: ["cmns_summer_award"] },
    { id: "umd_honors", name: "University of Maryland Honors College", email: "honors@umd.edu", url: "https://honors.umd.edu/", fund_ids: ["honors_research_grant"] },
    { id: "clark_aspire", name: "ASPIRE Program, A. James Clark School of Engineering", email: "jnaft@umd.edu", url: "https://aspire.umd.edu/", fund_ids: ["aspire"] },
    { id: "arhu", name: "College of Arts and Humanities (ARHU)", email: "myuen@umd.edu", url: "https://arhu.umd.edu/", fund_ids: ["arhu_grad_travel_award"] },
    { id: "umd_nso", name: "UMD National Scholarships Office", email: "scholarships@umd.edu", url: "https://scholarships.umd.edu/", fund_ids: ["goldwater_scholarship", "fulbright_us_student"] },
    { id: "bsos_sri", name: "BSOS Summer Research Initiative, College of Behavioral and Social Sciences", email: "brobins7@umd.edu", url: "https://bsos.umd.edu/diversity/summer-research-initiative", fund_ids: ["bsos_summer_research_initiative"] },
    { id: "clark_lsurf", name: "LSURF Undergraduate Research Program, A. James Clark School of Engineering", email: "lsamp@umd.edu", url: "https://eng.umd.edu/cmse/student-programs/lsamp/research", fund_ids: ["clark_lsurf_urp"] },
  ],
  funds: [
    {
      id: "cmns_summer_award",
      name: "CMNS Alumni Network summer research, travel and enrichment award",
      office_id: "cmns",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays CMNS majors $500 to $2,000 for summer research or travel, and one of the two recommenders must be a UMD faculty member.",
      amount_min: 500,
      amount_max: 2000,
      takes_equity: false,
      summary: "An award of $500 to $2,000 from the CMNS Alumni Association Network that helps undergraduates in a CMNS major pay for summer research, travel or other enrichment, but not regular summer school tuition.",
      url: "https://cmns.umd.edu/undergraduate/current-students/scholarships/undergraduate-summer-research-travel-and-educational",
      strings_attached: [
        {
          text: "Cannot pay tuition for regular summer school courses.",
          quote: CMNS("The award shall not be used to provide tuition support for regular summer school courses."),
        },
        {
          text: "Recipients must present their results at an Alumni Association Network meeting or a similar event.",
          quote: CMNS("Willing to present the results of their educational or research experience at an Alumni Association Network Meeting or similar event."),
        },
        {
          text: "Seniors graduating in May or August 2027 are not funded.",
          quote: CMNS("Returning/enrolled at UMD in Fall 2027; funds will not be awarded to seniors graduating in May or August 2027."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "honors_research_grant",
      name: "Honors Research Grant",
      office_id: "umd_honors",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays Honors students up to $500 a semester for research, and the student must already be working on an individual Honors thesis.",
      amount_max: 500,
      takes_equity: false,
      summary: "A grant of up to $500 each semester for Honors College students to spend on research costs such as conference travel or equipment unique to their Honors thesis project.",
      url: "https://honors.umd.edu/current-students/grants-awards/",
      strings_attached: [
        {
          text: "The student must be admitted to an Honors program and be working on an individual Honors thesis.",
          quote: HONORS(
            "To qualify, students must be admitted to a college or departmental Honors program. They must be actively engaged in a research project that leads to an individual Honors thesis.",
          ),
        },
        {
          text: "Recipients hand in their final thesis, have their name, thesis title and abstract posted on the Honors website, and can receive the award only once.",
          quote: HONORS(
            "Students who are awarded the Honors research grant agree to submit a final copy of their thesis to the Honors College, and to have their name, thesis title and abstract posted on the Honors website. A student may receive the award once.",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "aspire",
      name: "ASPIRE paid engineering research scholarship",
      office_id: "clark_aspire",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays Clark School engineering majors $1,200 a semester or $4,000 for a summer of mentored research, and the faculty or staff mentor must put in matching funds.",
      amount_min: 1200,
      amount_max: 4000,
      takes_equity: false,
      summary: "A scholarship of $1,200 a semester or $4,000 for a summer, credited to the student's university account, for Clark School undergraduates doing research with a Clark School faculty or staff mentor.",
      url: "https://aspire.umd.edu/",
      strings_attached: [
        {
          text: "Open to Clark School undergraduate engineering majors who have completed at least 14 credit hours and have a GPA of 3.0 or higher.",
          quote: ASPIRE_NOW("Are an undergraduate engineering major in the A. James Clark School of Engineering Have completed at least 14 credit hours Have a GPA of 3.0 or higher"),
        },
        {
          text: "A GPA under 3.0 may still be accepted in terms where the budget allows.",
          quote: ASPIRE_NOW("(In terms where the budget allows, a lower GPA may be accepted. Apply anyway if you're close.)"),
        },
        {
          text: "The student needs a Clark School faculty or staff mentor, who must provide matching funds.",
          quote: ASPIRE(
            "Mentors are required to provide matching funds, transferred to the Idea Factory, which pay part of the scholarship cost and increase the number of awards the program can make:",
          ),
        },
        {
          text: "A student can receive at most two ASPIRE awards.",
          quote: ASPIRE("Maximum of two ASPIRE awards per student"),
        },
        {
          text: "A summer award may reduce need-based financial aid.",
          quote: ASPIRE("Summer awards may reduce need-based aid — contact the Office of Student Financial Aid before applying."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "bsos_summer_research_initiative",
      name: "BSOS Summer Research Initiative",
      office_id: "bsos_sri",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays a $4,000 stipend plus housing and travel for eight weeks of summer research in the social and behavioral sciences, for rising juniors and seniors, with preference for students headed to doctoral programs.",
      amount_min: 4000,
      amount_max: 4000,
      takes_equity: false,
      summary: "An eight-week summer research program in UMD's College of Behavioral and Social Sciences, open to undergraduates at any U.S. college, that pays a $4,000 stipend and covers housing and travel.",
      url: "https://bsos.umd.edu/diversity/summer-research-initiative",
      strings_attached: [
        {
          text: "Open to undergraduates at any U.S. college or university, including UMD.",
          quote: BSOS_SRI("The Summer Research Initiative (SRI) is open to all undergraduate students who are currently enrolled in colleges and universities in the United States and the United States territories."),
        },
        {
          text: "Meant for rising juniors and seniors preparing for graduate school.",
          quote: BSOS_SRI("The program offers rising juniors and seniors the opportunity to develop research skills, learn about doctoral education, and strengthen their preparation for graduate school."),
        },
        {
          text: "You apply twice by February 10, 2027: the Big Ten SROP application and the BSOS supplemental application.",
          quote: BSOS_SRI("February 10, 2027: The Big Ten Academic Alliance (BTAA) Summer Research Opportunities Program (SROP) application and transcript."),
        },
        {
          text: "The program also covers housing and round-trip travel to College Park.",
          quote: BSOS_SRI("The SRI will also cover housing, expenses related program activities, round trip travel to and from College Park."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "clark_lsurf_urp",
      name: "LSURF Undergraduate Research Program (summer)",
      office_id: "clark_lsurf",
      level: "umd",
      kind: "stipend",
      status: "listed",
      listed_reason: "Pays a $6,000 summer research stipend, but for 2027 only engineering majors who are U.S. citizens or permanent residents can apply, and you must line up your own faculty advisor.",
      amount_min: 6000,
      amount_max: 6000,
      takes_equity: false,
      summary: "A Clark School summer research program, June 7 to August 14, 2027, that pays a $6,000 taxable stipend to students doing a research project with a professor they find themselves.",
      url: "https://eng.umd.edu/cmse/student-programs/lsamp/research",
      strings_attached: [
        {
          text: "For the 2027 cycle, only engineering majors can apply.",
          quote: LSURF("Consequently, eligibility is currently restricted to Engineering majors only."),
        },
        {
          text: "Applicants must be U.S. citizens or permanent residents with at least a 2.8 cumulative GPA.",
          quote: LSURF("U.S. Citizen or U.S. Permanent Resident Minimum cumulative GPA of 2.8"),
        },
        {
          text: "You must find your own faculty research advisor; the program does not match you.",
          quote: LSURF("All applicants are expected to identify and secure a research position with a professor. The URP does not match students with research advisors."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "arhu_grad_travel_award",
      name: "ARHU Graduate Student Travel Award",
      office_id: "arhu",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays ARHU graduate students' conference fees and travel to present at a national or international conference, and the student's graduate program director must add a recommendation.",
      takes_equity: false,
      summary: "A College of Arts and Humanities award for graduate students presenting original scholarship or creative work at a competitive national or international conference, covering conference fees and travel.",
      url: "https://arhu.umd.edu/academics/graduate-studies/fellowships-grants-awards",
      strings_attached: [
        {
          text: "The conference must have a competitive or peer-reviewed selection process.",
          quote: ARHU("Conference or presentation must include a competitive or peer-reviewed selection process."),
        },
        {
          text: "The student's director of graduate studies must add a required recommendation.",
          quote: ARHU("Students should reach out to their DGS once their application has been submitted to request that the DGS add their required recommendation and comments."),
        },
        {
          text: "Only travel from the start of the 2026-27 academic year through 10/15/2027 is eligible.",
          quote: ARHU("Eligible travel dates start at the beginning of the 2026-27 academic year until 10/15/2027."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "goldwater_scholarship",
      name: "Goldwater Scholarship",
      office_id: "umd_nso",
      level: "federal",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays up to $7,500 a year toward tuition, fees, books, and room and board for science, engineering or math sophomores and juniors, but UMD has to nominate you.",
      amount_max: 7500,
      takes_equity: false,
      summary: "A merit scholarship of up to $7,500 a year for US citizen or permanent resident sophomores and juniors in science, engineering or math who plan graduate study, applied for through UMD's National Scholarships Office.",
      url: "https://scholarships.umd.edu/goldwater-scholarship",
      strings_attached: [
        {
          text: "Every candidate must be nominated by their college or university.",
          quote: GOLDWATER("IMPORTANT: All candidates for Goldwater Scholarships must be nominated by their college or university."),
        },
        {
          text: "Money not used in one academic year does not carry over to the next.",
          quote: GOLDWATER("Scholarship monies not used during one academic year are not transferable to the succeeding academic year."),
        },
      ],
      verified_on: ON,
    },
    {
      id: "fulbright_us_student",
      name: "Fulbright US Student Program",
      office_id: "umd_nso",
      level: "federal",
      kind: "grant",
      status: "listed",
      listed_reason: "Covers travel and living costs for a year of study or teaching abroad, and UMD applicants file by a campus deadline with three recommendation letters.",
      takes_equity: false,
      summary: "A grant for US citizen seniors, recent graduates and graduate students to study or teach abroad for about a year, covering round-trip travel, living costs and medical insurance, applied for through UMD's National Scholarships Office.",
      url: "https://scholarships.umd.edu/fulbright-us-student-program",
      strings_attached: [
        {
          text: "UMD applicants submit through the campus process by a campus deadline, with three letters of recommendation.",
          quote: FULBRIGHT(
            "UMCP Campus Deadline: September 1 – All University of Maryland applicants (currently enrolled students and alumni) for the Fulbright competition should submit their complete applications on-line by this date. This includes the three letters of recommendation.",
          ),
        },
        {
          text: "The 2027-2028 national application is closed, and the 2028-2029 cycle is listed as launching in spring 2027.",
          quote: FULBRIGHT_NATIONAL("2027–2028 Award Cycle Application: Closed October 6, 2026 Semi-Finalist Notification: By end of January 2027 2028–2029 Award Cycle Application: Launching Spring 2027"),
        },
      ],
      verified_on: ON,
    },
  ],
  calendar: [
    { id: "bsos_sri_deadline_2027_02_10", fund_ids: ["bsos_summer_research_initiative"], kind: "deadline", label: "BSOS Summer Research Initiative supplemental application due", date: "2027-02-10", quote: BSOS_SRI("February 10, 2027: The University of Maryland Behavioral and Social Sciences (BSOS) Summer Research Initiative (SRI) supplemental application.") },
    { id: "lsurf_opens_2027_03_08", fund_ids: ["clark_lsurf_urp"], kind: "window_opens", label: "LSURF summer research applications open", date: "2027-03-08", quote: LSURF("Summer URP Application Opens: March 8th, 2027") },
    { id: "lsurf_deadline_2027_04_17", fund_ids: ["clark_lsurf_urp"], kind: "deadline", label: "LSURF summer research application deadline", date: "2027-04-17", quote: LSURF("Application Deadline: April 17th, 2027") },
    {
      id: "cmns_summer_award_deadline_2027",
      fund_ids: ["cmns_summer_award"],
      kind: "deadline",
      label: "CMNS summer award applications due at 5 PM Eastern (Summer 2027)",
      date: "2027-02-05",
      quote: CMNS("A complete application must be submitted no later than 5 PM Eastern on Friday, February 5, 2027, using an electronic submission process."),
    },
    {
      id: "honors_research_grant_spring_deadline_2027",
      fund_ids: ["honors_research_grant"],
      kind: "deadline",
      label: "Honors Research Grant spring applications due",
      date: "2027-02-26",
      quote: HONORS_POST("Application Deadlines: October 1 (Fall) February 26 (Spring) Apply now Post expires at 11:59 pm on Friday, February 26, 2027."),
    },
    {
      id: "aspire_spring_deadline_2027",
      fund_ids: ["aspire"],
      kind: "deadline",
      label: "ASPIRE Spring 2027 applications due at 4:00 p.m.",
      date: "2027-02-10",
      quote: ASPIRE(ASPIRE_DEADLINE),
    },
    {
      id: "arhu_travel_round3_deadline_2027",
      fund_ids: ["arhu_grad_travel_award"],
      kind: "deadline",
      label: "ARHU graduate travel award Round III college deadline",
      date: "2027-04-16",
      quote: ARHU(ARHU_ROUNDS),
    },
  ],
  discrepancies: [
    {
      id: "college_aspire_spring_2027_deadline",
      topic: "When ASPIRE Spring 2027 applications are due",
      fund_id: "aspire",
      claims: [
        { value: "4:00 p.m. on February 10, 2027, per the page's submission card", quote: ASPIRE(ASPIRE_DEADLINE) },
        { value: "To be confirmed, per the same page's deadlines table", quote: ASPIRE("Spring 2027 To be confirmed To be confirmed Last day of classes") },
      ],
    },
  ],
  evidence: [
    { fund_id: "bsos_summer_research_initiative", fields: ["amount_min", "amount_max"], quote: BSOS_SRI("Students in the Summer Research Initiative (SRI) will receive a $4,000 stipend (before taxes) to support their participation in the program.") },
    { fund_id: "clark_lsurf_urp", fields: ["amount_min", "amount_max"], quote: LSURF("Summer: Students will be given a $6,000 (taxable) stipend for research.") },
    {"fund_id":"cmns_summer_award","fields":["amount_min","amount_max"],"quote":{"text":"Award recipients will receive between $500 and $2,000 each.","url":"https://cmns.umd.edu/undergraduate/current-students/scholarships/undergraduate-summer-research-travel-and-educational","page_title":"Undergraduate Summer Research, Travel, and Educational Enrichment Award","verified_on":"2026-12-05"}},
    {"fund_id":"honors_research_grant","fields":["amount_max"],"quote":{"text":"A limited number of grants of up to $500 are available to Honors students each semester.","url":"https://honors.umd.edu/current-students/grants-awards/","page_title":"Grants & Awards, Honors College","verified_on":"2026-12-05"}},
    {"fund_id":"aspire","fields":["amount_min","amount_max"],"quote":{"text":"Award $1,200 per semester $4,000 per summer Credited to your university student account","url":"https://aspire.umd.edu/","page_title":"ASPIRE Program","verified_on":"2026-12-05"}},
    {"fund_id":"goldwater_scholarship","fields":["amount_max"],"quote":{"text":"Award Amount: Each scholarship covers eligible expenses for undergraduate tuition, fees, books, and room and board, up to a maximum of $7,500 annually.","url":"https://scholarships.umd.edu/goldwater-scholarship","page_title":"Goldwater Scholarship, UMD National Scholarships Office","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
