---
name: ae-mograph-promo
description: >-
  Native Adobe After Effects 2024 full-mograph product promos, app launch reels, and
  kinetic logo reveals directly through the AE MCP server (AE_MCP_PROFILE=direct over stdio).
  Use when creating or upgrading mograph promo videos, Dynamic Island/UI showcase reels,
  3D camera zoom-in/out & blur choreography, Trim-Paths logo animations, or fast
  pastel/glossy motion graphics (Instagram/X launch style).
---

# AE Full-Mograph Promo & Logo Reveal

Build high-craft, 60fps native Adobe After Effects 2024 motion-graphics promos with continuous 3D camera choreography, speed-linked optical blur, shape-driven transitions, and per-part vector Trim-Paths logo reveals — executed **directly inside the active Adobe After Effects session via `ae_*` MCP tools (`AE_MCP_PROFILE=direct`)** and queued through the live Render Queue or Adobe Media Encoder.

> **Interactive Direct Editing Rule**: When editing in After Effects through MCP (`AE_MCP_PROFILE=direct`), use structured `ae_*` tool calls and `ae_batch_execute` only. Do **not** generate JSX/JS/Python builder scripts, call HTTP `/health` or `/rpc` endpoints manually, inject free-form expressions (`ae_expression_set`), or shell out to headless `aerender`.

## Core Design Stance (Mograph vs Flat Slides)

- **Always-alive 3D camera**: Every act runs a real 3D Camera parented to a centered `Cam_Rig` Null (`shutterAngle: 220`, `shutterPhase: -110`). Maintain continuous micro-dolly, parallax orbit, or beat punches across every hold.
- **Speed-linked optics on every act**: Mount a top 2D Adjustment Layer (`Cam_Optics_FX`) running `ADBE Optics Compensation` (Reverse Lens Distortion), `ADBE Radial Blur` (Zoom), `ADBE Motion Blur` (Directional Blur), and `ADBE Gaussian Blur 2` (Focus Pull). Spike them synchronously with camera velocity peaks.
- **Zero flat slide-opacity transitions**: Connect acts and UI states with physical mograph moves — spiral inward match-cuts, 3D card fan-outs, foreground element swallow zoom-ins, `±90°` 3D card flips, expanding circle iris wipes with shockwave rings, Dynamic Island horizontal Alpha Track Mattes, and implosion orb handoffs.
- **Real brand logo, decomposed into mograph**: Slice the client's actual PNG logo into independent emblem, ribbon, and per-letter RGBA parts, then animate them via native AE vector shapes, Trim Paths Alpha Track Mattes, baseline squash-and-stretch, and bouncing accent pieces.

## Disclosed References & Optional External Asset Helpers

Read only what the current stage needs:
- 3D Camera Rig, `+Z`/`-Z` zoom math, Optics FX matchNames, and keyframe/optics notes → [camera-optics-rig.md](./references/camera-optics-rig.md)
- Full-mograph transition patterns (all 6 proven match-cuts & wipes) → [mograph-transitions.md](./references/mograph-transitions.md)
- Real logo slicing + Trim-Paths Alpha Matte + per-letter squash-stretch recipe → [logo-mograph-reveal.md](./references/logo-mograph-reveal.md)
- Optional pre-production logo slicer (for standalone external PNG slicing before `ae_project_import_file`) → [slice_logo_parts.py](./scripts/slice_logo_parts.py)
- Optional pre-production 124 BPM WAV generator (for standalone external audio synthesis before `ae_project_import_file`) → [synth_promo_audio.py](./scripts/synth_promo_audio.py)

## Production Workflow

### 1. Gather Brand Truth & Reference Grammar
- Inspect any user-provided reference video at 10fps contact sheets (`ffmpeg ... fps=10,tile=6x5`) to extract exact camera zoom direction, defocus pull, transition geometry, and beat cadence.
- Pull real product assets (logo PNG, real UI screenshots/GIFs, exact feature copy, GitHub/URL) from the repo or user attachments.
- **Done when**: Storyboard maps 4–5 modular Acts (`~12–18s` total, `60fps`) with exact timestamps for every beat, camera move, transition, and logo phase.

