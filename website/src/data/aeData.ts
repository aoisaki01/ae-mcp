export interface TimelineScene {
  id: string;
  label: string;
  timeSec: number;
  timecode: string;
  progressPct: number;
  still: string;
  stillAlt: string;
  trackColor: string;
  activeLayer: string;
  layerId: number;
  effectSummary: string;
  mcpCall: string;
}

export const TIMELINE_SCENES: TimelineScene[] = [
  {
    id: "s1-split",
    label: "Hook split stage",
    timeSec: 3.9,
    timecode: "00:00:03:27",
    progressPct: 7,
    still: "/media/mcb_s1_split.png",
    stillAlt: "Native After Effects render showing split whiteboard panels with AC, rice cooker, and tripped MCB breaker",
    trackColor: "#e5a93c",
    activeLayer: "Right Whiteboard [MCB Trip]",
    layerId: 412,
    effectSummary: "Turbulent Displace (8.5 / 6.0 / 4.0) + Roughen Edges (2.2 / 26) at 6fps",
    mcpCall: JSON.stringify(
      {
        tool: "ae_sketch_add_line_boil",
        arguments: {
          compId: 101,
          layerId: 412,
          amount: 8.5,
          size: 6.0,
          complexity: 4.0,
          boilFps: 6,
          roughenEdges: true,
          cameraBreathe: true,
        },
      },
      null,
      2
    ),
  },
  {
    id: "s2-stamp",
    label: "Stamp reveal",
    timeSec: 8.6,
    timecode: "00:00:08:18",
    progressPct: 16,
    still: "/media/mcb_s2_stamp.png",
    stillAlt: "Native After Effects render with tilted red rubber stamp reading CEK DALAM MCB over the breaker box",
    trackColor: "#e06c58",
    activeLayer: "Stamp Slam Null",
    layerId: 448,
    effectSummary: "Whiteboard stage + 6 dust puffs + scale slam 235% -> 94% -> 100%",
    mcpCall: JSON.stringify(
      {
        tool: "ae_sketch_create_stage_shelf",
        arguments: {
          compId: 108,
          cardWidth: 860,
          cardHeight: 500,
          cardY: 920,
          dustPuffs: true,
          animateSquashLand: true,
        },
      },
      null,
      2
    ),
  },
  {
    id: "s3-xray",
    label: "Bimetal X-ray",
    timeSec: 18.6,
    timecode: "00:00:18:18",
    progressPct: 33,
    still: "/media/mcb_s3_xray.png",
    stillAlt: "Native After Effects X-ray cutaway showing curved red bimetal strip inside an amber magnifying lens",
    trackColor: "#4ca3dd",
    activeLayer: "Bimetal Bent [Shape]",
    layerId: 509,
    effectSummary: "Bezier path tangents + 16 AMPERE badge pop + bottom banner",
    mcpCall: JSON.stringify(
      {
        tool: "ae_shape_set_path",
        arguments: {
          compId: 114,
          layerId: 509,
          propertyPath: ["ADBE Root Vectors Group", "G", "ADBE Vectors Group", "P", "ADBE Vector Shape"],
          vertices: [[0, -68], [40, 2], [0, 74]],
          closed: false,
        },
      },
      null,
      2
    ),
  },
  {
    id: "wipe-green",
    label: "Highlighter wipe",
    timeSec: 24.6,
    timecode: "00:00:24:18",
    progressPct: 44,
    still: "/media/mcb_wipe_green.png",
    stillAlt: "Diagonal 12 degree green highlighter bar sweeping across the composition transition",
    trackColor: "#3fb984",
    activeLayer: "Highlighter Wipe Bar",
    layerId: 19,
    effectSummary: "ADBE Linear Wipe (-78 deg) synced with 12 deg rotated bar",
    mcpCall: JSON.stringify(
      {
        tool: "ae_sketch_add_highlighter_wipe",
        arguments: {
          compId: 101,
          layerId: 18,
          startSec: 24.37,
          durationSec: 0.56,
          color: "#24993f",
        },
      },
      null,
      2
    ),
  },
  {
    id: "s4-shield",
    label: "Safety shield",
    timeSec: 28.4,
    timecode: "00:00:28:12",
    progressPct: 52,
    still: "/media/mcb_s4_shield.png",
    stillAlt: "Native After Effects render showing green safety shield protecting a copper wire",
    trackColor: "#3fb984",
    activeLayer: "White Checkmark [Trim Paths]",
    layerId: 562,
    effectSummary: "ADBE Vector Filter - Trim animated 0% -> 100% over 0.5s",
    mcpCall: JSON.stringify(
      {
        tool: "ae_sketch_create_karaoke_captions",
        arguments: {
          compId: 101,
          font: "SegoeUIBlack",
          fontSize: 38,
          pillY: 300,
          chunkCount: 36,
        },
      },
      null,
      2
    ),
  },
  {
    id: "s5-steps",
    label: "Panel checklist",
    timeSec: 39.6,
    timecode: "00:00:39:18",
    progressPct: 71,
    still: "/media/mcb_s5_steps.png",
    stillAlt: "Native After Effects render of three MCB circuit modules and three colored checklist bars",
    trackColor: "#e5a93c",
    activeLayer: "Checklist Whiteboard",
    layerId: 618,
    effectSummary: "Three staggered breaker modules + progressive checklist bars",
    mcpCall: JSON.stringify(
      {
        tool: "ae_batch_execute",
        arguments: {
          undoLabel: "scene_5_checklist",
          steps: [
            { command: "ae_layer_add_shape", args: { compId: 120, name: "Bar Step 2" } },
            { command: "ae_layer_set_transform", args: { compId: 120, layerId: "$prev.id", position: [540, 1292] } },
          ],
        },
      },
      null,
      2
    ),
  },
  {
    id: "s7-outro",
    label: "House & CTA",
    timeSec: 56.1,
    timecode: "00:00:56:03",
    progressPct: 96,
    still: "/media/mcb_s7_outro.png",
    stillAlt: "Native After Effects outro showing illustrated house with pulsing red heart and two action banners",
    trackColor: "#4ca3dd",
    activeLayer: "Red Heart [Scale Expression]",
    layerId: 691,
    effectSummary: "Sine scale expression + dual comic CTA banners + aerender MFR export",
    mcpCall: JSON.stringify(
      {
        tool: "ae_cli_aerender",
        arguments: {
          projectPath: "C:\\shorts\\mcb_listrik_jeglek.aep",
          compName: "MCB_Listrik_Jeglek",
          omTemplate: "H.264 - Match Render Settings - 15 Mbps",
          mfr: { enabled: true, maxCpuPct: 80 },
        },
      },
      null,
      2
    ),
  },
];

