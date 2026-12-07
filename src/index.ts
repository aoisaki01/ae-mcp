#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getConfig } from "./config.js";
import {
  registerGuidanceResourcesAndPrompts,
  SERVER_INSTRUCTIONS,
} from "./mcp/guidance.js";
import { registerAllTools } from "./tools/registerTools.js";

const server = new McpServer(
  {
    name: "after-effects-2024-mcp",
    version: "3.0.0",
  },
  {
    instructions: SERVER_INSTRUCTIONS,
  }
);

const toolCount = registerAllTools(server);
registerGuidanceResourcesAndPrompts(server);

async function main() {
  const cfg = getConfig();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `[ae-mcp-server] Ready on stdio (v3.0.0 | profile=${cfg.toolProfile} | ${toolCount} tools, 4 resources, 4 prompts)`
  );
}

main().catch((err) => {
  console.error("[ae-mcp-server] Fatal error:", err);
  process.exit(1);
});