### 2. Synthesize Beat-Synced Audio First
- Generate a clean 48kHz stereo WAV soundtrack (`~120–128 BPM`) with frame-exact pops, whooshes, ascending pentatonic catch tones, notification chimes, keyboard taps, and hero logo chord shimmer (adapt [synth_promo_audio.py](./scripts/synth_promo_audio.py)).
- Lock every animation cue in the AE builder to the audio script's exact second timestamps.
- **Done when**: WAV exists on disk and every visual cue timestamp matches an audio event.

### 3. Render Retina UI Plates & Slice Real Logo
- Render custom glossy UI cards, badges, dreamy backgrounds, and a `1080×1080` cyan/violet `fx_shockwave_ring.png` via headless Chrome CDP at 1:1 Retina pixel dimensions.
- **Shadow padding rule**: Give every card/pill plate `+90px` horizontal and `+110px` vertical transparent canvas padding around its CSS `box-shadow` so shadows decay cleanly to `0` alpha with zero rectangular edge clip.
- For the closing logo, run [slice_logo_parts.py](./scripts/slice_logo_parts.py) (or custom PIL mask) to extract the emblem/ribbon and individual letter layers plus `logo_layout.json`, then visually inspect the sliced PNGs via `read_file`.
- **Done when**: All plates and logo slices are verified visually with clean alpha and zero clipped shadows.

### 4. Build All Acts Live in AE 2024 Directly via MCP Tools
- Verify connection and inspect active state directly through MCP: call `ae_get_app_info` and `ae_project_snapshot` (plus `ae_selection_get` when editing a user-selected comp/layer). Import prepared `.wav` / `.png` / `.svg` assets with `ae_project_import_file` or `ae_svg_import_as_shapes`.
- Make builds **idempotent** using MCP inspection & cleanup: list existing folders via `ae_project_list_items`, remove any prior root folder by matching `name === "<ProjectFolder>"` with `ae_project_delete_or_xmp({ action: "delete_item", itemId })`, then construct compositions, layers, keyframes, easing, effects, and camera rigs directly with structured `ae_*` tools and validated `ae_batch_execute` calls (referencing earlier step outputs with `$prev.id` / `$0.id`).
- Structure folders (`ae_project_create_folder`): `<ProjectFolder>` → `01_Main`, `02_Acts`, `03_Audio`, `04_Plates`.
- Build each Act comp (`ae_comp_create` / `ae_comp_update_settings` with `motionBlur: true`, `shutterAngle: 220`, `shutterPhase: -110`) with:
  1. Bottom 2D solid `BaseBG_2D` (`ae_layer_add_solid`) to prevent black edges during extreme 3D whip-tilts.
  2. 3D parallax backdrop at `Z = +520`, `scale = 215–220%`.
  3. 3D foreground/midground layers (`ae_layer_add_av` / `ae_layer_add_shape` / `ae_layer_add_text`), native AE Shape Track Mattes (`ae_layer_set_parent_and_matte`, `threeDLayer: true` at identical `Z` to their target), and Trim-Path mograph burst sparks (`ae_shape_add_element`, `ae_shape_set_path`).
  4. Top-of-stack `Cam_Optics_FX` adjustment layer (`ae_layer_add_solid` + `ae_layer_update_switches({ adjustmentLayer: true })` + `ae_effect_add` / `ae_effect_set_parameters`) + `Cam_Rig` Null + parented `Cinema_Cam` (`ae_camera_add_rig` / `ae_layer_add_camera`). In `AE_MCP_PROFILE=direct`, drive camera moves and synchronized optical blur spikes via structured `ae_property_set_keyframes_batch` + `ae_property_set_temporal_ease` + `ae_motion_apply_preset` (never free-form expression injection), and read back key properties with `ae_property_get_value`.
- Assemble `Main_<Name>` (`openInViewer: true`) with hard frame-exact act cuts, beat markers (`ae_comp_manage_markers` / `ae_audio_detect_beats`), and the synced WAV.
- **Done when**: `ae_comp_audit_layout` passes and `ae_expression_scan_errors({ scope: "project" })` returns `totalErrors: 0`.

