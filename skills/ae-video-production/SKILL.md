---
name: ae-video-production
description: >-
  Use when creating, recreating, or editing 2D Sketch Explainer Reels (9:16, 1080x1920, 30fps),
  Modern Kinetic Typography & SVG Studio Sequences (16:9 or 9:16), or Vox / Johnny Harris Paper-Cut
  Documentary Video Essays (16:9, 1920x1080, 30fps) natively inside Adobe After Effects 2024 using
  the AE MCP Server (AE_MCP_PROFILE=direct default with 96 safe interactive tools, 4 resources,
  4 prompts, and inline PNG vision).
---

# After Effects Native Video Production (AE MCP Playbook)

## Overview

Produce **100% native, fully editable Adobe After Effects 2024** videos directly via the **AE MCP Server** (`C:\Users\Carlos\Desktop\ae mcp\dist\index.js`, defaulting to `AE_MCP_PROFILE=direct` with `96` direct interactive tools, `4` MCP resources, `4` prompts, and inline multimodal PNG vision; `113` tools total in `full`) across three signature workflows:
1. **9:16 Sketch Explainer Reels (`1080x1920`, `30fps`)**: `#eee8dd` 80px 2D parallax graph paper, wooden shelf + `#faf6ee` whiteboard stage with zero-offset `SquashLand` & `DustPuffs`, 6fps Hand-Drawn Line Boil (`Turbulent Displace` + `Roughen Edges`), diagonal `Highlighter Wipe` transitions, continuous `Camera Breathe`, per-word Whisper-synced Karaoke `CaptionPill` (`#a9a49c` upcoming -> `#16161a` ink + `#fbc50f` keyword marker), animated Trim Paths charts, custom SVG illustrations via `ae_svg_import_as_shapes`, plus Voiceover + BGM + 2D Foley SFX.
2. **16:9 / 9:16 Kinetic Typography & SVG Studio Sequences (`1920x1080` or `1080x1920`, `30fps`)**: native multi-path SVG icons/diagrams (`ae_svg_import_as_shapes` with Trim Paths), optical centering and flex-row/column distribution (`ae_layout_arrange`), tuned Bezier & Track Matte motion presets (`ae_motion_apply_preset`), and 3D camera dolly/orbit rigs (`ae_camera_add_rig`).
3. **16:9 Paper-Cut Documentary Essays (`1920x1080`, `30fps`)**: Vox / Johnny Harris editorial style (`creating-documentary-video-essays`): archival paper desk, `ae_doc_stabilo_follow_cam` (Multiply Stabilo sweep + synchronized left-to-right 2.5D macro camera tilt & pan), animated data charts, muted B-Roll clips in paper frames, and strict `<= 8.0s` visual beat pacing.

## Prerequisites & Connection Healthcheck

1. Ensure Adobe After Effects 2024 is open with panel **`Window > Extensions > AE MCP Bridge`** active (`Listening`).
2. Call `ae_get_app_info` and `ae_project_snapshot` first to inspect open comps (`activeCompSource`, `selectedLayerIds`), active comp layers (with permanent `layerId`), effects, text previews, and expression errors in one round-trip. Call `ae_selection_get` whenever working from the user's current selection in AE.
3. Default profile is **`AE_MCP_PROFILE=direct`** (`96` structured interactive tools: snapshots, selection/property readbacks, comps, layers, transforms, shapes, text, effects, keyframes, layout, macros, QA stills, and live Render Queue/AME; no raw ExtendScript, no JSX script files, no generic menu commands, no CLI headless tools, and no free-form expression writes). Legacy/dev profiles: `production` (`39`), `core` (`96`), `full` (`113`).
4. **Never write external `.jsx`/`.js`/`.py` builder scripts or invoke HTTP `/health` / `/rpc` directly**: compose all edits directly through structured `ae_*` MCP calls and validated `ae_batch_execute` batches. Verify mutations via `ae_property_get_value`, `ae_text_get_document`, and `ae_comp_audit_layout`.

## AI-Native Studio & Vision Tools (Domain 13 — v3.0)

