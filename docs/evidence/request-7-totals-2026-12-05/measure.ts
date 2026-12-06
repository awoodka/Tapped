import { readFileSync } from "node:fs";

const [engineDir, mode] = process.argv.slice(2);
const REPO = new URL("../../../", import.meta.url).pathname;
const { plan, usd } = await import(`${engineDir}/server/engine/plan.ts`);
const { loadDataset } = await import(`${engineDir}/server/data/load.ts`);
const base = loadDataset(REPO + "data/");
const NOT_FOR_COSTS = new Set(["prize", "stipend", "investment"]);
const ds = mode === "today" ? base : { ...base, funds: base.funds.map((f) => (NOT_FOR_COSTS.has(f.kind) ? { ...f, status: "listed" } : f)) };

for (const name of ["cart", "sprout"]) {
  const cart = JSON.parse(readFileSync(`${REPO}docs/demo/${name}.json`, "utf8"));
  for (const as_of of ["2026-12-05", "2027-02-15"]) {
    const { result } = plan(ds, { costs: cart.costs, team: cart.team, as_of });
    const usedByFund = new Map<string, number>();
    let outside = 0;
    const rows = result.lines.map((l) => {
      const opt = l.verdict === "pass" ? null : (l.outside ?? [])[0];
      let counted = "";
      if (opt) {
        const used = usedByFund.get(opt.fund_id) ?? 0;
        if (opt.amount_max == null || used + l.amount <= opt.amount_max) {
          usedByFund.set(opt.fund_id, used + l.amount);
          outside += l.amount;
          counted = ` +${usd(l.amount)} from ${opt.fund_id}`;
        } else counted = ` ${opt.fund_id} cap reached`;
      }
      return `    ${l.verdict.padEnd(7)} ${usd(l.amount).padStart(7)}  ${l.item.padEnd(26)} ${(l.fund_id ?? "-").padEnd(14)} ${l.message}${counted}`;
    });
    const total = mode === "outside" ? `${usd(result.total_covered)} UMD + ${usd(outside)} outside = ${usd(result.total_covered + outside)}` : usd(result.total_covered);
    console.log(`${name} ${as_of} [${mode}] covered ${total} of ${usd(result.total)}`);
    console.log(rows.join("\n"));
  }
}
