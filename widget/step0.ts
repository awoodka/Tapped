import { App } from "@modelcontextprotocol/ext-apps";

const $ = (id: string) => document.getElementById(id)!;
const log = (line: string) => ($("log").textContent += `${new Date().toLocaleTimeString()} ${line}\n`);
const mark = (id: string) => $(id).classList.replace("no", "ok");

function show(structured: unknown) {
  const value = (structured as { value?: number } | undefined)?.value;
  if (typeof value === "number") $("value").textContent = String(value);
}

const app = new App({ name: "Tapped step 0", version: "0.1.0" }, { availableDisplayModes: ["inline", "fullscreen"] });

function logContext(label: string, ctx: Record<string, unknown> | undefined) {
  if (!ctx) return log(`${label}: no host context`);
  const { displayMode, availableDisplayModes, containerDimensions, safeAreaInsets, platform } = ctx;
  log(`${label}: ${JSON.stringify({ displayMode, availableDisplayModes, containerDimensions, safeAreaInsets, platform })}`);
  if (displayMode === "fullscreen") mark("c-full");
  if (displayMode === "inline" && $("c-full").classList.contains("ok")) mark("c-back");
}

app.onhostcontextchanged = (ctx) => logContext("host context changed", { ...app.getHostContext(), ...ctx });

async function requestMode(mode: "inline" | "fullscreen") {
  log(`requesting ${mode}`);
  try {
    const result = await app.requestDisplayMode({ mode });
    log(`host answered mode ${result.mode}`);
    if (result.mode === "fullscreen") mark("c-full");
    if (mode === "inline" && result.mode === "inline") mark("c-back");
  } catch (error) {
    log(`requestDisplayMode failed: ${error instanceof Error ? error.message : String(error)}`);
    const openai = (window as unknown as { openai?: { requestDisplayMode?: (p: { mode: string }) => Promise<unknown> } }).openai;
    if (openai?.requestDisplayMode) {
      log("trying window.openai.requestDisplayMode");
      openai.requestDisplayMode({ mode }).then(
        (r) => log(`window.openai answered ${JSON.stringify(r)}`),
        (e) => log(`window.openai failed: ${e instanceof Error ? e.message : String(e)}`),
      );
    }
  }
}

$("full").addEventListener("click", () => requestMode("fullscreen"));
$("inline").addEventListener("click", () => requestMode("inline"));

app.ontoolinput = (params) => log(`tool-input ${JSON.stringify(params.arguments ?? {})}`);
app.ontoolresult = (result) => {
  mark("c-result");
  log(`tool-result ${JSON.stringify(result.structuredContent ?? {})}`);
  show(result.structuredContent);
};

$("again").addEventListener("click", async () => {
  log("calling step0_roll from widget");
  try {
    const result = await app.callServerTool({ name: "step0_roll", arguments: { source: "widget" } });
    mark("c-call");
    log(`callServerTool returned ${JSON.stringify(result.structuredContent ?? {})}`);
    show(result.structuredContent);
  } catch (error) {
    log(`callServerTool failed: ${error instanceof Error ? error.message : String(error)}`);
  }
});

app.connect().then(
  () => {
    log("connected to host");
    logContext("host context", app.getHostContext() as Record<string, unknown> | undefined);
  },
  (error) => log(`connect failed: ${error instanceof Error ? error.message : String(error)}`),
);