| Studio Tool | Purpose |
|---|---|
| `ae_project_snapshot` | Compact 1-call overview of open comps, layers (`id`, `index`, `type`, `effects`, `textPreview`), and expression errors |
| `ae_svg_import_as_shapes` | Zero-dependency SVG (`<path M/L/H/V/C/S/Q/T/A/Z>`, `<rect>`, `<circle>`, `<ellipse>`, `<polygon>`, `<g transform>`) to native AE Shape Layer with painter's order, optional `trimPaths`, and optional `lineBoil` |
| `ae_layout_arrange` | Optical auto-anchor (`sourceRectAtTime`), align to comp or `referenceLayerId`, and flex-like `row` / `column` distribution with exact pixel `gap` |
| `ae_comp_audit_layout` | Automated composition QA linter: detects `OFF_CANVAS`, `TEXT_OVERLAP` (exact px), `SAFE_ZONE_VIOLATION` (`reels_9x16` / `hd_16x9`), `DIRTY_BASELINE_SHIFT`, `EXPRESSION_ERROR`, and `MISSING_FOOTAGE` |
| `ae_motion_apply_preset` | 12 tuned motion presets (`expo_slide_up/down/left/right`, `masked_reveal_up/left` with auto Track Matte, `spring_pop`, `overshoot_land`, `counter_up`, `typewriter_reveal`, `handheld_float`, `cinematic_push`) |
| `ae_camera_add_rig` | 3D Camera matched to `z = -zoomPx` (1:1 scale) parented to a centered 3D Orbit/Dolly Null Rig (`dolly_in`, `dolly_out`, `orbit_pan`, `tilt_reveal`, `static`, optional DOF) |
| `ae_audio_detect_beats` | Local `ffmpeg` onset/beat & silence detector returning `estimatedBpm`, `beats[]`, `silenceSegments[]`, and optional comp marker injection |

## High-Level Production Macros (Domain 12 — v2.0)

| Macro Tool | Purpose |
|---|---|
| `ae_batch_execute` | Run an array of commands in 1 CEP round-trip & 1 atomic Undo Group (`$prev.id` / `$0.id` references supported) |
| `ae_sketch_create_paper_bg` | Warm cream `#eee8dd` (or dark studio) graph paper (`80px` grid, `ADBE Grid`) with synchronized Anchor/Corner 2D parallax drift |
| `ae_sketch_create_banner` | Auto-width hand-drawn pill banner (Body on top of Shadow, `#16161a` stroke, tilt, upright centered text, pop-in Easy Ease) |
| `ae_sketch_create_stage_shelf` | Wooden shelf + brackets + whiteboard `#faf6ee` with **zero-offset `SquashLand` Null** & optional `DustPuffs` |
| `ae_sketch_add_line_boil` | 6fps hand-inked crinkly outline (`ADBE Turbulent Displace` `8.5/6.0/4.0` + `ADBE Roughen Edges` `2.2/1.8/26/4`, `posterizeTime(6)`) + optional `Camera Breathe` |
| `ae_sketch_add_highlighter_wipe` | Diagonal `-78 deg` `Linear Wipe` + synchronized sweeping `12 deg` highlighter bar with `#16161a` ink borders |
| `ae_sketch_create_karaoke_captions` | Full `CaptionPill_Karaoke` pre-comp directly from Whisper word timestamps (`#a9a49c` -> `#16161a` + popping `#fbc50f` keyword highlight pills) |
| `ae_sketch_create_chart` | Animated Trim Paths **Line Chart** (axes, guides, endpoint dots, callout pills) or **Stacked Bar Chart** |
| `ae_doc_stabilo_follow_cam` | 16:9 Vox / Johnny Harris editorial clipping + `Multiply` Stabilo sweep + 2.5D macro Follow-Cam left->right pan |
| `ae_qa_render_stills_batch` | Render multiple verification PNGs, wait for disk flush, and return inline preview images for Visual QA |

## Non-Negotiable After Effects Rules (Hard-Won Gotchas)

