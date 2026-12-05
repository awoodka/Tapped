import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { widgetHtml } from "./widget-html.ts";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outDir = process.argv[2] ?? "/tmp/tapped-preview";
const names = process.argv.slice(3);
const fixtures = fileURLToPath(new URL("../widget/preview/", import.meta.url));
mkdirSync(outDir, { recursive: true });

const html = await widgetHtml("tapped");
for (const name of names.length ? names : ["confirm", "path"]) {
  for (const theme of ["light", "dark"]) {
    const result = readFileSync(`${fixtures}${name}.json`, "utf8");
    const page = html
      .replace('<html lang="en">', `<html lang="en" data-theme="${theme}">`)
      .replace("<!--SCRIPT-->", "")
      .replace("<script>", () => `<script>window.__TAPPED_PREVIEW__=${result};</script><script>`);
    const file = `${outDir}/${name}-${theme}.html`;
    writeFileSync(file, page);
    execFileSync(CHROME, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--screenshot=${outDir}/${name}-${theme}.png`,
      `--window-size=${process.env.PREVIEW_WIDTH ?? 720},${process.env.PREVIEW_HEIGHT ?? 1500}`,
      `file://${file}`,
    ], { stdio: "ignore" });
    console.log(`${outDir}/${name}-${theme}.png`);
  }
}
