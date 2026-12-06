import { costLine, page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const RESOURCES = page(
  "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving",
  "Dingman-Lamone Center Resources & Giving | Robert H. Smith School of Business",
  ON,
);
const AS_OF = "2026-12-05";

export default {
  offices: [
    { id: "dingman", name: "Dingman-Lamone Center for Entrepreneurship", email: "rhsmith-dingman@umd.edu", url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center", fund_ids: ["dingman_efund"] },
  ],
  funds: [
    {
      id: "dingman_efund",
      name: "Dingman E-Fund",
      office_id: "dingman",
      level: "umd",
      kind: "grant",
      status: "encoded",
      amount_min: 250,
      amount_max: 1000,
      takes_equity: false,
      summary: "Ad-hoc, non-dilutive seed grants of $250 to $1,000 from the Dingman-Lamone Center for University of Maryland startups.",
      url: "https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving",
      strings_attached: [
        { text: "No equity. The Center only asks you to think of it when you take your company public.", quote: RESOURCES("This funding is given in the form of non-dilutive grants. All we ask is that you think of us when you take your company public.") },
        { text: "Can be stacked with Fearless Founders grants.", quote: RESOURCES("This funding can be in addition to any grants received through Fearless Founders funding.") },
      ],
      verified_on: ON,
    },
  ],
  rules: [
    {
      id: "efund_covers_listed_uses",
      fund_id: "dingman_efund",
      effect: "covers",
      condition: { type: "category_in", categories: ["equipment", "computer_device", "data_device", "hosting_cloud", "prototyping_fabrication", "three_d_printing", "incorporation_legal"] },
      message: "Dingman E-Fund names this use: equipment, website hosting, rapid prototyping or incorporation fees.",
      confidence: "confirmed",
      quote: RESOURCES(
        "Funding typically goes towards equipment purchases, website hosting, rapid prototyping, incorporation fees or any other costs that you see a barrier to getting an idea to market.",
      ),
    },
    {
      id: "efund_startups_only",
      fund_id: "dingman_efund",
      effect: "requires",
      condition: { type: "team_fact", fact: "startup", equals: true },
      message: "The E-Fund is seed money for UMD startups, not for club or class projects.",
      fix: "If this is a club cost, ask SGA or your department instead.",
      confidence: "confirmed",
      quote: RESOURCES(
        "Through generous gifts from Carly Fiorina and Kevin Plank, the Dingman Center has the ability to provide ad-hoc seed funding for University of Maryland startups.",
      ),
    },
  ],
  cases: [
    { id: "efund_hosting", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud", vendor: "Vercel" }), team: { startup: true }, expected: "pass" },
    { id: "efund_equipment", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Oscilloscope", { amount: 400, category: "equipment" }), team: { startup: true }, expected: "pass" },
    { id: "efund_incorporation", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Maryland LLC filing fee", { amount: 100, category: "incorporation_legal" }), team: { startup: true }, expected: "pass" },
    { id: "efund_parts_not_named", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Sensors and enclosure"), team: { startup: true }, expected: "unknown" },
    { id: "efund_travel_not_named", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Summer in SF", { amount: 2400, category: "travel" }), team: { startup: true }, expected: "unknown" },
    { id: "efund_no_category", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Something from a receipt", { category: null }), team: { startup: true }, expected: "unknown" },
    { id: "efund_3d_printing", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "3D-printed cases", { amount: 60, category: "three_d_printing" }), team: { startup: true }, expected: "pass" },
    { id: "efund_laptop", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Laptop for the demo booth", { amount: 900, category: "computer_device" }), team: { startup: true }, expected: "pass" },
    { id: "efund_startup_yes", rule_id: "efund_startups_only", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud" }), team: { startup: true }, expected: "pass" },
    { id: "efund_startup_club", rule_id: "efund_startups_only", as_of: AS_OF, cost: costLine("c1", "Polycarbonate sheet, 12x12", { amount: 30, category: "prototyping_fabrication" }), team: { startup: false, club_route: true }, expected: "fail" },
    { id: "efund_startup_unanswered", rule_id: "efund_startups_only", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud" }), team: {}, expected: "unknown" },
    { id: "efund_raspberry_pi", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Raspberry Pi 5", { amount: 80, category: "data_device" }), team: { startup: true }, expected: "pass" },
  ],
  evidence: [
    {"fund_id":"dingman_efund","fields":["amount_min","amount_max"],"quote":{"text":"Grants range from $250-$1000.","url":"https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving","page_title":"Dingman-Lamone Center Resources & Giving | Robert H. Smith School of Business","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
