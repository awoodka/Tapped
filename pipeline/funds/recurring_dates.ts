import { page, type Fragment } from "../lib/author.ts";

const CHECKED = "2026-12-06";
const SUSTAINABILITY_GRANTS = page("https://sustainability.umd.edu/about/grants", "Sustainability Fund Grant | SustainableUMD", CHECKED);
const HONORS_GRANTS = page("https://honors.umd.edu/current-students/grants-awards/", "Grants & Awards - University of Maryland Honors College", CHECKED);
const BSOS_EXPERIENCE = page("https://bsos.umd.edu/undergraduate/bsos-undergraduate-experience-funds", "BSOS Undergraduate Experience Funds, BSOS", CHECKED);
const FULBRIGHT_UMD = page("https://scholarships.umd.edu/fulbright-us-student-program", "Fulbright US Student Program | UMD National Scholarships Office", CHECKED);
const GOLDWATER = page("https://goldwaterscholarship.gov/", "Barry Goldwater Scholarship & Excellence in Education Foundation", CHECKED);

const SUSTAINABILITY_SENTENCE = SUSTAINABILITY_GRANTS("There are two deadlines for applying to the Sustainability Fund each academic year: October 15th (priority deadline) and January 15th (final deadline).");
const BSOS_SENTENCE = BSOS_EXPERIENCE("Students may apply for Student Experience Awards on a rolling basis, however, the majority of awards will be considered and awarded during the following periods: during the Fall semester, applications will be reviewed after September 15 and October 15. For Spring semester awards, applications will be reviewed after January 15 and February 15. For Summer experience applications, please submit your application by April 15 for consideration.");

const NO_SIGNAL = null;

const fragment: Fragment = {
  recurring: [
    {
      id: "honors_research_grant_fall_deadline",
      fund_ids: ["honors_research_grant"],
      kind: "deadline",
      label: "Honors Research Grant fall application deadline",
      recurs: { month: 10, day: 1 },
      quote: HONORS_GRANTS("Application Deadlines: October 1 (Fall) February 26 (Spring)"),
      page_updated: { on: "2026-11-02", how: "article:modified_time and JSON-LD dateModified, 2026-11-02T19:34:08+00:00" },
      checked_on: CHECKED,
    },
    { id: "sustainability_priority_deadline", fund_ids: ["umd_sustainability_fund"], kind: "deadline", label: "University Sustainability Fund priority deadline", recurs: { month: 10, day: 15 }, quote: SUSTAINABILITY_SENTENCE, page_updated: NO_SIGNAL, checked_on: CHECKED },
    { id: "sustainability_final_deadline", fund_ids: ["umd_sustainability_fund"], kind: "deadline", label: "University Sustainability Fund final deadline", recurs: { month: 1, day: 15 }, quote: SUSTAINABILITY_SENTENCE, page_updated: NO_SIGNAL, checked_on: CHECKED },
    { id: "bsos_experience_fall_review_1", fund_ids: ["bsos_experience_funds"], kind: "deadline", label: "BSOS Experience Funds fall applications are reviewed after this date", recurs: { month: 9, day: 15 }, quote: BSOS_SENTENCE, page_updated: NO_SIGNAL, checked_on: CHECKED },
    { id: "bsos_experience_fall_review_2", fund_ids: ["bsos_experience_funds"], kind: "deadline", label: "BSOS Experience Funds second fall review", recurs: { month: 10, day: 15 }, quote: BSOS_SENTENCE, page_updated: NO_SIGNAL, checked_on: CHECKED },
    { id: "bsos_experience_spring_review_1", fund_ids: ["bsos_experience_funds"], kind: "deadline", label: "BSOS Experience Funds spring applications are reviewed after this date", recurs: { month: 1, day: 15 }, quote: BSOS_SENTENCE, page_updated: NO_SIGNAL, checked_on: CHECKED },
    { id: "bsos_experience_spring_review_2", fund_ids: ["bsos_experience_funds"], kind: "deadline", label: "BSOS Experience Funds second spring review", recurs: { month: 2, day: 15 }, quote: BSOS_SENTENCE, page_updated: NO_SIGNAL, checked_on: CHECKED },
    { id: "bsos_experience_summer_deadline", fund_ids: ["bsos_experience_funds"], kind: "deadline", label: "BSOS Experience Funds summer experience applications due", recurs: { month: 4, day: 15 }, quote: BSOS_SENTENCE, page_updated: NO_SIGNAL, checked_on: CHECKED },
    {
      id: "fulbright_umd_campus_deadline",
      fund_ids: ["fulbright_us_student"],
      kind: "deadline",
      label: "Fulbright UMD campus deadline, including the three letters of recommendation",
      recurs: { month: 9, day: 1 },
      quote: FULBRIGHT_UMD("UMCP Campus Deadline: September 1 – All University of Maryland applicants (currently enrolled students and alumni) for the Fulbright competition should submit their complete applications on-line by this date. This includes the three letters of recommendation."),
      page_updated: NO_SIGNAL,
      checked_on: CHECKED,
    },
    { id: "goldwater_application_opens", fund_ids: ["goldwater_scholarship"], kind: "window_opens", label: "Goldwater Scholarship application opens", recurs: { month: 9, weekday: 2, nth: 1 }, quote: GOLDWATER("Application opens First Tuesday in September"), page_updated: NO_SIGNAL, checked_on: CHECKED },
    { id: "goldwater_nomination_deadline", fund_ids: ["goldwater_scholarship"], kind: "deadline", label: "Goldwater Scholarship nomination deadline, 5:00 p.m. Central Time", recurs: { month: 1, weekday: 5, nth: "last" }, quote: GOLDWATER("Nomination deadline Last Friday in January · 5:00 p.m. Central Time"), page_updated: NO_SIGNAL, checked_on: CHECKED },
  ],
};

export default fragment;
