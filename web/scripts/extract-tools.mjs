import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC_FILE = path.resolve(HERE, "../../src/tools/registerTools.ts");
const OUT_FILE = path.resolve(HERE, "../src/data/tools.ts");

const src = fs.readFileSync(SRC_FILE, "utf8");

const DOMAINS = [
  { id: 1, key: "discovery", label: "System & Discovery", short: "System" },
  { id: 2, key: "project", label: "Project & Footage", short: "Project" },
  { id: 3, key: "comp", label: "Comps & Timeline", short: "Comps" },
  { id: 4, key: "layer", label: "Layers & Transform", short: "Layers" },
  { id: 5, key: "property", label: "Properties & Keys", short: "Properties" },
  { id: 6, key: "shape", label: "Shapes & Masks", short: "Shapes" },
  { id: 7, key: "text", label: "Text & Type", short: "Text" },
  { id: 8, key: "effect", label: "Effects & Presets", short: "Effects" },
  { id: 9, key: "expression", label: "Expressions", short: "Expressions" },
  { id: 10, key: "render", label: "Render & Headless CLI", short: "Render" },
  { id: 11, key: "menu", label: "Menu & Scripts", short: "Scripts" },
  { id: 12, key: "macro", label: "Production Macros (v2.0)", short: "Macros v2" },
  { id: 13, key: "studio", label: "Studio & Vision (v3.0)", short: "Studio v3" },
];

const EXAMPLES = {
  ae_project_snapshot: { compName: "Kinetic_SVG_Studio_16x9", includeExpressionErrors: true },
  ae_svg_import_as_shapes: {
    compName: "Kinetic_SVG_Studio_16x9",
    name: "Studio Aperture Emblem",
    svgCode: "<svg viewBox='0 0 200 200'><rect x='14' y='14' width='172' height='172' rx='38' fill='#151b2a' stroke='#4f7cff' stroke-width='6'/></svg>",
    targetWidth: 168,
    x: 960,
    y: 200,
    trimPaths: { startSec: 0.18, endSec: 1.45 },
  },
  ae_layout_arrange: {
    compName: "Kinetic_SVG_Studio_16x9",
    layerIds: [21, 22, 23],
    anchorPreset: "center",
    distribute: "row",
    gap: 44,
    centerX: 960,
    centerY: 766,
  },
  ae_comp_audit_layout: {
    compName: "Kinetic_SVG_Studio_16x9",
    sampleTimes: [2.8, 4.5],
    safeZonePreset: "hd_16x9",
  },
  ae_motion_apply_preset: {
    compName: "Kinetic_SVG_Studio_16x9",
    layerId: 19,
    preset: "masked_reveal_up",
    startSec: 0.45,
    durationSec: 0.72,
  },
  ae_camera_add_rig: {
    compName: "Kinetic_SVG_Studio_16x9",
    focalLength: 35,
    movePreset: "dolly_in",
    startSec: 0,
    endSec: 6.0,
    amount: 95,
  },
  ae_audio_detect_beats: {
    audioPath: "C:\\projects\\audio\\voiceover_mix.wav",
    sensitivity: 0.6,
    minIntervalSec: 0.35,
    addMarkersToComp: true,
  },
  ae_batch_execute: {
    undoLabel: "build_scene_1_hook",
    steps: [
      { command: "ae_comp_create", args: { name: "Scene 1 - Hook", width: 1080, height: 1920, duration: 5.03, frameRate: 30 } },
      { command: "ae_sketch_create_stage_shelf", args: { compId: "$0.id", cardY: 920, dustPuffs: true } },
      { command: "ae_sketch_create_banner", args: { compId: "$0.id", text: "NYALAIN RICE COOKER + AC...", y: 445, backgroundColor: "#fbc50f" } },
    ],
  },
  ae_sketch_create_paper_bg: { compName: "MCB_Listrik_Jeglek", gridSize: 80, parallax: true, driftX: 12, driftY: 8 },
  ae_sketch_create_banner: { compName: "Scene 1", text: "CEK DALAM MCB!", y: 445, backgroundColor: "#ef462b", textColor: "#ffffff", rotateDeg: -0.8 },
  ae_sketch_create_stage_shelf: { compName: "Scene 1", cardY: 920, cardWidth: 860, cardHeight: 500, dustPuffs: true },
  ae_sketch_add_line_boil: { compName: "MCB_Listrik_Jeglek", layerId: 7, amount: 8.5, size: 6.0, complexity: 4.0, boilFps: 6, roughenEdges: true, cameraBreathe: true },
  ae_sketch_add_highlighter_wipe: { compName: "MCB_Listrik_Jeglek", layerId: 5, startSec: 24.37, durationSec: 0.56, color: "#24993f" },
  ae_sketch_create_karaoke_captions: {
    compName: "MCB_Listrik_Jeglek",
    font: "SegoeUIBlack",
    fontSize: 38,
    pillY: 300,
    chunks: [{ startSec: 0, endSec: 1.48, words: [{ text: "Pernah", atSec: 0 }, { text: "nyalain", atSec: 1.24, highlight: true }] }],
  },
  ae_sketch_create_chart: {
    compName: "Scene 2 - Line Chart",
    chartType: "line",
    series: [{ label: "Harga Rumah Naik", color: "#ef462b", points: [[-285, 88], [260, -108]], startSec: 2.2, endSec: 5.0 }],
  },
  ae_doc_stabilo_follow_cam: { compName: "Doc_Timeline", headline: "GRID CAPACITY TRIPPED AT 16A", sourceCitation: "PLN Technical Manual", stabiloColor: "#fbc50f", durationSec: 5.0 },
  ae_qa_render_stills_batch: {
    compName: "Kinetic_SVG_Studio_16x9",
    returnImages: true,
    stills: [{ name: "mid", timeSeconds: 1.7, outputPath: "qa/mid.png" }, { name: "peak", timeSeconds: 4.5, outputPath: "qa/peak.png" }],
  },
};

