import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSvgToAePaths } from "../dist/utils/svgParser.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverEntry = path.resolve(__dirname, "../dist/index.js");

async function connectWithProfile(profile) {
  const env = { ...process.env };
  if (profile) env.AE_MCP_PROFILE = profile;
  const transport = new StdioClientTransport({
    command: "node",
    args: [serverEntry],
    env,
  });
  const client = new Client({ name: `ae-mcp-smoke-${profile || "default"}`, version: "3.0.0" });
  await client.connect(transport);
  return client;
}

// 1. Default / Full profile checks
const client = await connectWithProfile("full");
const instructions = client.getInstructions();
if (!instructions || !instructions.includes("ae_project_snapshot")) {
  throw new Error("Server instructions missing or incomplete.");
}
console.log(`Server instructions loaded (${instructions.length} chars)`);

const { tools } = await client.listTools();
console.log(`Registered MCP tools (full): ${tools.length}`);
if (tools.length !== 112) {
  throw new Error(`Expected 112 tools in full profile, got ${tools.length}`);
}

// Verify zero hardcoded required layerIndex schemas & every tool has annotations
const badLayerIndex = [];
const missingAnnotations = [];
for (const t of tools) {
  const req = t.inputSchema?.required || [];
  if (req.includes("layerIndex")) badLayerIndex.push(t.name);
  if (!t.annotations) missingAnnotations.push(t.name);
}
if (badLayerIndex.length > 0) {
  throw new Error(`Tools still requiring layerIndex: ${badLayerIndex.join(", ")}`);
}
if (missingAnnotations.length > 0) {
  throw new Error(`Tools missing ToolAnnotations: ${missingAnnotations.join(", ")}`);
}
console.log("Verified: 0 tools require layerIndex, 112/112 tools include ToolAnnotations.");

// 2. Resources checks
const { resources } = await client.listResources();
console.log(`Registered MCP resources: ${resources.length}`);
if (resources.length !== 4) {
  throw new Error(`Expected 4 resources, got ${resources.length}`);
}
for (const uri of ["ae://guides/gotchas", "ae://guides/matchnames", "ae://guides/recipes"]) {
  const r = await client.readResource({ uri });
  const text = r.contents?.[0]?.text || "";
  if (text.length < 200) throw new Error(`Resource ${uri} content unexpectedly short.`);
}
console.log("Verified: static guidance resources readable.");

// 3. Prompts checks
const { prompts } = await client.listPrompts();
console.log(`Registered MCP prompts: ${prompts.length}`);
if (prompts.length !== 4) {
  throw new Error(`Expected 4 prompts, got ${prompts.length}`);
}
const promptRes = await client.getPrompt({ name: "build_sketch_reel", arguments: { topic: "Solar Microgrids" } });
if (!promptRes.messages?.[0]?.content?.text?.includes("Solar Microgrids")) {
  throw new Error("Prompt build_sketch_reel did not render expected topic.");
}
console.log("Verified: 4 MCP prompts active.");

// 4. Unit check for zero-dependency SVG parser
const sampleSvg = `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(10, 5)">
    <rect x="20" y="20" width="140" height="140" rx="20" fill="#181c26" stroke="#fbc50f" stroke-width="6"/>
    <circle cx="90" cy="90" r="36" fill="#4f7cff"/>
    <path d="M40 120 Q90 40 140 120 A30 30 0 01170 140 C150 160 60 160 40 120 Z" fill="none" stroke="#ffffff" stroke-width="5"/>
  </g>
</svg>`;
const parsedSvg = parseSvgToAePaths(sampleSvg, { targetWidth: 240 });
if (parsedSvg.paths.length !== 3) {
  throw new Error(`Expected 3 parsed SVG shape groups, got ${parsedSvg.paths.length}`);
}
if (parsedSvg.paths[2].subPaths[0].vertices.length < 3) {
  throw new Error("SVG path with Q/A/C/Z failed to parse vertices.");
}
console.log(`Verified SVG parser: ${parsedSvg.paths.length} groups, scaleFactor=${parsedSvg.scaleFactor}`);

const callAndParse = async (name, args) => {
  const res = await client.callTool({ name, arguments: args });
  return JSON.parse(res.content[0].text);
};

// 5. Local audit & CLI checks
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

// 6. Audio beat detection check (if sample audio exists)
const sampleAudio = "C:\\Users\\Carlos\\Documents\\antigravity\\agitated-raman\\shorts\\mcb_listrik_jeglek_ae\\assets\\audio.wav";
if (fs.existsSync(sampleAudio)) {
  const beatRes = await callAndParse("ae_audio_detect_beats", { audioPath: sampleAudio, sensitivity: 0.6 });
  if (!beatRes.ok || beatRes.data.beatCount < 10) {
    throw new Error(`Audio beat detection failed: ${JSON.stringify(beatRes)}`);
  }
  console.log(
    `ae_audio_detect_beats: ok=${beatRes.ok}, dur=${beatRes.data.durationSec}s, bpm=${beatRes.data.estimatedBpm}, beats=${beatRes.data.beatCount}, silences=${beatRes.data.silenceSegments.length}`
  );
}

await client.close();

// 7. Profile filtering checks (production & core)
const prodClient = await connectWithProfile("production");
const prodTools = (await prodClient.listTools()).tools;
console.log(`Registered MCP tools (production): ${prodTools.length}`);
if (prodTools.length !== 39) {
  throw new Error(`Expected 39 tools in production profile, got ${prodTools.length}`);
}
await prodClient.close();

const coreClient = await connectWithProfile("core");
const coreTools = (await coreClient.listTools()).tools;
console.log(`Registered MCP tools (core): ${coreTools.length}`);
if (coreTools.length !== 95) {
  throw new Error(`Expected 95 tools in core profile, got ${coreTools.length}`);
}
await coreClient.close();

console.log("ALL V3.0 SMOKE TESTS PASSED!");
