import { readFileSync } from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
const funds = JSON.parse(readFileSync(new URL("../../../data/funds.json", import.meta.url), "utf8"));
const answers = JSON.parse(readFileSync(process.argv[2], "utf8"));
const qs = JSON.parse(readFileSync(dir + "filter-questions.json", "utf8"));
const fits = {
  prize: (f) => f.kind === "prize",
  umd_not_prize_or_investment: (f) => f.level === "umd" && !["prize", "investment"].includes(f.kind),
  stipend: (f) => f.kind === "stipend",
  umd_stipend: (f) => f.level === "umd" && f.kind === "stipend",
  outside_no_equity: (f) => f.level !== "umd" && !f.takes_equity,
  umd_grant_or_prize: (f) => f.level === "umd" && ["grant", "prize", "club_funding"].includes(f.kind),
  investment: (f) => f.kind === "investment",
  grant_or_club: (f) => ["grant", "club_funding"].includes(f.kind),
};
let ok = 0, picked = 0, found = 0, possible = 0;
qs.forEach(([q, key], i) => {
  const allowed = funds.filter(fits[key]).map((f) => f.id);
  const got = answers[String(i + 1)] ?? [];
  const wrong = got.filter((id) => !allowed.includes(id));
  ok += got.length - wrong.length; picked += got.length;
  found += got.length - wrong.length; possible += Math.min(allowed.length, 10);
  console.log(`${String(got.length - wrong.length).padStart(2)}/${got.length} fit, ${got.length - wrong.length} of ${allowed.length} matching  ${q}${wrong.length ? `\n      outside the limits: ${wrong.join(", ")}` : ""}`);
});
console.log(`precision ${ok}/${picked}, coverage ${found}/${possible}`);
