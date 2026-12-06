import { McpServer } from "@modelcontextprotocol/server";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import type { CostLine } from "../schema/types.ts";
import { plan } from "./engine/plan.ts";
import type { Dataset, Judgment, Team } from "./engine/types.ts";
import { draftOfficeQuestion } from "./tools/office.ts";
import { fundIdEnum, lookupFunds, lookupOutputSchema } from "./tools/lookup.ts";
import { lineText } from "./line-text.ts";
import type { AlsoChecked, PathContent, Proof, WidgetMeta } from "./tool-types.ts";
import { widgetHtml } from "./widget-html.ts";

// ChatGPT keeps a widget's HTML by address, so a new widget needs a new address. The old
// address keeps answering, with the new HTML, for any chat whose tool list still names it.
// tests/widget-uri.test.ts fails when the widget source no longer matches this hash.
export const WIDGET_URI = "ui://tapped/funding-path-v6.html";
export const WIDGET_SOURCE_HASH = "d27ec3643671";
const OLD_WIDGET_URIS = ["ui://tapped/funding-path-v2.html", "ui://tapped/funding-path-v3.html", "ui://tapped/funding-path-v4.html", "ui://tapped/funding-path-v5.html"];

// Which tool ran and how it ended, never what the builder typed: no items, amounts, questions or team facts.
const trace = (tool: string, outcome: string) => console.log(`${new Date().toISOString()} ${tool} ${outcome}`);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface ServerContext {
  ds: Dataset;
  proof: Proof;
  today: () => string;
}

const costSchema = z.object({
  id: z.string().optional().describe("Short id such as c1. Any unique string."),
  item: z.string().describe("What it is, as the cart or user says it, e.g. 'Motor driver boards x4'."),
  amount: z.number().nonnegative().describe("Total cost in USD."),
  category: z.string().nullable().optional().describe("One category id from the list in this tool's description, or null if unsure."),
  vendor: z.string().optional(),
  vendor_country: z.string().nullable().optional().describe("ISO alpha-2 country of the seller, such as US. Fill it when the user names it or the seller is well known, such as Digi-Key or Adafruit (US). null if unsure."),
  bought: z.boolean().nullable().optional().describe("true if already paid for, false if not yet, null if unknown."),
  bought_on: z.string().optional().describe("YYYY-MM-DD, only if already bought."),
  needed_by: z.string().nullable().optional().describe("YYYY-MM-DD the builder needs it by, or null if unknown."),
});

const teamSchema = z
  .record(z.string(), z.union([z.boolean(), z.string(), z.number()]))
  .describe("Team facts keyed by fact id, from the list in this tool's description. Include only facts the user stated in this conversation. Never assume incorporated, international_student or visa_type: leave them out and the builder answers them in the widget.");

type RawCost = z.infer<typeof costSchema>;

function normalizeCosts(ds: Dataset, raw: RawCost[]): CostLine[] {
  const categories = new Set(ds.categories.map((c) => c.id));
  const seen = new Set<string>();
  return raw.map((c, i) => {
    let id = (c.id ?? "").trim() || `c${i + 1}`;
    while (seen.has(id)) id = `${id}_${i + 1}`;
    seen.add(id);
    const country = c.vendor_country?.trim().toUpperCase();
    const line: CostLine = {
      id,
      item: c.item.trim(),
      amount: Math.round(c.amount * 100) / 100,
      category: c.category && categories.has(c.category) ? c.category : null,
      vendor_country: country && /^[A-Z]{2}$/.test(country) ? country : null,
      bought: c.bought ?? null,
      needed_by: c.needed_by && DATE.test(c.needed_by) ? c.needed_by : null,
    };
    if (c.vendor?.trim()) line.vendor = c.vendor.trim();
    if (c.bought_on && DATE.test(c.bought_on)) line.bought_on = c.bought_on;
    return line;
  });
}

