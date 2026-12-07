---
name: ae-mograph-promo
description: >-
  Native Adobe After Effects 2024 full-mograph product promos, app launch reels, and
  kinetic logo reveals via live CEP Bridge (127.0.0.1:49152) or headless aerender.
  Use when creating or upgrading mograph promo videos, Dynamic Island/UI showcase reels,
  3D camera zoom-in/out & blur choreography, Trim-Paths logo animations, or fast
  pastel/glossy motion graphics (Instagram/X launch style).
---

# AE Full-Mograph Promo & Logo Reveal

Build high-craft, 60fps native Adobe After Effects 2024 motion-graphics promos with continuous 3D camera choreography, speed-linked optical blur, shape-driven transitions, and per-part vector Trim-Paths logo reveals — live inside AE via CEP Bridge (`http://127.0.0.1:49152`) and rendered to crisp H.264 MP4.

## Core Design Stance (Mograph vs Flat Slides)

- **Always-alive 3D camera**: Every act runs a real 3D Camera parented to a centered `Cam_Rig` Null (`shutterAngle: 220`, `shutterPhase: -110`). Maintain continuous micro-dolly, parallax orbit, or beat punches across every hold.
- **Speed-linked optics on every act**: Mount a top 2D Adjustment Layer (`Cam_Optics_FX`) running `ADBE Optics Compensation` (Reverse Lens Distortion), `ADBE Radial Blur` (Zoom), `ADBE Motion Blur` (Directional Blur), and `ADBE Gaussian Blur 2` (Focus Pull). Spike them synchronously with camera velocity peaks.
- **Zero flat slide-opacity transitions**: Connect acts and UI states with physical mograph moves — spiral inward match-cuts, 3D card fan-outs, foreground element swallow zoom-ins, `±90°` 3D card flips, expanding circle iris wipes with shockwave rings, Dynamic Island horizontal Alpha Track Mattes, and implosion orb handoffs.
- **Real brand logo, decomposed into mograph**: Slice the client's actual PNG logo into independent emblem, ribbon, and per-letter RGBA parts, then animate them via native AE vector shapes, Trim Paths Alpha Track Mattes, baseline squash-and-stretch, and bouncing accent pieces.

## Disclosed References & Helpers

Read only what the current stage needs:
- 3D Camera Rig, `+Z`/`-Z` zoom math, Optics FX matchNames, and C² expression library → [camera-optics-rig.md](./references/camera-optics-rig.md)
- Full-mograph transition patterns (all 6 proven match-cuts & wipes) → [mograph-transitions.md](./references/mograph-transitions.md)
- Real logo slicing + Trim-Paths Alpha Matte + per-letter squash-stretch recipe → [logo-mograph-reveal.md](./references/logo-mograph-reveal.md)
- Executable logo slicer (`logo_layout.json` + RGBA slices) → [slice_logo_parts.py](./scripts/slice_logo_parts.py)
- 124 BPM synced groove + UI SFX generator template → [synth_promo_audio.py](./scripts/synth_promo_audio.py)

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

### 4. Build All Acts Live in AE 2024 via CEP Bridge
- Verify live bridge health (`GET http://127.0.0.1:49152/health`) and call `callCepBridge` from `ae-mcp`'s `dist/bridge/cepClient.js` (or `POST http://127.0.0.1:49152/rpc` with `X-AE-MCP-Token` from `%LOCALAPPDATA%\ae-mcp\session.json`).
- Make the builder **idempotent**: delete any prior root folder by matching `it.name === "<ProjectFolder>"` using `ae_project_delete_or_xmp({ action: "delete_item", itemId })`.
- Structure folders: `<ProjectFolder>` → `01_Main`, `02_Acts`, `03_Audio`, `04_Plates`.
- Build each Act comp (`motionBlur: true`, `shutterAngle: 220`, `shutterPhase: -110`) with:
  1. Bottom 2D solid `BaseBG_2D` (prevents black edges during extreme 3D whip-tilts).
  2. 3D parallax backdrop at `Z = +520`, `scale = 215–220%`.
  3. 3D foreground/midground layers, native AE Shape Track Mattes (`threeDLayer: true` at identical `Z` to their target), and Trim-Path mograph burst sparks.
  4. Top-of-stack `Cam_Optics_FX` adjustment layer + `Cam_Rig` Null + parented `Cinema_Cam` (see [camera-optics-rig.md](./references/camera-optics-rig.md)).
