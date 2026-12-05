import { randomBytes } from "node:crypto";
import { createServer as createHttpServer } from "node:http";
import { fileURLToPath } from "node:url";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { loadDataset } from "./data/load.ts";
import { proofFor } from "./proof.ts";
import { createMcpServer, type ServerContext } from "./mcp.ts";
import { registerStep0 } from "./step0.ts";

const port = Number(process.env.PORT ?? 3001);
const dataDir = process.env.TAPPED_DATA_DIR ?? fileURLToPath(new URL("../data/", import.meta.url));
const ds = loadDataset(dataDir);
const nyDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
const ctx: ServerContext = {
  ds,
  proof: proofFor(ds, dataDir),
  today: () => nyDate.format(new Date()),
  now: Date.now,
  confirmKey: randomBytes(32),
};
console.log(
  `Loaded ${dataDir}: ${ds.funds.length} funds, ${ds.rules.length} rules. Rule tests ${ctx.proof.rule_cases_passing}/${ctx.proof.rule_cases} passing.`,
);

const http = createHttpServer(async (req, res) => {
  const path = (req.url ?? "/").split("?")[0];
  if (path === "/healthz") {
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ok: true, ...ctx.proof }));
    return;
  }
  if (path !== "/mcp") {
    res.writeHead(404).end();
    return;
  }
  const server = createMcpServer(ctx);
  if (process.env.TAPPED_STEP0 === "1") registerStep0(server);
  const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => {
    transport.close().catch(() => {});
    server.close().catch(() => {});
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (error) {
    console.error("MCP request failed:", error instanceof Error ? error.message : error);
    if (!res.headersSent) {
      res.writeHead(500, { "content-type": "application/json" }).end(
        JSON.stringify({ jsonrpc: "2.0", error: { code: -32603, message: "Internal server error" }, id: null }),
      );
    }
  }
});

http.listen(port, () => console.log(`Tapped MCP server on http://localhost:${port}/mcp`));
