import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const S = "/private/tmp/claude-501/s/530783983447/scratchpad";
const key = JSON.parse(readFileSync(`${S}/key.json`, "utf8"));
const read = (f) => JSON.parse(readFileSync(`${S}/umd-help/${f}`, "utf8"));
const sets = {
  w1: [...read("answers-w1a.json"), ...read("answers-w1b.json")],
  w2: [...read("answers-w2a.json"), ...read("answers-w2b.json")],
  t0: read("answers-t0.json"),
  t1: read("answers-t1.json"),
  t2: read("answers-t2.json"),
};
for (const [name, answers] of Object.entries(sets)) {
  const missing = key.filter((k) => !answers.some((a) => a.id === k.id)).map((k) => k.id);
  if (missing.length) throw new Error(`${name} has no answer for ${missing.join(", ")}`);
}
const blind = (s) => s
  .replace(/\b(the|this|your|my|that) (UMD )?(funding )?guide's (sources|pages)\b/gi, "my sources")
  .replace(/\b(the|this|your|my|that) (UMD )?(funding )?guide's\b/gi, "my source's")
  .replace(/\b(the|this|your|my|that) (UMD )?(funding )?guide\b/gi, "my source")
  .replace(/\bIts ((?:[A-Z][\w&.-]*\s){0,4})record\b/g, "The $1listing")
  .replace(/\b(the|this|that) (fund )?records\b/gi, "my sources")
  .replace(/\b(the|this|that) (fund )?record\b/gi, "my source")
  .replace(/\brecords\/[a-z0-9_]+\.txt\b/g, "a source")
  .replace(/(^|[.!?]\s+)my /g, (_, p) => p + "My ");
let seed = 20261206;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const letters = ["A", "B", "C", "D", "E"];
const map = {}, packets = [];
for (const k of key) {
  const order = Object.keys(sets).map((n) => [rand(), n]).sort((a, b) => a[0] - b[0]).map(([, n]) => n);
  map[k.id] = Object.fromEntries(order.map((n, i) => [letters[i], n]));
  packets.push({
    id: k.id, question: k.q, must: k.must, must_not: k.must_not,
    answers: Object.fromEntries(order.map((n, i) => [letters[i], blind(sets[n].find((a) => a.id === k.id).answer)])),
  });
}
mkdirSync(`${S}/grading`, { recursive: true });
writeFileSync(`${S}/grading/packet-1.json`, JSON.stringify(packets.slice(0, 13), null, 1));
writeFileSync(`${S}/grading/packet-2.json`, JSON.stringify(packets.slice(13), null, 1));
writeFileSync(`${S}/label-map.json`, JSON.stringify(map, null, 1));
const leaks = packets.flatMap((p) => Object.entries(p.answers).filter(([, a]) => /\bguide\b|records?\b|\.txt|lookup|Tapped/i.test(a)).map(([l]) => `${p.id}${l}`));
console.log(`packets written: ${packets.length} questions x 5 answers. Possible arm hints left: ${leaks.length ? leaks.join(" ") : "none"}`);
