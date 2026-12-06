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
      condition: { type: "category_in", categories: ["equipment", "hosting_cloud", "prototyping_fabrication", "incorporation_legal"] },
      message: "Dingman E-Fund names this use: equipment, website hosting, rapid prototyping or incorporation fees.",
      confidence: "confirmed",
      quote: RESOURCES(
        "Funding typically goes towards equipment purchases, website hosting, rapid prototyping, incorporation fees or any other costs that you see a barrier to getting an idea to market.",
      ),
    },
  ],
  cases: [
    { id: "efund_hosting", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud", vendor: "Vercel" }), team: {}, expected: "pass" },
    { id: "efund_equipment", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Oscilloscope", { amount: 400, category: "equipment" }), team: {}, expected: "pass" },
    { id: "efund_incorporation", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Maryland LLC filing fee", { amount: 100, category: "incorporation_legal" }), team: {}, expected: "pass" },
    { id: "efund_parts_not_named", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Sensors and enclosure"), team: {}, expected: "unknown" },
    { id: "efund_travel_not_named", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Summer in SF", { amount: 2400, category: "travel" }), team: {}, expected: "unknown" },
    { id: "efund_no_category", rule_id: "efund_covers_listed_uses", as_of: AS_OF, cost: costLine("c1", "Something from a receipt", { category: null }), team: {}, expected: "unknown" },
  ],
  evidence: [
    {"fund_id":"dingman_efund","fields":["amount_min","amount_max"],"quote":{"text":"Grants range from $250-$1000.","url":"https://www.rhsmith.umd.edu/centers-initiatives/dingman-lamone-center/resources-giving","page_title":"Dingman-Lamone Center Resources & Giving | Robert H. Smith School of Business","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
