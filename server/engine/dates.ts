const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(s: string): [number, number, number] | null {
  const m = ISO_DATE.exec(s);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null;
  return [y, mo, d];
}

function daysInMonth(y: number, m: number): number {
  if (m === 2) return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}

export function isIsoDate(s: string): boolean {
  return parts(s) !== null;
}

export function assertIsoDate(s: string, what: string): void {
  if (!isIsoDate(s)) throw new Error(`${what}: not a real YYYY-MM-DD date: ${JSON.stringify(s)}`);
}

// Days since 1970-01-01 (Hinnant's days_from_civil), so day math needs no Date object.
export function dayNumber(s: string): number {
  const p = parts(s);
  if (!p) throw new Error(`not a real YYYY-MM-DD date: ${JSON.stringify(s)}`);
  const [y0, m, d] = p;
  const y = m <= 2 ? y0 - 1 : y0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

export function daysBetween(from: string, to: string): number {
  return dayNumber(to) - dayNumber(from);
}
