import { App } from "@modelcontextprotocol/ext-apps";
import type { CostLine, TeamFact, Verdict } from "../schema/types.ts";
import type { Listing, ListingCheck, Place, PlanLine, Team } from "../server/engine/types.ts";
import { freeText, lineText, outsideText } from "../server/line-text.ts";
import type { OfficeDraft, PathContent, WidgetMeta } from "../server/tool-types.ts";

type Draft = { costs: CostLine[]; listings: Listing[]; added: string[]; team: Team; as_of: string; include_outside: boolean };
type OfficeAsk = { status: "loading" } | { status: "ready"; draft: OfficeDraft } | { status: "error"; message: string };
type PathState = {
  kind: "path";
  draft: Draft;
  meta: WidgetMeta;
  plan: PathContent;
  busy: boolean;
  error: string | null;
  asks: Record<string, OfficeAsk>;
  skipped: Set<string>;
  open: number | null;
  qfOpen: boolean;
  splitDates: boolean;
  assumed: Record<string, string>;
  selected: string | null;
  expanded: string | null;
};
// The edit view holds the path it came from, so Cancel and Re-check both land back where the builder was.
type EditState = { kind: "edit"; draft: Draft; meta: WidgetMeta; busy: boolean; error: string | null; back: PathState | null };
type State = { kind: "loading" } | EditState | PathState;
type Carry = Pick<PathState, "draft" | "selected" | "expanded" | "skipped" | "qfOpen" | "splitDates" | "assumed">;

// One open question the card can ask with a tap. Its key says which answer it fills in.
type CostField = "bought" | "needed_by" | "vendor_country" | "category";
type QuestionKey = { kind: "team"; fact: string } | { kind: "cost"; cost_id: string; field: CostField } | { kind: "dates"; cost_ids: string[] };
type Reveal = "date" | "country" | "category";
// A chip. `apply` returns the draft with that one answer set, or null for "Not sure". A reveal chip opens an input first, and its `apply` takes what was typed.
// `assumes` names the costs whose need-by date this chip fills without the builder answering for each one.
type Choice =
  | { label: string; apply: (d: Draft) => Draft | null; assumes?: string[] }
  | { label: string; reveal: Reveal; apply: (d: Draft, input: string) => Draft; assumes?: string[] };
interface Question {
  key: QuestionKey;
  prompt: string;
  choices: Choice[];
  decides: string[];
}

// What the host lets this widget show. Written only from the host context, from the preview override,
// and from the host's answer to a fullscreen request. The layout is derived from it, never stored.
type Display = { mode: "inline" | "fullscreen"; canFullscreen: boolean; width: number; safeBottom: number };

type ToolResult = { structuredContent?: Record<string, unknown>; _meta?: Record<string, unknown>; isError?: boolean; content?: unknown };

const root = document.getElementById("root")!;
const win = window as unknown as {
  __TAPPED_PREVIEW__?: ToolResult;
  __TAPPED_DISPLAY__?: Partial<Display>;
  __TAPPED_MCP_URL__?: string;
};
const preview = win.__TAPPED_PREVIEW__;
let state: State = { kind: "loading" };

