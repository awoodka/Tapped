# pipeline

Builds and checks everything under `data/`. Needs Node 23.6 or later, which runs TypeScript directly, and `pdftotext` for PDF sources (`brew install poppler`). Each command installs its own dependencies on first run.

| Command | What it does |
| --- | --- |
| `pipeline/build` | Merges `pipeline/funds/*.ts` into the contract files in `data/` and the per-fund `*.sources.md` logs into `data/SOURCES.md`. |
| `pipeline/validate` | Checks `data/` against `schema/types.ts` and the contract rules, then runs every test case through the reference engine in `lib/verdict.ts`. Exits 1 on any problem. Run before every commit. |
| `pipeline/recheck` | Re-fetches every quoted page and checks each quote is still on it. Writes `data/recheck_report.json`. Never edits data. `--cached` uses the local page cache instead. |
| `pipeline/read <url>` | Prints the text of a page or PDF exactly as `recheck` sees it. Copy quotes from this output. |

Edit the fund files in `pipeline/funds/`, never the generated files in `data/`. Only `categories.json`, `team_facts.json` and `CHANGELOG.md` in `data/` are edited by hand. One file per fund keeps parallel work from colliding.
