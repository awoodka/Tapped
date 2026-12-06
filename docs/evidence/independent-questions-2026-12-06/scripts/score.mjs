import { readFileSync, existsSync } from "node:fs";
const R = new URL("../", import.meta.url).pathname;
const read = (f) => JSON.parse(readFileSync(R + f, "utf8"));
const map = read("label-map.json");
const tally = {};
const add = (arm, key, n = 1) => { tally[arm] ??= {}; tally[arm][key] = (tally[arm][key] ?? 0) + n; };
const rows = [];
for (const f of ["grade-1.json", "grade-2.json"]) {
  if (!existsSync(R + "grading/" + f)) { console.log(`missing ${f}`); continue; }
  const gs = read("grading/" + f);
  if (gs.some((g) => g.id === "PRELIMINARY")) { console.log(`${f} is still a draft`); continue; }
  for (const g of gs) for (const L of ["X", "Y"]) {
    const arm = map[g.id][L], r = g[L];
    add(arm, r.grade); add(arm, "false_claims", (r.false_claims ?? []).length); add(arm, "items");
    rows.push(`${g.id} ${arm.padEnd(6)} ${r.grade.padEnd(10)} ${(r.false_claims ?? []).map((c) => c.claim.slice(0, 90)).join(" | ")}`);
  }
}
if (existsSync(R + "grading/grade-s.json")) for (const g of read("grading/grade-s.json")) for (const L of ["X", "Y"]) {
  const arm = map[g.id][L], r = g[L];
  for (const [k, v] of Object.entries(r.checklist)) { add("msg-" + arm, v); rows.push(`${k} ${arm.padEnd(6)} ${v}`); }
  add("msg-" + arm, "false_claims", (r.false_claims ?? []).length);
}
console.log(rows.join("\n"));
console.log(JSON.stringify(tally, null, 1));
