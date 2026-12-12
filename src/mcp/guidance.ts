import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callCepBridge } from "../bridge/cepClient.js";
import type { ToolProfile } from "../config.js";

const DIRECT_SERVER_INSTRUCTIONS = `Adobe After Effects 2024 MCP Server (v3.0.0 — direct profile).

Operate directly in the active After Effects session through registered AE MCP tools only:
- Start with ae_project_snapshot. Use ae_selection_get when the user refers to "this one" or when selection details are needed.
- Use permanent compId and layerId returned by AE (never fragile 1-based layerIndex). Choose the most specific tool for the task.
- For related multi-step changes, use ae_batch_execute when it supports every step (using "$0.id" or "$prev.id" references and one descriptive undoLabel).
- Never create or run JSX, JavaScript, Python, or PowerShell scripts, invoke a shell, import bridge modules, send manual HTTP or RPC requests, inject free-form expression code, launch AE through the CLI, or switch to a headless session as a fallback. Never ask the user to run code.

Direct editing workflow:
1. Check connection: If AE is not reachable, ask the user to open After Effects and the AE MCP Bridge panel, then retry once connected. If an expected tool is missing, report the MCP connection or profile issue.
2. Identify target: Prioritize an explicit target in the prompt, then a verified selection (ae_selection_get), then the active composition. Ask one specific question if multiple candidates remain; never guess an ID/index or create a substitute composition.
3. Inspect starting state: Read relevant values, keyframes, expression state, and lock states (ae_property_get_value, ae_text_get_document, ae_expression_get). Preserve existing animation on simple edits; if values already match, report that without modifying the project.
4. Apply edit: Target objects via compId and layerId, keep unrelated properties intact, create objects only when needed, and save, overwrite, or export only when requested.
5. Verify result: Read back values and keyframe timing with ae_property_get_value. For visual changes, run ae_comp_audit_layout and inspect frames with ae_comp_save_frame_png or ae_qa_render_stills_batch at visible timestamps (start, middle, and end for animations).
6. Report briefly: Name the object, the change, and what you verified, distinguishing completed, partially completed, and unverified work. For follow-up edits, refresh state first.

Available resources: ae://project/snapshot, ae://guides/gotchas, ae://guides/matchnames, ae://guides/recipes.`;

const STUDIO_LEGACY_INSTRUCTIONS = `Adobe After Effects 2024 MCP Server (v3.0.0).

Core rules for high-quality AE builds:
1. Orient in one call: run ae_project_snapshot first instead of chaining ae_project_get_info, ae_project_list_items, and ae_layer_list.
2. Always address layers by permanent layerId (never fragile 1-based layerIndex, which shifts whenever a new layer is added on top).
3. Batch multi-step mutations with ae_batch_execute (supports "$prev.id" and "$0.id" references inside 1 atomic Undo Group).
4. Colors accept hex strings ("#fbc50f"), [0..1] RGB arrays, or [0..255] arrays across all color fields.
5. Prefer high-level v3.0 & v2.0 macros over raw low-level DOM loops:
   - Complex illustrations/icons -> ae_svg_import_as_shapes (converts SVG markup to native AE vector groups with optional Trim Paths and Line Boil).
   - Precise centering, alignment, and row/column spacing -> ae_layout_arrange (uses real sourceRectAtTime bounds).
   - Editorial motion -> ae_motion_apply_preset (expo_slide_up, masked_reveal_up, spring_pop, overshoot_land, counter_up, typewriter_reveal, handheld_float, cinematic_push).
   - Cinematic 3D depth -> ae_camera_add_rig (3D Null Orbit Rig + 35mm/50mm camera).
   - Beat-synced cuts -> ae_audio_detect_beats (local ffmpeg onset & silence detector).
6. Always run the Self-Repair Verification Loop before declaring work complete:
   - Step A: Call ae_comp_audit_layout at key timestamps to catch OFF_CANVAS, TEXT_OVERLAP, SAFE_ZONE_VIOLATION, EXPRESSION_ERROR, and MISSING_FOOTAGE.
   - Step B: Call ae_qa_render_stills_batch or ae_comp_save_frame_png (images are returned inline so you can inspect visual composition directly).
   - Step C: Fix any clipping, overlap, or hierarchy issue, then re-verify.
7. Read MCP Resources (ae://guides/gotchas, ae://guides/matchnames, ae://guides/recipes) whenever working with complex shape trees, expressions, or headless CLI scripts.`;

