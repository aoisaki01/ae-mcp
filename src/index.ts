#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAllTools } from "./tools/registerTools.js";

const server = new McpServer({
  name: "after-effects-2024-mcp",
  version: "2.0.0",
});

registerAllTools(server);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[ae-mcp-server] Ready on stdio (105 tools registered — v2.0)");
}

main().catch((err) => {
  console.error("[ae-mcp-server] Fatal error:", err);
  process.exit(1);
});
