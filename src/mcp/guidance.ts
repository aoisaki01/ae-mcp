import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callCepBridge } from "../bridge/cepClient.js";

export const SERVER_INSTRUCTIONS = `Adobe After Effects 2024 MCP Server (v3.0.0 — 112 tools).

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

const GUIDE_GOTCHAS = `# Adobe After Effects 2024 Automation Gotchas

1. **Always use permanent \`layerId\`**:
   Adding a layer inserts it at index 1 and shifts every existing \`layerIndex\` down by 1. Every layer tool in AE MCP v3.0 accepts \`layerId\`.

2. **Shape Layer Painter's Order (Top-to-Bottom)**:
   Inside \`ADBE Root Vectors Group\`, AE paints groups from index 1 downward: group #1 renders ON TOP of group #2. Always add \`Body\` BEFORE \`Shadow\`. \`ae_svg_import_as_shapes\` reverses SVG order automatically so foreground SVG paths render on top.

3. **Windows PostScript Font Names**:
   AE requires exact PostScript names (e.g., \`SegoeUIBlack\` with NO hyphen, \`ComicSansMS-Bold\`, \`ArialMT\`). AE MCP v3.0 auto-corrects common mismatches (like \`SegoeUI-Black\` -> \`SegoeUIBlack\`) and returns \`fontWarning\` with installed suggestions if a font is missing. Always keep \`baselineShift = 0\`, \`fauxBold = false\`, \`fauxItalic = false\`.

4. **Optical Centering with \`sourceRectAtTime\`**:
   Text and Shape layers do not default their Anchor Point to visual center. Use \`ae_layout_arrange\` with \`anchorPreset: "center"\` (or \`center_x\` / \`comp_center\` / \`distribute: "row"\`) instead of eyeballing coordinates.

5. **Zero-Offset Parenting for Animated Nulls**:
   Never parent a child layer to a Null while the Null is mid-animation (displaced or scaled). Create the Null at its resting pose, parent children, and apply keyframes afterward.

6. **\`ADBE Grid\` Parallax Expression**:
   Animating only \`Anchor\` causes grid cells to stretch/shrink because \`Corner\` stays fixed. Always animate both:
   - \`Anchor\`: \`[time * dx, time * dy]\`
   - \`Corner\`: \`[time * dx + gridSize, time * dy + gridSize]\`

7. **Headless CLI (\`AfterFX.com -noui -m -s\`)**:
   - ExtendScript is strict **ES3** (\`var\`, \`function\`, \`for\` loops only; no \`const\`, \`let\`, arrow functions, \`Array.map\`, or template strings).
   - \`-noui\` boots with an empty project already open; never call \`app.newProject()\` unconditionally.
   - \`comp.saveFrameToPng()\` flushes asynchronously; AE MCP v3.0 polls file size stability before returning.
`;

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

const GUIDE_RECIPES = `# AE MCP v3.0 Production Recipes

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
5. \`ae_sketch_create_karaoke_captions\` (per-word Whisper highlight pill at \`pillY: 345\`)
6. \`ae_sketch_add_line_boil\` (6fps crinkly outline + subtle camera breathe)
7. \`ae_comp_audit_layout\` (\`safeZonePreset: "reels_9x16"\`) + \`ae_qa_render_stills_batch\`

## Recipe 3: Audio Beat-Synced Motion Cuts
1. \`ae_audio_detect_beats\` on music/VO track -> get \`beats[]\`, \`estimatedBpm\`, and \`silenceSegments[]\`
2. Place comp markers with \`ae_comp_manage_markers\` at beat timestamps
3. Trigger \`ae_motion_apply_preset\` (\`spring_pop\`, \`expo_slide_up\`, or \`ae_sketch_add_highlighter_wipe\`) on exact beat timestamps
`;

