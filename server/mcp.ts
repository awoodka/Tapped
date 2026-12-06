import { createHmac, timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/server";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import type { CostLine } from "../schema/types.ts";
import { checkLine, plan, usd } from "./engine/plan.ts";
import type { CheckLineResult, Dataset, Judgment, OutsideOption, Team } from "./engine/types.ts";
import { draftOfficeQuestion } from "./tools/office.ts";
import { askSources } from "./tools/sources.ts";
import type { AlsoChecked, ConfirmContent, PathContent, Proof, WidgetMeta } from "./tool-types.ts";
import { widgetHtml } from "./widget-html.ts";

// ChatGPT keeps a widget's HTML by address, so a new widget needs a new address. The old
// address keeps answering, with the new HTML, for any chat whose tool list still names it.
// tests/widget-uri.test.ts fails when the widget source no longer matches this hash.
export const WIDGET_URI = "ui://tapped/funding-path-v6.html";
export const WIDGET_SOURCE_HASH = "d75c1ed42e01";
const OLD_WIDGET_URIS = ["ui://tapped/funding-path-v2.html", "ui://tapped/funding-path-v3.html", "ui://tapped/funding-path-v4.html", "ui://tapped/funding-path-v5.html"];

// Which tool ran and how it ended, never what the builder typed: no items, amounts, questions or team facts.
const trace = (tool: string, outcome: string) => console.log(`${new Date().toISOString()} ${tool} ${outcome}`);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface ServerContext {
  ds: Dataset;
  proof: Proof;
  today: () => string;
  now: () => number;
  confirmKey: Buffer;
}

// The confirm key travels only in result _meta, which reaches the widget and never the model,
// so a funding path needs the builder's click in the widget. Nothing is stored: the key is signed.
const KEY_TTL_MS = 2 * 60 * 60 * 1000;
const sign = (ctx: ServerContext, issued: string) => createHmac("sha256", ctx.confirmKey).update(issued).digest("base64url");
const issueKey = (ctx: ServerContext) => {
  const issued = String(ctx.now());
  return `${issued}.${sign(ctx, issued)}`;
};

function keyIsValid(ctx: ServerContext, key: string | undefined): boolean {
  const [issued, mac] = (key ?? "").split(".");
  if (!issued || !mac) return false;
  const expected = Buffer.from(sign(ctx, issued));
  const given = Buffer.from(mac);
  const age = ctx.now() - Number(issued);
  return given.length === expected.length && timingSafeEqual(given, expected) && age >= 0 && age <= KEY_TTL_MS;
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
  .describe("Team facts keyed by fact id, from the list in this tool's description. Include only facts the user stated in this conversation. Never assume incorporated, international_student, visa_type or team_size: leave them out and the builder answers them in the widget.");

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
    confirm_token: issueKey(ctx),
  };
}

function amountRange({ amount_min: min, amount_max: max }: Pick<OutsideOption, "amount_min" | "amount_max">): string | null {
  if (min !== null && max !== null) return `${min === max ? usd(min) : `${usd(min)} to ${usd(max)}`} per application`;
  if (max !== null) return `up to ${usd(max)} per application`;
  if (min !== null) return `from ${usd(min)} per application`;
  return null;
}

const outsideList = (options: OutsideOption[]) =>
  options.map((o) => `${o.fund_name}${amountRange(o) ? ` (${amountRange(o)})` : ""}`).join("; ");

const OUTSIDE_TAIL = "from outside UMD, apply personally, not counted in the total";

function pathText(p: PathContent): string {
  const lines = p.lines.map((l) => {
    const text = `${l.item} ($${l.amount}): ${l.verdict}${l.fund_name ? ` (${l.fund_name})` : ""}. ${l.message}`;
    return l.outside.length ? `${text} Also ${OUTSIDE_TAIL}: ${outsideList(l.outside)}.` : text;
  });
  return [
    `Funding path as of ${p.as_of}, decided by Tapped's rules. $${p.total_covered} of $${p.total} covered.`,
    ...lines,
    "Explain these verdicts only from the quoted rules. Do not change or add verdicts.",
  ].join("\n");
}

