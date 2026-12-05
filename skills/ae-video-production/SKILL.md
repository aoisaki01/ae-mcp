---
name: ae-video-production
description: >-
  Use when creating, recreating, or editing 2D Sketch Explainer Reels (9:16, 1080x1920, 30fps)
  or Vox / Johnny Harris Paper-Cut Documentary Video Essays (16:9, 1920x1080, 30fps) natively
  inside Adobe After Effects 2024 using the AE MCP Server v2.0 (105 tools) instead of Remotion code.
---

# After Effects Native Video Production (AE MCP v2.0 Playbook)

## Overview

Produce **100% native, fully editable Adobe After Effects 2024** videos via the **AE MCP Server v2.0** (`C:\Users\Carlos\Desktop\ae mcp\dist\index.js`, 105 tools) in two signature editorial styles:
1. **9:16 Sketch Explainer Reels (`1080×1920`, `30fps`)** — 1:1 visual & motion parity with `creating-sketch-explainer-reels` v3.0: `#eee8dd` 80px 2D parallax graph paper, wooden shelf + `#faf6ee` whiteboard stage with zero-offset `SquashLand` & `DustPuffs`, 6fps Hand-Drawn Line Boil (`Turbulent Displace`), diagonal `Highlighter Wipe` transitions, continuous `Camera Breathe`, per-word Whisper-synced Karaoke `CaptionPill` (`#a9a49c` upcoming → `#16161a` ink + `#fbc50f` keyword marker), animated Trim Paths charts, plus Voiceover + BGM + 2D Foley SFX.
2. **16:9 Paper-Cut Documentary Essays (`1920×1080`, `30fps`)** — Vox / Johnny Harris editorial style (`creating-documentary-video-essays`): archival paper desk, `ae_doc_stabilo_follow_cam` (Multiply Stabilo sweep + synchronized left-to-right 2.5D macro camera tilt & pan), animated data charts, muted B-Roll clips in paper frames, and strict `<= 8.0s` visual beat pacing.

## Prerequisites & Connection Healthcheck

1. Ensure Adobe After Effects 2024 is open with panel **`Window > Extensions > AE MCP Bridge`** active (`Listening` on `127.0.0.1:49152`).
2. Call `ae_get_app_info` first to verify live connectivity (`version: "24.6.1x2"`).
3. If the CEP host scripts were just updated while AE is already running, hot-reload them without restarting AE:
   `ae_script_run_file({ scriptPath: "C:\\Users\\Carlos\\AppData\\Roaming\\Adobe\\CEP\\extensions\\com.ae.mcp.bridge\\host\\index.jsx" })`.

## High-Level Macro Tools (Always Prefer Over Raw Primitives!)

Always use the v2.0 Domain 12 macro tools before dropping down to raw primitives — they eliminate AE index-shift bugs, paint-order errors, and parenting offsets while cutting tool calls by 5–10×:

| Macro Tool | Purpose |
|---|---|
| `ae_batch_execute` | Run an array of commands in 1 CEP round-trip & 1 atomic Undo Group (`$prev.id` / `$0.id` references supported) |
| `ae_sketch_create_paper_bg` | Warm cream `#eee8dd` graph paper (`80px` grid, `ADBE Grid`) with smooth 2D parallax drift |
| `ae_sketch_create_banner` | Auto-width hand-drawn pill banner (Body on top of Shadow, `#16161a` stroke, tilt, upright centered text, pop-in Easy Ease) |
| `ae_sketch_create_stage_shelf` | Wooden shelf + brackets + whiteboard `#faf6ee` with **zero-offset `SquashLand` Null** & optional `DustPuffs` |
| `ae_sketch_add_line_boil` | 6fps hand-inked crinkly outline (`ADBE Turbulent Displace` `Amount: 8.5, Size: 6.0, Complexity: 4.0` + `ADBE Roughen Edges` `Border: 2.2, Sharpness: 1.8, Scale: 26, Complexity: 4`, both `posterizeTime(6); random(0, 1000);`) + optional `Camera Breathe` |
| `ae_sketch_add_highlighter_wipe` | Diagonal `-78°` `Linear Wipe` + synchronized sweeping `12°` highlighter bar with `#16161a` ink borders |
| `ae_sketch_create_karaoke_captions` | Full `CaptionPill_Karaoke` pre-comp directly from Whisper word timestamps (`#a9a49c` → `#16161a` + popping `#fbc50f` keyword highlight pills) |
| `ae_sketch_create_chart` | Animated Trim Paths **Line Chart** (axes, guides, endpoint dots, callout pills) or **Stacked Bar Chart** |
| `ae_doc_stabilo_follow_cam` | 16:9 Vox / Johnny Harris editorial clipping + `Multiply` Stabilo sweep + 2.5D macro Follow-Cam left→right pan |
| `ae_qa_render_stills_batch` | Render multiple verification PNGs in 1 call for mandatory Visual QA Gate |

