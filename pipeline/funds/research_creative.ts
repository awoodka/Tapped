import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const NOW = "2026-12-06";

const VITAL = page(
  "https://theclarice.umd.edu/vital-signs-mini-grants/creative-arts-for-black-lives",
  "Vital Signs Mini-Grants: Creative Arts for Black Lives | The Clarice Smith Performing Arts Center",
  ON,
);
const AADHUM = page("https://aadhum.umd.edu/programs/microgrants", "Microgrants | AADHum", ON);
const ARTSAMP_FALL = page("https://arts.umd.edu/fall-2026-student-artsamp-grants", "Fall 2026 Student ArtsAMP Grants | Arts for All", ON);
const ARTSAMP_NOW = page("https://arts.umd.edu/create/opportunities/artsamp-grants", "ArtsAMP Grants | Arts for All", NOW);
const ARTSAMP_FALL_NOW = page("https://arts.umd.edu/fall-2026-student-artsamp-grants", "Fall 2026 Student ArtsAMP Grants | Arts for All", NOW);
const SADAT = page(
  "https://arts.umd.edu/2027-sadat-arts-justice-and-peace-competition",
  "2027 Sadat Arts for Justice and Peace Competition | Arts for All",
  ON,
);

export default {
  offices: [
    {
      id: "vital_signs",
      name: "Vital Signs Mini-Grants, The Clarice Smith Performing Arts Center",
      email: "vitalsigns-theclarice@umd.edu",
      url: "https://theclarice.umd.edu/vital-signs-mini-grants/creative-arts-for-black-lives",
      fund_ids: ["vital_signs_mini_grants"],
    },
    {
      id: "aadhum",
      name: "African American Digital & Experimental Humanities (AADHum)",
      email: "aadhum@umd.edu",
      url: "https://aadhum.umd.edu/",
      fund_ids: ["aadhum_microgrants"],
    },
    {
      id: "arts_for_all",
      name: "Arts for All",
      email: "arts@umd.edu",
      url: "https://arts.umd.edu/",
      fund_ids: ["artsamp_student_grants", "sadat_arts_justice_peace"],
    },
  ],
  funds: [
    {
      id: "vital_signs_mini_grants",
      name: "Vital Signs Mini-Grants: Creative Arts for Black Lives",
      office_id: "vital_signs",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays UMD student artists $500 to $1,000 for projects that explore Black life and vitality, and only five are awarded.",
      amount_min: 500,
      amount_max: 1000,
      takes_equity: false,
      summary: "Five mini-grants of $500 to $1,000 for individual UMD student artists and student organizations whose creative projects explore Black life and vitality.",
      url: "https://theclarice.umd.edu/vital-signs-mini-grants/creative-arts-for-black-lives",
      strings_attached: [
        {
          text: "The project must be in development during the 2026-2027 academic year.",
          quote: VITAL("Projects must be in development during the 2026-2027 academic year and must be creative and artistic in nature."),
        },
        {
          text: "Recipients handle the supplies, space, websites and marketing for presenting the project.",
          quote: VITAL(
            "Grant recipients are responsible for all logistics associated with the presentation of the project (purchase of any supplies or equipment, reserving space or venues, creating websites, marketing, etc.).",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "aadhum_microgrants",
      name: "AADHum Microgrants",
      office_id: "aadhum",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays $500 to a student who leads their own project about Black life and culture, and faculty-led projects can't be funded.",
      amount_min: 500,
      amount_max: 500,
      takes_equity: false,
      summary: "$500 microgrants for student-led creative and digital projects about Black life and culture, open to undergraduate and graduate students across the University System of Maryland and Morgan State.",
      url: "https://aadhum.umd.edu/programs/microgrants",
      strings_attached: [
        {
          text: "The project must be student initiated and led, with no faculty as primary investigator, and the student keeps the intellectual property.",
          quote: AADHUM(
            "No. All microgrants must be for student initiated and led projects, and any intellectual property resulting from the project must belong to the student. We are unfortunately unable to fund projects that have faculty as primary investigators.",
          ),
        },
        {
          text: "Each award goes to a single student, so collaborators apply separately.",
          quote: AADHUM(
            "Collaborative projects are welcome to apply, however each award is given to a single student. We recommend that each collaborator submit a separate application outlining their distinct work within the larger project.",
          ),
        },
        {
          text: "Students are expected to reach a milestone they can showcase before they graduate.",
          quote: AADHUM(
            "Projects do not have to be completed within the academic year, but it is expected that students will reach a milestone where they are ready to showcase their work before they graduate.",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "artsamp_student_grants",
      name: "ArtsAMP student grants",
      office_id: "arts_for_all",
      level: "umd",
      kind: "grant",
      status: "listed",
      listed_reason: "Pays full-time College Park students up to $1,500 ($2,000 for graduate research) for projects that center the arts, but the fall 2026 round has ended and spring 2027 dates are not posted.",
      amount_max: 2000,
      takes_equity: false,
      summary: "Arts for All grants of up to $1,500 per project for full-time College Park undergraduates, graduate students and student organizations, and up to $2,000 for graduate student research, for projects that center the arts.",
      url: "https://arts.umd.edu/create/opportunities/artsamp-grants",
      strings_attached: [
        {
          text: "ArtsAMP has three student grant types, Collaborative Student MicroGrants, Student Impact Grants and Graduate Student Research Grants, and two faculty types.",
          quote: ARTSAMP_NOW("Arts for All offers different grant opportunities for undergraduates, graduate students and faculty. Find the ArtsAMP grant type that best fits your ideas. Collaborative Student MicroGrants Student Impact Grants Graduate Student Research Grants Collaborative Faculty Grants Impact Faculty Grants"),
        },
        {
          text: "Collaborative Student Grants (listed as Collaborative Student MicroGrants on the main ArtsAMP page) pay up to $1,500 per project and are open to undergraduates, graduate students and student organizations.",
          quote: ARTSAMP_FALL_NOW("Available to undergraduates, graduate students, and student organizations Students may apply individually, as teams of 2 or more students, or on behalf of a student organization Up to $1,500 in funding per project 1 year project period (January 2027 - December 2027) Apply for a Collaborative Student Grant"),
        },
        {
          text: "Student Impact Grants pay up to $1,500 per project and are open to undergraduates, graduate students and student organizations.",
          quote: ARTSAMP_FALL_NOW("Available to undergraduate, graduate students and student organizations Individual students, teams of 2 or more students, or student organizations may apply Up to $1,500 in funding per project 1 year project period (January 2027 – December 2027) Apply for a Student Impact Grant"),
        },
        {
          text: "Graduate Student Research Grants pay up to $2,000 per project and are only for full-time graduate students, alone or in a team of two.",
          quote: ARTSAMP_FALL_NOW("Only available to full-time graduate students Individual graduate students OR teams of two graduate students may apply Up to $2,000 available per project 1 year project period (January 2027 - December 2027) Apply for a Graduate Student Research Grant"),
        },
        {
          text: "Money sent straight to a student account may be taxable and can affect financial aid.",
          quote: ARTSAMP_FALL("Please note, funds received directly into a student account may be taxable and can affect financial aid."),
        },
        {
          text: "The grant cannot pay the applicant's own stipend, course release or summer salary.",
          quote: ARTSAMP_FALL(
            "Financial compensation directly to the applicant; i.e., the applicant cannot use the award to support their own stipend, a course release, or summer salary",
          ),
        },
        {
          text: "Funds must be used within one year of disbursement.",
          quote: ARTSAMP_FALL("All funds must be used within one year of disbursement."),
        },
        {
          text: "Grantees check in with Arts for All staff periodically during the grant period.",
          quote: ARTSAMP_FALL(
            "During the grant period, grantees will be required to check-in with Arts for All staff periodically to report their progress and share updates.",
          ),
        },
      ],
      verified_on: ON,
    },
    {
      id: "sadat_arts_justice_peace",
      name: "2027 Sadat Arts for Justice and Peace Competition",
      office_id: "arts_for_all",
      level: "umd",
      kind: "prize",
      status: "listed",
      listed_reason: "Cash prizes for UMD students' art on the 2027 theme, but each category is limited to certain majors, courses or clubs.",
      amount_min: 250,
      amount_max: 2500,
      takes_equity: false,
      summary: "An annual Arts for All and Anwar Sadat Chair competition where UMD students submit visual art, poetry, film or music on the 2027 theme, The American Dream, for cash prizes of $250 to $2,500.",
      url: "https://arts.umd.edu/2027-sadat-arts-justice-and-peace-competition",
      strings_attached: [
        {
          text: "Visual art: only declared Studio Arts or Immersive Media Design majors, or students now taking an Art Department course, may enter.",
          quote: SADAT("Be an undergraduate or graduate student that is a declared Studio Arts or Immersive Media Design major OR currently enrolled in a Department of Arts course."),
        },
        {
          text: "Poetry: only declared English majors, Creative Writing minors, students in an English creative writing class, or Jiménez-Porter Writers' House members may enter.",
          quote: SADAT("Be a declared English major (undergraduate or graduate, including MFAs, MAs and PhDs), a declared Creative Writing minor, be currently enrolled in an English Department creative writing class or a current member of the Jiménez-Porter Writers’ House."),
        },
        {
          text: "Film: only students affiliated with a listed film or video academic program or student club may enter.",
          quote: SADAT("Be an undergraduate or graduate student who has affiliation with one of the academic programs or the recognized student clubs that focus on film and video production."),
        },
        {
          text: "Music composition: only students enrolled in a UMD School of Music degree program may enter.",
          quote: SADAT("Be an undergraduate or graduate student currently enrolled in a degree program in the UMD School of Music"),
        },
        {
          text: "The first-place visual artwork is kept for the Sadat permanent collection.",
          quote: SADAT("Artwork awarded First Place will be kept and added to the Sadat Art for Justice and Peace Permanent Collection."),
        },
        {
          text: "Visual art entrants must deliver the physical artwork to the Herman Maril Gallery in late February 2027.",
          quote: SADAT(
            "Students must transport their artwork to the Herman Maril Gallery in late February 2027 at their scheduled drop-off time to fully complete their submission process.",
          ),
        },
        {
          text: "The top finalists must attend the April 19, 2027 Winners Showcase.",
          quote: SADAT(
            "The top three finalists will be required to attend the Winners Showcase on April 19, 2027 from 5-8 PM at The Clarice Smith Performing Arts Center.",
          ),
        },
      ],
      verified_on: ON,
    },
  ],
  calendar: [
    {
      id: "vital_signs_2026_27_deadline",
      fund_ids: ["vital_signs_mini_grants"],
      kind: "deadline",
      label: "Vital Signs mini-grant proposals due, 11:59 PM ET",
      date: "2026-12-06",
      quote: VITAL("The deadline to submit a project proposal for the 2026-2027 mini-grants is Sunday, December 6, 2026 at 11:59PM ET."),
    },
    {
      id: "sadat_2027_visual_intent_deadline",
      fund_ids: ["sadat_arts_justice_peace"],
      kind: "deadline",
      label: "Sadat visual art only: Intent to Submit Artwork Form due",
      date: "2027-02-05",
      quote: SADAT("Step 1: Students must submit the Intent to Submit Artwork Form by February 5, 2027"),
    },
    {
      id: "sadat_2027_deadline",
      fund_ids: ["sadat_arts_justice_peace"],
      kind: "deadline",
      label: "2027 Sadat competition applications due",
      date: "2027-02-15",
      quote: SADAT("Feb 15, 2027 Deadline to apply"),
    },
  ],
  evidence: [
    {"fund_id":"vital_signs_mini_grants","fields":["amount_min","amount_max"],"quote":{"text":"Five (5) mini-grants of $500-$1,000 USD each will be awarded to individual UMD student artists and UMD student organizations who are creating artistic and creative projects that explore Black life and vitality.","url":"https://theclarice.umd.edu/vital-signs-mini-grants/creative-arts-for-black-lives","page_title":"Vital Signs Mini-Grants: Creative Arts for Black Lives, The Clarice Smith Performing Arts Center","verified_on":"2026-12-05"}},
    {"fund_id":"aadhum_microgrants","fields":["amount_min","amount_max"],"quote":{"text":"African American Digital and Experimental Humanities (AADHum) is excited to offer $500 microgrants to support student creativity at the intersections of Black study, art, and technology.","url":"https://aadhum.umd.edu/programs/microgrants","page_title":"Microgrants, AADHum","verified_on":"2026-12-05"}},
    {"fund_id":"artsamp_student_grants","fields":["amount_max"],"quote":{"text":"Up to $2,000","url":"https://arts.umd.edu/create/opportunities/artsamp-grants","page_title":"ArtsAMP Grants, Arts for All","verified_on":"2026-12-05"}},
    {"fund_id":"sadat_arts_justice_peace","fields":["amount_min"],"quote":{"text":"Honorable Mention Prize of $250","url":"https://arts.umd.edu/2027-sadat-arts-justice-and-peace-competition","page_title":"2027 Sadat Arts for Justice and Peace Competition, Arts for All","verified_on":"2026-12-05"}},
    {"fund_id":"sadat_arts_justice_peace","fields":["amount_max"],"quote":{"text":"1st Place Prize of $2,500","url":"https://arts.umd.edu/2027-sadat-arts-justice-and-peace-competition","page_title":"2027 Sadat Arts for Justice and Peace Competition, Arts for All","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
