import { McpServer } from "@modelcontextprotocol/server";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import { widgetHtml } from "./widget-html.ts";

const STEP0_URI = "ui://tapped/step0.html";

export async function createMcpServer(): Promise<McpServer> {
  const server = new McpServer({ name: "Tapped", version: "0.1.0" });

  let calls = 0;
  registerAppTool(
    server,
    "step0_roll",
    {
      title: "Step 0 roll",
      description: "Test tool. Call when the user asks to run the Tapped step 0 test. Returns a random number.",
      inputSchema: z.object({ source: z.string().optional() }),
      _meta: {
        ui: { resourceUri: STEP0_URI, visibility: ["model", "app"] },
        "openai/outputTemplate": STEP0_URI,
        "openai/widgetAccessible": true,
      },
    },
    async ({ source }) => {
      calls += 1;
      const value = Math.floor(Math.random() * 1000);
      const payload = { value, source: source ?? "model", served_at: new Date().toISOString() };
      return {
        content: [{ type: "text", text: `Rolled ${value}` }],
        structuredContent: payload,
      };
    },
  );

  registerAppResource(
    server,
    "Step 0 widget",
    STEP0_URI,
    { mimeType: RESOURCE_MIME_TYPE, _meta: { ui: { prefersBorder: true } } },
    async () => ({
      contents: [
        {
          uri: STEP0_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: await widgetHtml("step0"),
          _meta: { ui: { prefersBorder: true }, "openai/widgetDescription": "Shows the rolled number." },
        },
      ],
    }),
  );

  return server;
}
