import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { rpc } from "./probe.ts";
import { widgetHtml } from "./widget-html.ts";

// Drives the widget in headless Chrome against a live server: node drive.ts <outDir> <fixture> <script.json>
// <fixture> is a name in widget/preview/ (confirm, sprout-confirm) or a path to a captured .json.
// Scripts live in widget/drive/. The script is a list of steps:
//   {"js": "..."}      runs in the page, and a thrown error fails the run
//   {"expect": "js"}   fails the run when the expression is not true
//   {"width": n}       resizes the viewport (optional "height") and dispatches resize
//   {"shot": "name"}   saves a screenshot, as tall as the card when inline and as the viewport when fullscreen
//   {"wait": ms}       pauses
// Env: MCP_URL (default :3001), PREVIEW_WIDTH, PREVIEW_HEIGHT, TAPPED_THEME (dark|light),
// TAPPED_DISPLAY (JSON, a partial of the widget's display record, e.g. {"canFullscreen":false}).
// DRIVE_KEEP_TOKEN=1 keeps the fixture's own confirm key, which this server rejects, to test an expired card.
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [outDir, fixture, scriptFile] = process.argv.slice(2);
const mcp = process.env.MCP_URL ?? "http://localhost:3001/mcp";
let width = Number(process.env.PREVIEW_WIDTH ?? 1180);
let height = Number(process.env.PREVIEW_HEIGHT ?? 900);
const theme = process.env.TAPPED_THEME ?? "dark";
const display = process.env.TAPPED_DISPLAY ?? "{}";
mkdirSync(outDir, { recursive: true });

const fixtureFile = fixture.endsWith(".json") ? fixture : new URL(`../widget/preview/${fixture}.json`, import.meta.url);
const captured = JSON.parse(readFileSync(fixtureFile, "utf8"));
// A confirm token is signed by the server process that issued it, so a fixture captured on another
// run cannot confirm here. Ask this server for a fresh one for the same costs.
if (captured.structuredContent.stage === "confirm" && !process.env.DRIVE_KEEP_TOKEN) {
  const { costs, team } = captured._meta;
  const fresh = await rpc("tools/call", { name: "plan_funding", arguments: { costs, team, as_of: captured.structuredContent.as_of } });
  captured._meta.confirm_token = fresh._meta.confirm_token;
}
const result = JSON.stringify(captured);
const page = (await widgetHtml("tapped"))
  .replace('<html lang="en">', `<html lang="en" data-theme="${theme}">`)
  .replace(
    "<script>",
    () => `<script>window.__TAPPED_PREVIEW__=${result};window.__TAPPED_MCP_URL__=${JSON.stringify(mcp)};window.__TAPPED_DISPLAY__=${display};</script><script>`,
  );
const file = `${outDir}/drive-${fixture.split("/").pop()!.replace(/\.json$/, "")}.html`;
writeFileSync(file, page);

const port = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--disable-web-security",
  `--user-data-dir=${outDir}/chrome-profile`, `--remote-debugging-port=${port}`, `--window-size=${width},${height}`, `file://${file}`,
], { stdio: "ignore" });

try {
  let target: { webSocketDebuggerUrl: string } | undefined;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    target = await fetch(`http://localhost:${port}/json`).then((r) => r.json()).then((ts) => ts.find((t: { type: string }) => t.type === "page")).catch(() => undefined);
  }
  if (!target) throw new Error("Chrome did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok) => ws.addEventListener("open", ok, { once: true }));
  let seq = 0;
  const pending = new Map<number, (v: any) => void>();
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(String(e.data));
    pending.get(msg.id)?.(msg);
    pending.delete(msg.id);
  });
  const send = (method: string, params: object = {}) =>
    new Promise<any>((ok) => {
      const id = ++seq;
      pending.set(id, ok);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async (js: string) => (await send("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true })).result;
  const fail = (message: string) => {
    console.log(`FAIL ${message}`);
    process.exitCode = 1;
  };
  const resize = (w: number, h: number) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });

  await sleep(800);
  for (const step of JSON.parse(readFileSync(scriptFile, "utf8"))) {
    if (step.width) {
      width = step.width;
      height = step.height ?? height;
      await resize(width, height);
      await run("dispatchEvent(new Event('resize'))");
      await sleep(150);
    }
    if (step.js) {
      const r = await run(step.js);
      if (r?.exceptionDetails) fail(`${step.js}\n  ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    }
    if (step.wait) await sleep(step.wait);
    if (step.expect) {
      const ok = (await run(step.expect))?.result?.value;
      console.log(`${ok === true ? "PASS" : "FAIL"} ${step.expect}`);
      if (ok !== true) process.exitCode = 1;
    }
    if (step.shot) {
      const inline = (await run("document.body.dataset.layout !== 'wide' && document.body.dataset.layout !== 'narrow'"))?.result?.value;
      const h = inline ? Math.ceil((await run("document.body.getBoundingClientRect().height"))?.result?.value) : height;
      await resize(width, h);
      const { result: shot } = await send("Page.captureScreenshot", { format: "png" });
      writeFileSync(`${outDir}/${step.shot}.png`, Buffer.from(shot.data, "base64"));
      console.log(`${outDir}/${step.shot}.png ${width}x${h}`);
      await resize(width, height);
    }
  }
  ws.close();
} finally {
  chrome.kill();
}
