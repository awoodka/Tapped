const url = process.env.MCP_URL ?? ((import.meta.main && process.argv[2]) || "http://localhost:3001/mcp");
let id = 0;

export async function rpc(method: string, params: unknown = {}): Promise<any> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  });
  const body = await res.text();
  const data = body.startsWith("event:") ? body.split("\n").find((l) => l.startsWith("data: "))!.slice(6) : body;
  const msg = JSON.parse(data);
  if (msg.error) throw new Error(`${method}: ${JSON.stringify(msg.error)}`);
  return msg.result;
}

if (import.meta.main) {
  const init = await rpc("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "probe", version: "1" },
  });
  console.log("server:", init.serverInfo.name, init.protocolVersion);
  const { tools } = await rpc("tools/list");
  for (const t of tools) console.log("tool:", t.name, JSON.stringify(t._meta ?? {}));
  const { resources } = await rpc("resources/list");
  for (const r of resources) {
    const read = await rpc("resources/read", { uri: r.uri });
    const c = read.contents[0];
    console.log("resource:", r.uri, c.mimeType, `${c.text.length} chars`);
  }
  const call = (process.argv[3] && JSON.parse(process.argv[3])) ?? { name: tools[0].name, arguments: {} };
  const result = await rpc("tools/call", call);
  console.log("call:", call.name, JSON.stringify(result.structuredContent ?? result.content).slice(0, 2000));
}