function checkLineText({ line, outside_umd }: CheckLineResult): string {
  const label = outside_umd ? ` ${line.fund_name} is from outside UMD. You apply to it personally, and no total counts it.` : "";
  const quote = line.quote ? ` Quote: "${line.quote.text}" (${line.quote.url})` : "";
  const options = line.outside.length ? ` Also ${OUTSIDE_TAIL}: ${outsideList(line.outside)}.` : "";
  return `${line.item}: ${line.verdict}.${label} ${line.message}${quote}${options}`;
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
        "Use whenever a UMD student shares project costs, a cart screenshot or a budget and wants to know what can pay for them. Pass the costs and team facts as you read them. Tapped shows them to the builder to confirm, then its rules decide every verdict inside the widget. It never returns verdicts to you, so never state one yourself, and never use check_line to build a plan instead. Call it again every time the user shares, repeats or changes costs, even if Tapped already showed a path in this chat. Never write your own plan, table, total or list of next steps." +
        ` Category ids: ${categoryList}. Team fact ids: ${factList}.`,
      inputSchema: z.object({
        costs: z.array(costSchema).min(1).max(20),
        team: teamSchema,
        as_of: z.string().optional().describe("YYYY-MM-DD. Leave out to use today in America/New_York."),
        confirm_token: z.string().optional().describe("Set only by the Tapped widget after the builder confirms. Never set it yourself."),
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
    async ({ costs, team, as_of, confirm_token }) => {
      const asOf = as_of && DATE.test(as_of) ? as_of : ctx.today();
      const cleanCosts = normalizeCosts(ds, costs);
      const cleanTeam = normalizeTeam(ds, team);
      if (!keyIsValid(ctx, confirm_token)) {
        trace("plan_funding", `confirm stage, ${cleanCosts.length} costs, ${confirm_token ? "key rejected" : "no key"}`);
        const content: ConfirmContent = {
          stage: "confirm",
          as_of: asOf,
          costs: cleanCosts,
          team: cleanTeam,
          missing_team_facts: ds.team_facts.filter((f) => cleanTeam[f.id] === undefined).map((f) => f.id),
        };
        return {
          content: [
            {
              type: "text",
              text: `Showing ${cleanCosts.length} cost lines in Tapped for the builder to check. Reply in one short sentence: ask them to fix anything you misread and press "Looks right, find the path". Do not list, total or tabulate the costs, and give no verdicts or funding advice.`,
            },
          ],
          structuredContent: { ...content },
          _meta: { ...widgetMeta(ctx, cleanCosts, cleanTeam, {}) },
        };
      }
      const out = plan(ds, { costs: cleanCosts, team: cleanTeam, as_of: asOf });
      trace("plan_funding", `path stage, ${cleanCosts.length} costs`);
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
      const content: PathContent = { stage: "path", ...out.result };
      return {
        content: [{ type: "text", text: pathText(content) }],
        structuredContent: { ...content },
        _meta: { ...widgetMeta(ctx, cleanCosts, cleanTeam, also) },
      };
    },
  );

  server.registerTool(
    "check_line",
    {
      title: "Check one cost",
      description:
        "Use only for a quick question about one specific cost when the user has not shared a list of costs, such as 'Can the E-Fund pay for hosting?'. Never use it to build a plan or a total, and call it at most once per message. For two or more costs, call plan_funding so the builder confirms first. Explain only the returned verdict and its quote." +
        ` Category ids: ${categoryList}. Team fact ids: ${factList}. UMD fund ids: ${ds.funds.filter((f) => f.status === "encoded" && f.level === "umd").map((f) => f.id).join(", ")}. Outside UMD fund ids, which a student applies to personally and no total counts: ${ds.funds.filter((f) => f.status === "encoded" && f.level !== "umd").map((f) => f.id).join(", ") || "none"}.`,
      inputSchema: z.object({
        cost: costSchema,
        team: teamSchema.optional(),
        fund_id: z.string().optional().describe("Check against this fund only. Leave out to check every UMD fund and list the outside UMD options beside the verdict."),
        as_of: z.string().optional().describe("YYYY-MM-DD. Leave out to use today."),
      }),
      annotations: readOnly,
    },
    async ({ cost, team, fund_id, as_of }) => {
      const asOf = as_of && DATE.test(as_of) ? as_of : ctx.today();
      if (fund_id && !ds.funds.some((f) => f.id === fund_id && f.status === "encoded")) {
        return { isError: true, content: [{ type: "text", text: `"${fund_id}" is not an encoded fund. Encoded funds: ${ds.funds.filter((f) => f.status === "encoded").map((f) => f.id).join(", ")}.` }] };
      }
      const [clean] = normalizeCosts(ds, [cost]);
      const out = checkLine(ds, { cost: clean, team: normalizeTeam(ds, team ?? {}), as_of: asOf, fund_id });
      trace("check_line", fund_id ? "one fund" : "all funds");
      const fundName = new Map(ds.funds.map((f) => [f.id, f.name]));
      const structured = {
        as_of: asOf,
        line: out.line,
        outside_umd: out.outside_umd,
        checked: out.judgments.map((j) => ({ fund_id: j.fund_id, fund_name: fundName.get(j.fund_id) ?? j.fund_id, verdict: j.verdict, message: judgmentMessage(ds, j) })),
      };
      return {
        content: [{ type: "text", text: checkLineText(out) }],
        structuredContent: structured,
      };
    },
  );

  server.registerTool(
    "ask_sources",
    {
      title: "Ask Tapped's sources",
      description:
        "Use for any factual question about UMD, Maryland or federal funding for student builders. Answer only from the returned entries and show their quotes. If found is false, say this is not in Tapped's data and offer ask_office. Do not browse the web or use prior knowledge for these facts. Never use it to decide whether a cost is covered or to build a plan: for costs, call plan_funding.",
      inputSchema: z.object({
        question: z.string().min(2),
        fund_id: z.string().optional().describe("Limit the search to one fund id."),
      }),
      annotations: readOnly,
    },
    async ({ question, fund_id }) => {
      const answer = askSources(ds, question, fund_id);
      trace("ask_sources", `found ${answer.found}`);
      const text = answer.found
        ? answer.entries.map((e) => `${e.title}: ${e.text}${e.quotes[0] ? ` Quote: "${e.quotes[0].text}" (${e.quotes[0].url})` : ""}`).join("\n")
        : "Not in Tapped's data. Offer to draft a question to the office with ask_office.";
      return { content: [{ type: "text", text }], structuredContent: { ...answer } };
    },
  );

  server.registerTool(
    "ask_office",
    {
      title: "Draft a question to a fund office",
      description:
        "Use to draft a question to the office that runs a fund when Tapped's answer is unknown, two sources conflict, or the user asks who to contact. Show the draft for the user to copy; nothing is sent.",
      inputSchema: z.object({
        fund_id: z.string().optional(),
        office_id: z.string().optional(),
        topic: z.string().min(2).describe("What to ask about, in a few words."),
        discrepancy_id: z.string().optional(),
        context: z.string().optional().describe("The builder's plan in one or two sentences."),
      }),
      annotations: readOnly,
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
              "openai/widgetDescription": "Shows the builder's costs to confirm, then their funding path. Reply in one or two sentences; the widget shows each line, its rule and its quote.",
            },
          },
        ],
      }),
    );
  }

  return server;
}