## Non-Negotiable After Effects Rules (Hard-Won Gotchas)

1. **Always prefer `layerId` over `layerIndex`**: Every newly created layer in AE inserts at index `1` and shifts all existing `layerIndex` values by `+1`. Pass `layerId` (or `layerName`) whenever mutating existing layers.
2. **Shape Group Paint Order is Top-to-Bottom**: Inside a Shape Layer's `ADBE Root Vectors Group`, the **first** group renders **ON TOP** of subsequent groups. Always add `"Body"` **before** `"Shadow"`, never `"Shadow"` first.
3. **Zero-Offset Parenting Rule**: NEVER parent child artwork to an animated Null while the playhead is at a displaced start frame (e.g., `t=0` during a drop-in!). Either:
   - Use `ae_sketch_create_stage_shelf` and parent child items to `stageNullId` **after** calling `ae_comp_set_time({ compId, timeSeconds: settledAtSec })` (where the Null is at resting `[cx, cardY]` and `[100, 100]` scale), OR
   - Create and parent all children while the Null is static at resting pose, then apply keyframes to the Null last.
4. **Always Set Exact Windows PostScript Font Names & Reset Character State**: Never leave AE's last-used Character Panel font, fauxItalic, or persisted `baselineShift` (which can silently shift text off-screen!). Always specify verified PostScript names (`ComicSansMS-Bold`, `SegoeUIBlack` [note: NO hyphen!], `Roboto-Bold`, `Arial-BoldMT`, or installed `PatrickHand-Regular` / `Inter-ExtraBold`) with `fauxItalic: false` and `baselineShift: 0` (`ae_layer_add_text` and all macros reset `baselineShift = 0` automatically in v2.0).
5. **Graph Paper `ADBE Grid` Parallax Math**: When animating `Anchor` with an expression like `[time * 12, time * 8]`, you MUST also animate `Corner` with `[time * 12 + gridSize, time * 8 + gridSize]` — otherwise `Corner - Anchor` shrinks over time! (`ae_sketch_create_paper_bg` handles this automatically.)
6. **Headless `-noui` Mode & Async `saveFrameToPng`**: `AfterFX.com -noui -m -s "..."` already boots with an empty `app.project` (never call `app.newProject()` in `-noui`, as it exits with code 1). And `comp.saveFrameToPng()` flushes asynchronously — always wait until the output PNG file exists & stabilizes (`ae_qa_render_stills_batch` does this automatically) before calling `app.quit()`.
5. **Frame-Aligned Comp Durations**: Always align `duration` to exact frame multiples (`Math.ceil(sec * fps) / fps`) before calling `ae_comp_set_work_area`.
6. **Avoid Clipped Blur on Shape Layers**: Never apply heavy `ADBE Gaussian Blur 2` directly to a small Shape Layer (it clips to a rectangular bounding box). Use a comp-sized Solid with a feathered mask (`ae_mask_add`) or vector gradient instead.
7. **Exact Output Module Template Names**: Note the verified double space in `H.264 - Match Render Settings -  5 Mbps` when calling `ae_cli_aerender` or `ae_rq_configure_output_module`.
8. **Zero Pre-Entry Ghost Opacity**: Layers waiting for a cue MUST have `inPoint = triggerSec` (or `Opacity = 0` prior to `triggerSec`), never semi-transparent placeholders.
9. **Zero Stickman in Outro**: Never place cartoon human stick figures in closing scenes.

## Mandatory Production & Visual QA Workflow

1. **Audio & Whisper Sync First**: Generate VO (`generate_voiceover_and_sync.py` or user audio) and obtain exact word timestamps (`startSec`, `endSec`, `words: [{ text, atSec, highlight }]`).
2. **Clean Project Organization**: Group assets into Project Panel folders: `01_Scenes`, `02_Audio`, `03_Captions`, `04_Assets`.
3. **Reuse Master `.aep` Templates When Available**: Check `C:\Users\Carlos\Desktop\ae mcp\templates\` for reusable `.aep` master templates (`sketch_explainer_9x16_master.aep`) before building from scratch.
4. **Mandatory Visual QA Gate (`ae_qa_render_stills_batch`)**:
   - Render at least **1 peak still per scene + 1 mid-transition wipe still** via `ae_qa_render_stills_batch`.
   - Visually inspect **every** PNG with `read_file` to verify: centered artwork (zero parenting drift), readable single-line banners with generous padding, yellow karaoke highlight pills aligned cleanly behind keywords, no shadow-over-body inversions, and zero clipping.
   - Fix any visual issue immediately and re-verify before reporting completion.
5. **Final Render**: Either let the user preview live in AE (Spacebar) or render cleanly without blocking AE GUI using `ae_rq_queue_in_ame` or headless `ae_cli_aerender`.