- Assemble `Main_<Name>` (`openInViewer: true`) with hard frame-exact act cuts, beat markers, and the synced WAV.
- **Done when**: `ae_expression_scan_errors({ scope: "project" })` returns `totalErrors: 0`.

### 5. Visual QA on Both Hero Holds & Peak Transition Frames
- Render 12–16 full-res stills via `ae_qa_render_stills_batch` covering:
  - Opening macro focus-pull frame,
  - Every hero hold (check typography baseline alignment, shadow bleed, and spacing),
  - **Mid-transition action frames** (spiral swoop, 3D fan-out, diving motion blur + sparks, notch swallow warp, rack-focus toast, 3D `±90°` card flip, iris wipe),
  - **3–4 frames across the Logo Mograph reveal** (pill stretch, ribbon Trim-Path draw-on, letter pop + accent dot bounce, final crisp lockup).
- Inspect every still directly with `read_file`. Fix any inverted camera Z, matte notch, stray spark, or text baseline mismatch live via `callCepBridge` and re-verify.
- Save live project (`ae_project_save`) to user `Documents/<name>.aep` and workspace backup.
- **Done when**: Every inspected frame passes cleanly and `totalErrors === 0`.

### 6. Render Final 60fps MP4 & Verify Proof Sheet
- Render from the workspace backup `.aep` (leaving the user's live AE window undisturbed) via `aerender.exe -comp "Main_<Name>" -RStemplate "Best Settings" -OMtemplate "High Quality" -mfr ON 100`.
- Encode with `ffmpeg -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart`, delete the intermediate `.mov`, run `ffprobe`, and generate + visually inspect a 16-frame `final_mp4_proof_sheet.png`.
- **Done when**: `ffprobe` confirms target resolution, `60/1` fps, stereo `48000` Hz AAC, exact duration, and the proof sheet looks spotless end-to-end.

## Hard-Won AE 2024 Live Bridge Gotchas

1. **Camera `Cam_Rig` Z-axis sign**: With `Cinema_Cam` at `[CX, CY, -1350]` looking toward `Z = 0`, moving `Cam_Rig.Position[2]` to **`+Z` zooms IN** (closer to layers) and **`-Z` zooms OUT** (wider). Cap `+Z` below `1350 + nearestLayerZ - 120` so the lens never passes behind foreground layers.
2. **Never call `ae_list_installed_effects` over live CEP**: Enumerating `app.effects` stalls AE 2024 ExtendScript. Use the verified matchNames in [camera-optics-rig.md](./references/camera-optics-rig.md).
3. **Spacebar RAM Preview pauses CEP**: If RPCs time out while `/health` returns 200, AE is playing preview or showing a modal dialog.
4. **3D Track Mattes must match `Z`**: Both the target layer and its `TrackMatteType.ALPHA` shape matte need `threeDLayer: true` at the exact same Z-plane so camera perspective projects identically.
5. **Word-level baseline alignment**: Centered `anchorPreset: "center"` shifts vertical centers slightly between words with descenders (`Dynamic`) and without (`Island`). Offset the non-descender word `-6` to `-8px` Y (or anchor at baseline) and verify on full-res QA stills.
6. **Light bursts over white backgrounds**: Use `blendingMode: "NORMAL"` (not `SCREEN`/`ADD`) for pastel aurora/burst-ray PNGs over white `#f8f9fc` backgrounds; `SCREEN`/`ADD` over pure white becomes invisible.
