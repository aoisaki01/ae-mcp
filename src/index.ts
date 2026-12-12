#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getConfig } from "./config.js";
import {
  getServerInstructions,
  registerGuidanceResourcesAndPrompts,
} from "./mcp/guidance.js";
import { registerAllTools } from "./tools/registerTools.js";

async function main() {
  const cfg = getConfig();
  const server = new McpServer(
    {
      name: "after-effects-2024-mcp",
      version: "3.0.0",
    },
    {
      instructions: getServerInstructions(cfg.toolProfile),
    }
  );

  const toolCount = registerAllTools(server);
  registerGuidanceResourcesAndPrompts(server, cfg.toolProfile);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `[ae-mcp-server] Ready on stdio (v3.0.0 | profile=${cfg.toolProfile} | ${toolCount} tools, 4 resources, 4 prompts)`
  );
}

main().catch((err) => {
  console.error("[ae-mcp-server] Fatal error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
