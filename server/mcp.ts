import { McpServer } from "@modelcontextprotocol/server";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import type { CostLine, TeamFact } from "../schema/types.ts";
import { checkListings, plan } from "./engine/plan.ts";
import type { Dataset, Judgment, Team } from "./engine/types.ts";
import { draftOfficeQuestion } from "./tools/office.ts";
import { fundIdEnum, lookupFunds, lookupOutputSchema } from "./tools/lookup.ts";
import { asStated, assumeDefaults, normalizeCosts, normalizeListings, normalizeTeam, pathOutputSchema, planInputSchema, usedTeamFacts } from "./tools/plan-funding.ts";
import { freeText, lineText, listingText, outsideText } from "./line-text.ts";
import type { AlsoChecked, PathContent, Proof, WidgetMeta } from "./tool-types.ts";
import { widgetHtml } from "./widget-html.ts";

// ChatGPT keeps a widget's HTML by address, so a new widget needs a new address. The old
// address keeps answering, with the new HTML, for any chat whose tool list still names it.
// tests/widget-uri.test.ts fails when the widget source no longer matches this hash.
// The card loads map tiles for a campus service's location, and nothing else from outside.
const MAP_TILES = "https://tile.openstreetmap.org";
const WIDGET_UI = { prefersBorder: true, csp: { resourceDomains: [MAP_TILES] } };

export const WIDGET_URI = "ui://tapped/funding-path-v19.html";
export const WIDGET_SOURCE_HASH = "2edede5193bc";
const OLD_WIDGET_URIS = ["ui://tapped/funding-path-v2.html", "ui://tapped/funding-path-v3.html", "ui://tapped/funding-path-v4.html", "ui://tapped/funding-path-v5.html", "ui://tapped/funding-path-v6.html", "ui://tapped/funding-path-v7.html", "ui://tapped/funding-path-v8.html", "ui://tapped/funding-path-v9.html", "ui://tapped/funding-path-v10.html", "ui://tapped/funding-path-v11.html", "ui://tapped/funding-path-v12.html", "ui://tapped/funding-path-v13.html", "ui://tapped/funding-path-v14.html", "ui://tapped/funding-path-v15.html", "ui://tapped/funding-path-v16.html", "ui://tapped/funding-path-v17.html", "ui://tapped/funding-path-v18.html"];

// Which tool ran and how it ended, never what the builder typed: no items, amounts, questions or team facts.
const trace = (tool: string, outcome: string) => console.log(`${new Date().toISOString()} ${tool} ${outcome}`);

export interface ServerContext {
  ds: Dataset;
  proof: Proof;
  today: () => string;
}

const ALSO_LABEL: Record<Judgment["reason"], string> = {
  covered: "covers it",
  rule: "rules it out",
  no_window: "no open window",
  over_cap: "over its cap",
  not_combined: "can't be combined",
  conflicting: "sources disagree",
  stale: "source can't be re-checked",
  missing_input: "needs an answer",
  no_rule: "no rule for this",
};

function judgmentMessage(ds: Dataset, j: Judgment): string {
  switch (j.reason) {
    case "covered":
    case "rule":
    case "not_combined":
    case "conflicting":
    case "stale":
      return j.rule.message;
    case "no_window":
      return "No open window before you need it.";
    case "over_cap":
      return `Over its $${j.cap} cap.`;
    case "missing_input":
      return `Missing: ${j.missing.map((m) => ds.team_facts.find((f) => f.id === m)?.label ?? m).join(", ")}.`;
    case "no_rule":
      return "No encoded rule covers this cost yet.";
  }
}

function widgetMeta(ctx: ServerContext, teamFacts: TeamFact[], costs: CostLine[], team: Team, also: Record<string, AlsoChecked[]>): WidgetMeta {
  const { ds } = ctx;
  return {
    costs,
    team,
    categories: ds.categories.map((c) => ({ id: c.id, label: c.label })),
    team_facts: teamFacts,
    funds: Object.fromEntries(ds.funds.map((f) => [f.id, { name: f.name, url: f.url, office_id: f.office_id }])),
    offices: Object.fromEntries(ds.offices.map((o) => [o.id, { name: o.name, email: o.email ?? null }])),
    discrepancies: Object.fromEntries(ds.discrepancies.map((d) => [d.id, { topic: d.topic, claims: d.claims }])),
    also_checked: also,
    proof: ctx.proof,
  };
}

