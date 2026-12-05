import type { McpServer } from "@modelcontextprotocol/server";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import { widgetHtml } from "./widget-html.ts";

const STEP0_URI = "ui://tapped/step0.html";

export function registerStep0(server: McpServer) {
  registerAppTool(
    server,
    "step0_roll",
    {
      title: "Step 0 roll",
      description: "Test tool. Call only when the user asks to run the Tapped step 0 test. Returns a random number.",
      inputSchema: z.object({ source: z.string().optional() }),
      _meta: {
        ui: { resourceUri: STEP0_URI, visibility: ["model", "app"] },
        "openai/outputTemplate": STEP0_URI,
        "openai/widgetAccessible": true,
      },
    },
    async ({ source }) => {
      const value = Math.floor(Math.random() * 1000);
      return {
        content: [{ type: "text", text: `Rolled ${value}` }],
        structuredContent: { value, source: source ?? "model", served_at: new Date().toISOString() },
      };
    },
  );
  registerAppResource(server, "Step 0 widget", STEP0_URI, { mimeType: RESOURCE_MIME_TYPE }, async () => ({
    contents: [{ uri: STEP0_URI, mimeType: RESOURCE_MIME_TYPE, text: await widgetHtml("step0"), _meta: { ui: { prefersBorder: true } } }],
  }));
}