const WIDE_FROM = 600;
const INLINE_ROWS = 6;
const display: Display = { mode: "inline", canFullscreen: true, width: window.innerWidth, safeBottom: 0, ...win.__TAPPED_DISPLAY__ };
const layout = (): "inline" | "wide" | "narrow" => (display.mode !== "fullscreen" ? "inline" : display.width >= WIDE_FROM ? "wide" : "narrow");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// How a line looks. The engine's verdict decides it, except that a line a free option covers looks green, and a
// line whose fund says it may pay with approval looks orange. Each look has its own word and glyph, so color is never the only cue.
type Look = Verdict | "free" | "possible";
const LOOK: Record<Look, { label: string; icon: string; glyph: string }> = {
  pass: { label: "Covered", icon: "check", glyph: `<path d="M5.5 10.5l3 3 6-6.5"/>` },
  free: { label: "Free option", icon: "check", glyph: `<path d="M5.5 10.5l3 3 6-6.5"/>` },
  possible: { label: "Possible", icon: "wave", glyph: `<path d="M5 10.8c1.7-2.2 3.3-2.2 5 0s3.3 2.2 5 0"/>` },
  fail: { label: "Not covered", icon: "cross", glyph: `<path d="M6.5 6.5l7 7M13.5 6.5l-7 7"/>` },
  unknown: { label: "Unknown", icon: "question", glyph: `<path d="M7.6 7.9a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2.9-1.2 1.7"/><path d="M10 14.6v.01"/>` },
};
const lookOf = (l: PlanLine): Look => (l.verdict !== "pass" && l.free_on_campus.length ? "free" : l.verdict === "unknown" && l.possible ? "possible" : l.verdict);
const glyph = (k: Look) => `<svg viewBox="0 0 20 20" aria-hidden="true" data-icon="${LOOK[k].icon}">${LOOK[k].glyph}</svg>`;
const CHEVRON = `<svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5l5.5 5.5-5.5 5.5"/></svg>`;

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const fmtDate = (d: string | null | undefined) => {
  if (!d) return "";
  const [y, m, day] = d.split("-").map(Number);
  return `${MONTHS[m - 1]} ${day}, ${y}`;
};
const shortDate = (d: string) => fmtDate(d).replace(/, \d{4}$/, "");
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function addMonths(date: string, delta: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

// Pane scroll and keyboard focus survive a re-render, so tapping a row does not jump the list to the top.
const scrolls = new Map<string, number>();
function render() {
  for (const pane of root.querySelectorAll<HTMLElement>("[data-pane]")) scrolls.set(pane.dataset.pane!, pane.scrollTop);
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.fk;
  document.body.dataset.layout = state.kind === "path" ? layout() : "flow";
  if (state.kind === "loading") root.innerHTML = `<div class="muted">Loading your costs…</div>`;
  else if (state.kind === "edit") root.innerHTML = renderEdit(state);
  else root.innerHTML = renderPath(state);
  for (const pane of root.querySelectorAll<HTMLElement>("[data-pane]")) pane.scrollTop = scrolls.get(pane.dataset.pane!) ?? 0;
  if (focused) root.querySelector<HTMLElement>(`[data-fk="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
}

function set(next: State) {
  state = next;
  render();
}

function fromResult(result: ToolResult, carry?: Carry): State {
  const sc = result.structuredContent as (Partial<PathContent> & { as_of: string }) | undefined;
  const meta = result._meta as WidgetMeta | undefined;
  if (result.isError || !sc || !meta) {
    const text = Array.isArray(result.content) ? result.content.map((c: { text?: string }) => c.text ?? "").join(" ") : "";
    if (state.kind !== "loading") return { ...state, busy: false, error: text || "Tapped could not read that result." };
    return { kind: "loading" };
  }
  const listings = (sc.listings ?? []).map(({ cost_id, title, seller, seller_country, price, url }): Listing => ({ cost_id, title, seller, seller_country, price, url }));
  const draft: Draft = { costs: structuredClone(meta.costs), listings, added: sc.added ?? [], team: { ...meta.team }, as_of: sc.as_of, include_outside: sc.include_outside === true };
  // A chat saved before the confirm stage was removed re-renders its old result here: show it as the edit view.
  if (!sc.lines) return { kind: "edit", draft, meta, busy: false, error: null, back: null };
  const plan = sc as PathContent;
  const known = (id: string | null | undefined) => (id && plan.lines.some((l) => l.cost_id === id) ? id : null);
  return {
    kind: "path",
    draft: carry ? { ...carry.draft, as_of: plan.as_of, include_outside: plan.include_outside === true } : draft,
    meta,
    plan,
    busy: false,
    error: null,
    asks: {},
    skipped: carry?.skipped ?? new Set(),
    open: null,
    qfOpen: carry?.qfOpen ?? false,
    splitDates: carry?.splitDates ?? false,
    assumed: Object.fromEntries(Object.entries(carry?.assumed ?? {}).filter(([id, date]) => carry!.draft.costs.find((c) => c.id === id)?.needed_by === date)),
    selected: known(carry?.selected),
    expanded: known(carry?.expanded),
  };
}

// A blank field the builder should fill. A bought item needs no need-by date: request 4 decides it without one.
function fieldMissing(c: CostLine, field: string | undefined): boolean {
  switch (field) {
    case "category":
      return c.category == null;
    case "vendor_country":
      return c.vendor_country != null && !/^[A-Z]{2}$/.test(c.vendor_country);
    case "needed_by":
      return c.bought !== true && !c.needed_by;
    default:
      return false;
  }
}

const keyId = (k: QuestionKey) => (k.kind === "team" ? `team:${k.fact}` : k.kind === "dates" ? `dates:${k.cost_ids.join(",")}` : `cost:${k.cost_id}:${k.field}`);

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

const NOT_SURE: Choice = { label: "Not sure", apply: () => null };
const setCost = (id: string, patch: Partial<CostLine>) => (d: Draft): Draft => ({ ...d, costs: d.costs.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
const setDates = (ids: string[], date: string) => (d: Draft): Draft => ({ ...d, costs: d.costs.map((c) => (ids.includes(c.id) ? { ...c, needed_by: date } : c)) });
const setFact = (fact: string, value: boolean | string) => (d: Draft): Draft => ({ ...d, team: { ...d.team, [fact]: value } });

const ENUM_LABEL: Record<string, string> = { none: "Neither" };
const NEED_BY_DAYS = [14, 60, 120];
const COST_FIELDS: CostField[] = ["bought", "needed_by", "vendor_country", "category"];

// What each answer to a cost field asks, and the chips that answer it.
const COST_ASK: Record<CostField, (l: PlanLine, s: PathState) => { prompt: string; choices: Choice[] }> = {
  bought: (l) => ({
    prompt: `Have you already bought ${l.item}?`,
    choices: [
      { label: "Not yet", apply: setCost(l.cost_id, { bought: false }) },
      { label: "Already bought", apply: setCost(l.cost_id, { bought: true }) },
      NOT_SURE,
    ],
  }),
  needed_by: (l, s) => dateAsk([l.cost_id], s),
  vendor_country: (l) => ({
    prompt: `Is the seller of ${l.item} in the US?`,
    choices: [
      { label: "US", apply: setCost(l.cost_id, { vendor_country: "US" }) },
      { label: "Outside the US", reveal: "country", apply: (d, input) => setCost(l.cost_id, { vendor_country: input.toUpperCase() })(d) },
      NOT_SURE,
    ],
  }),
  category: (l) => ({
    prompt: `What kind of cost is ${l.item}?`,
    choices: [{ label: "Choose a category", reveal: "category", apply: (d, input) => setCost(l.cost_id, { category: input })(d) }, NOT_SURE],
  }),
};

const andList = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]);
const itemName = (s: PathState, id: string) => s.plan.lines.find((l) => l.cost_id === id)?.item ?? id;

// The date another cost already has, so one tap can reuse it: the date most costs share, the earliest on a tie.
function sharedDate(s: PathState, ids: string[]): { date: string; item: string } | null {
  const dated = s.draft.costs.filter((c) => c.needed_by && !ids.includes(c.id));
  if (!dated.length) return null;
  const count = (d: string) => dated.filter((c) => c.needed_by === d).length;
  const best = dated.map((c) => c.needed_by!).sort((a, b) => count(b) - count(a) || a.localeCompare(b))[0];
  return { date: best, item: dated.find((c) => c.needed_by === best)!.item };
}

// One question for every undated cost in `ids`. Any answer to a group, and "Same as", is an assumption the card shows and the builder can change.
function dateAsk(ids: string[], s: PathState): { prompt: string; choices: Choice[] } {
  const names = ids.map((id) => itemName(s, id));
  const group = ids.length > 1 ? ids : undefined;
  const same = sharedDate(s, ids);
  const presets = NEED_BY_DAYS.map((n) => addDays(s.plan.as_of, n)).filter((d) => d !== same?.date);
  return {
    prompt: ids.length > 2 ? `When do you need these ${ids.length} items?` : `When do you need ${andList(names)}?`,
    choices: [
      ...(same ? [{ label: `Same as ${same.item} (${shortDate(same.date)})`, apply: setDates(ids, same.date), assumes: ids }] : []),
      ...presets.map((date): Choice => ({ label: shortDate(date), apply: setDates(ids, date), assumes: group })),
      { label: "Pick a date", reveal: "date", apply: (d, input) => setDates(ids, input)(d), assumes: group },
      NOT_SURE,
    ],
  };
}

function teamAsk(f: TeamFact): { prompt: string; choices: Choice[] } | null {
  if (f.type === "boolean") {
    return {
      prompt: f.question,
      choices: [{ label: "Yes", apply: setFact(f.id, true) }, { label: "No", apply: setFact(f.id, false) }, NOT_SURE],
    };
  }
  if (f.type === "enum") {
    return { prompt: f.question, choices: [...(f.options ?? []).map((o): Choice => ({ label: ENUM_LABEL[o] ?? o, apply: setFact(f.id, o) })), NOT_SURE] };
  }
  return null;
}

// The questions that would turn grey lines into answers, in a fixed order: team facts in dataset order,
// then each cost's blanks, the largest cost first, a cost's own blanks in COST_FIELDS order.
// Two or more missing need-by dates share one question, asked where the largest of them would be.
function openQuestions(s: PathState): Question[] {
  const { plan, meta } = s;
  const team = meta.team_facts.flatMap((f) => {
    const ask = teamAsk(f);
    const decides = plan.lines.filter((l) => l.missing.includes(f.id)).map((l) => l.cost_id);
    return ask && decides.length ? [{ key: { kind: "team", fact: f.id } as const, ...ask, decides }] : [];
  });
  const byAmount = [...plan.lines].sort((a, b) => b.amount - a.amount);
  const undated = byAmount.filter((l) => l.missing.includes("needed_by")).map((l) => l.cost_id);
  const grouped = !s.splitDates && undated.length > 1;
  const cost = byAmount.flatMap((l) =>
    COST_FIELDS.filter((field) => l.missing.includes(field)).flatMap((field): Question[] => {
      if (field === "needed_by" && grouped)
        return l.cost_id === undated[0] ? [{ key: { kind: "dates", cost_ids: undated }, ...dateAsk(undated, s), decides: undated }] : [];
      return [{ key: { kind: "cost", cost_id: l.cost_id, field }, ...COST_ASK[field](l, s), decides: [l.cost_id] }];
    }),
  );
  return [...team, ...cost];
}

const liveQuestions = (s: PathState) => openQuestions(s).filter((q) => !s.skipped.has(keyId(q.key)));

function renderEdit(s: EditState): string {
  const cats = s.meta.categories;
  const rows = s.draft.costs
    .map((c, i) => {
      const catOptions = [`<option value="">Not sure</option>`]
        .concat(cats.map((k) => `<option value="${esc(k.id)}"${c.category === k.id ? " selected" : ""}>${esc(k.label)}</option>`))
        .join("");
      const bought = c.bought === true ? "yes" : c.bought === false ? "no" : "";
      const blank = (field: string) => (fieldMissing(c, field) ? " missing" : "");
      return `<div class="row" data-cost="${esc(c.id)}">
        <input class="item" data-i="${i}" data-f="item" value="${esc(c.item)}" aria-label="Item">
        <input class="amount" data-i="${i}" data-f="amount" type="number" min="0" step="1" value="${esc(c.amount)}" aria-label="Amount in dollars">
        <div class="full">
          <label class="f${blank("category")}">Category <select data-i="${i}" data-f="category">${catOptions}</select></label>
          <label class="f${blank("bought")}">Bought <select data-i="${i}" data-f="bought">
            <option value=""${bought === "" ? " selected" : ""}>Not said, assumed not yet</option>
            <option value="no"${bought === "no" ? " selected" : ""}>Not yet</option>
            <option value="yes"${bought === "yes" ? " selected" : ""}>Already bought</option>
          </select></label>
          <label class="f${blank("vendor_country")}">Vendor country <input data-i="${i}" data-f="vendor_country" size="3" maxlength="2" placeholder="US" value="${esc(c.vendor_country ?? "")}"></label>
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
    <div class="muted small">Fix anything GPT misread. Fields in red are blank, and a fund that needs one can't decide.</div>
    <div class="rows">${rows}</div>
    <button class="linkbtn" data-act="add-row">Add a cost</button>
    <div class="facts">${facts}</div>
    ${s.error ? `<div class="err">${esc(s.error)}</div>` : ""}
    <div class="actions">
      <button class="btn" data-act="recheck"${s.busy ? " disabled" : ""}>${s.busy ? "Checking the rules…" : "Re-check"}</button>
      ${s.back ? `<button class="linkbtn" data-act="cancel-edit"${s.busy ? " disabled" : ""}>Cancel</button>` : ""}
    </div>`;
}

const officeOf = (l: PlanLine, s: PathState) => (l.office_id ? s.meta.offices[l.office_id] : undefined);
const canDraft = (l: PlanLine, s: PathState) => l.verdict === "unknown" && l.missing.length === 0 && !!officeOf(l, s);
const firstRed = (p: PathContent) => p.lines.find((l) => lookOf(l) === "fail");
// The line the detail pane shows: the one the builder picked, else the first red line, else the first.
const current = (s: PathState) => s.plan.lines.find((l) => l.cost_id === s.selected) ?? firstRed(s.plan) ?? s.plan.lines[0];

// A grey line that only needs an answer gets the question on its detail, so the builder fixes it in place.
function answerBox(l: PlanLine, s: PathState, withButton = true): string {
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
    .join("")}${withButton ? `<button class="btn ghost" data-act="answer" data-line="${esc(l.cost_id)}"${s.busy ? " disabled" : ""}>Update</button>` : ""}</div>`;
}

type Primary = { act: "open" | "answer" | "ask" | "copy"; label: string; attrs: string; disabled: boolean };

// The one action the phone's bottom bar carries for a line. The detail leaves that action out of its body.
function primaryFor(l: PlanLine, s: PathState): Primary | null {
  const line = `data-line="${esc(l.cost_id)}"`;
  const open: Primary | null = l.quote ? { act: "open", label: "Open the source page", attrs: `data-url="${esc(l.quote.url)}"`, disabled: false } : null;
  if (l.verdict !== "unknown") return open;
  if (l.missing.length) return { act: "answer", label: "Update", attrs: line, disabled: s.busy };
  const office = officeOf(l, s);
  if (office) {
    const q = s.asks[l.cost_id];
    if (q?.status === "ready") return { act: "copy", label: "Copy the draft", attrs: line, disabled: false };
    return { act: "ask", label: `Draft question to ${office.name}`, attrs: line, disabled: q?.status === "loading" };
  }
  return open;
}

function askBlock(l: PlanLine, s: PathState, owned: Primary["act"] | null): string {
  const office = officeOf(l, s);
  if (!canDraft(l, s) || !office) return "";
  const q = s.asks[l.cost_id];
  const line = esc(l.cost_id);
  const button = owned ? "" : `<div><button class="btn ghost" data-act="ask" data-line="${line}">Draft question to ${esc(office.name)}</button></div>`;
  if (!q) return button;
  if (q.status === "loading") return `<div class="small">Drafting…</div>`;
  if (q.status === "error") return `<div class="err">${esc(q.message)}</div>${button}`;
  return `<div class="draft"><div class="small"><b>To:</b> ${esc(q.draft.to ?? `${q.draft.office_name} (no email on file)`)}<br><b>Subject:</b> ${esc(q.draft.subject)}</div>
    <pre id="draft-${line}">${esc(q.draft.body)}</pre>
    <div>${owned ? "" : `<button class="btn ghost" data-act="copy" data-line="${line}">Copy</button> `}<span class="small muted">Nothing is sent for you.</span></div></div>`;
}

const fact = (label: string, body: string) => `<div class="fact"><span class="k">${label}</span><div>${body}</div></div>`;

// One detail for every layout: the inline accordion, the wide right pane, and the phone's detail view.
function detail(l: PlanLine, s: PathState, owned: Primary["act"] | null = null): string {
  const look = lookOf(l);
  const v = LOOK[look];
  const office = officeOf(l, s);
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
  const facts = [fact("Fund", esc(l.fund_name ? `${l.fund_name}${l.outside_umd ? ", from outside UMD. You apply personally." : ""}` : "None encoded"))];
  if (l.verdict === "pass" || (l.verdict === "unknown" && l.deadline)) {
    facts.push(
      fact(
        "Deadline",
        l.deadline ? `apply by ${esc(fmtDate(l.deadline.date))}<div class="small muted">${esc(l.deadline.label)}</div>` : "rolling, apply any time",
      ),
    );
  }
  if (l.verdict === "fail" && l.fix) facts.push(fact("Fix", esc(l.fix)));
  else if (l.verdict === "pass" && l.prerequisites.length) facts.push(fact("Before it pays", l.prerequisites.map((p) => `<div>${esc(p)}</div>`).join("")));
  else if (l.verdict === "unknown" && l.missing.length) facts.push(answerBox(l, s, owned !== "answer"));
  else if (l.verdict === "unknown" && office) facts.push(fact("Ask", esc(office.name)));
  const who: string[] = [];
  if (l.rule_ids.length) who.push(`<span>Decided by rule ${esc(l.rule_ids.join(", "))}</span>`);
  else if (l.verdict !== "unknown") who.push(`<span>Decided by the calendar</span>`);
  if (l.quote) who.push(`<span>Verified ${esc(shortDate(l.quote.verified_on))}</span>`);
  const quote =
    l.quote && !claims
      ? `<div class="quote"><blockquote>${esc(l.quote.text)}</blockquote><div class="small muted">${esc(hostOf(l.quote.url))} · verified ${esc(shortDate(l.quote.verified_on))}</div></div>`
      : "";
  const open = l.quote && owned !== "open" ? `<div><button class="btn ghost" data-act="open" data-url="${esc(l.quote.url)}">Open the source page</button></div>` : "";
  const others = l.verdict === "pass" ? [] : s.meta.also_checked[l.cost_id] ?? [];
  const also = others.map((a) => `<div title="${esc(a.message)}">${esc(a.fund_name)}: ${esc(a.label)}</div>`).join("");
  return `<div class="detail" data-line="${esc(l.cost_id)}">
    <div class="dtop"><h2>${esc(l.item)}</h2><span class="amt">${money(l.amount)}</span></div>
    <div><span class="pill ${look}">${glyph(look)}${v.label}</span></div>
    ${(s.plan.added ?? []).includes(l.cost_id) ? `<div class="small muted">ChatGPT added this part to complete the plan. Remove it in Edit costs if you already have it.</div>` : ""}
    ${look === "free" ? freeBlock(l) : ""}
    ${paidBlock(l)}
    <div class="dmsg">${esc(l.message)}</div>
    <div class="fgrid">${facts.join("")}</div>
    ${quote}${claims}${open}
    ${who.length ? `<div class="who">${who.join("")}</div>` : ""}
    ${askBlock(l, s, owned)}
    ${listingsBlock(l, s)}
    ${also ? `<details class="also"><summary>Also checked ${plural(others.length, "other fund", "other funds")}</summary>${also}</details>` : ""}
  </div>`;
}

const listingsFor = (l: PlanLine, s: PathState) => (s.plan.listings ?? []).map((x, i) => ({ x, i })).filter(({ x }) => x.cost_id === l.cost_id);

function listingRow(x: ListingCheck, i: number, l: PlanLine): string {
  const look: Look = x.verdict === "unknown" && x.possible ? "possible" : x.verdict;
  const current = x.title === l.item && x.price === l.amount;
  return `<div class="listing" data-listing="${i}">
    <span class="ico ${look}">${glyph(look)}</span>
    <div class="ltxt"><span class="sr">${LOOK[look].label}. </span><span class="litem">${esc(x.title)}</span>
      <span class="lsub">${esc(x.seller)} · ${x.verdict === "pass" ? esc(`${LOOK.pass.label} by ${x.fund_name ?? "a fund"}`) : esc(x.message)}</span>
      <span class="lacts"><button class="linkbtn" data-act="open" data-url="${esc(x.url)}">Open on ${esc(hostOf(x.url))}</button>${
        current ? `<span class="small muted">In your plan</span>` : `<button class="linkbtn" data-act="use-listing" data-id="${i}">Use this in the plan</button>`
      }</span></div>
    <span class="amt">${money(x.price)}</span>
  </div>`;
}

function listingsBlock(l: PlanLine, s: PathState): string {
  const mine = listingsFor(l, s);
  if (!mine.length) return "";
  return `<div class="listings"><b>Listings to explore</b>${mine.map(({ x, i }) => listingRow(x, i, l)).join("")}
    <div class="small muted">ChatGPT found these listings. Tapped checked each against the funding rules, not its price or stock.</div></div>`;
}

// OpenStreetMap tiles around the place, with a pin at the center. Tile math from the slippy-map convention at zoom 17.
const ZOOM = 17;
function mapBlock(p: Place): string {
  const n = 256 * 2 ** ZOOM;
  const lat = (p.lat * Math.PI) / 180;
  const px = ((p.lon + 180) / 360) * n;
  const py = ((1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2) * n;
  const [w, h] = [512, 256];
  const tiles: string[] = [];
  for (let tx = Math.floor((px - w / 2) / 256); tx <= Math.floor((px + w / 2) / 256); tx++)
    for (let ty = Math.floor((py - h / 2) / 256); ty <= Math.floor((py + h / 2) / 256); ty++)
      tiles.push(
        `<img src="https://tile.openstreetmap.org/${ZOOM}/${tx}/${ty}.png" alt="" style="left:${Math.round(tx * 256 - (px - w / 2))}px;top:${Math.round(ty * 256 - (py - h / 2))}px">`,
      );
  const open = `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=18/${p.lat}/${p.lon}`;
  return `<div class="map" role="img" aria-label="Map of ${esc(p.place)}"><div class="tiles">${tiles.join("")}<span class="pin"></span></div></div>
    <div class="mapline"><b>${esc(p.place)}</b><button class="linkbtn" data-act="open" data-url="${esc(open)}">Open map</button><button class="linkbtn small" data-act="open" data-url="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</button></div>`;
}

function paidBlock(l: PlanLine): string {
  return l.paid_on_campus.length
    ? `<div class="freeblock paidblock"><b>Paid on campus</b>${l.paid_on_campus
        .map(
          (o) => `<div class="freeopt"><strong>${esc(o.name)}</strong><div class="small">${esc(o.summary)}</div><blockquote>${esc(o.quote.text)}</blockquote>
          <button class="linkbtn" data-act="open" data-url="${esc(o.url)}">${esc(hostOf(o.url))} · verified ${esc(shortDate(o.quote.verified_on))}</button>${o.location ? mapBlock(o.location) : ""}</div>`,
        )
        .join("")}</div>`
    : "";
}

function freeBlock(l: PlanLine): string {
  return l.free_on_campus.length
    ? `<div class="freeblock">${l.free_on_campus
        .map(
          (o) => `<div class="freeopt"><strong>${esc(o.name)}</strong>${o.price === "free_allowance" ? ` <span class="small muted">free within an allowance</span>` : ""}
          <div class="small">${esc(o.summary)}</div><blockquote>${esc(o.quote.text)}</blockquote>
          <button class="linkbtn" data-act="open" data-url="${esc(o.url)}">${esc(hostOf(o.url))} · verified ${esc(shortDate(o.quote.verified_on))}</button>${o.location ? mapBlock(o.location) : ""}</div>`,
        )
        .join("")}</div>`
    : "";
}

function lineRow(l: PlanLine, s: PathState, on: boolean): string {
  const look = lookOf(l);
  const reason =
    l.verdict === "pass"
      ? `${l.fund_name ?? "Covered"} · ${l.outside_umd ? "outside UMD · " : ""}${l.deadline ? `apply by ${shortDate(l.deadline.date)}` : "rolling"}`
      : look === "free"
        ? `${l.free_on_campus[0].name}${l.free_on_campus.length > 1 ? ` and ${plural(l.free_on_campus.length - 1, "other", "others")}` : ""}`
        : l.message;
  const accordion = layout() === "inline" && !display.canFullscreen;
  return `<button class="line${on ? " on" : ""}" data-act="select" data-id="${esc(l.cost_id)}" data-verdict="${l.verdict}" data-look="${look}" data-fk="row:${esc(l.cost_id)}"${
    on ? ` aria-current="true"` : ""
  }${accordion ? ` aria-expanded="${s.expanded === l.cost_id}"` : ""}>
    <span class="ico ${look}">${glyph(look)}</span>
    <span class="ltxt"><span class="sr">${LOOK[look].label}. </span><span class="litem">${esc(l.item)}</span><span class="lsub">${esc(reason)}</span>${
      look === "free" ? `<span class="lsub">${esc(l.message)}</span>` : ""
    }${(s.plan.added ?? []).includes(l.cost_id) ? `<span class="lsub ladded">Added by ChatGPT</span>` : ""}${listingsFor(l, s).length ? `<span class="lsub">${plural(listingsFor(l, s).length, "listing", "listings")} to explore</span>` : ""}</span>
    <span class="amt">${money(l.amount)}</span>${CHEVRON}
  </button>`;
}

function totalAndBar(p: PathContent): string {
  const sum = (k: Look) => p.lines.filter((l) => lookOf(l) === k).reduce((n, l) => n + l.amount, 0);
  const share = (n: number) => (p.total > 0 ? Math.min(100, (n / p.total) * 100).toFixed(2) : "0");
  const free = p.free_covered;
  const [possible, red, grey] = [sum("possible"), sum("fail"), sum("unknown")];
  const outside = p.outside_covered > 0 ? `, ${money(p.outside_covered)} from outside UMD` : "";
  const freeNote = free > 0 ? `, ${money(free)} of it free` : "";
  return `<div class="total"><strong>${money(p.total_covered)} of ${money(p.total)}</strong> covered so far${outside}${freeNote}${p.takes_equity ? "" : ", no equity"}</div>
    <div class="cov" role="img" aria-label="${money(p.total_covered - free)} paid by funds, ${money(free)} free, ${money(possible)} possible, ${money(red)} not covered, ${money(grey)} unknown, of ${money(p.total)}"><i class="g" style="width:${share(
      p.total_covered - free,
    )}%"></i><i class="f" style="width:${share(free)}%"></i><i class="o" style="width:${share(possible)}%"></i><i class="r" style="width:${share(red)}%"></i><i class="u" style="width:${share(grey)}%"></i></div>`;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const REVEAL_VALID: Record<Reveal, (v: string) => boolean> = {
  date: (v) => /^\d{4}-\d{2}-\d{2}$/.test(v),
  country: (v) => /^[A-Za-z]{2}$/.test(v),
  category: (v) => v !== "",
};

function revealInput(kind: Reveal, s: PathState): string {
  if (kind === "date") return `<input type="date" data-qf-input data-fk="qf-input" aria-label="Date you need it">`;
  if (kind === "country")
    return `<input data-qf-input data-fk="qf-input" maxlength="2" size="3" placeholder="CN" autocomplete="off" autocapitalize="characters" aria-label="Two-letter country code of the seller">`;
  return `<select data-qf-input data-fk="qf-input" aria-label="Category"><option value="">Choose one</option>${s.meta.categories
    .map((k) => `<option value="${esc(k.id)}">${esc(k.label)}</option>`)
    .join("")}</select>`;
}

// Which need-by dates came from one answer for several costs, or from "Same as", grouped by date.
function assumedDates(s: PathState): string {
  const byDate = new Map<string, string[]>();
  for (const [id, date] of Object.entries(s.assumed)) byDate.set(date, [...(byDate.get(date) ?? []), itemName(s, id)]);
  return [...byDate].map(([date, names]) => `${fmtDate(date)} for ${andList(names)}`).join("; ");
}

// A way back to each cost's own date.
function assumedNote(s: PathState): string {
  const dates = assumedDates(s);
  return dates
    ? `<div class="qf-assumed small">Need-by date assumed: ${esc(dates)}. <button class="linkbtn" data-act="edit-line" data-line="${esc(Object.keys(s.assumed)[0])}">Change dates</button></div>`
    : "";
}

// What the checks are running on without the builder having said so for each line: team facts that are set, and assumed dates.
function assumptions(s: PathState): string {
  const facts = s.meta.team_facts.flatMap((f) => {
    const v = s.draft.team[f.id];
    return v === undefined ? [] : [`${esc(f.label)}: ${typeof v === "boolean" ? (v ? "yes" : "no") : esc(ENUM_LABEL[v] ?? v)}`];
  });
  const dates = assumedDates(s);
  const d = s.plan.defaulted ?? { bought: [], vendor_country: [] };
  const which = (ids: string[]) => esc(ids.length === s.plan.lines.length ? "every item" : andList(ids.map((id) => itemName(s, id))));
  const body = [
    ...facts,
    ...(dates ? [`Need-by date: ${esc(dates)}`] : []),
    ...(d.bought.length ? [`Not bought yet: ${which(d.bought)}`] : []),
    ...(d.vendor_country.length ? [`Seller in the US: ${which(d.vendor_country)}`] : []),
  ];
  return `<div class="assumed small"><b>Assumed</b>${body.length ? body.map((x) => `<div>${x}</div>`).join("") : `<div class="muted">Nothing assumed yet.</div>`}
    <button class="btn ghost" data-act="edit">Edit</button></div>`;
}

// Starts closed, with one button, so a card with blanks never opens on a question. Once opened it asks the first open question that is not skipped.
// A category is always a select, so it has no chip to open.
function quickFill(s: PathState): string {
  const live = liveQuestions(s);
  if (!live.length) {
    const n = openQuestions(s).length;
    return n ? `<div class="qf-skipped"><button class="linkbtn" data-act="qf-unskip">Show ${plural(n, "skipped question", "skipped questions")}</button></div>` : "";
  }
  const lines = new Set(live.flatMap((x) => x.decides)).size;
  if (!s.qfOpen)
    return `<div class="qf qf-closed" role="group" aria-label="Quick answers">
    <div class="qf-row"><div class="qf-q">Not enough information yet for ${plural(lines, "line", "lines")}</div>
    <button class="btn" data-act="qf-start" data-fk="qf-start">Answer ${plural(live.length, "quick question", "quick questions")}</button>
    <button class="btn ghost" data-act="qf-skip-all">Skip</button></div>
  </div>`;
  const q = live[0];
  const decides = andList(q.decides.map((id) => itemName(s, id)));
  const off = s.busy ? " disabled" : "";
  const input = (c: Extract<Choice, { reveal: Reveal }>, i: number) =>
    `<div class="qf-reveal">${revealInput(c.reveal, s)}<button class="btn" data-act="qf-ok" data-i="${i}"${off}>OK</button></div>`;
  const chips = q.choices
    .map((c, i) => {
      if (!("reveal" in c)) return `<button class="chip${c.label.length > 16 ? " wrap" : ""}" data-act="qf-choice" data-i="${i}" data-fk="qf:${i}"${off}>${esc(c.label)}</button>`;
      if (c.reveal === "category") return input(c, i);
      const on = s.open === i;
      return `<button class="chip${on ? " on" : ""}" data-act="qf-choice" data-i="${i}" data-fk="qf:${i}" aria-expanded="${on}"${off}>${esc(c.label)}</button>`;
    })
    .join("");
  const opened = q.choices[s.open ?? -1];
  const reveal = opened && "reveal" in opened ? input(opened, s.open!) : "";
  const split = q.key.kind === "dates" ? `<div class="qf-alt"><button class="linkbtn" data-act="qf-split"${off}>Give each item its own date</button></div>` : "";
  return `<div class="qf" role="group" aria-label="Quick answers">
    <div class="qf-head small muted">${plural(live.length, "quick answer", "quick answers")} can decide ${plural(lines, "more line", "more lines")}</div>
    <div class="qf-q" data-qf-key="${esc(keyId(q.key))}">${esc(q.prompt)}</div>
    <div class="qf-chips">${chips}</div>
    ${reveal}${split}
    <div class="qf-sub small muted">${s.busy ? "Checking the rules…" : `Decides ${esc(decides)}. Or answer in chat, in one sentence.`}</div>
    <button class="linkbtn" data-act="qf-skip-all"${off}>Skip the rest</button>
  </div>`;
}

// Off when a plan opens: money from outside UMD means the student applies personally, so the student decides whether it counts.
function outsideSwitch(p: PathContent, s: PathState): string {
  return `<label class="switch small"><input type="checkbox" data-act-change="outside" data-fk="outside"${p.include_outside ? " checked" : ""}${
    s.busy ? " disabled" : ""
  }> Include funds from outside UMD</label>`;
}

function dateControl(p: PathContent, s: PathState, labelled: boolean): string {
  return `<div class="date">${labelled ? `<span class="muted">As of</span>` : ""}
    <button data-act="month" data-dir="-1" data-fk="month-" aria-label="One month earlier"${s.busy ? " disabled" : ""}>‹</button>
    <label class="pick"><strong>${esc(fmtDate(p.as_of))}</strong><input type="date" data-act-change="as_of" value="${esc(p.as_of)}" aria-label="Pick a date"${s.busy ? " disabled" : ""}></label>
    <button data-act="month" data-dir="1" data-fk="month+" aria-label="One month later"${s.busy ? " disabled" : ""}>›</button>
    ${labelled ? `<span class="small muted">${s.busy ? "Re-checking…" : "Move the date to see the path change."}</span>` : ""}
  </div>`;
}

function notes(p: PathContent): string {
  return p.notes.length
    ? `<div class="notes">${p.notes
        .map((n) => `<div><b>Note:</b> ${esc(n.message)} <button class="linkbtn" data-act="open" data-url="${esc(n.quote.url)}">source</button></div>`)
        .join("")}</div>`
    : "";
}

// The inline card in a host that opens fullscreen keeps its footer to the one link.
function proofFoot(p: PathContent, s: PathState, withProof = true): string {
  const pr = s.meta.proof;
  return `<div class="foot small muted">
      ${
        withProof
          ? `<div>${p.not_encoded_count} other funds are listed as not yet encoded and are not judged.</div>
      <div>${pr.rules} rules, ${pr.rule_cases_passing} of ${pr.rule_cases} rule tests passing. ${pr.funds_encoded} funds encoded. Tapped sends nothing and stores nothing.</div>`
          : ""
      }
      <div><button class="linkbtn" data-act="edit">Edit costs</button></div>
    </div>`;
}

const header = (p: PathContent) =>
  `<div class="wh"><div><span class="wname">Funding path</span> <span class="muted small">as of ${esc(fmtDate(p.as_of))}</span></div></div>`;
const errBox = (s: PathState) => (s.error ? `<div class="err">${esc(s.error)}</div>` : "");

// The compact card in the chat: one job (the answer), no quotes, drafts or answer boxes.
function inlineCard(s: PathState): string {
  const p = s.plan;
  const fullscreen = display.canFullscreen;
  const shown = fullscreen ? p.lines.slice(0, INLINE_ROWS) : p.lines;
  const more = p.lines.length - shown.length;
  const rows = shown
    .map((l) => lineRow(l, s, false) + (s.expanded === l.cost_id ? `<div class="acc">${detail(l, s)}</div>` : ""))
    .join("");
  return `<div class="path inline">
    ${header(p)}
    ${totalAndBar(p)}
    ${outsideSwitch(p, s)}
    ${assumedNote(s)}${quickFill(s)}
    ${errBox(s)}
    <div class="lines">${rows}${more > 0 ? `<button class="more" data-act="more">+${more} more</button>` : ""}</div>
    ${fullscreen ? "" : notes(p)}
    <div class="actions">${dateControl(p, s, false)}${
      fullscreen && p.lines.length ? `<button class="btn" data-act="all" data-fk="all">See all details</button>` : ""
    }</div>
    ${proofFoot(p, s, !fullscreen)}
  </div>`;
}

// The left pane: the summary, the date, every line, and what the inline card leaves out.
function listPane(s: PathState, selectedId: string | null): string {
  const p = s.plan;
  return `${header(p)}
    ${assumptions(s)}
    ${totalAndBar(p)}
    ${outsideSwitch(p, s)}
    ${quickFill(s)}
    ${dateControl(p, s, true)}
    ${errBox(s)}
    <div class="lines">${p.lines.map((l) => lineRow(l, s, l.cost_id === selectedId)).join("")}</div>
    ${notes(p)}${proofFoot(p, s)}`;
}

function narrowDetail(s: PathState, l: PlanLine): string {
  const lines = s.plan.lines;
  const i = lines.findIndex((x) => x.cost_id === l.cost_id);
  const primary = primaryFor(l, s);
  return `<div class="path fs narrow dv">
    <div class="topbar"><button data-act="back" data-fk="back">‹ All costs</button><span class="count muted">${i + 1} of ${lines.length}</span></div>
    <div class="pane right" data-pane="right:${esc(l.cost_id)}">${errBox(s)}${detail(l, s, primary?.act ?? null)}</div>
    <div class="actionbar" style="padding-bottom:${display.safeBottom + 12}px">
      <button class="nav" data-act="prev" data-fk="prev"${i <= 0 ? " disabled" : ""}>‹ Previous</button>
      ${primary ? `<button class="btn primary" data-act="${primary.act}" ${primary.attrs}${primary.disabled ? " disabled" : ""}>${esc(primary.label)}</button>` : `<span class="grow"></span>`}
      <button class="nav" data-act="next" data-fk="next"${i >= lines.length - 1 ? " disabled" : ""}>Next ›</button>
    </div>
  </div>`;
}

function renderPath(s: PathState): string {
  if (liveQuestions(s).length) return `<div class="path gate">${header(s.plan)}${quickFill(s)}${errBox(s)}</div>`;
  const lay = layout();
  if (lay === "inline") return inlineCard(s);
  const cur = current(s);
  if (lay === "wide") {
    return `<div class="path fs wide">
      <div class="pane left" data-pane="left">${listPane(s, cur?.cost_id ?? null)}</div>
      <div class="pane right" data-pane="right:${esc(cur?.cost_id)}">${cur ? detail(cur, s) : ""}</div>
    </div>`;
  }
  const picked = s.plan.lines.find((l) => l.cost_id === s.selected);
  if (picked) return narrowDetail(s, picked);
  return `<div class="path fs narrow"><div class="pane left" data-pane="left">${listPane(s, null)}</div></div>`;
}

// What the host says it can show. Returns true when the card has to be laid out again.
function syncDisplay(): boolean {
  const key = () => [display.mode, display.canFullscreen, display.safeBottom, layout()].join();
  const before = key();
  const ctx = preview ? undefined : app.getHostContext();
  if (ctx?.displayMode) display.mode = ctx.displayMode === "fullscreen" ? "fullscreen" : "inline";
  if (ctx?.availableDisplayModes) display.canFullscreen &&= ctx.availableDisplayModes.includes("fullscreen");
  const dims = ctx?.containerDimensions;
  display.width = dims && "width" in dims ? dims.width : window.innerWidth;
  if (ctx?.safeAreaInsets) display.safeBottom = ctx.safeAreaInsets.bottom;
  return key() !== before;
}

const app = new App({ name: "Tapped", version: "0.3.0" }, { availableDisplayModes: ["inline", "fullscreen"] });

// Test harness only (server/drive.ts): preview mode may call a local server directly.
const previewMcp = win.__TAPPED_MCP_URL__;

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
  const lines = p.lines.map((l) => `- ${lineText(l)}`);
  return [
    `Tapped funding path as of ${p.as_of}, decided by Tapped's rules. Explain only from this; do not change any verdict, and do not rewrite it as your own plan, table or totals. If the user sends costs again or changes any, call plan_funding again.`,
    `Covered ${p.total_covered} of ${p.total}.`,
    outsideText(p),
    freeText(p),
    p.do_this_first ? `Do this first: ${p.do_this_first.step}${p.do_this_first.date ? ` by ${p.do_this_first.date}` : ""}.` : "",
    ...lines,
  ]
    .filter(Boolean)
    .join("\n");
}

// The model reads this on the builder's next chat turn, so "what about this one?" lands on the open line.
function tellModel(s: PathState) {
  const l = s.plan.lines.find((x) => x.cost_id === s.selected);
  const open = l ? `\nThe builder has this line open: ${l.item} ($${l.amount}): ${l.verdict} via ${l.fund_name ?? "none"}. ${l.message}` : "";
  const assumed = Object.entries(s.assumed);
  const note = assumed.length
    ? `\nThe builder gave one need-by date for several costs, so these dates are assumed: ${assumed.map(([id, d]) => `${itemName(s, id)} ${d}`).join(", ")}. Mention it if a verdict on them depends on the date.`
    : "";
  try {
    app.updateModelContext({ content: [{ type: "text", text: pathSummary(s.plan) + open + note }] }).catch(() => {});
  } catch {}
}

async function runPlan(draft: Draft, assume: Record<string, string> = {}) {
  if (state.kind === "loading") return;
  const from = state.kind === "path" ? state : state.back;
  const carry: Carry = {
    draft,
    selected: from?.selected ?? null,
    expanded: from?.expanded ?? null,
    skipped: from?.skipped ?? new Set(),
    qfOpen: from?.qfOpen ?? false,
    splitDates: from?.splitDates ?? false,
    assumed: { ...from?.assumed, ...assume },
  };
  set({ ...state, busy: true, error: null });
  try {
    const costs = draft.costs.map((c) => (draft.added.includes(c.id) ? { ...c, added: true } : c));
    const result = await callTool("plan_funding", { costs, listings: draft.listings, team: draft.team, as_of: draft.as_of, include_outside: draft.include_outside });
    const next = fromResult(result, carry);
    set(next);
    if (next.kind === "path") tellModel(next);
  } catch (error) {
    if (state.kind === "edit" || state.kind === "path") set({ ...state, busy: false, error: error instanceof Error ? error.message : String(error) });
  }
}

async function requestFullscreen(): Promise<string> {
  if (preview) return display.canFullscreen ? "fullscreen" : "inline";
  // A host that never answers would leave the tap dead, so after 3 seconds the row opens in place.
  return (await app.requestDisplayMode({ mode: "fullscreen" }, { timeout: 3000 })).mode;
}

// The host refused fullscreen, so the detail opens under its row instead.
function expandInline(id: string | null) {
  display.canFullscreen = false;
  if (state.kind === "path") state = { ...state, expanded: id !== null && state.expanded !== id ? id : null };
  render();
}

// Select a line (or none), then show it: fullscreen when the host allows it, else an accordion under row `expand`.
// requestDisplayMode runs before anything else in the tap, because hosts require a user gesture.
function openLine(id: string | null, expand: string | null) {
  if (state.kind !== "path") return;
  const asking = display.mode !== "fullscreen" && display.canFullscreen ? requestFullscreen() : null;
  state = { ...state, selected: id };
  tellModel(state);
  if (asking) {
    asking.then(
      (mode) => {
        if (mode !== "fullscreen") return expandInline(expand);
        display.mode = "fullscreen";
        render();
      },
      () => expandInline(expand),
    );
  } else if (display.mode === "fullscreen") render();
  else expandInline(expand);
}

// From a line's "Edit": bring that cost's card into view and focus its first blank field, else its item.
function focusCost(id: string) {
  const row = root.querySelector<HTMLElement>(`.row[data-cost="${CSS.escape(id)}"]`);
  if (!row) return;
  row.scrollIntoView({ block: "nearest" });
  row.querySelector<HTMLElement>("label.missing select, label.missing input, input.item")?.focus({ preventScroll: true });
}

function step(delta: number) {
  if (state.kind !== "path") return;
  const { selected, plan } = state;
  const next = plan.lines[plan.lines.findIndex((l) => l.cost_id === selected) + delta];
  if (next) openLine(next.cost_id, null);
}

async function askOffice(costId: string) {
  if (state.kind !== "path") return;
  const s = state;
  const line = s.plan.lines.find((l) => l.cost_id === costId);
  if (!line) return;
  s.asks[costId] = { status: "loading" };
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
    s.asks[costId] = draft?.body ? { status: "ready", draft } : { status: "error", message: "Could not draft the question." };
  } catch (error) {
    s.asks[costId] = { status: "error", message: error instanceof Error ? error.message : String(error) };
  }
  if (state === s) {
    render();
    root.querySelector(".draft")?.scrollIntoView({ block: "nearest" });
  }
}

async function copyDraft(costId: string, button: HTMLElement) {
  if (state.kind !== "path") return;
  const q = state.asks[costId];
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

function applyAnswer(s: PathState, costId: string) {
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

// Taps look the question up again, so a stale chip can never apply its answer to a question that has moved on.
function currentQuestion(s: PathState): Question | undefined {
  return liveQuestions(s)[0];
}

const assumedBy = (c: Choice, d: Draft): Record<string, string> =>
  Object.fromEntries((c.assumes ?? []).flatMap((id) => {
    const date = d.costs.find((x) => x.id === id)?.needed_by;
    return date ? [[id, date]] : [];
  }));

function pickChoice(s: PathState, i: number) {
  const q = currentQuestion(s);
  const c = q?.choices[i];
  if (!q || !c) return;
  if ("reveal" in c) {
    set({ ...s, open: s.open === i ? null : i });
    root.querySelector<HTMLElement>("[data-qf-input]")?.focus();
    return;
  }
  const next = c.apply(s.draft);
  if (next) runPlan(next, assumedBy(c, next));
  else set({ ...s, skipped: new Set(s.skipped).add(keyId(q.key)), open: null });
}

function submitReveal(s: PathState, i: number) {
  const c = currentQuestion(s)?.choices[i];
  const input = root.querySelector<HTMLInputElement | HTMLSelectElement>("[data-qf-input]");
  if (!c || !("reveal" in c) || !input) return;
  const value = input.value.trim();
  if (!REVEAL_VALID[c.reveal](value)) {
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  const next = c.apply(s.draft, value);
  runPlan(next, assumedBy(c, next));
}

root.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  if (act === "recheck" && state.kind === "edit") runPlan(state.draft);
  else if (act === "cancel-edit" && state.kind === "edit" && state.back) set(state.back);
  else if (act === "month" && state.kind === "path") runPlan({ ...state.draft, as_of: addMonths(state.plan.as_of, Number(el.dataset.dir)) });
  else if (act === "select") openLine(el.dataset.id!, el.dataset.id!);
  else if (act === "all" && state.kind === "path") {
    const l = firstRed(state.plan) ?? state.plan.lines[0];
    if (l) openLine(l.cost_id, l.cost_id);
  } else if (act === "more" && state.kind === "path") {
    // Wide shows the first red line's detail beside the list, narrow shows the list with nothing selected.
    const l = display.width >= WIDE_FROM ? firstRed(state.plan) ?? state.plan.lines[0] : undefined;
    openLine(l?.cost_id ?? null, null);
  } else if (act === "back" && state.kind === "path") openLine(null, null);
  else if (act === "prev") step(-1);
  else if (act === "next") step(1);
  else if (act === "ask") askOffice(el.dataset.line!);
  else if (act === "answer" && state.kind === "path") applyAnswer(state, el.dataset.line!);
  else if (act === "copy") copyDraft(el.dataset.line!, el);
  else if (act === "qf-choice" && state.kind === "path") pickChoice(state, Number(el.dataset.i));
  else if (act === "qf-ok" && state.kind === "path") submitReveal(state, Number(el.dataset.i));
  else if (act === "qf-unskip" && state.kind === "path") set({ ...state, skipped: new Set(), qfOpen: true });
  else if (act === "qf-skip-all" && state.kind === "path")
    set({ ...state, skipped: new Set(openQuestions(state).map((q) => keyId(q.key))), qfOpen: false, open: null });
  else if (act === "qf-start" && state.kind === "path") {
    set({ ...state, qfOpen: true });
    root.querySelector<HTMLElement>(".qf .chip, [data-qf-input]")?.focus();
  } else if (act === "qf-split" && state.kind === "path") set({ ...state, splitDates: true, open: null });
  else if (act === "use-listing" && state.kind === "path") {
    const x = state.plan.listings[Number(el.dataset.id)];
    if (x) {
      const swap = (c: CostLine): CostLine => (c.id === x.cost_id ? { ...c, item: x.title, amount: x.price, vendor: x.seller, vendor_country: x.seller_country, bought: false } : c);
      runPlan({ ...state.draft, costs: state.draft.costs.map(swap) });
    }
  } else if (act === "open" && el.dataset.url) app.openLink({ url: el.dataset.url }).catch(() => window.open(el.dataset.url, "_blank"));
  else if ((act === "edit" || act === "edit-line") && state.kind === "path") {
    set({ kind: "edit", draft: { ...structuredClone(state.draft), as_of: state.plan.as_of }, meta: state.meta, busy: false, error: null, back: state });
    if (act === "edit-line") focusCost(el.dataset.line!);
  } else if (act === "add-row" && state.kind === "edit") {
    const n = state.draft.costs.length + 1;
    state.draft.costs.push({ id: `c${n}-${Date.now() % 100000}`, item: "", amount: 0, category: null, bought: null, vendor_country: null, needed_by: null });
    render();
  } else if (act === "del-row" && state.kind === "edit") {
    state.draft.costs.splice(Number(el.dataset.i), 1);
    render();
  }
});

root.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.target as HTMLElement).matches("[data-qf-input]")) root.querySelector<HTMLElement>("[data-act=qf-ok]")?.click();
});

root.addEventListener("change", (e) => {
  const el = e.target as HTMLInputElement | HTMLSelectElement;
  if (el.dataset.actChange === "outside" && state.kind === "path") {
    runPlan({ ...state.draft, include_outside: (el as HTMLInputElement).checked });
    return;
  }
  if (el.dataset.actChange === "as_of" && state.kind === "path" && /^\d{4}-\d{2}-\d{2}$/.test(el.value)) {
    runPlan({ ...state.draft, as_of: el.value });
    return;
  }
  if (state.kind !== "edit") return;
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

window.addEventListener("resize", () => {
  if (syncDisplay()) render();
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
    if (syncDisplay()) render();
  };
  app.connect().then(() => {
    const theme = app.getHostContext()?.theme;
    if (theme) document.documentElement.dataset.theme = theme;
    if (syncDisplay()) render();
  });
}
