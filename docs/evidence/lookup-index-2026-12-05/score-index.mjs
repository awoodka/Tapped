import { readFileSync } from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
const answers = JSON.parse(readFileSync(process.argv[2], "utf8"));
const sets = { dev: JSON.parse(readFileSync(dir + "questions.json", "utf8")), heldout: JSON.parse(readFileSync(dir + "heldout.json", "utf8")) };
let n = 0;
for (const [name, qs] of Object.entries(sets)) {
  let hits = 0, found = 0, wanted = 0, scored = 0;
  for (const [q, want] of qs) {
    const got = (answers[String(++n)] ?? []).slice(0, 5);
    if (want.includes("global")) { console.log(`  n/a ${name}: ${q} (answered by tax and visa notes, not a fund) -> ${got.join(", ") || "nothing"}`); continue; }
    scored++;
    const h = want.filter((w) => got.includes(w)).length;
    if (h) hits++; else console.log(`  MISS ${name}: ${q} -> ${got.join(", ") || "nothing"}`);
    found += h; wanted += Math.min(want.length, 5);
  }
  console.log(`index ${name} ${hits}/${scored} hit, ${found}/${wanted} wanted funds found`);
}
