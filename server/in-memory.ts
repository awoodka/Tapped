import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport } from "@modelcontextprotocol/server";
import { createMcpServer, type ServerContext } from "./mcp.ts";

export async function connectInMemory(ctx: ServerContext): Promise<Client> {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createMcpServer(ctx).connect(serverSide);
  const client = new Client({ name: "tapped-test", version: "1" });
  await client.connect(clientSide);
  return client;
}
