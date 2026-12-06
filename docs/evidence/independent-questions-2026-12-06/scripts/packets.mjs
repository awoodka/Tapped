import { readFileSync, writeFileSync, existsSync } from "node:fs";
const R = new URL("../", import.meta.url).pathname;
const read = (f) => JSON.parse(readFileSync(R + f, "utf8"));
const blind = (s) => s
  .replace(/\s*\((Verified|verified|Last verified|Checked)[^)]*\)\.?/g, "")
  .replace(/\s*(Verified|Last verified) (on )?(Dec(ember)?\.? 5|2026-12-05)[^.]*\./g, "")
  .replace(/\b(Tapped|the app|this app|the tools?|the planning tool|the lookup tool|the index|the records?|my records|the guide|the data(set)?)\b(?!\w)/gi, "my source")
  .replace(/\b(the funding tool|the funding app)\b/gi, "my source")
  .replace(/(^|[.!?]\s+)my source/g, (m, p) => p + "My source")
  .replace(/\b[a-z]+_[a-z_]+\b/g, (id) => id.replace(/_/g, " "));
const faq = read("questions-source.json");
const coin = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 2 === 0;
const map = {};
const make = (set, ids, extra) => {
  const w = Object.fromEntries(read(`answers/w-${set}.json`).map((a) => [a.id, a.reply]));
  const t = Object.fromEntries(read(`answers/t-${set}.json`).map((a) => [a.id, a.reply]));
  return ids.map((x) => {
    const flip = coin(x.id + set);
    map[x.id] = flip ? { X: "web", Y: "tapped" } : { X: "tapped", Y: "web" };
    const [X, Y] = flip ? [w[x.id], t[x.id]] : [t[x.id], w[x.id]];
    return { id: x.id, question: x.question, ...extra(x), reply_X: blind(X ?? "(no reply)"), reply_Y: blind(Y ?? "(no reply)") };
  });
};
for (const set of ["1", "2"]) {
  if (!existsSync(R + `answers/w-${set}.json`) || !existsSync(R + `answers/t-${set}.json`)) continue;
  const qs = read(`questions-${set}.json`);
  writeFileSync(R + `grading/packet-${set}.json`, JSON.stringify(make(set, qs, (x) => ({ answer_page: faq[Number(x.id.slice(1)) - 1].answer_page })), null, 1));
}
if (existsSync(R + "answers/w-s.json") && existsSync(R + "answers/t-s.json"))
  writeFileSync(R + "grading/packet-s.json", JSON.stringify(make("s", read("messages-s.json"), () => ({})), null, 1));
const old = existsSync(R + "label-map.json") ? read("label-map.json") : {};
writeFileSync(R + "label-map.json", JSON.stringify({ ...old, ...map }, null, 1));
console.log("packets written:", Object.keys(map).join(" "));
