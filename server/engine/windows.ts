import type { CalendarEntry, Fund } from "../../schema/types.ts";
import { assertIsoDate } from "./dates.ts";
import type { Dataset, Window } from "./types.ts";

type Dated = CalendarEntry & { date: string };

const DEADLINE_KINDS: ReadonlySet<CalendarEntry["kind"]> = new Set(["deadline", "window_closes"]);

const isDated = (e: CalendarEntry): e is Dated => e.date !== undefined;

function earliest(entries: Dated[]): Dated | null {
  return entries.reduce<Dated | null>((best, e) => (best === null || e.date < best.date ? e : best), null);
}

function latest(entries: Dated[]): Dated | null {
  return entries.reduce<Dated | null>((best, e) => (best === null || e.date > best.date ? e : best), null);
}

const closed = (entry: CalendarEntry | null): Window => ({ open: false, deadline: null, closed_by: entry });

export function nextWindow(ds: Dataset, fund: Fund, as_of: string, needed_by: string | null): Window {
  assertIsoDate(as_of, "as_of");
  if (needed_by !== null) assertIsoDate(needed_by, "needed_by");

  const entries = ds.calendar.filter((e) => e.fund_ids.includes(fund.id)).filter(isDated);
  const deadlines = entries.filter((e) => DEADLINE_KINDS.has(e.kind));

  let next: Dated | null = null;
  if (deadlines.length > 0) {
    next = earliest(deadlines.filter((e) => e.date >= as_of));
    if (next === null) return closed(latest(deadlines));
  }

  if (needed_by !== null) {
    const cutoff = next?.date;
    const opens = entries.filter((e) => e.kind === "window_opens" && (cutoff === undefined || e.date <= cutoff));
    const lastOpen = latest(opens);
    if (lastOpen !== null && lastOpen.date > needed_by) return closed(lastOpen);
  }

  return {
    open: true,
    deadline: next && { date: next.date, label: next.label, entry_id: next.id },
    closed_by: null,
  };
}
