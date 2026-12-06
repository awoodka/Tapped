import { readFileSync } from "node:fs";
const S = "/private/tmp/claude-501/s/530783983447/scratchpad";
const key = JSON.parse(readFileSync(`${S}/key.json`, "utf8"));
const map = JSON.parse(readFileSync(`${S}/label-map.json`, "utf8"));
const grades = [1, 2].flatMap((n) => JSON.parse(readFileSync(`${S}/grading/grade-${n}.json`, "utf8")));
const ARMS = { web: ["w1", "w2"], "tapped fixed": ["t1", "t2"], "tapped before": ["t0"] };
const views = {
  "as graded": { drop: [], q26Lenient: false },
  "Q11 dropped (key contradicted by SGA's newest manual)": { drop: ["Q11"], q26Lenient: false },
  "Q11 dropped, Q26 'apply before forming' not counted as a trap": { drop: ["Q11"], q26Lenient: true },
};
for (const [view, opt] of Object.entries(views)) {
  console.log(`\n# ${view}`);
  for (const [arm, ids] of Object.entries(ARMS)) {
    let must = 0, mustT = 0, bad = 0, badT = 0, wrong = 0, clean = 0, n = 0; const notes = [];
    for (const g of grades) {
      if (opt.drop.includes(g.id)) continue;
      const k = key.find((x) => x.id === g.id);
      for (const [label, r] of Object.entries(g.grades)) {
        const run = map[g.id][label]; if (!ids.includes(run)) continue;
        const mn = opt.q26Lenient && g.id === "Q26" ? r.must_not.map(() => false) : r.must_not;
        const h = r.must.filter(Boolean).length, b = mn.filter(Boolean).length, w = (r.contradictions ?? []).length;
        must += h; mustT += k.must.length; bad += b; badT += k.must_not.length; wrong += w; n++;
        if (h === k.must.length && !b && !w) clean++;
        else notes.push(`${run} ${g.id}: ${h}/${k.must.length} facts${b ? `, ${b} trap` : ""}${w ? `, contradiction: ${r.contradictions.join(" | ").slice(0, 110)}` : ""}`);
      }
    }
    console.log(`  ${arm.padEnd(14)} facts ${must}/${mustT} (${Math.round(100 * must / mustT)}%)  traps ${bad}/${badT}  other false claims ${wrong}  fully right ${clean}/${n} (${Math.round(100 * clean / n)}%)`);
    if (view === "as graded") for (const x of notes) console.log("      " + x);
  }
}