### 5. Visual QA on Both Hero Holds & Peak Transition Frames
- Run `ae_comp_audit_layout` and render 12–16 full-res stills via `ae_qa_render_stills_batch` (`returnImages: true`) covering:
  - Opening macro focus-pull frame,
  - Every hero hold (check typography baseline alignment, shadow bleed, and spacing),
  - **Mid-transition action frames** (spiral swoop, 3D fan-out, diving motion blur + sparks, notch swallow warp, rack-focus toast, 3D `±90°` card flip, iris wipe),
  - **3–4 frames across the Logo Mograph reveal** (pill stretch, ribbon Trim-Path draw-on, letter pop + accent dot bounce, final crisp lockup).
- Inspect every inline preview image returned by `ae_qa_render_stills_batch` / `ae_comp_save_frame_png`. Fix any inverted camera Z, matte notch, stray spark, or text baseline mismatch directly via `ae_*` MCP tools (`ae_layer_set_transform`, `ae_property_set_keyframes_batch`, `ae_text_set_document`, `ae_effect_set_parameters`), confirm with `ae_property_get_value` / `ae_comp_audit_layout`, and re-render verification stills.
- Save live project (`ae_project_save`).
- **Done when**: Every inspected frame passes cleanly and `totalErrors === 0`.

### 6. Render Final 60fps Deliverable via Live Render Queue / AME
- Add `Main_<Name>` to the After Effects Render Queue (`ae_rq_add_comp`), configure render settings and output module/path (`ae_rq_configure_item`, `ae_rq_configure_output_module`), and either queue directly in Adobe Media Encoder (`ae_rq_queue_in_ame`) or render live (`ae_rq_render_live`).
- Keep final interactive QA anchored to the saved `.aep` and live AE preview; avoid spawning headless `aerender` / manual CEP scripts during interactive editing.
- **Done when**: Target render completes cleanly and QA stills match the final timeline.

## Hard-Won AE 2024 Live Bridge Gotchas

1. **Camera `Cam_Rig` Z-axis sign**: With `Cinema_Cam` at `[CX, CY, -1350]` looking toward `Z = 0`, moving `Cam_Rig.Position[2]` to **`+Z` zooms IN** (closer to layers) and **`-Z` zooms OUT** (wider). Cap `+Z` below `1350 + nearestLayerZ - 120` so the lens never passes behind foreground layers.
2. **Never call `ae_list_installed_effects` unnecessarily during heavy timelines**: Enumerating `app.effects` can stall AE 2024 ExtendScript if the project is large. Use the verified matchNames in [camera-optics-rig.md](./references/camera-optics-rig.md).
3. **Spacebar RAM Preview pauses CEP**: If MCP tool calls time out while the `AE MCP Bridge` panel is open, AE is playing preview or showing a modal dialog.
4. **3D Track Mattes must match `Z`**: Both the target layer and its `TrackMatteType.ALPHA` shape matte need `threeDLayer: true` at the exact same Z-plane so camera perspective projects identically.
5. **Word-level baseline alignment**: Centered `anchorPreset: "center"` shifts vertical centers slightly between words with descenders (`Dynamic`) and without (`Island`). Offset the non-descender word `-6` to `-8px` Y (or anchor at baseline via `ae_text_set_document` + `ae_layout_arrange`) and verify on full-res QA stills.
6. **Light bursts over white backgrounds**: Use `blendingMode: "NORMAL"` (not `SCREEN`/`ADD`) for pastel aurora/burst-ray PNGs over white `#f8f9fc` backgrounds; `SCREEN`/`ADD` over pure white becomes invisible.

## Separate Pre-Production Asset Prep & Extension Dev Procedures

Keep offline asset synthesis and extension development separate from interactive After Effects editing:
- **Standalone pre-production assets** (`synth_promo_audio.py`, `slice_logo_parts.py`, Chrome CDP PNG generation, or post-export `ffmpeg`/`ffprobe` verification on disk) happen **before** or **after** the AE session; import generated `.wav`/`.png` files into AE cleanly using `ae_project_import_file`.
- **Headless batch rendering / extension testing** (`aerender.exe`, `AfterFX.com -noui`, or raw script tests) belongs in standalone CI/dev workflows (`AE_MCP_PROFILE=full`), never inside `AE_MCP_PROFILE=direct` interactive editing sessions.
