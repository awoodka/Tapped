import { App } from "@modelcontextprotocol/ext-apps";
import type { CostLine } from "../schema/types.ts";
import type { PlanLine, Team } from "../server/engine/types.ts";
import type { ConfirmContent, OfficeDraft, PathContent, WidgetMeta } from "../server/tool-types.ts";

type Draft = { costs: CostLine[]; team: Team; as_of: string };
type Question = { status: "loading" } | { status: "ready"; draft: OfficeDraft } | { status: "error"; message: string };
type State =
  | { kind: "loading" }
  | { kind: "confirm"; draft: Draft; meta: WidgetMeta; busy: boolean; error: string | null }
  | {
      kind: "path";
      draft: Draft;
      meta: WidgetMeta;
      plan: PathContent;
      busy: boolean;
      error: string | null;
      questions: Record<string, Question>;
    };

type ToolResult = { structuredContent?: Record<string, unknown>; _meta?: Record<string, unknown>; isError?: boolean; content?: unknown };

const root = document.getElementById("root")!;
const preview = (window as unknown as { __TAPPED_PREVIEW__?: ToolResult }).__TAPPED_PREVIEW__;
let state: State = { kind: "loading" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const fmtDate = (d: string | null | undefined) => {
  if (!d) return "";
  const [y, m, day] = d.split("-").map(Number);
  return `${MONTHS[m - 1]} ${day}, ${y}`;
};
const shortDate = (d: string) => fmtDate(d).replace(/, \d{4}$/, "");

function addMonths(date: string, delta: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

function set(next: State) {
  state = next;
  render();
}

function fromResult(result: ToolResult, fallback?: Draft): State {
  const sc = result.structuredContent as (ConfirmContent | PathContent | undefined);
  const meta = result._meta as WidgetMeta | undefined;
  if (result.isError || !sc || !meta) {
    const text = Array.isArray(result.content) ? result.content.map((c: { text?: string }) => c.text ?? "").join(" ") : "";
    if (state.kind === "confirm" || state.kind === "path") return { ...state, busy: false, error: text || "Tapped could not read that result." };
    return { kind: "loading" };
  }
  const draft: Draft = { costs: structuredClone(meta.costs), team: { ...meta.team }, as_of: sc.as_of };
  if (sc.stage === "confirm") return { kind: "confirm", draft, meta, busy: false, error: null };
  return { kind: "path", draft: fallback ? { ...fallback, as_of: sc.as_of } : draft, meta, plan: sc, busy: false, error: null, questions: {} };
}

// A blank field the builder should fill. A bought item needs no need-by date: request 4 decides it without one.
function fieldMissing(c: CostLine, field: string | undefined): boolean {
  switch (field) {
    case "category":
      return c.category == null;
    case "bought":
      return c.bought == null;
    case "vendor_country":
      return !c.vendor_country;
    case "needed_by":
      return c.bought !== true && !c.needed_by;
    default:
      return false;
  }
}

function renderConfirm(s: Extract<State, { kind: "confirm" }>): string {
  const cats = s.meta.categories;
  const rows = s.draft.costs
    .map((c, i) => {
      const catOptions = [`<option value="">Not sure</option>`]
        .concat(cats.map((k) => `<option value="${esc(k.id)}"${c.category === k.id ? " selected" : ""}>${esc(k.label)}</option>`))
        .join("");
      const bought = c.bought === true ? "yes" : c.bought === false ? "no" : "";
      const blank = (field: string) => (fieldMissing(c, field) ? " missing" : "");
      return `<div class="row">
        <input class="item" data-i="${i}" data-f="item" value="${esc(c.item)}" aria-label="Item">
        <input class="amount" data-i="${i}" data-f="amount" type="number" min="0" step="1" value="${esc(c.amount)}" aria-label="Amount in dollars">
        <div class="full">
          <label class="f${blank("category")}">Category <select data-i="${i}" data-f="category">${catOptions}</select></label>
          <label class="f${blank("bought")}">Bought <select data-i="${i}" data-f="bought">
            <option value=""${bought === "" ? " selected" : ""}>Not sure</option>
            <option value="no"${bought === "no" ? " selected" : ""}>Not yet</option>
            <option value="yes"${bought === "yes" ? " selected" : ""}>Already bought</option>
          </select></label>
          <label class="f${blank("vendor_country")}">Vendor country <input data-i="${i}" data-f="vendor_country" size="3" maxlength="2" value="${esc(c.vendor_country ?? "")}"></label>
          <label class="f${blank("needed_by")}">Need by <input data-i="${i}" data-f="needed_by" type="date" value="${esc(c.needed_by ?? "")}"></label>
          <button class="x" data-act="del-row" data-i="${i}" title="Remove this line">Remove</button>
        </div>
      </div>`;
    })
    .join("");
  const facts = s.meta.team_facts
    .map((f) => {
      const v = s.draft.team[f.id];
      const missing = v === undefined;
      let control: string;
      if (f.type === "boolean") {
        control = `<select data-fact="${esc(f.id)}" data-type="boolean">
          <option value=""${missing ? " selected" : ""}>Not sure</option>
          <option value="true"${v === true ? " selected" : ""}>Yes</option>
          <option value="false"${v === false ? " selected" : ""}>No</option></select>`;
      } else if (f.type === "enum") {
        control = `<select data-fact="${esc(f.id)}" data-type="enum"><option value="">Not sure</option>${(f.options ?? [])
          .map((o) => `<option value="${esc(o)}"${v === o ? " selected" : ""}>${esc(o)}</option>`)
          .join("")}</select>`;
      } else {
        control = `<input data-fact="${esc(f.id)}" data-type="number" type="number" min="0" style="width:70px" value="${missing ? "" : esc(v)}">`;
      }
      return `<label class="${missing ? "missing" : ""}" title="${esc(f.question)}"><span>${esc(f.label)}</span>${control}</label>`;
    })
    .join("");
  return `<div class="wh"><span class="wname">Tapped · Your costs</span><span class="tag">Read by GPT</span></div>
    <div class="muted small">Fix anything GPT misread. Fields in red are blank, and a fund that needs one can't decide. Code decides only after you confirm.</div>
    <div class="rows">${rows}</div>
    <button class="linkbtn" data-act="add-row">Add a cost</button>
    <div class="facts">${facts}</div>
    ${s.error ? `<div class="err">${esc(s.error)}</div>` : ""}
    <button class="btn" data-act="confirm"${s.busy ? " disabled" : ""}>${s.busy ? "Checking the rules…" : "Looks right, find the path"}</button>`;
}

// A grey line that only needs an answer gets the question on the card, so the builder fixes it in place.
function answerBox(l: PlanLine, s: Extract<State, { kind: "path" }>): string {
  if (l.verdict !== "unknown" || l.missing.length === 0) return "";
  const field = (m: string): string => {
    if (m === "needed_by") return `<label class="f">Date you need it <input type="date" data-fix="needed_by"></label>`;
    if (m === "vendor_country") return `<label class="f">Vendor country <input data-fix="vendor_country" size="3" maxlength="2"></label>`;
    if (m === "bought")
      return `<label class="f">Bought already? <select data-fix="bought"><option value="">Not sure</option><option value="no">Not yet</option><option value="yes">Already bought</option></select></label>`;
    if (m === "category")
      return `<label class="f">Category <select data-fix="category"><option value="">Not sure</option>${s.meta.categories
        .map((k) => `<option value="${esc(k.id)}">${esc(k.label)}</option>`)
        .join("")}</select></label>`;
    const f = s.meta.team_facts.find((t) => t.id === m);
    if (!f) return "";
    const opts =
      f.type === "boolean"
        ? `<option value="true">Yes</option><option value="false">No</option>`
        : (f.options ?? []).map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
    return f.type === "number"
      ? `<label class="f">${esc(f.label)} <input type="number" min="0" style="width:70px" data-fixfact="${esc(f.id)}" data-type="number"></label>`
      : `<label class="f">${esc(f.label)} <select data-fixfact="${esc(f.id)}" data-type="${esc(f.type)}"><option value="">Not sure</option>${opts}</select></label>`;
  };
  return `<div class="answer" data-line="${esc(l.cost_id)}"><span class="small"><b>Answer to decide this line</b></span>${l.missing
    .map(field)
    .join("")}<button class="btn ghost" data-act="answer" data-line="${esc(l.cost_id)}"${s.busy ? " disabled" : ""}>Update</button></div>`;
}

function lineCard(l: PlanLine, s: Extract<State, { kind: "path" }>): string {
  const cls = l.verdict;
  const label = l.verdict === "pass" ? "Covered" : l.verdict === "fail" ? "Not covered" : "Unknown";
  const office = l.office_id ? s.meta.offices[l.office_id] : undefined;
  const bits: string[] = [];
  if (l.verdict === "pass" && l.fund_name) {
    bits.push(esc(l.fund_name));
    if (l.deadline) bits.push(`apply by ${esc(shortDate(l.deadline.date))}`);
    else bits.push("rolling, apply any time");
  } else if (l.fund_name) {
    bits.push(esc(l.fund_name));
  }
  const claims = l.discrepancy_ids
    .map((id) => s.meta.discrepancies[id])
    .filter(Boolean)
    .map(
      (d) => `<div class="claims"><div class="small"><b>Sources disagree: ${esc(d.topic)}</b></div>${d.claims
        .map(
          (c) => `<div class="claim"><b>${esc(c.value)}</b><blockquote>${esc(c.quote.text)}</blockquote>
          <button class="linkbtn" data-act="open" data-url="${esc(c.quote.url)}">${esc(c.quote.page_title)} · verified ${esc(shortDate(c.quote.verified_on))}</button></div>`,
        )
        .join("")}</div>`,
    )
    .join("");
  const who = [`<span>Read by GPT</span>`];
  if (l.rule_ids.length) who.push(`<span>Decided by rule ${esc(l.rule_ids.join(", "))}</span>`);
  else if (l.verdict !== "unknown") who.push(`<span>Decided by the calendar</span>`);
  if (l.quote) who.push(`<span>Verified ${esc(shortDate(l.quote.verified_on))}</span>`);
  const q = s.questions[l.cost_id];
  let ask = "";
  if (l.verdict === "unknown" && l.missing.length === 0 && office) {
    if (!q) ask = `<button class="btn ghost" data-act="ask" data-line="${esc(l.cost_id)}">Draft question to ${esc(office.name)}</button>`;
    else if (q.status === "loading") ask = `<div class="small">Drafting…</div>`;
    else if (q.status === "error") ask = `<div class="err">${esc(q.message)}</div>`;
    else
      ask = `<div class="draft"><div class="small"><b>To:</b> ${esc(q.draft.to ?? `${q.draft.office_name} (no email on file)`)}<br><b>Subject:</b> ${esc(q.draft.subject)}</div>
        <pre id="draft-${esc(l.cost_id)}">${esc(q.draft.body)}</pre>
        <div><button class="btn ghost" data-act="copy" data-line="${esc(l.cost_id)}">Copy</button> <span class="small muted">Nothing is sent for you.</span></div></div>`;
  }
  const others = l.verdict === "pass" ? [] : s.meta.also_checked[l.cost_id] ?? [];
  const also = others.map((a) => `<div title="${esc(a.message)}">${esc(a.fund_name)}: ${esc(a.label)}</div>`).join("");
  return `<div class="v ${cls}">
    <div class="top"><span>${esc(l.item)}</span><span class="amt">${money(l.amount)}</span></div>
    <div class="verdict">${label}${bits.length ? ` · ${bits.join(" · ")}` : ""}</div>
    <div class="msg">${esc(l.message)}</div>
    ${l.verdict === "pass" && l.prerequisites.length ? `<div class="small"><b>Before it pays:</b> ${esc(l.prerequisites.join(" · "))}</div>` : ""}
    ${l.fix && l.verdict === "fail" ? `<div class="small"><b>Fix:</b> ${esc(l.fix)}</div>` : ""}
    ${l.quote && !claims ? `<blockquote>${esc(l.quote.text)}</blockquote>` : ""}
    ${claims}
    <div class="who">${who.join("")}</div>
    ${l.quote ? `<div><button class="linkbtn" data-act="open" data-url="${esc(l.quote.url)}">Open the source page</button></div>` : ""}
    ${answerBox(l, s)}
    ${also ? `<details class="also"><summary>Also checked ${others.length} other funds</summary>${also}</details>` : ""}
    ${ask}
  </div>`;
}

function renderPath(s: Extract<State, { kind: "path" }>): string {
  const p = s.plan;
  const first = p.do_this_first
    ? `<div class="first"><b>Do this first</b>${esc(p.do_this_first.step)}${p.do_this_first.date ? ` by ${esc(fmtDate(p.do_this_first.date))}` : ""}</div>`
    : "";
  const notes = p.notes.length
    ? `<div class="notes">${p.notes
        .map((n) => `<div><b>Note:</b> ${esc(n.message)} <button class="linkbtn" data-act="open" data-url="${esc(n.quote.url)}">source</button></div>`)
        .join("")}</div>`
    : "";
  const pr = s.meta.proof;
  return `<div class="wh"><span class="wname">Tapped · Funding path</span><span class="tag">Decided by code, not GPT</span></div>
    ${first}
    <div class="total"><strong>${money(p.total_covered)} of ${money(p.total)}</strong> covered so far${p.takes_equity ? "" : ", no equity"}</div>
    <div class="date"><span class="muted">As of</span>
      <button data-act="month" data-dir="-1" aria-label="One month earlier"${s.busy ? " disabled" : ""}>‹</button>
      <label class="pick"><strong>${esc(fmtDate(p.as_of))}</strong><input type="date" data-act-change="as_of" value="${esc(p.as_of)}" aria-label="Pick a date"${s.busy ? " disabled" : ""}></label>
      <button data-act="month" data-dir="1" aria-label="One month later"${s.busy ? " disabled" : ""}>›</button>
      <span class="small muted">${s.busy ? "Re-checking…" : "Move the date to see the path change."}</span>
    </div>
    ${s.error ? `<div class="err">${esc(s.error)}</div>` : ""}
    ${p.lines.map((l) => lineCard(l, s)).join("")}
    ${notes}
    <div class="foot small muted">
      <div>${p.not_encoded_count} other funds are listed as not yet encoded and are not judged.</div>
      <div>${pr.rules} rules, ${pr.rule_cases_passing} of ${pr.rule_cases} rule tests passing. ${pr.funds_encoded} funds encoded. Tapped sends nothing and stores nothing.</div>
      <div><button class="linkbtn" data-act="edit">Edit costs</button></div>
    </div>`;
}

function render() {
  if (state.kind === "loading") root.innerHTML = `<div class="muted">Loading your costs…</div>`;
  else if (state.kind === "confirm") root.innerHTML = renderConfirm(state);
  else root.innerHTML = renderPath(state);
}

const app = new App({ name: "Tapped", version: "0.2.0" });

// Test harness only (server/drive.ts): preview mode may call a local server directly.
const previewMcp = (window as unknown as { __TAPPED_MCP_URL__?: string }).__TAPPED_MCP_URL__;

async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult> {
  if (preview && previewMcp) {
    const res = await fetch(previewMcp, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name, arguments: args } }),
    });
    const body = await res.text();
    const data = body.startsWith("event:") ? body.split("\n").find((l) => l.startsWith("data: "))!.slice(6) : body;
    return JSON.parse(data).result as ToolResult;
  }
  if (preview) throw new Error("Preview mode cannot call tools.");
  return (await app.callServerTool({ name, arguments: args })) as ToolResult;
}

