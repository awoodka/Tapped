# Demo totals under request 7

Run on 2026-12-05 with the data at 11867d3 and the carts in `docs/demo/`. `measure.ts` calls the plan engine in-process, with no server, in three modes:

| Mode | Engine | What it shows |
| --- | --- | --- |
| `today` | HEAD (11867d3) | The live totals. |
| `noprize` | HEAD | Prizes, stipends and investments taken out of verdicts by treating them as listed. |
| `outside` | f95a0a3, the last commit with the outside pass | `noprize`, plus outside money counted under request 7's rules. A line already covered by a UMD fund adds nothing, and each outside fund counts at most its `amount_max`. |

To rerun, extract each engine with `git archive <commit> server schema | tar -x -C <dir>`, give it a `server/node_modules` installed from `server/package-lock.json`, and run `node measure.ts <dir> <mode>`. `output.txt` is the result.
