import { readFileSync } from "node:fs";
const S = "/private/tmp/claude-501/s/530783983447/scratchpad";
const key = JSON.parse(readFileSync(`${S}/key.json`, "utf8"));
const map = JSON.parse(readFileSync(`${S}/label-map.json`, "utf8"));
const grades = [1, 2].flatMap((n) => JSON.parse(readFileSync(`${S}/grading/grade-${n}.json`, "utf8")));
const ARMS = { "Web search only": ["w1", "w2"], "Tapped data, fixed (drop 10)": ["t1", "t2"], "Tapped data, before fixes": ["t0"] };
const runs = {};
for (const g of grades) {
  const k = key.find((x) => x.id === g.id);
  for (const [label, r] of Object.entries(g.grades)) {
    const run = map[g.id][label];
    const t = (runs[run] ??= { must: 0, mustTotal: 0, bad: 0, badTotal: 0, clean: 0, wrong: 0, byKind: {}, misses: [] });
    if (r.must.length !== k.must.length || r.must_not.length !== k.must_not.length) throw new Error(`${g.id}${label}: item count differs from the key`);
    const hits = r.must.filter(Boolean).length, bad = r.must_not.filter(Boolean).length, wrong = (r.contradictions ?? []).length;
    t.must += hits; t.mustTotal += k.must.length; t.bad += bad; t.badTotal += k.must_not.length; t.wrong += wrong;
    if (hits === k.must.length && bad === 0 && wrong === 0) t.clean++;
    const b = (t.byKind[k.kind] ??= { must: 0, mustTotal: 0, bad: 0 });
    b.must += hits; b.mustTotal += k.must.length; b.bad += bad;
    if (bad) t.misses.push(`${g.id} fell into: ${k.must_not.filter((_, i) => r.must_not[i]).join("; ")}`);
  }
}
const pct = (a, b) => `${a}/${b} (${Math.round((100 * a) / b)}%)`;
for (const [arm, ids] of Object.entries(ARMS)) {
  const sum = (f) => ids.reduce((s, id) => s + runs[id][f], 0);
  console.log(`\n## ${arm} (${ids.length} run${ids.length > 1 ? "s" : ""})`);
  console.log(`  correct facts stated: ${pct(sum("must"), sum("mustTotal"))}`);
  console.log(`  traps fallen into:    ${pct(sum("bad"), sum("badTotal"))}`);
  console.log(`  other false claims:   ${sum("wrong")}`);
  console.log(`  fully right answers:  ${pct(sum("clean"), 26 * ids.length)}`);
  const kinds = {};
  for (const id of ids) for (const [k, b] of Object.entries(runs[id].byKind)) { const x = (kinds[k] ??= { must: 0, mustTotal: 0, bad: 0 }); x.must += b.must; x.mustTotal += b.mustTotal; x.bad += b.bad; }
  console.log("  by kind: " + Object.entries(kinds).map(([k, b]) => `${k} ${b.must}/${b.mustTotal} facts, ${b.bad} traps`).join(" | "));
  for (const id of ids) for (const m of runs[id].misses) console.log(`    ${id}: ${m}`);
}
