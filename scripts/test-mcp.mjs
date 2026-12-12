import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const REPO_ROOT = process.cwd();
const SERVER_ENTRY = path.join(REPO_ROOT, "dist", "index.js");

function parseToolJson(res) {
  assert.ok(Array.isArray(res.content) && res.content.length > 0, "Expected non-empty content");
  const textBlock = res.content.find((c) => c.type === "text");
  assert.ok(textBlock, "Expected text block in tool result");
  return JSON.parse(textBlock.text);
}

async function withClient(envOverrides, fn) {
  const env = { ...process.env };
  for (const [k, v] of Object.entries(envOverrides)) {
    if (v === undefined) delete env[k];
    else env[k] = String(v);
  }
  const transport = new StdioClientTransport({
    command: "node",
    args: [SERVER_ENTRY],
    env,
    stderr: "pipe",
  });
  const client = new Client(
    { name: "ae-mcp-smoke", version: "3.0.0" },
    { capabilities: {} }
  );
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

async function runDirectTests() {
  // Default profile (AE_MCP_PROFILE unset -> "direct") even if ALLOW_RAW_JSX=true
  await withClient({ AE_MCP_PROFILE: undefined, ALLOW_RAW_JSX: "true" }, async (client) => {
    const instructions = client.getInstructions() || "";
    assert.ok(instructions.includes("direct"), "Server instructions should reflect direct mode");
    assert.ok(instructions.includes("ae_project_snapshot"), "Instructions should mention ae_project_snapshot");
    assert.ok(!instructions.includes("ae_cli_run_headless_jsx"), "Direct instructions must not recommend headless CLI");
    assert.ok(!instructions.includes("ae_expression_set"), "Direct instructions must not recommend ae_expression_set");

    const { tools } = await client.listTools();
    assert.equal(tools.length, 96, `Expected 96 tools in direct profile, got ${tools.length}`);

    const withMissingReqLayerIndex = tools.filter(
      (t) => Array.isArray(t.inputSchema?.required) && t.inputSchema.required.includes("layerIndex")
    );
    assert.equal(withMissingReqLayerIndex.length, 0, "No tool may require fragile layerIndex");

    const withAnnotations = tools.filter((t) => Boolean(t.annotations));
    assert.equal(withAnnotations.length, tools.length, "All direct tools must include ToolAnnotations");

    const names = new Set(tools.map((t) => t.name));
    for (const reqTool of [
      "ae_project_snapshot",
      "ae_selection_get",
      "ae_property_get_value",
      "ae_comp_audit_layout",
      "ae_qa_render_stills_batch",
      "ae_batch_execute",
      "ae_expression_get",
      "ae_expression_scan_errors",
      "ae_rq_add_comp",
      "ae_rq_queue_in_ame",
    ]) {
      assert.ok(names.has(reqTool), `Expected direct tool missing: ${reqTool}`);
    }

    for (const forbiddenTool of [
      "ae_eval_extendscript_raw",
      "ae_script_run_file",
      "ae_cli_aerender",
      "ae_cli_run_headless_jsx",
      "ae_menu_execute_command",
      "ae_menu_find_command_id",
      "ae_bridgetalk_send",
      "ae_expression_set",
      "ae_list_scripts",
      "ae_project_open",
      "ae_project_new_or_close",
      "ae_get_preferences",
      "ae_set_preference",
    ]) {
      assert.ok(!names.has(forbiddenTool), `Forbidden direct tool exposed: ${forbiddenTool}`);
    }

    const { resources } = await client.listResources();
    assert.equal(resources.length, 4, `Expected 4 MCP resources, got ${resources.length}`);
    const gotchas = await client.readResource({ uri: "ae://guides/gotchas" });
    const gotchasText = gotchas.contents[0]?.text || "";
    assert.ok(!gotchasText.includes("ae_cli_run_headless_jsx"), "direct gotchas must not recommend headless CLI");
    assert.ok(!gotchasText.includes("ae_expression_set"), "direct gotchas must not recommend ae_expression_set");

    const { prompts } = await client.listPrompts();
    assert.equal(prompts.length, 4, `Expected 4 MCP prompts, got ${prompts.length}`);
    const auditPrompt = await client.getPrompt({ name: "audit_and_fix_comp", arguments: {} });
    const auditPromptText = auditPrompt.messages[0]?.content?.text || "";
    assert.ok(auditPromptText.includes("ae_selection_get"), "direct audit prompt should include ae_selection_get");
    assert.ok(!auditPromptText.includes("ae_expression_set"), "direct audit prompt must not instruct ae_expression_set");

    const presetsRes = await client.callTool({ name: "ae_list_presets", arguments: {} });
    const presetsJson = parseToolJson(presetsRes);
    assert.equal(presetsJson.ok, true, "ae_list_presets should succeed");
    assert.ok(presetsJson.data.total > 0, "ae_list_presets should find local .ffx presets");

    const tplRes = await client.callTool({ name: "ae_list_render_templates", arguments: {} });
    const tplJson = parseToolJson(tplRes);
    assert.equal(tplJson.ok, true, "ae_list_render_templates should succeed");

    // Pre-execution ae_batch_execute validation suite (must reject before touching CEP bridge)
    const rejectedCases = [
      {
        label: "disallowed ae_eval_extendscript_raw in step 1",
        expectedCode: "COMMAND_NOT_IN_PROFILE_ALLOWLIST",
        steps: [
          { command: "ae_comp_create", args: { name: "TestComp", width: 1080, height: 1920 } },
          { command: "ae_eval_extendscript_raw", args: { code: "alert(1)" } },
        ],
      },
      {
        label: "disallowed ae_expression_set in step 1",
        expectedCode: "COMMAND_NOT_IN_PROFILE_ALLOWLIST",
        steps: [
          { command: "ae_comp_create", args: { name: "TestComp", width: 1080, height: 1920 } },
          { command: "ae_expression_set", args: { compId: "$0.id", layerId: 1, expression: "wiggle(2,10)" } },
        ],
      },
      {
        label: "nested ae_batch_execute",
        expectedCode: "NESTED_BATCH_FORBIDDEN",
        steps: [
          { command: "ae_batch_execute", args: { steps: [] } },
        ],
      },
      {
        label: "forward ref $1.id at step 0",
        expectedCode: "INVALID_BATCH_REFERENCE",
        steps: [
          { command: "ae_layer_set_transform", args: { layerId: "$1.id", opacity: 50 } },
          { command: "ae_layer_add_solid", args: { compId: 1, name: "BG" } },
        ],
      },
      {
        label: "$prev.id at step 0",
        expectedCode: "INVALID_BATCH_REFERENCE",
        steps: [
          { command: "ae_layer_set_transform", args: { layerId: "$prev.id", opacity: 50 } },
        ],
      },
      {
        label: "smuggled code arg",
        expectedCode: "PROHIBITED_CODE_ARGUMENT",
        steps: [
          { command: "ae_comp_create", args: { name: "X", code: "app.project.close()" } },
        ],
      },
      {
        label: "wrong literal arg type",
        expectedCode: "INVALID_BATCH_STEP_ARGS",
        steps: [
          { command: "ae_comp_create", args: { name: "X", width: "bad" } },
        ],
      },
    ];

    for (const tc of rejectedCases) {
      const res = await client.callTool({
        name: "ae_batch_execute",
        arguments: { undoLabel: "test-reject", steps: tc.steps },
      });
      assert.equal(res.isError, true, `Expected isError=true for ${tc.label}`);
      const json = parseToolJson(res);
      assert.equal(json.ok, false, `Expected ok=false for ${tc.label}`);
      assert.equal(
        json.error?.code,
        tc.expectedCode,
        `Expected ${tc.expectedCode} for ${tc.label}, got ${json.error?.code}: ${json.error?.message}`
      );
    }

    // Valid dollar text "$5.99" + valid promo batch passes server validation (will only fail on CEP connection if AE is closed)
    const priceAndRefRes = await client.callTool({
      name: "ae_batch_execute",
      arguments: {
        undoLabel: "promo-validation-check",
        steps: [
          { command: "ae_comp_create", args: { name: "PromoTest", width: 1080, height: 1920, duration: 5, frameRate: 30 } },
          { command: "ae_layer_add_text", args: { compId: "$0.id", text: "$5.99" } },
          { command: "ae_layer_set_transform", args: { compId: "$0.id", layerId: "$prev.id", opacity: 90 } },
        ],
      },
    });
    const priceJson = parseToolJson(priceAndRefRes);
    if (priceJson.ok === false) {
      assert.equal(priceAndRefRes.isError, true, "Tool failure response must set isError=true");
      assert.notEqual(priceJson.error?.code, "INVALID_BATCH_REFERENCE", '"$5.99" must not trigger INVALID_BATCH_REFERENCE');
      assert.notEqual(priceJson.error?.code, "INVALID_BATCH_STEP_ARGS", "Valid promo batch must pass schema pre-validation");
    }

    console.log(`Registered MCP tools (direct default): ${tools.length}`);
    console.log(`Direct instructions loaded (${instructions.length} chars)`);
    console.log(`ae_list_presets: ok=true, total=${presetsJson.data.total}`);
    console.log("Verified: 0 tools require layerIndex, 96/96 tools include ToolAnnotations.");
    console.log("Verified: strict pre-execution ae_batch_execute validation & isError=true passed.");
  });
}

function runInvalidProfileTest() {
  const env = { ...process.env, AE_MCP_PROFILE: "unknown_profile" };
  const res = spawnSync(process.execPath, [SERVER_ENTRY], {
    env,
    input: "",
    encoding: "utf8",
    timeout: 5000,
  });
  assert.notEqual(res.status, 0, "Unknown AE_MCP_PROFILE must exit non-zero");
  const combined = `${res.stderr || ""}\n${res.stdout || ""}`;
  assert.ok(combined.includes("unknown_profile") && combined.includes("AE_MCP_PROFILE"), "Unknown profile error must explain invalid AE_MCP_PROFILE");
  console.log("Verified: invalid AE_MCP_PROFILE fails closed cleanly.");
}

async function runSvgTest() {
  const { parseSvgToAePaths } = await import("../dist/utils/svgParser.js");
  const svg = `<svg viewBox="0 0 100 100" width="100" height="100">
    <rect x="10" y="10" width="30" height="20" fill="#ff0000"/>
    <circle cx="60" cy="60" r="15" fill="#00ff00"/>
    <path d="M10 80 L90 80 Z" stroke="#16161a" stroke-width="2"/>
  </svg>`;
  const parsed = parseSvgToAePaths(svg, { targetWidth: 120 });
  assert.equal(parsed.paths.length, 3);
  assert.equal(parsed.scaleFactor, 1.2);
  console.log(`Verified SVG parser: ${parsed.paths.length} groups, scaleFactor=${parsed.scaleFactor}`);
}

async function runLegacyProfileTests() {
  // full profile
  await withClient({ AE_MCP_PROFILE: "full", ALLOW_RAW_JSX: "false" }, async (client) => {
    const { tools } = await client.listTools();
    assert.equal(tools.length, 113, `Expected 113 tools in full profile, got ${tools.length}`);
    assert.equal(tools.filter((t) => Boolean(t.annotations)).length, 113, "All 113 full tools need annotations");

    const scriptsJson = parseToolJson(await client.callTool({ name: "ae_list_scripts", arguments: {} }));
    assert.equal(scriptsJson.ok, true);
    assert.ok(scriptsJson.data.total > 0, "Expected scripts on disk");

    const menuJson = parseToolJson(await client.callTool({ name: "ae_menu_find_command_id", arguments: { label: "Pre-compose" } }));
    assert.equal(menuJson.ok, true);
    assert.ok(menuJson.data.matches.length > 0);

    const rawBlockedRes = await client.callTool({ name: "ae_eval_extendscript_raw", arguments: { code: "1+1" } });
    assert.equal(rawBlockedRes.isError, true, "Blocked raw JSX must set isError=true");
    assert.equal(parseToolJson(rawBlockedRes).ok, false);

    const aerenderPath = "C:\\Program Files\\Adobe\\Adobe After Effects 2024\\Support Files\\aerender.exe";
    if (fs.existsSync(aerenderPath)) {
      const aerenderJson = parseToolJson(await client.callTool({ name: "ae_cli_aerender", arguments: { versionOnly: true } }));
      assert.equal(aerenderJson.ok, true);
      console.log(`ae_cli_aerender -version: ok=true, exitCode=${aerenderJson.exitCode}`);
    }
    console.log(`Registered MCP tools (full): ${tools.length}`);
  });

  // core profile
  await withClient({ AE_MCP_PROFILE: "core" }, async (client) => {
    const { tools } = await client.listTools();
    assert.equal(tools.length, 96, `Expected 96 tools in core profile, got ${tools.length}`);
    const names = new Set(tools.map((t) => t.name));
    assert.ok(names.has("ae_selection_get"), "core profile includes Domain 4 ae_selection_get");
    assert.ok(!names.has("ae_project_snapshot"), "core profile excludes Domain 13 ae_project_snapshot");
    console.log(`Registered MCP tools (core): ${tools.length}`);
  });

  // production profile
  await withClient({ AE_MCP_PROFILE: "production" }, async (client) => {
    const { tools } = await client.listTools();
    assert.equal(tools.length, 39, `Expected 39 tools in production profile, got ${tools.length}`);
    console.log(`Registered MCP tools (production): ${tools.length}`);
  });
}

async function main() {
  assert.ok(fs.existsSync(SERVER_ENTRY), `Missing built server at ${SERVER_ENTRY}. Run npm run build first.`);
  await runDirectTests();
  runInvalidProfileTest();
  await runSvgTest();
  await runLegacyProfileTests();
  console.log("ALL V3.0 + DIRECT PROFILE SMOKE TESTS PASSED!");
}

main().catch((err) => {
  console.error("Smoke test failed:", err);
  process.exit(1);
});