const toolCallRe = /register(?:CepTool|Custom)\(\s*(\d+)\s*,\s*"(ae_[a-z0-9_]+)"\s*,\s*"([^"]+)"/g;

const LOCAL_TOOLS = new Set(["ae_list_presets", "ae_list_scripts", "ae_menu_find_command_id"]);
const CLI_TOOLS = new Set(["ae_cli_aerender", "ae_cli_run_headless_jsx"]);
const HYBRID_TOOLS = new Set(["ae_list_render_templates", "ae_audio_detect_beats"]);
const READ_ONLY_PREFIXES = [
  "ae_get_",
  "ae_list_",
  "ae_project_get_",
  "ae_project_list_",
  "ae_project_snapshot",
  "ae_comp_get_",
  "ae_comp_audit_",
  "ae_layer_list",
  "ae_layer_geometry",
  "ae_property_inspect",
  "ae_property_get",
  "ae_text_get",
  "ae_effect_list",
  "ae_expression_get",
  "ae_expression_scan",
  "ae_rq_list",
  "ae_menu_find",
  "ae_qa_",
  "ae_audio_detect_",
];

const tools = [];
const seen = new Set();
let tm;
while ((tm = toolCallRe.exec(src)) !== null) {
  const domainId = parseInt(tm[1], 10);
  const name = tm[2];
  const rawDesc = tm[3];
  if (seen.has(name)) continue;
  seen.add(name);

  const channel = LOCAL_TOOLS.has(name)
    ? "Local Audit"
    : CLI_TOOLS.has(name)
    ? "Headless CLI"
    : HYBRID_TOOLS.has(name)
    ? "CEP / Local"
    : "CEP Live";

  const undoable =
    channel === "CEP Live" &&
    !READ_ONLY_PREFIXES.some((p) => name.startsWith(p)) &&
    name !== "ae_project_save" &&
    name !== "ae_project_close" &&
    name !== "ae_comp_save_frame_png" &&
    name !== "ae_rq_render_live" &&
    name !== "ae_menu_execute_command" &&
    name !== "ae_script_run_file" &&
    name !== "ae_bridgetalk_send";

  tools.push({
    name,
    domainId,
    channel,
    undoable,
    description: rawDesc,
    exampleArgs:
      EXAMPLES[name] ||
      (name.includes("_comp_") || name.includes("_layer_")
        ? { compName: "Kinetic_SVG_Studio_16x9", ...(name.includes("_layer_") && !name.includes("_list") && !name.includes("_add_") ? { layerId: 19 } : {}) }
        : {}),
  });
}

if (tools.length !== 112) {
  throw new Error(`Expected 112 tools, parsed ${tools.length}`);
}

const out = `export interface ToolDomain {
  id: number;
  key: string;
  label: string;
  short: string;
}

export interface AeToolItem {
  name: string;
  domainId: number;
  channel: "CEP Live" | "Headless CLI" | "Local Audit" | "CEP / Local";
  undoable: boolean;
  description: string;
  exampleArgs: Record<string, unknown>;
}

export const TOOL_DOMAINS: ToolDomain[] = ${JSON.stringify(DOMAINS, null, 2)};

export const AE_TOOLS: AeToolItem[] = ${JSON.stringify(tools, null, 2)};
`;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, out, "utf8");
console.log(`Generated ${tools.length} tools across ${DOMAINS.length} domains -> ${OUT_FILE}`);