export interface PipelineBeat {
  id: string;
  heading: string;
  summary: string;
  toolName: string;
  spec: string;
  image: string;
  imageAlt: string;
}

export const PIPELINE_BEATS: PipelineBeat[] = [
  {
    id: "beat-stage",
    heading: "Zero-offset stage and 80px grid",
    summary:
      "The background expression shifts Grid Corner with Anchor so 80px squares stay constant, while the whiteboard parents to a resting SquashLand null before keyframes are written.",
    toolName: "ae_sketch_create_stage_shelf",
    spec: "80x80px parallax · 0px parenting drift",
    image: "/media/after_v2_scene1_hook.png",
    imageAlt: "Native After Effects hook frame on a wooden shelf over 80px graph paper",
  },
  {
    id: "beat-crinkle",
    heading: "Hand-inked crinkly outline boil",
    summary:
      "High-complexity Turbulent Displace paired with Roughen Edges at 6fps gives vector boxes, wood grain, and glyphs an inked paper contour without external textures.",
    toolName: "ae_sketch_add_line_boil",
    spec: "Amount 8.5 · Size 6.0 · Complexity 4.0 · 6fps",
    image: "/media/crinkle_closeup.png",
    imageAlt: "Close-up crop showing crinkly hand-inked outline boil on whiteboard cards and shelf wood grain",
  },
  {
    id: "beat-karaoke",
    heading: "Diagonal wipes and karaoke sync",
    summary:
      "A Linear Wipe follows a 12-degree highlighter bar between scenes while CaptionPill_Karaoke flips word colors from upcoming grey to active ink with pop-in markers.",
    toolName: "ae_sketch_create_karaoke_captions",
    spec: "SegoeUIBlack · baselineShift 0 · 36 chunks",
    image: "/media/after_v2_transition_wipe.png",
    imageAlt: "Diagonal green highlighter bar wiping across the frame between two sketch scenes",
  },
  {
    id: "beat-qa",
    heading: "Batch still QA and MP4 render",
    summary:
      "Every build dumps verification PNGs with async file-flush polling, then sends the finished timeline to aerender with multi-frame rendering enabled.",
    toolName: "ae_qa_render_stills_batch",
    spec: "1,733 frames · 1m 19s via aerender",
    image: "/media/mcb_s6_house.png",
    imageAlt: "Final verified After Effects scene with cozy lit house and animated 100% safe counter badge",
  },
];

