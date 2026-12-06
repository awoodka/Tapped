import { page, type Fragment } from "../lib/author.ts";

const ON = "2026-12-05";
const GUIDE = page("https://sologrants.com/guide/solo-grant", "Solo Grant — $100–$1,000 | Solo Grants Guide", ON);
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
      status: "listed",
      listed_reason: "From outside UMD: one person applies with a budget and can get $100 to $1,000 for a build's parts, compute and materials, with no equity.",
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
} satisfies Fragment;