function pathSummary(p: PathContent): string {
  const lines = p.lines.map(
    (l) => `- ${l.item} ($${l.amount}): ${l.verdict}${l.fund_name ? ` via ${l.fund_name}` : ""}. ${l.message}${l.rule_ids.length ? ` [rule ${l.rule_ids.join(", ")}]` : ""}`,
  );
  return [
    `Tapped funding path as of ${p.as_of}, decided by Tapped's rules engine after the builder confirmed the costs in the widget. Explain only from this; do not change any verdict.`,
    `Covered ${p.total_covered} of ${p.total}.`,
    p.do_this_first ? `Do this first: ${p.do_this_first.step}${p.do_this_first.date ? ` by ${p.do_this_first.date}` : ""}.` : "",
    ...lines,
  ]
    .filter(Boolean)
    .join("\n");
}

async function runPlan(draft: Draft) {
  if (state.kind !== "confirm" && state.kind !== "path") return;
  set({ ...state, busy: true, error: null });
  try {
    const result = await callTool("plan_funding", {
      costs: draft.costs,
      team: draft.team,
      as_of: draft.as_of,
      confirm_token: state.meta.confirm_token,
    });
    const next = fromResult(result, draft);
    set(next);
    if (next.kind === "path") {
      app.updateModelContext({ content: [{ type: "text", text: pathSummary(next.plan) }] }).catch(() => {});
    }
  } catch (error) {
    if (state.kind === "confirm" || state.kind === "path") set({ ...state, busy: false, error: error instanceof Error ? error.message : String(error) });
  }
}