export interface ToolItem {
  name: string;
  category: "macros" | "dom" | "effects" | "cli";
  summary: string;
  payload: string;
}

export const TOOL_ITEMS: ToolItem[] = [
  {
    name: "ae_batch_execute",
    category: "macros",
    summary: "Execute multiple tool handlers inside one HTTP round-trip and one UndoGroup, chaining prior outputs with $prev references.",
    payload: JSON.stringify(
      {
        undoLabel: "build_banner_pair",
        steps: [
          { command: "ae_comp_create", args: { name: "Scene 1", width: 1080, height: 1920, duration: 6.3, frameRate: 30 } },
          { command: "ae_sketch_create_stage_shelf", args: { compId: "$prev.id", dustPuffs: true } },
          { command: "ae_sketch_create_banner", args: { compId: "$0.id", text: "BELI CASH ATAU KPR?", y: 525 } },
        ],
      },
      null,
      2
    ),
  },
  {
    name: "ae_sketch_create_paper_bg",
    category: "macros",
    summary: "Build an 80x80px graph-paper solid with linked Anchor and Corner expressions so grid squares hold size while drifting.",
    payload: JSON.stringify(
      { compId: 101, paperColor: "#eee8dd", gridSize: 80, parallax: true, driftX: 12, driftY: 8 },
      null,
      2
    ),
  },
  {
    name: "ae_sketch_create_stage_shelf",
    category: "macros",
    summary: "Construct the wooden shelf, brackets, wood grain, and zero-offset SquashLand null with optional landing dust puffs.",
    payload: JSON.stringify(
      { compId: 104, cardWidth: 840, cardHeight: 495, cardY: 946, dustPuffs: true, animateSquashLand: true },
      null,
      2
    ),
  },
  {
    name: "ae_sketch_add_line_boil",
    category: "macros",
    summary: "Apply stepped 6fps hand-inked outline crinkle via Turbulent Displace + Roughen Edges and optional scale breathing.",
    payload: JSON.stringify(
      { compId: 101, layerId: 412, amount: 8.5, size: 6.0, complexity: 4.0, boilFps: 6, roughenEdges: true, cameraBreathe: true },
      null,
      2
    ),
  },
  {
    name: "ae_sketch_create_karaoke_captions",
    category: "macros",
    summary: "Generate a centered word-timed karaoke precomp with baselineShift reset, cap-height alignment, and marker highlights.",
    payload: JSON.stringify(
      {
        compId: 101,
        font: "SegoeUIBlack",
        fontSize: 40,
        pillY: 345,
        chunks: [{ startSec: 0, endSec: 1.9, words: [{ text: "Listrik", atSec: 0.2, highlight: true }] }],
      },
      null,
      2
    ),
  },
  {
    name: "ae_doc_stabilo_follow_cam",
    category: "macros",
    summary: "Create a 16:9 archival paper clipping card with a Multiply Stabilo sweep and 2.5D macro camera pan.",
    payload: JSON.stringify(
      { compId: 201, headline: "Energy grid bottlenecks in Java", stabiloColor: "#fbc50f", tiltX: 7, durationSec: 5.0 },
      null,
      2
    ),
  },
  {
    name: "ae_qa_render_stills_batch",
    category: "macros",
    summary: "Render verification PNG frames across key timestamps and poll disk writes until every file finishes flushing.",
    payload: JSON.stringify(
      {
        compId: 101,
        stills: [
          { name: "s1", timeSeconds: 5.8, outputPath: "C:\\qa\\s1.png" },
          { name: "wipe", timeSeconds: 6.52, outputPath: "C:\\qa\\wipe.png" },
        ],
      },
      null,
      2
    ),
  },
  {
    name: "ae_layer_set_parent_and_matte",
    category: "dom",
    summary: "Target permanent layerId values to parent layers or assign Alpha / Luma track mattes safely without layerIndex drift.",
    payload: JSON.stringify(
      { compId: 104, layerId: 418, parentLayerId: 405, trackMatteType: "ALPHA" },
      null,
      2
    ),
  },
  {
    name: "ae_property_set_keyframes_batch",
    category: "dom",
    summary: "Write arrays of times and multi-dimensional values in one undoable ExtendScript call for smooth curves.",
    payload: JSON.stringify(
      { compId: 104, layerId: 562, propertyPath: ["ADBE Transform Group", "ADBE Scale"], times: [0.0, 0.18, 0.3], values: [[0, 0], [108, 108], [100, 100]] },
      null,
      2
    ),
  },
  {
    name: "ae_effect_apply_preset",
    category: "effects",
    summary: "Apply any of the 702 local .ffx animation presets discovered by the filesystem scanner onto a layer.",
    payload: JSON.stringify(
      { compId: 104, layerId: 418, presetPath: "C:\\Program Files\\Adobe\\Adobe After Effects 2024\\Support Files\\Presets\\Text\\Animate In\\Fade Up Words.ffx" },
      null,
      2
    ),
  },
  {
    name: "ae_menu_find_command_id",
    category: "effects",
    summary: "Search 555 indexed After Effects 2024 MenuIDs offline and invoke any command dynamically by ID.",
    payload: JSON.stringify(
      { query: "Pre-compose", commandId: 3973 },
      null,
      2
    ),
  },
  {
    name: "ae_cli_run_jsx_headless",
    category: "cli",
    summary: "Execute ExtendScript payloads headlessly via AfterFX.com -noui -m -s with all 101 host handlers preloaded.",
    payload: JSON.stringify(
      { scriptPath: "C:\\shorts\\mcb_listrik_jeglek_ae\\build_mcb_ae.jsx", timeoutMs: 180000 },
      null,
      2
    ),
  },
  {
    name: "ae_cli_aerender",
    category: "cli",
    summary: "Launch aerender.exe with up to 22 CLI flags, multi-frame rendering control, and exit codes 0 to 15 decoded.",
    payload: JSON.stringify(
      {
        projectPath: "C:\\shorts\\mcb_listrik_jeglek_ae\\mcb_listrik_jeglek.aep",
        compName: "MCB_Listrik_Jeglek",
        rsTemplate: "Best Settings",
        omTemplate: "H.264 - Match Render Settings - 15 Mbps",
        mfr: { enabled: true, maxCpuPct: 80 },
      },
      null,
      2
    ),
  },
];