export function registerGuidanceResourcesAndPrompts(server: McpServer) {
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
      description: "Critical AE DOM rules: layerId stability, Shape painter's order, Windows PostScript font names, sourceRectAtTime, and headless ES3.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: GUIDE_GOTCHAS }],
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
      description: "Step-by-step tool orchestration recipes for Kinetic SVG Studio Titles, 9:16 Sketch Reels, and Beat-Synced Cuts.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: GUIDE_RECIPES }],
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
              `Build a 9:16 (1080x1920, 30fps) hand-drawn sketch explainer reel in Adobe After Effects 2024 about: "${topic}".`,
              `Target duration: ${durationSec || "45"} seconds.`,
              audioPath ? `Voiceover audio file: "${audioPath}". Run ae_audio_detect_beats first to align scene cuts to natural pauses and emphasis peaks.` : "",
              "",
              "Execution plan:",
              "1. Inspect the active session with ae_project_snapshot.",
              "2. Create the main comp with ae_comp_create (#eee8dd background) and add a parallax grid with ae_sketch_create_paper_bg.",
              "3. Build scenes using ae_sketch_create_stage_shelf, ae_sketch_create_banner, ae_svg_import_as_shapes (with lineBoil: true for custom icons), ae_sketch_create_chart, and ae_sketch_add_highlighter_wipe between scenes.",
              "4. Add word-synced karaoke captions via ae_sketch_create_karaoke_captions (SegoeUIBlack, pillY: 345).",
              "5. Apply 6fps hand-inked boil via ae_sketch_add_line_boil.",
              "6. Run ae_comp_audit_layout (safeZonePreset: 'reels_9x16') and ae_qa_render_stills_batch, inspect every inline PNG, fix any overlap or clipping, and save the .aep.",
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
      description: "Create a clean 16:9 or 9:16 motion graphics sequence using SVG shapes, auto-layout, motion presets, and a 3D camera rig.",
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
              `Create a polished kinetic typography & SVG motion sequence in After Effects 2024.`,
              `- Headline: "${headline}"`,
              subheadline ? `- Subheadline: "${subheadline}"` : "",
              `- Aspect ratio: ${aspectRatio || "16:9"}`,
              `- Accent color: ${accentColor || "#fbc50f"}`,
              "",
              "Use v3.0 studio tools:",
              "1. Create the comp and dark editorial backdrop.",
              "2. Import a custom geometric SVG emblem using ae_svg_import_as_shapes with trimPaths enabled.",
              "3. Add typography layers (verify fonts cleanly; use SegoeUIBlack / SegoeUI) and arrange cards/pills using ae_layout_arrange (anchorPreset: 'center', distribute: 'row').",
              "4. Animate with ae_motion_apply_preset (masked_reveal_up, expo_slide_up, spring_pop, counter_up).",
              "5. Add subtle depth with ae_camera_add_rig (focalLength: 35, movePreset: 'dolly_in').",
              "6. Run ae_comp_audit_layout and ae_qa_render_stills_batch to inspect rendered frames directly and confirm zero layout errors.",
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
              `Build a 16:9 (1920x1080, 30fps) paper-cut documentary scene in After Effects 2024.`,
              `- Headline: "${headline}"`,
              `- Source citation: "${citation}"`,
              `- Stabilo color: ${stabiloColor || "#fbc50f"}`,
              "",
              "Steps:",
              "1. Create archival paper background with ae_sketch_create_paper_bg.",
              "2. Build the tilted 2.5D editorial clipping and left-to-right Stabilo sweep with ae_doc_stabilo_follow_cam.",
              "3. Audit layout and expression health with ae_comp_audit_layout, then render verification stills with ae_qa_render_stills_batch.",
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
      description: "Run automated layout linting, expression scanning, and inline PNG visual inspection, then repair every detected issue.",
      argsSchema: {
        compName: z.string().optional().describe("Optional composition name (defaults to active comp)"),
      },
    },
    ({ compName }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Audit and repair ${compName ? `composition "${compName}"` : "the active composition"} in After Effects 2024:`,
              "1. Call ae_project_snapshot to inspect structure, layer IDs, and expression errors.",
              "2. Call ae_comp_audit_layout across at least 3 timestamps (start, middle, peak) to detect OFF_CANVAS, TEXT_OVERLAP, SAFE_ZONE_VIOLATION, DIRTY_BASELINE_SHIFT, EXPRESSION_ERROR, and MISSING_FOOTAGE.",
              "3. Call ae_qa_render_stills_batch for those same timestamps and visually inspect the returned inline PNG frames.",
              "4. Fix every error using layerId-based tools (ae_layout_arrange, ae_text_set_document, ae_expression_set, ae_layer_set_transform).",
              "5. Re-run ae_comp_audit_layout and ae_qa_render_stills_batch until pass === true and the rendered frames look clean.",
            ].join("\n"),
          },
        },
      ],
    })
  );
}