function normalizeTeam(ds: Dataset, raw: Team): Team {
  const team: Team = {};
  for (const fact of ds.team_facts) {
    const v = raw[fact.id];
    if (fact.type === "boolean" && typeof v === "boolean") team[fact.id] = v;
    else if (fact.type === "number" && typeof v === "number") team[fact.id] = v;
    else if (fact.type === "enum" && typeof v === "string" && (fact.options ?? []).includes(v)) team[fact.id] = v;
  }
  return team;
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

function widgetMeta(ctx: ServerContext, costs: CostLine[], team: Team, also: Record<string, AlsoChecked[]>): WidgetMeta {
  const { ds } = ctx;
  return {
    costs,
    team,
    categories: ds.categories.map((c) => ({ id: c.id, label: c.label })),
    team_facts: ds.team_facts,
    funds: Object.fromEntries(ds.funds.map((f) => [f.id, { name: f.name, url: f.url, office_id: f.office_id }])),
    offices: Object.fromEntries(ds.offices.map((o) => [o.id, { name: o.name, email: o.email ?? null }])),
    discrepancies: Object.fromEntries(ds.discrepancies.map((d) => [d.id, { topic: d.topic, claims: d.claims }])),
    also_checked: also,
    proof: ctx.proof,
  };
}

function pathText(p: PathContent): string {
  return [
    `Funding path as of ${p.as_of}, decided by Tapped's rules. $${p.total_covered} of $${p.total} covered.`,
    ...p.lines.map(lineText),
    "The widget already shows this to the builder. Reply in one or two sentences. Do not restate the verdicts, totals or a table, and never add or change a verdict. Explain a verdict only from its rule and quote.",
  ].join("\n");
}

export function createMcpServer(ctx: ServerContext): McpServer {
  const { ds } = ctx;
  const server = new McpServer({ name: "Tapped", version: "1.0.0" });
  const categoryList = ds.categories.map((c) => `${c.id} (${c.examples.slice(0, 3).join(", ")})`).join("; ");
  const factList = ds.team_facts.map((f) => `${f.id}: ${f.type}${f.options ? ` ${f.options.join("|")}` : ""}`).join("; ");
  const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

  registerAppTool(
    server,
    "plan_funding",
    {
      title: "Plan funding for project costs",
      description:
        "Use whenever a UMD student shares project costs, a cart screenshot or a budget and wants to know what can pay for them. Pass the costs and team facts as you read them. Tapped's rules decide every verdict and the widget shows each one to the builder with its quote. Never state a verdict yourself. Call it again every time the user shares, repeats or changes costs, even if Tapped already showed a path in this chat. Never write your own plan, table, total or list of next steps." +
        ` Category ids: ${categoryList}. Team fact ids: ${factList}.`,
      inputSchema: z.object({
        costs: z.array(costSchema).min(1).max(20),
        team: teamSchema,
        as_of: z.string().optional().describe("YYYY-MM-DD. Leave out to use today in America/New_York."),
      }),
      annotations: readOnly,
      _meta: {
        ui: { resourceUri: WIDGET_URI },
        "openai/outputTemplate": WIDGET_URI,
        "openai/widgetAccessible": true,
        "openai/toolInvocation/invoking": "Checking the funding rules",
        "openai/toolInvocation/invoked": "Funding path ready",
      },
    },
    async ({ costs, team, as_of }) => {
      const asOf = as_of && DATE.test(as_of) ? as_of : ctx.today();
      const cleanCosts = normalizeCosts(ds, costs);
      const cleanTeam = normalizeTeam(ds, team);
      const out = plan(ds, { costs: cleanCosts, team: cleanTeam, as_of: asOf });
      trace("plan_funding", `${cleanCosts.length} costs`);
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
      const content: PathContent = out.result;
      return {
        content: [{ type: "text", text: pathText(content) }],
        structuredContent: { ...content },
        _meta: { ...widgetMeta(ctx, cleanCosts, cleanTeam, also) },
      };
    },
  );

  server.registerTool(
    "lookup_funds",
    {
      title: "Look up funds",
      description:
        "Use this when the user describes a project idea and asks where to look for funding, asks any question about a UMD, Maryland or federal fund for student builders, or needs to contact a fund's office. Call it with no fund_ids to get the index of every fund, then call it again with the ids that fit to get their full records. Answer only from the returned records, quote them, and give each fact's verified date. If the records don't answer the question or two sources conflict, write a short email to the office listed in the record, quoting the sources, for the user to send. Do not use this to decide whether specific costs are covered; call plan_funding for that. Do not answer these questions from the web or from memory.",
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
      { mimeType: RESOURCE_MIME_TYPE, _meta: { ui: { prefersBorder: true } } },
      async () => (trace("widget", `html served for ${uri}`), {
        contents: [
          {
            uri,
            mimeType: RESOURCE_MIME_TYPE,
            text: await widgetHtml("tapped"),
            _meta: {
              ui: { prefersBorder: true },
              "openai/widgetDescription": "Shows the builder's funding path. Reply in one or two sentences; the widget shows each line, its rule and its quote.",
            },
          },
        ],
      }),
    );
  }

  return server;
}