async function askOffice(costId: string) {
  if (state.kind !== "path") return;
  const s = state;
  const line = s.plan.lines.find((l) => l.cost_id === costId);
  if (!line) return;
  s.questions[costId] = { status: "loading" };
  render();
  try {
    const result = await callTool("ask_office", {
      fund_id: line.fund_id ?? undefined,
      office_id: line.fund_id ? undefined : line.office_id ?? undefined,
      topic: `${line.item} (${money(line.amount)})`,
      discrepancy_id: line.discrepancy_ids[0],
      context: line.message,
    });
    const draft = result.structuredContent as OfficeDraft | undefined;
    s.questions[costId] = draft?.body ? { status: "ready", draft } : { status: "error", message: "Could not draft the question." };
  } catch (error) {
    s.questions[costId] = { status: "error", message: error instanceof Error ? error.message : String(error) };
  }
  if (state === s) render();
}

async function copyDraft(costId: string, button: HTMLElement) {
  if (state.kind !== "path") return;
  const q = state.questions[costId];
  if (!q || q.status !== "ready") return;
  const text = `To: ${q.draft.to ?? ""}\nSubject: ${q.draft.subject}\n\n${q.draft.body}`;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  button.textContent = "Copied";
}

function applyAnswer(s: Extract<State, { kind: "path" }>, costId: string) {
  const box = root.querySelector<HTMLElement>(`.answer[data-line="${CSS.escape(costId)}"]`);
  const draft: Draft = { ...s.draft, costs: s.draft.costs.map((c) => ({ ...c })), team: { ...s.draft.team } };
  const cost = draft.costs.find((c) => c.id === costId);
  if (!box || !cost) return;
  let changed = false;
  for (const el of box.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-fix]")) {
    const v = el.value.trim();
    if (!v) continue;
    changed = true;
    if (el.dataset.fix === "needed_by") cost.needed_by = v;
    else if (el.dataset.fix === "vendor_country") cost.vendor_country = v.toUpperCase();
    else if (el.dataset.fix === "category") cost.category = v;
    else if (el.dataset.fix === "bought") cost.bought = v === "yes";
  }
  for (const el of box.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-fixfact]")) {
    const v = el.value.trim();
    if (!v) continue;
    changed = true;
    draft.team[el.dataset.fixfact!] = el.dataset.type === "boolean" ? v === "true" : el.dataset.type === "number" ? Number(v) : v;
  }
  if (changed) runPlan(draft);
}

