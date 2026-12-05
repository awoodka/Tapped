import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { widgetHtml } from "./widget-html.ts";

// Drives the widget in headless Chrome against a live server: node drive.ts <outDir> <fixture> <script.json>
// Scripts live in widget/drive/: demo.json runs on fixture confirm, sprout.json on sprout-confirm.
// The script is a list of steps: {"js": "..."} runs in the page, {"shot": "name"} saves a screenshot,
// {"wait": ms} pauses, {"expect": "js returning true"} fails the run when false.
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [outDir, fixture, scriptFile] = process.argv.slice(2);
const mcp = process.env.MCP_URL ?? "http://localhost:3001/mcp";
const width = Number(process.env.PREVIEW_WIDTH ?? 1180);
mkdirSync(outDir, { recursive: true });

const result = readFileSync(new URL(`../widget/preview/${fixture}.json`, import.meta.url), "utf8");
const page = (await widgetHtml("tapped"))
  .replace('<html lang="en">', '<html lang="en" data-theme="dark">')
  .replace("<script>", () => `<script>window.__TAPPED_PREVIEW__=${result};window.__TAPPED_MCP_URL__=${JSON.stringify(mcp)};</script><script>`);
const file = `${outDir}/drive-${fixture}.html`;
writeFileSync(file, page);

const port = 9333;
const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--disable-web-security",
  `--user-data-dir=${outDir}/chrome-profile`, `--remote-debugging-port=${port}`, `--window-size=${width},1000`, `file://${file}`,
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
  const evaluate = async (js: string) => (await send("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true })).result?.result?.value;

  await sleep(800);
  for (const step of JSON.parse(readFileSync(scriptFile, "utf8"))) {
    if (step.js) await evaluate(step.js);
    if (step.wait) await sleep(step.wait);
    if (step.expect) {
      const ok = await evaluate(step.expect);
      console.log(`${ok === true ? "PASS" : "FAIL"} ${step.expect}`);
      if (ok !== true) process.exitCode = 1;
    }
    if (step.shot) {
      const h = await evaluate("Math.ceil(document.documentElement.scrollHeight)");
      await send("Emulation.setDeviceMetricsOverride", { width, height: h, deviceScaleFactor: 1, mobile: false });
      const { result: shot } = await send("Page.captureScreenshot", { format: "png" });
      writeFileSync(`${outDir}/${step.shot}.png`, Buffer.from(shot.data, "base64"));
      console.log(`${outDir}/${step.shot}.png`);
    }
  }
  ws.close();
} finally {
  chrome.kill();
}