const CORE_PROFILE_INSTRUCTIONS = `Adobe After Effects 2024 MCP Server (v3.0.0 — core DOM profile).

Core rules:
1. Inspect the active session with ae_get_app_info, ae_project_list_items, ae_comp_get_details, ae_selection_get, and ae_layer_list.
2. Address layers by permanent layerId (never fragile 1-based layerIndex).
3. Inspect existing property values, keyframes, and expressions with ae_property_get_value before updating properties or transforms.
4. Capture PNG verification frames with ae_comp_save_frame_png and inspect rendered output directly.
5. Read MCP Resources (ae://guides/gotchas, ae://guides/matchnames, ae://guides/recipes) for AE matchNames and DOM rules.`;

export function getServerInstructions(profile: ToolProfile = "direct"): string {
  if (profile === "direct") return DIRECT_SERVER_INSTRUCTIONS;
  if (profile === "core") return CORE_PROFILE_INSTRUCTIONS;
  return STUDIO_LEGACY_INSTRUCTIONS;
}

export const SERVER_INSTRUCTIONS = DIRECT_SERVER_INSTRUCTIONS;

function getGuideGotchas(profile: ToolProfile): string {
  const base = `# Adobe After Effects 2024 Automation Gotchas

1. **Always use permanent \`layerId\`**:
   Adding a layer inserts it at index 1 and shifts every existing \`layerIndex\` down by 1. Every layer tool accepts permanent \`layerId\`.

2. **Inspect Selection & Ambiguity Before Editing**:
   Use \`ae_project_snapshot\` to inspect composition structure and \`ae_selection_get\` when the prompt refers to "this one" or when selection matters. Ask one clarification question if multiple candidate layers share a name and none is selected.

3. **Shape Layer Painter's Order (Top-to-Bottom)**:
   Inside \`ADBE Root Vectors Group\`, AE paints groups from index 1 downward: group #1 renders ON TOP of group #2. Always add \`Body\` BEFORE \`Shadow\`.${profile !== "core" ? " `ae_svg_import_as_shapes` reverses SVG order automatically so foreground SVG paths render on top." : ""}

4. **Windows PostScript Font Names**:
   AE expects exact PostScript font names (e.g., \`SegoeUIBlack\` with NO hyphen, \`ComicSansMS-Bold\`, \`ArialMT\`). \`ae_layer_add_text\` and \`ae_text_set_document\` auto-correct common mismatches (such as \`SegoeUI-Black\` -> \`SegoeUIBlack\`) and keep \`baselineShift = 0\`, \`fauxBold = false\`, \`fauxItalic = false\` when reset is enabled.

5. **Preserve Existing Animation on Targeted Property Edits**:
   Always read \`ae_property_get_value\` first to check \`numKeys\`, existing \`keyframes\`, \`expression\`, and \`layerLocked\`. Setting a static value via \`ae_layer_set_transform\` without \`timeSeconds\` on an already keyframed property can fail or misbehave unless existing keyframes are respected or updated explicitly.

6. **Zero-Offset Parenting for Animated Nulls**:
   Never parent a child layer to a Null while the Null is mid-animation (displaced or scaled). Create the Null at its resting pose, parent children, and apply keyframes afterward.
`;

  if (profile === "direct") {
    return (
      base +
      `
7. **Direct Mode Boundaries**:
   Edit only through registered \`ae_*\` MCP tools inside the active After Effects session. Do not write or execute JSX, JavaScript, Python, or PowerShell scripts, send manual HTTP/RPC calls, inject free-form expression code, or fall back to headless CLI.
`
    );
  }

  return (
    base +
    `
7. **Headless CLI (\`AfterFX.com -noui -m -s\`)**:
   - ExtendScript is strict **ES3** (\`var\`, \`function\`, \`for\` loops only; no \`const\`, \`let\`, arrow functions, \`Array.map\`, or template strings).
   - \`-noui\` boots with an empty project already open; never call \`app.newProject()\` unconditionally.
   - \`comp.saveFrameToPng()\` flushes asynchronously; AE MCP v3.0 polls file size stability before returning.
`
  );
}