// Tapped judges only its encoded funds, so "what should we use for the rest" is answered from the other funds' quoted records.
function restText(p: PathContent): string {
  const rest = p.lines.filter((l) => l.verdict !== "pass" && l.free_on_campus.length === 0);
  if (!rest.length) return "";
  return `No fund Tapped judges pays ${rest.map((l) => `[${l.cost_id}]`).join(", ")}. Tapped also lists ${p.not_encoded_count} funds it does not judge. If the user asked what else could pay, call lookup_funds now for the index. Shortlist up to five funds whose name or summary fits what the project is for or the good it does, such as sustainability, health or education, not only its technology or parts, and call lookup_funds again with their ids. Then name at most two whose full records fit this team and these costs. Quote each record, give its verified date and any timing in it, and say Tapped has not judged it.`;
}

function defaultedText(p: PathContent): string {
  const which = (ids: string[]) => (ids.length === p.lines.length ? "every item" : ids.map((id) => `[${id}]`).join(", "));
  const parts = [
    ...(p.defaulted.bought.length ? [`not bought yet (${which(p.defaulted.bought)})`] : []),
    ...(p.defaulted.vendor_country.length ? [`sold by a seller in the US (${which(p.defaulted.vendor_country)})`] : []),
  ];
  return parts.length
    ? `The user did not say, so Tapped assumed: ${parts.join("; ")}. The widget shows these under Assumed. Say so in one sentence, and that the user can change them in the widget or tell you.`
    : "";
}

