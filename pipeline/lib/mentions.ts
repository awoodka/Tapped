const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
const normalize = (text: string) => text.replace(/\s+/g, " ");

const appears = (text: string, forms: string[]) =>
  forms.some((s) => new RegExp(`(?<![\\d,.])${escape(s)}(?![\\d]|[,.]\\d)`, "i").test(normalize(text)));

export function mentionsAmount(text: string, n: number): boolean {
  const forms = [n.toLocaleString("en-US"), String(n), `${n.toLocaleString("en-US")}.00`];
  if (n >= 1000 && n % 1000 === 0) forms.push(`${n / 1000}K`);
  if (n >= 1_000_000 && n % 100_000 === 0) forms.push(`${n / 1_000_000}M`, `${n / 1_000_000} million`);
  return appears(text, forms);
}

export function mentionsDay(text: string, iso: string): boolean {
  const [, m, d] = iso.split("-").map(Number);
  const full = MONTHS[m - 1];
  const day = [String(d), String(d).padStart(2, "0")].flatMap((x) => [x, `${x}st`, `${x}nd`, `${x}rd`, `${x}th`]);
  const forms = [full, full.slice(0, 3), `${full.slice(0, 3)}.`].flatMap((mon) => day.flatMap((x) => [`${mon} ${x}`, `${x} ${mon}`]));
  for (const mm of [String(m), String(m).padStart(2, "0")]) for (const dd of [String(d), String(d).padStart(2, "0")]) forms.push(`${mm}/${dd}`, `${mm}-${dd}`);
  forms.push(iso, `${full}${d}`);
  return appears(text, forms);
}