const GUIDE_MATCHNAMES = `# Adobe After Effects 2024 Verified MatchNames

## Transform Group (\`ADBE Transform Group\`)
- Anchor Point: \`ADBE Anchor Point\`
- Position: \`ADBE Position\`
- Scale: \`ADBE Scale\`
- Orientation (3D): \`ADBE Orientation\`
- X / Y / Z Rotation: \`ADBE Rotate X\`, \`ADBE Rotate Y\`, \`ADBE Rotate Z\`
- Opacity: \`ADBE Opacity\`

## Shape Layer Vectors (\`ADBE Root Vectors Group\`)
- Group: \`ADBE Vector Group\` -> child contents: \`ADBE Vectors Group\`
- Freeform Path: \`ADBE Vector Shape - Group\` -> path prop: \`ADBE Vector Shape\`
- Rectangle: \`ADBE Vector Shape - Rect\` (\`ADBE Vector Rect Size\`, \`ADBE Vector Rect Position\`, \`ADBE Vector Rect Roundness\`)
- Ellipse: \`ADBE Vector Shape - Ellipse\` (\`ADBE Vector Ellipse Size\`, \`ADBE Vector Ellipse Position\`)
- Polystar: \`ADBE Vector Shape - Star\`
- Fill: \`ADBE Vector Graphic - Fill\` (\`ADBE Vector Fill Color\`, \`ADBE Vector Fill Opacity\`)
- Gradient Fill: \`ADBE Vector Graphic - G-Fill\`
- Stroke: \`ADBE Vector Graphic - Stroke\` (\`ADBE Vector Stroke Color\`, \`ADBE Vector Stroke Width\`, \`ADBE Vector Stroke Line Cap\`, \`ADBE Vector Stroke Line Join\`)
- Trim Paths: \`ADBE Vector Filter - Trim\` (\`ADBE Vector Trim Start\`, \`ADBE Vector Trim End\`, \`ADBE Vector Trim Offset\`)
- Repeater: \`ADBE Vector Filter - Repeater\`
- Round Corners: \`ADBE Vector Filter - RC\`

## High-Utility Effects (\`ADBE Effect Parade\`)
- Fill: \`ADBE Fill\`
- Drop Shadow: \`ADBE Drop Shadow\`
- Gaussian Blur: \`ADBE Gaussian Blur 2\`
- Fast Box Blur: \`ADBE Box Blur2\`
- Glow: \`ADBE Glo2\`
- Grid: \`ADBE Grid\`
- Ramp / Gradient Ramp: \`ADBE Ramp\`
- Linear Wipe: \`ADBE Linear Wipe\`
- Turbulent Displace: \`ADBE Turbulent Displace\`
- Roughen Edges: \`ADBE Roughen Edges\`
- Posterize Time: \`ADBE Posterize Time\`
- Lumetri Color: \`ADBE Lumetri\`
- Slider / Color / Checkbox / Dropdown Controls: \`ADBE Slider Control\`, \`ADBE Color Control\`, \`ADBE Checkbox Control\`, \`ADBE Dropdown Control\`

## Text Properties (\`ADBE Text Properties\`)
- Source Text: \`ADBE Text Document\`
- Animators Group: \`ADBE Text Animators\` -> \`ADBE Text Animator\`

## Camera & Light
- Camera Options: \`ADBE Camera Options Group\` (\`ADBE Camera Zoom\`, \`ADBE Camera Depth of Field\`, \`ADBE Camera Focus Distance\`, \`ADBE Camera Aperture\`, \`ADBE Camera Blur Level\`)
- Light Options: \`ADBE Light Options Group\` (\`ADBE Light Intensity\`, \`ADBE Light Color\`)

## 3D Composition Renderers
- Classic 3D: \`ADBE Picasso\`
- Cinema 4D: \`ADBE Ernst\`
- Advanced 3D (AE 2024): \`ADBE Advanced 3D\`
`;