export const TOOL_GROUP_SUMMARY = [
  { group: "1. App and environment", count: 8, transport: "CEP + Local", scope: "Healthcheck, AE version, installed effects, fonts, preferences, viewer options" },
  { group: "2. Project and footage", count: 11, transport: "CEP", scope: "Create, open, save .aep, import files and sequences, folders, consolidate" },
  { group: "3. Compositions and timeline", count: 9, transport: "CEP", scope: "Create comps, set work area, playhead time, markers, precompose, duplicate" },
  { group: "4. Layers and transform", count: 12, transport: "CEP", scope: "Add AV, solid, null, text, shape, camera, and light layers using permanent layerId" },
  { group: "5. Properties and animation", count: 9, transport: "CEP", scope: "Get and set values, batch keyframes, temporal and spatial easing, expressions" },
  { group: "6. Shape vectors and masks", count: 8, transport: "CEP", scope: "Vector groups, rects, ellipses, fills, strokes, Trim Paths, bezier paths, masks" },
  { group: "7. Text and typography", count: 5, transport: "CEP", scope: "TextDocument styling, baselineShift reset, animators, sourceRect bounds" },
  { group: "8. Effects and presets", count: 8, transport: "CEP + Local", scope: "Add or update any of 1,326 installed effects, apply 702 .ffx presets" },
  { group: "9. Menu commands and scripts", count: 7, transport: "CEP + Local", scope: "Query and run 555 numeric MenuIDs and external ExtendScript files" },
  { group: "10. Render queue and stills", count: 8, transport: "CEP", scope: "Queue management, RS/OM templates, saveFrameToPng, Media Encoder" },
  { group: "11. Headless CLI and batch", count: 10, transport: "CLI", scope: "aerender.exe runner with exit code decoder and AfterFX.com -noui -m -s" },
  { group: "12. Production macros", count: 10, transport: "CEP + Headless", scope: "Sketch 9:16 builders, 6fps crinkle boil, karaoke precomps, batch execute, still QA" },
];
