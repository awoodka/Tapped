import type { CalendarEntry, Quote } from "../../schema/types.ts";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDINAL = { 1: "first", 2: "second", 3: "third", 4: "fourth", last: "last" } as const;

// A date a page repeats every year without naming the year.
export type Recurs =
  | { month: number; day: number }
  | { month: number; weekday: number; nth: keyof typeof ORDINAL };

// When the page's content last changed, from the page itself: a modified-time meta tag, a JSON-LD
// dateModified, visible "last updated" text or a PDF's ModDate. Never an HTTP Last-Modified header,
// which many CMS pages set to the time of the request.
export interface PageUpdate {
  on: string;
  how: string;
}

export interface RecurringDate {
  id: string;
  fund_ids: string[];
  kind: CalendarEntry["kind"];
  label: string;
  recurs: Recurs;
  quote: Quote;
  page_updated: PageUpdate | null;
  checked_on: string;
}

// Alex's rule (2026-12-06): a recurring date counts for its next occurrence only if the page
// was updated after the previous occurrence. Otherwise the year is unconfirmed.
export type Resolution =
  | { status: "current"; date: string; previous: string }
  | { status: "unconfirmed"; next: string; previous: string };

const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function occurrence(r: Recurs, year: number): string {
  if ("day" in r) return iso(year, r.month, r.day);
  const daysInMonth = new Date(Date.UTC(year, r.month, 0)).getUTCDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1).filter((d) => new Date(Date.UTC(year, r.month - 1, d)).getUTCDay() === r.weekday);
  return iso(year, r.month, r.nth === "last" ? days[days.length - 1] : days[r.nth - 1]);
}

export function resolve(d: RecurringDate): Resolution {
  const year = Number(d.checked_on.slice(0, 4));
  const next = occurrence(d.recurs, year) >= d.checked_on ? occurrence(d.recurs, year) : occurrence(d.recurs, year + 1);
  const previous = occurrence(d.recurs, Number(next.slice(0, 4)) - 1);
  return d.page_updated && d.page_updated.on > previous ? { status: "current", date: next, previous } : { status: "unconfirmed", next, previous };
}

export function describe(r: Recurs): string {
  return "day" in r ? `${MONTHS[r.month - 1]} ${r.day}` : `the ${ORDINAL[r.nth]} ${WEEKDAYS[r.weekday]} in ${MONTHS[r.month - 1]}`;
}

const longDate = (isoDate: string) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};

// Whether a quote states the recurrence: "February 26" for a fixed day, or "Last Friday in January".
export function quoteStates(text: string, r: Recurs): boolean {
  const t = text.replace(/\s+/g, " ").toLowerCase();
  const month = MONTHS[r.month - 1].toLowerCase();
  if ("day" in r) return new RegExp(`\\b(${month}|${month.slice(0, 3)}\\.?) ${r.day}(st|nd|rd|th)?\\b`).test(t);
  return t.includes(`${ORDINAL[r.nth]} ${WEEKDAYS[r.weekday].toLowerCase()} in ${month}`);
}

export function calendarLabel(d: RecurringDate, r: Extract<Resolution, { status: "current" }>): string {
  return `${d.label} (the page gives ${describe(d.recurs)} with no year; it was updated ${longDate(d.page_updated!.on)}, after the ${r.previous.slice(0, 4)} date)`;
}

export function unconfirmedText(d: RecurringDate, r: Extract<Resolution, { status: "unconfirmed" }>): string {
  const since = d.page_updated
    ? `was last updated ${longDate(d.page_updated.on)}, before the ${r.previous.slice(0, 4)} date`
    : "shows no date it was last updated";
  return `${d.label}: the page gives ${describe(d.recurs)} with no year and ${since}, so ${longDate(r.next)} is not confirmed.`;
}