root.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  if (act === "confirm" && state.kind === "confirm") runPlan(state.draft);
  else if (act === "month" && state.kind === "path") runPlan({ ...state.draft, as_of: addMonths(state.plan.as_of, Number(el.dataset.dir)) });
  else if (act === "ask") askOffice(el.dataset.line!);
  else if (act === "answer" && state.kind === "path") applyAnswer(state, el.dataset.line!);
  else if (act === "copy") copyDraft(el.dataset.line!, el);
  else if (act === "open" && el.dataset.url) app.openLink({ url: el.dataset.url }).catch(() => window.open(el.dataset.url, "_blank"));
  else if (act === "edit" && state.kind === "path") set({ kind: "confirm", draft: { ...state.draft, as_of: state.plan.as_of }, meta: state.meta, busy: false, error: null });
  else if (act === "add-row" && state.kind === "confirm") {
    const n = state.draft.costs.length + 1;
    state.draft.costs.push({ id: `c${n}-${Date.now() % 100000}`, item: "", amount: 0, category: null, bought: null, vendor_country: null, needed_by: null });
    render();
  } else if (act === "del-row" && state.kind === "confirm") {
    state.draft.costs.splice(Number(el.dataset.i), 1);
    render();
  }
});

root.addEventListener("change", (e) => {
  const el = e.target as HTMLInputElement | HTMLSelectElement;
  if (el.dataset.actChange === "as_of" && state.kind === "path" && /^\d{4}-\d{2}-\d{2}$/.test(el.value)) {
    runPlan({ ...state.draft, as_of: el.value });
    return;
  }
  if (state.kind !== "confirm") return;
  if (el.dataset.fact) {
    const id = el.dataset.fact;
    const raw = el.value;
    if (raw === "") delete state.draft.team[id];
    else if (el.dataset.type === "boolean") state.draft.team[id] = raw === "true";
    else if (el.dataset.type === "number") state.draft.team[id] = Number(raw);
    else state.draft.team[id] = raw;
    el.closest("label")?.classList.toggle("missing", raw === "");
    return;
  }
  const i = Number(el.dataset.i);
  const cost = state.draft.costs[i];
  if (!cost) return;
  const v = el.value.trim();
  switch (el.dataset.f) {
    case "item":
      cost.item = v;
      break;
    case "amount":
      cost.amount = Math.max(0, Number(v) || 0);
      break;
    case "category":
      cost.category = v || null;
      break;
    case "bought":
      cost.bought = v === "yes" ? true : v === "no" ? false : null;
      break;
    case "vendor_country":
      cost.vendor_country = v ? v.toUpperCase() : null;
      break;
    case "needed_by":
      cost.needed_by = v || null;
      break;
  }
  for (const input of el.closest(".row")?.querySelectorAll<HTMLElement>("[data-f]") ?? []) {
    input.closest("label.f")?.classList.toggle("missing", fieldMissing(cost, input.dataset.f));
  }
});

if (preview) {
  set(fromResult(preview));
} else {
  app.ontoolresult = (result) => {
    const next = fromResult(result as ToolResult);
    if (next.kind !== "loading" || state.kind === "loading") set(next);
  };
  app.onhostcontextchanged = (ctx) => {
    if (ctx.theme) document.documentElement.dataset.theme = ctx.theme;
  };
  app.connect().then(() => {
    const theme = app.getHostContext()?.theme;
    if (theme) document.documentElement.dataset.theme = theme;
  });
}

