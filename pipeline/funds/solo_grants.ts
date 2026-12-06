import { costLine, page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const GUIDE = page("https://sologrants.com/guide/solo-grant", "Solo Grant — $100–$1,000 | Solo Grants Guide", ON);
const AS_OF = "2026-12-05";
const HOME = page("https://sologrants.com/", "Solo Grants — Microgrants for solo builders", ON);

export default {
  offices: [
    { id: "solo_founders", name: "Solo Grants, a Solo Founders program", email: "kai@solofounders.com", url: "https://sologrants.com/", fund_ids: ["solo_grants"] },
  ],
  funds: [
    {
      id: "solo_grants",
      name: "Solo Grant",
      office_id: "solo_founders",
      level: "external",
      kind: "grant",
      status: "encoded",
      amount_min: 100,
      amount_max: 1000,
      takes_equity: false,
      summary: "A Solo Founders microgrant of $100 to $1,000 that one person applies for, to buy the parts, compute and materials for a build.",
      url: "https://sologrants.com/guide/solo-grant",
      payout: {
        method: "Wire transfer",
        prerequisites: [],
        quote: GUIDE("on average, about ten days from application to funded; money wired the same week we say yes."),
      },
      strings_attached: [
        { text: "No equity, no repayment and no reporting.", quote: HOME("We take no equity, have no ownership, and we don’t have any rights to invest in whatever you might build in the future. There’s no accelerator to join, no reporting, no board seat, no repayment.") },
        { text: "You apply with a budget of what the money will buy.", quote: HOME("You tell us the number by sending a budget, a short list of what the money buys: parts, compute, PCBs, materials, whatever it is.") },
        { text: "It weighs need: work status, dependents and income.", quote: HOME("We take real life into account: work status, dependents, what you have coming in.") },
        { text: "For one person's build, whether hardware, software, research or a creative project.", quote: HOME("One person building a real thing. Hardware, software, research, a creative project, it doesn’t matter, and it doesn’t have to become a business.") },
      ],
      verified_on: ON,
    },
  ],
  rules: [
    {
      id: "solo_covers_build_costs",
      fund_id: "solo_grants",
      effect: "covers",
      condition: { type: "category_in", categories: ["hardware_parts", "hazardous_material", "prototyping_fabrication", "three_d_printing"] },
      message: "Solo Grant names this use: parts, PCBs and materials for a build.",
      confidence: "confirmed",
      quote: HOME("Whatever moves the build forward. Parts, compute, PCBs, materials, reagents, or the one tool that finally finishes the prototype."),
    },
    {
      id: "solo_excludes_pay",
      fund_id: "solo_grants",
      effect: "excludes",
      condition: { type: "category_in", categories: ["living_stipend"] },
      message: "Solo Grant does not pay salaries or runway: parts, not payroll.",
      fix: "Put the parts, compute or materials for the build on your Solo Grant budget instead.",
      confidence: "confirmed",
      quote: GUIDE('Not salaries, runway, pitch decks, a nicer logo, conference travel, or "market research." Parts, not payroll.'),
    },
  ],
  cases: [
    { id: "solo_parts", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "Sensors and enclosure"), team: {}, expected: "pass" },
    { id: "solo_lipo_battery", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "4S LiPo battery", { amount: 60, category: "hazardous_material" }), team: {}, expected: "pass" },
    { id: "solo_3d_printed_cases", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "3D-printed cases", { amount: 60, category: "three_d_printing" }), team: {}, expected: "pass" },
    { id: "solo_pcb_run", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "PCB board run", { amount: 140, category: "prototyping_fabrication" }), team: {}, expected: "pass" },
    { id: "solo_hosting_not_named", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "Hosting, 6 months", { amount: 360, category: "hosting_cloud" }), team: {}, expected: "unknown" },
    { id: "solo_laptop_not_named", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "Laptop", { amount: 900, category: "equipment" }), team: {}, expected: "unknown" },
    { id: "solo_travel_not_named", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "Summer in SF", { amount: 2400, category: "travel" }), team: {}, expected: "unknown" },
    { id: "solo_no_category", rule_id: "solo_covers_build_costs", as_of: AS_OF, cost: costLine("c1", "Something from a receipt", { category: null }), team: {}, expected: "unknown" },
    { id: "solo_stipend", rule_id: "solo_excludes_pay", as_of: AS_OF, cost: costLine("c1", "Paying myself for the summer", { amount: 1000, category: "living_stipend" }), team: {}, expected: "fail" },
    { id: "solo_subscription_not_named", rule_id: "solo_excludes_pay", as_of: AS_OF, cost: costLine("c1", "Figma seat", { amount: 15, category: "software_subscription" }), team: {}, expected: "unknown" },
  ],
  evidence: [
    {"fund_id":"solo_grants","fields":["amount_min","amount_max"],"quote":{"text":"We cut a belief check — $100 to $1,000 — for the parts, compute, and materials that turn a passion project into the first version that works.","url":"https://sologrants.com/guide/solo-grant","page_title":"Solo Grant — $100–$1,000 | Solo Grants Guide","verified_on":"2026-12-05"}},
  ],
} satisfies Fragment;
