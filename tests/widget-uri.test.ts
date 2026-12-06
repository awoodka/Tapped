import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { WIDGET_SOURCE_HASH, WIDGET_URI } from "../server/mcp.ts";

// ChatGPT keeps a widget's HTML by its address and does not fetch it again, so new widget code under an old address never reaches builders.
test("the widget address changes whenever the widget source changes", () => {
  const hash = createHash("sha256");
  for (const f of ["tapped.ts", "tapped.html"]) hash.update(readFileSync(new URL(`../widget/${f}`, import.meta.url)));
  const now = hash.digest("hex").slice(0, 12);
  assert.equal(
    WIDGET_SOURCE_HASH,
    now,
    `The widget changed. In server/mcp.ts move ${WIDGET_URI} into OLD_WIDGET_URIS, give WIDGET_URI the next version, and set WIDGET_SOURCE_HASH to "${now}".`,
  );
});
