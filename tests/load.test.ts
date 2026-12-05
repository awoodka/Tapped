import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { DataError, loadDataset } from "../server/data/load.ts";

const fixtures = fileURLToPath(new URL("./fixtures", import.meta.url));
const dataDir = process.env.TAPPED_DATA_DIR ?? fileURLToPath(new URL("../data", import.meta.url));
const SEVEN = [
  "categories.json",
  "team_facts.json",
  "offices.json",
  "funds.json",
  "rules.json",
  "calendar.json",
  "discrepancies.json",
];

function problemsAfter(file: string, corrupt: (rows: any[]) => void): string[] {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tapped-load-"));
  try {
    fs.cpSync(fixtures, dir, { recursive: true });
    const full = path.join(dir, file);
    const rows = JSON.parse(fs.readFileSync(full, "utf8"));
    corrupt(rows);
    fs.writeFileSync(full, JSON.stringify(rows));
    let caught: unknown;
    try {
      loadDataset(dir);
    } catch (e) {
      caught = e;
    }
    assert.ok(caught instanceof DataError, "corrupted data throws DataError");
    return caught.problems;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const names = (problems: string[], prefix: string) =>
  assert.ok(
    problems.some((p) => p.startsWith(prefix)),
    `expected a problem starting "${prefix}", got:\n${problems.join("\n")}`,
  );

test("the fixtures load", () => {
  const ds = loadDataset(fixtures);
  assert.deepEqual(
    ds.funds.map((f) => [f.id, f.status]),
    [
      ["fund_alpha", "encoded"],
      ["fund_beta", "encoded"],
      ["fund_gamma", "listed"],
    ],
  );
});

test("a date that does not exist names the file and field", () => {
  const problems = problemsAfter("rules.json", (rows) => {
    rows[0].quote.verified_on = "2026-02-30";
  });
  names(problems, "rules.json: [0].quote.verified_on: not a real YYYY-MM-DD date");
});

test("a rule for an unknown fund names the file and field", () => {
  const problems = problemsAfter("rules.json", (rows) => {
    rows[2].fund_id = "fund_nope";
  });
  names(problems, "rules.json: [2].fund_id:");
});

test("a shortened quote with an ellipsis is rejected", () => {
  names(
    problemsAfter("rules.json", (rows) => {
      rows[1].quote.text = "FIXTURE: Alpha does not ... reimburse.";
    }),
    "rules.json: [1].quote.text:",
  );
  names(
    problemsAfter("calendar.json", (rows) => {
      rows[0].quote.text = "FIXTURE: Alpha opens… later.";
    }),
    "calendar.json: [0].quote.text:",
  );
});

test("the real data dir loads when all seven files are present", (t) => {
  const missing = SEVEN.filter((f) => !fs.existsSync(path.join(dataDir, f)));
  if (missing.length > 0) {
    t.skip(`${dataDir} is missing ${missing.join(", ")}`);
    return;
  }
  const ds = loadDataset(dataDir);
  assert.ok(ds.funds.some((f) => f.status === "encoded"), "real data has at least one encoded fund");
});
