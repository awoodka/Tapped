import { App } from "@modelcontextprotocol/ext-apps";

const $ = (id: string) => document.getElementById(id)!;
const log = (line: string) => ($("log").textContent += `${new Date().toLocaleTimeString()} ${line}\n`);
const mark = (id: string) => $(id).classList.replace("no", "ok");

function show(structured: unknown) {
  const value = (structured as { value?: number } | undefined)?.value;
  if (typeof value === "number") $("value").textContent = String(value);
}

const app = new App({ name: "Tapped step 0", version: "0.1.0" });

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
  () => log("connected to host"),
  (error) => log(`connect failed: ${error instanceof Error ? error.message : String(error)}`),
);
