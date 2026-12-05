import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverEntry = path.resolve(__dirname, "../dist/index.js");

const transport = new StdioClientTransport({
  command: "node",
  args: [serverEntry],
});

const client = new Client({ name: "ae-mcp-smoke-test", version: "1.0.0" });
await client.connect(transport);

const { tools } = await client.listTools();
console.log(`Registered MCP tools: ${tools.length}`);
if (tools.length !== 105) {
  throw new Error(`Expected 105 tools, got ${tools.length}`);
}

const callAndParse = async (name, args) => {
  const res = await client.callTool({ name, arguments: args });
  return JSON.parse(res.content[0].text);
};

const presets = await callAndParse("ae_list_presets", { scope: "all" });
console.log(`ae_list_presets: ok=${presets.ok}, total=${presets.data.total}`);

const scripts = await callAndParse("ae_list_scripts", { scope: "all" });
console.log(`ae_list_scripts: ok=${scripts.ok}, total=${scripts.data.total}`);

const tpls = await callAndParse("ae_list_render_templates", { preferLocal: true });
console.log(
  `ae_list_render_templates: ok=${tpls.ok}, RS=${tpls.data.renderSettingsTemplates.length}, OM=${tpls.data.outputModuleTemplates.length}`
);

const menu = await callAndParse("ae_menu_find_command_id", {
  label: "Create Shapes from Vector Layer",
  useStaticIndex: true,
});
console.log(`ae_menu_find_command_id: ok=${menu.ok}, matches=${menu.data.total}, firstId=${menu.data.matches?.[0]?.id}`);

const ver = await callAndParse("ae_cli_aerender", { versionOnly: true });
console.log(`ae_cli_aerender -version: ok=${ver.ok}, exitCode=${ver.data.exitCode}, stdout="${ver.data.stdout}"`);

await client.close();
console.log("ALL SMOKE TESTS PASSED!");