function getGuideRecipes(profile: ToolProfile): string {
  const directEditRecipe = `## Recipe: Direct Interactive Editing on an Open Project
1. Call \`ae_project_snapshot\` (and \`ae_selection_get\` if selection is referenced) to get permanent \`compId\` and \`layerId\`.
2. Inspect starting state with \`ae_property_get_value\` (or \`ae_text_get_document\`) to verify current value, keyframes, expression state, and lock status.
3. Apply a single change via \`ae_layer_set_transform\` / \`ae_text_set_document\` / \`ae_property_set_keyframes_batch\`, OR combine multi-step creation and styling in one \`ae_batch_execute\` call using \`"$0.id"\` references and a clear \`undoLabel\`.
4. Read back changed values with \`ae_property_get_value\`, audit layout with \`ae_comp_audit_layout\`, and inspect inline previews via \`ae_comp_save_frame_png\` or \`ae_qa_render_stills_batch\`.`;

  if (profile === "core") {
    return `# AE MCP v3.0 Core DOM Recipes

1. Orient with \`ae_comp_get_details\`, \`ae_selection_get\`, and \`ae_layer_list\`.
2. Create comps with \`ae_comp_create\`; add text/solids/shapes with \`ae_layer_add_text\`, \`ae_layer_add_solid\`, \`ae_layer_add_shape\`.
3. Animate with \`ae_property_set_keyframes_batch\`, \`ae_property_set_interpolation\`, and \`ae_property_set_temporal_ease\`.
4. Verify property state with \`ae_property_get_value\` and inspect frames via \`ae_comp_save_frame_png\`.
`;
  }

  return `# AE MCP v3.0 Production Recipes

${directEditRecipe}

## Recipe 1: Kinetic SVG + Motion Presets Studio Scene (16:9)
1. \`ae_comp_create\` (\`1920x1080\`, \`30fps\`, \`6.0s\`, \`bgColor: "#0e1016"\`)
2. \`ae_svg_import_as_shapes\` with crisp inline SVG logo/icon, \`targetWidth: 220\`, \`trimPaths: { startSec: 0.2, endSec: 1.3 }\`
3. \`ae_layer_add_text\` for headline (\`SegoeUIBlack\`, \`84px\`) and subtitle (\`SegoeUI\`, \`32px\`), plus 3 stat pills
4. \`ae_layout_arrange\` with \`anchorPreset: "center"\` and \`distribute: "row"\`, \`gap: 36\` to space pills symmetrically
5. \`ae_motion_apply_preset\` (\`masked_reveal_up\` on headline, \`expo_slide_up\` on subtitle, \`counter_up\` on KPI text, \`spring_pop\` on badges)
6. \`ae_camera_add_rig\` (\`focalLength: 35\`, \`movePreset: "dolly_in"\`, \`amount: 140\`, \`targetLayerIds: [...]\`)
7. \`ae_comp_audit_layout\` at \`sampleTimes: [2.0, 4.5]\` -> confirm \`pass: true\`
8. \`ae_qa_render_stills_batch\` -> inspect returned inline PNGs

## Recipe 2: 9:16 Sketch Explainer Reel
1. \`ae_comp_create\` (\`1080x1920\`, \`30fps\`, \`bgColor: "#eee8dd"\`)
2. \`ae_sketch_create_paper_bg\` (80px grid + parallax)
3. \`ae_sketch_create_stage_shelf\` (wooden shelf + whiteboard SquashLand + DustPuffs)
4. \`ae_sketch_create_banner\` (top title banner) + \`ae_svg_import_as_shapes\` (custom hand-drawn prop with \`lineBoil: true\`, parented to \`stageNullId\`)
5. \`ae_sketch_create_karaoke_captions\` (per-word highlight pill at \`pillY: 345\`)
6. \`ae_sketch_add_line_boil\` (6fps crinkly outline + subtle camera breathe)
7. \`ae_comp_audit_layout\` (\`safeZonePreset: "reels_9x16"\`) + \`ae_qa_render_stills_batch\`

## Recipe 3: Audio Beat-Synced Motion Cuts
1. \`ae_audio_detect_beats\` on music/VO track -> get \`beats[]\`, \`estimatedBpm\`, and \`silenceSegments[]\`
2. Place comp markers with \`ae_comp_manage_markers\` at beat timestamps
3. Trigger \`ae_motion_apply_preset\` (\`spring_pop\`, \`expo_slide_up\`, or \`ae_sketch_add_highlighter_wipe\`) on exact beat timestamps
`;
}