1. **Always pass permanent `layerId` (never fragile `layerIndex`)**: Every newly created layer inserts at index `1` and shifts all existing `layerIndex` values by `+1`. All layer tools in v3.0 accept `layerId`, `layerName`, or `layerIndex`.
2. **Colors accept Hex or RGB everywhere**: Pass `"#fbc50f"`, `[0.98, 0.77, 0.06]`, or `[251, 197, 15]` interchangeably across comps, solids, text, lights, shapes, and effects.
3. **PostScript Font Safety & Auto-Correction**: Windows AE expects exact PostScript names (`SegoeUIBlack`, `ComicSansMS-Bold`, `ArialMT`). In v3.0, `ae_layer_add_text` and `ae_text_set_document` check `app.fonts.allFonts` directly, auto-correct minor mismatches (e.g. `"SegoeUI-Black"` -> `"SegoeUIBlack"`), return `fontWarning` with closest suggestions if missing, and reset `baselineShift = 0`, `fauxBold = false`, `fauxItalic = false`.
4. **Shape Group Paint Order is Top-to-Bottom**: Inside `ADBE Root Vectors Group`, group #1 renders ON TOP of group #2. Always add `"Body"` before `"Shadow"`. `ae_svg_import_as_shapes` reverses SVG source order automatically.
5. **Zero-Offset Parenting Rule**: NEVER parent child layers to an animated Null while the Null is mid-motion. Parent while static at the resting pose (or at `settledAtSec`), then apply motion keyframes.
6. **Avoid Clipped Blur on Shape Layers**: Never apply heavy `ADBE Gaussian Blur 2` to a small Shape Layer (it clips to a rectangular bounding box). Use a comp-sized Solid with `ADBE Ramp` (Radial Ramp) or a feathered mask instead.
7. **Verify Mutations with Structured Readbacks**: After changing keyframes, transforms, or text properties, confirm the exact state via `ae_property_get_value`, `ae_text_get_document`, and `ae_comp_audit_layout` rather than assuming write success blindly.
8. **Frame-Aligned Comp Durations & Output Module Templates**: Align durations to `Math.ceil(sec * fps) / fps`. Remember the verified double space in `H.264 - Match Render Settings -  5 Mbps`.
9. **Zero Pre-Entry Ghost Opacity & Zero Stickman in Outro**: Layers waiting for a cue use `inPoint = triggerSec` (or `Opacity = 0` before trigger). Never place cartoon stick figures in closing scenes.

## Mandatory Self-Repair Visual QA Workflow

1. **Audio / Beat / Whisper Sync First**: Run `ae_audio_detect_beats` for onset beats & silence pauses, or Whisper for exact word timestamps.
2. **Reuse Master `.aep` Templates When Available**: Check `C:\Users\Carlos\Desktop\ae mcp\templates\` (`sketch_explainer_9x16_master.aep`, `kinetic_svg_studio_16x9.aep`).
3. **Automated Layout Audit (`ae_comp_audit_layout`)**: Run across start, middle, and peak timestamps to confirm `pass === true` (`0` errors: no `OFF_CANVAS`, `TEXT_OVERLAP`, `EXPRESSION_ERROR`, `MISSING_FOOTAGE`).
4. **Inline Visual Inspection (`ae_qa_render_stills_batch` / `ae_comp_save_frame_png`)**: Both tools return compact inline PNG `ImageContent` directly in the tool response (`returnImages: true` by default). Inspect every frame visually, repair any clipping or hierarchy issue via `layerId`, confirm readback with `ae_property_get_value`, and re-verify until clean.
5. **Final Render**: Save live with `ae_project_save`, then preview live in AE or queue cleanly via `ae_rq_add_comp` → `ae_rq_configure_item` / `ae_rq_configure_output_module` → `ae_rq_queue_in_ame` or `ae_rq_render_live` (no headless CLI fallback during direct editing).

## Separate Extension Development & Headless CLI Procedures (Non-Direct Profiles Only)

When maintaining the AE MCP CEP extension itself or running unattended CI benchmarks (`AE_MCP_PROFILE=core` or `AE_MCP_PROFILE=full`, outside `AE_MCP_PROFILE=direct` interactive editing):
- **Host JSX Hot-Reload**: After `npm run install:cep`, extension developers running `full`/`core` can hot-reload `C:\Users\Carlos\AppData\Roaming\Adobe\CEP\extensions\com.ae.mcp.bridge\host\index.jsx` via `ae_script_run_file`. ExtendScript host files must stay strict **ES3** (`var`, `function`, `for` loops only).
- **Headless `-noui` / CLI Rendering**: `AfterFX.com -noui -m -s "..."` already boots with an empty `app.project` (never call `app.newProject()` unconditionally), and unattended batch rendering can use `ae_cli_aerender` or `ae_cli_run_headless_jsx`. These tools are intentionally excluded from `AE_MCP_PROFILE=direct`.