function pathText(p: PathContent): string {
  return [
    `Funding path as of ${p.as_of}, decided by Tapped's rules. $${p.total_covered} of $${p.total} covered.`,
    outsideText(p),
    freeText(p),
    ...p.lines.map(lineText),
    defaultedText(p),
    ...(p.added.length ? [`You added ${p.added.map((id) => `[${id}]`).join(", ")} to complete the project. The widget marks them Added by ChatGPT; say in your reply which parts you added.`] : []),
    restText(p),
    ...(p.listings.length ? [...p.listings.map(listingText), "The builder sees these listings, with links, in the widget's full screen view. Do not list them again."] : []),
    ...(p.ignored.length ? [`Tapped left out: ${p.ignored.join("; ")}. Say so in one short clause.`] : []),
    "The widget already shows this to the builder. Reply in one or two sentences, plus any funds from lookup_funds. Do not restate the verdicts, totals or a table, and never add or change a verdict. Explain a verdict only from its rule and quote.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function createMcpServer(ctx: ServerContext): McpServer {
  const { ds } = ctx;
  const server = new McpServer(
    { name: "Tapped", version: "2.0.0" },
    {
      instructions:
        "Tapped answers funding questions for UMD student builders from quoted, dated sources. Things to buy, including ones you are finding or pricing for the user -> plan_funding (widget). Anything else about funds, including an idea or an office email -> lookup_funds. Things to buy and what else could pay for the rest -> plan_funding, then lookup_funds. Never state a funding verdict yourself.",
    },
  );
  const teamFacts = usedTeamFacts(ds);
  const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

  registerAppTool(
    server,
    "plan_funding",
    {
      title: "Plan funding for project costs",
      description:
        "Use this whenever a UMD student has things to buy and asks whether UMD can pay or what to do before buying: a cart, a screenshot, a parts list, one item, or a budget they want to plan within. If they ask you to find or price the items first, find them, then call this with the items and prices you found, and the store listings you compared in listings, before you answer the funding question; never say which fund pays from the web. Pass each cost as the user gave it or as you found it, and only team facts the user stated. When the user describes a project they are building, or asks for a plan, a budget or what they need, plan the whole project: also add each part it needs that the user did not list, marked added, and price it as you would the rest. The widget shows each cost's verdict, decided by Tapped's rules with the quote, and the builder can edit any line there. Call it again whenever the user shares, repeats or changes costs. Do not use this for questions about a fund or for contacting an office; call lookup_funds. After it returns, reply in one or two sentences. Never state a verdict, total, table or next step yourself. If the user also asked what else could pay, follow the result's instruction to call lookup_funds.",
      inputSchema: planInputSchema(ds),
      outputSchema: pathOutputSchema,
      annotations: readOnly,
      _meta: {
        ui: { resourceUri: WIDGET_URI },
        "openai/outputTemplate": WIDGET_URI,
        "openai/widgetAccessible": true,
        "openai/toolInvocation/invoking": "Checking the funding rules",
        "openai/toolInvocation/invoked": "Funding path ready",
      },
    },
    async ({ costs, listings, team, as_of, include_outside }) => {
      const cleanCosts = normalizeCosts(costs, ctx.today());
      const cleanListings = normalizeListings(listings, cleanCosts.value);
      const cleanTeam = normalizeTeam(teamFacts, team);
      const assumed = assumeDefaults(cleanCosts.value, costs);
      const input = { costs: assumed.costs, team: cleanTeam.value, as_of: as_of ?? ctx.today(), include_outside: include_outside === true };
      const out = plan(ds, input);
      trace("plan_funding", `${cleanCosts.value.length} costs`);
      const fundName = new Map(ds.funds.map((f) => [f.id, f.name]));
      const also: Record<string, AlsoChecked[]> = {};
      for (const line of out.result.lines) {
        also[line.cost_id] = (out.judgments[line.cost_id] ?? [])
          .filter((j) => j.fund_id !== line.fund_id)
          .map((j) => ({
            fund_name: fundName.get(j.fund_id) ?? j.fund_id,
            verdict: j.verdict,
            label: ALSO_LABEL[j.reason],
            message: judgmentMessage(ds, j),
          }));
      }
      const content: PathContent = {
        ...out.result,
        listings: checkListings(ds, input, cleanListings.value.map((l) => ({ ...l, seller_country: l.seller_country ?? "US" }))),
        added: cleanCosts.value.filter((_, i) => costs[i].added === true).map((c) => c.id),
        defaulted: assumed.defaulted,
        ignored: [...cleanCosts.ignored, ...cleanListings.ignored, ...cleanTeam.ignored],
      };
      return {
        content: [{ type: "text", text: pathText(content) }],
        structuredContent: { ...content },
        _meta: { ...widgetMeta(ctx, teamFacts, asStated(cleanCosts.value, costs), cleanTeam.value, also) },
      };
    },
  );

  server.registerTool(
    "lookup_funds",
    {
      title: "Look up funds",
      description:
        "Use this when the user describes a project idea and asks where to look for funding, including for costs plan_funding left unpaid, asks any question about a UMD, Maryland or federal fund for student builders, or needs to contact a fund's office. Call it with no fund_ids to get the index of every fund, then call it again with the ids that fit to get their full records. Answer only from the returned records, quote them, and give each fact's verified date. If the records don't answer the question or two sources conflict, write a short email to the office listed in the record, quoting the sources, for the user to send. Do not use this to decide whether specific costs are covered; call plan_funding for that. Do not answer these questions from the web or from memory.",
      inputSchema: z.object({
        fund_ids: z.array(fundIdEnum(ds)).max(5).optional().describe("Fund ids from the index, at most 5. Leave out to get the index of every fund."),
      }),
      outputSchema: lookupOutputSchema,
      annotations: readOnly,
    },
    async ({ fund_ids }) => {
      const { text, data } = lookupFunds(ds, fund_ids);
      trace("lookup_funds", data.mode === "index" ? "index" : `${data.records.length} records`);
      return { content: [{ type: "text", text }], structuredContent: { ...data } };
    },
  );

  registerAppTool(
    server,
    "ask_office",
    {
      title: "Draft a question to a fund office",
      description: "Widget only. Drafts a question to a fund's office for a grey line.",
      inputSchema: z.object({
        fund_id: z.string().optional(),
        office_id: z.string().optional(),
        topic: z.string().min(2).describe("What to ask about, in a few words."),
        discrepancy_id: z.string().optional(),
        context: z.string().optional().describe("The builder's plan in one or two sentences."),
      }),
      annotations: readOnly,
      _meta: { ui: { visibility: ["app"] }, "openai/widgetAccessible": true },
    },
    async (input) => {
      try {
        const draft = draftOfficeQuestion(ds, input);
        trace("ask_office", "drafted");
        return {
          content: [{ type: "text", text: `To: ${draft.to ?? `${draft.office_name} (no email on file)`}\nSubject: ${draft.subject}\n\n${draft.body}` }],
          structuredContent: { ...draft },
        };
      } catch (error) {
        return { isError: true, content: [{ type: "text", text: error instanceof Error ? error.message : String(error) }] };
      }
    },
  );

  for (const uri of [WIDGET_URI, ...OLD_WIDGET_URIS]) {
    registerAppResource(
      server,
      uri === WIDGET_URI ? "Tapped funding path" : `Tapped funding path (${uri})`,
      uri,
      { mimeType: RESOURCE_MIME_TYPE, _meta: { ui: WIDGET_UI } },
      async () => (trace("widget", `html served for ${uri}`), {
        contents: [
          {
            uri,
            mimeType: RESOURCE_MIME_TYPE,
            text: await widgetHtml("tapped"),
            _meta: {
              ui: WIDGET_UI,
              "openai/widgetCSP": { connect_domains: [], resource_domains: [MAP_TILES] },
              "openai/widgetDescription": "Shows the builder's funding path, decided by Tapped's rules. Reply in one or two sentences; the widget shows each line, its rule and its quote. Never state, add or change a verdict or total; for a grey line, point to its question or drafted office email.",
            },
          },
        ],
      }),
    );
  }

  return server;
}