export function registerGuidanceResourcesAndPrompts(
  server: McpServer,
  profile: ToolProfile = "direct"
) {
  const orientTool = profile === "core" ? "ae_comp_get_details" : "ae_project_snapshot";
  const batchLine =
    profile === "core"
      ? "Use layerId-based tools (ae_layout/ae_layer_set_transform, ae_text_set_document, ae_property_set_keyframes_batch)."
      : "Use ae_batch_execute when combining multi-step layer creation/transforms cleanly.";

  // ===================== MCP RESOURCES (4) =====================
  server.registerResource(
    "ae-project-snapshot",
    "ae://project/snapshot",
    {
      title: "Live After Effects Project Snapshot",
      description: "Compact real-time overview of open comps, active comp layers, effects, text previews, and expression errors.",
      mimeType: "application/json",
    },
    async (uri) => {
      const res = await callCepBridge("ae_project_snapshot", {});
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(res, null, 2),
          },
        ],
      };
    }
  );

  server.registerResource(
    "ae-guide-gotchas",
    "ae://guides/gotchas",
    {
      title: "After Effects 2024 Automation Gotchas",
      description:
        profile === "direct"
          ? "Critical AE DOM rules: layerId stability, selection inspection, Shape painter's order, Windows PostScript font names, and direct-mode safety."
          : "Critical AE DOM rules: layerId stability, Shape painter's order, Windows PostScript font names, sourceRectAtTime, and headless ES3.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: getGuideGotchas(profile) }],
    })
  );

  server.registerResource(
    "ae-guide-matchnames",
    "ae://guides/matchnames",
    {
      title: "After Effects 2024 MatchNames Cheat Sheet",
      description: "Verified matchNames for Transform, Shape Vectors, Effects, Text Animators, Cameras, Lights, and 3D Renderers.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: GUIDE_MATCHNAMES }],
    })
  );

  server.registerResource(
    "ae-guide-recipes",
    "ae://guides/recipes",
    {
      title: "AE MCP v3.0 Production Recipes",
      description:
        profile === "core"
          ? "Core DOM orchestration recipes for After Effects 2024."
          : "Step-by-step tool orchestration recipes for Direct Editing, Kinetic SVG Studio Titles, 9:16 Sketch Reels, and Beat-Synced Cuts.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: getGuideRecipes(profile) }],
    })
  );

  // ===================== MCP PROMPTS (4) =====================
  server.registerPrompt(
    "build_sketch_reel",
    {
      title: "Build 9:16 Hand-Drawn Sketch Explainer Reel",
      description: "Guided end-to-end workflow to build a vertical 9:16 graph-paper sketch explainer reel in AE 2024.",
      argsSchema: {
        topic: z.string().describe("Topic or script hook for the reel"),
        durationSec: z.string().optional().describe("Target duration in seconds (default 45)"),
        audioPath: z.string().optional().describe("Optional voiceover WAV/MP3 path for beat/pause analysis"),
      },
    },
    ({ topic, durationSec, audioPath }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Build a 9:16 (1080x1920, 30fps) hand-drawn sketch explainer reel directly in the active Adobe After Effects 2024 session using registered MCP tools about: "${topic}".`,
              `Target duration: ${durationSec || "45"} seconds.`,
              audioPath && profile !== "core"
                ? `Voiceover audio file: "${audioPath}". Run ae_audio_detect_beats first to align scene cuts to natural pauses and emphasis peaks.`
                : "",
              "",
              "Execution plan:",
              `1. Inspect the active session with ${orientTool}.`,
              profile === "core"
                ? "2. Create the main comp with ae_comp_create (#eee8dd background) and layer geometry using ae_layer_add_solid, ae_layer_add_shape, and ae_layer_add_text."
                : "2. Create the main comp with ae_comp_create (#eee8dd background) and add a parallax grid with ae_sketch_create_paper_bg.",
              profile === "core"
                ? "3. Animate transforms and keyframes with ae_property_set_keyframes_batch and ae_property_set_temporal_ease."
                : "3. Build scenes using ae_sketch_create_stage_shelf, ae_sketch_create_banner, ae_svg_import_as_shapes (with lineBoil: true for custom icons), ae_sketch_create_chart, and ae_sketch_add_highlighter_wipe between scenes.",
              profile === "core"
                ? "4. Inspect values with ae_property_get_value and preview frames with ae_comp_save_frame_png."
                : "4. Add word-synced karaoke captions via ae_sketch_create_karaoke_captions (SegoeUIBlack, pillY: 345) and 6fps hand-inked boil via ae_sketch_add_line_boil.",
              profile === "core"
                ? "5. Save the project only if requested."
                : "5. Run ae_comp_audit_layout (safeZonePreset: 'reels_9x16') and ae_qa_render_stills_batch across key timestamps, inspect every inline PNG, and repair any overlap or clipping via permanent layerId.",
            ]
              .filter(Boolean)
              .join("\n"),
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "build_kinetic_typography",
    {
      title: "Build Modern Kinetic Typography & SVG Studio Sequence",
      description: "Create a clean 16:9 or 9:16 motion graphics sequence directly via registered AE MCP tools.",
      argsSchema: {
        headline: z.string().describe("Main headline text"),
        subheadline: z.string().optional().describe("Supporting subheadline or tagline"),
        aspectRatio: z.string().optional().describe("16:9 (default) or 9:16"),
        accentColor: z.string().optional().describe("Hex accent color (default #fbc50f)"),
      },
    },
    ({ headline, subheadline, aspectRatio, accentColor }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Create a polished kinetic typography & vector motion sequence directly in the active After Effects 2024 session using registered MCP tools only.`,
              `- Headline: "${headline}"`,
              subheadline ? `- Subheadline: "${subheadline}"` : "",
              `- Aspect ratio: ${aspectRatio || "16:9"}`,
              `- Accent color: ${accentColor || "#fbc50f"}`,
              "",
              "Steps:",
              `1. Orient with ${orientTool}, then create the comp with ae_comp_create.`,
              profile === "core"
                ? "2. Add shapes and text using ae_layer_add_shape, ae_shape_add_element, ae_layer_add_text, and ae_property_set_keyframes_batch."
                : "2. Import a custom geometric SVG emblem using ae_svg_import_as_shapes with trimPaths enabled, add typography layers, and arrange cards/pills using ae_layout_arrange (anchorPreset: 'center', distribute: 'row').",
              profile === "core"
                ? "3. Read back keyframes with ae_property_get_value and inspect PNG frames with ae_comp_save_frame_png."
                : "3. Animate with ae_motion_apply_preset (masked_reveal_up, expo_slide_up, spring_pop, counter_up) and add depth with ae_camera_add_rig (focalLength: 35, movePreset: 'dolly_in').",
              profile === "core"
                ? ""
                : "4. Run ae_comp_audit_layout and ae_qa_render_stills_batch across start, middle, and end frames to inspect rendered frames directly and confirm zero layout errors.",
            ]
              .filter(Boolean)
              .join("\n"),
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "build_documentary_scene",
    {
      title: "Build 16:9 Documentary Paper-Cut Editorial Scene",
      description: "Build a Vox / Johnny Harris inspired 16:9 paper-cut archival clipping with Stabilo Follow-Cam and animated data.",
      argsSchema: {
        headline: z.string().describe("Primary quote or headline to highlight"),
        citation: z.string().describe("Primary source citation text"),
        stabiloColor: z.string().optional().describe("Highlighter hex color (default #fbc50f)"),
      },
    },
    ({ headline, citation, stabiloColor }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Build a 16:9 (1920x1080, 30fps) paper-cut documentary scene directly in the active After Effects 2024 session using registered MCP tools.`,
              `- Headline: "${headline}"`,
              `- Source citation: "${citation}"`,
              `- Stabilo color: ${stabiloColor || "#fbc50f"}`,
              "",
              "Steps:",
              `1. Orient with ${orientTool}.`,
              profile === "core"
                ? "2. Build paper backdrop, clipping box, highlight sweep solid + Linear Wipe, and text layers using core layer and keyframe tools."
                : "2. Create archival paper background with ae_sketch_create_paper_bg and build the tilted 2.5D editorial clipping and left-to-right Stabilo sweep with ae_doc_stabilo_follow_cam.",
              profile === "core"
                ? "3. Verify values with ae_property_get_value and inspect frames with ae_comp_save_frame_png."
                : "3. Audit layout and expression health with ae_comp_audit_layout, then inspect rendered stills across start, middle, and end with ae_qa_render_stills_batch.",
            ].join("\n"),
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "audit_and_fix_comp",
    {
      title: "Audit and Self-Repair Active After Effects Composition",
      description: "Inspect composition state, detect layout or expression errors, repair issues with registered tools, and verify rendered PNG frames.",
      argsSchema: {
        compName: z.string().optional().describe("Optional composition name (defaults to active comp)"),
      },
    },
    ({ compName }) => {
      const repairTools =
        profile === "direct"
          ? "ae_layout_arrange, ae_text_set_document, ae_layer_set_transform, ae_property_set_value, ae_effect_set_parameters"
          : profile === "core"
            ? "ae_layer_set_transform, ae_text_set_document, ae_property_set_value, ae_effect_set_parameters, ae_expression_set"
            : "ae_layout_arrange, ae_text_set_document, ae_expression_set, ae_layer_set_transform, ae_property_set_value";

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: [
                `Audit and repair ${compName ? `composition "${compName}"` : "the active composition"} in After Effects 2024 using registered MCP tools:`,
                `1. Call ${orientTool} (and ae_selection_get if needed) to inspect structure, layer IDs, and expression errors.`,
                profile === "core"
                  ? "2. Inspect layer properties with ae_property_get_value and expression errors with ae_expression_scan_errors."
                  : "2. Call ae_comp_audit_layout across at least 3 timestamps (start, middle, peak) to detect OFF_CANVAS, TEXT_OVERLAP, SAFE_ZONE_VIOLATION, DIRTY_BASELINE_SHIFT, EXPRESSION_ERROR, and MISSING_FOOTAGE.",
                profile === "core"
                  ? "3. Render PNG frames with ae_comp_save_frame_png at start, middle, and end timestamps and inspect them visually."
                  : "3. Call ae_qa_render_stills_batch for those same timestamps and visually inspect the returned inline PNG frames.",
                `4. Fix every supported issue using layerId-based tools (${repairTools}). ${profile === "direct" ? "If a broken expression requires code authoring, report the exact expressionError and layerId cleanly rather than injecting code." : ""} ${batchLine}`,
                profile === "core"
                  ? "5. Re-read properties with ae_property_get_value and re-render verification frames until clean."
                  : "5. Re-run ae_comp_audit_layout and ae_qa_render_stills_batch until pass === true and the rendered frames look clean.",
              ].join("\n"),
            },
          },
        ],
      };
    }
  );
}
