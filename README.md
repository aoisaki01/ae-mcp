# After Effects 2024 MCP server (ae-mcp)

[![Version](https://img.shields.io/badge/version-3.0.0-blue.svg)](#tool-groups-113-tools)
[![Website](https://img.shields.io/badge/Live%20Studio%20Site-aoisaki01.github.io%2Fae--mcp-2D8CFF.svg)](https://aoisaki01.github.io/ae-mcp/)
[![After Effects](https://img.shields.io/badge/Adobe%20After%20Effects-2024%20(v24.6.1)-9999FF.svg)](./docs/01-audit-instalasi-dan-runtime.md)
[![MCP Tools](https://img.shields.io/badge/MCP%20Tools-96%20direct%20%7C%20113%20full-success.svg)](#tool-groups-113-tools)
[![Bridge](https://img.shields.io/badge/Bridge-CEP%2011%2F12%20%2B%20Stdio%20MCP-orange.svg)](#how-it-works)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

[Live Studio Site](https://aoisaki01.github.io/ae-mcp/) ·
[What is new in v3.0](#what-is-new-in-v30) ·
[Before and after](#before-and-after) ·
[Remotion vs After Effects](#remotion-output-vs-native-after-effects) ·
[Rendered frames](#rendered-frames-and-live-bridge) ·
[How it works](#how-it-works) ·
[Tool groups](#tool-groups-113-tools) ·
[Quick start](#quick-start) ·
[Audit docs](./docs/README.md)

`ae-mcp` is a Model Context Protocol (MCP) server for Adobe After Effects 2024 (`v24.6.1`, Windows x64). An AI agent connected over stdio can inspect and edit the active `.aep` session directly — working with live selection state, compositions, shape layers, keyframes, text properties, effects, 3D camera rigs, audio tracks, and render queue jobs. Because everything is built as native AE objects via structured MCP calls, a human editor can inspect and adjust any timing, path, or label alongside the agent.

Version 3.0.0 exposes **`96` direct interactive tools by default (`AE_MCP_PROFILE=direct`)** — and up to `113` tools across 13 groups (`96` core DOM/CLI tools, `10` production macros, and `7` AI-native studio and vision tools) — plus `4` MCP resources, `4` MCP prompts, profile-aware server instructions, and inline PNG visual feedback. In default `direct` mode it connects strictly to your active After Effects GUI session through the local CEP 11/12 extension with zero raw ExtendScript, zero script-file generation, and zero headless CLI fallback. Headless automation via `AfterFX.com` and `aerender.exe` remains available when explicitly selecting `full`, `core`, or `production`. The repository also ships the [`ae-video-production`](./skills/ae-video-production/SKILL.md) and [`ae-mograph-promo`](./skills/ae-mograph-promo/SKILL.md) agent skills plus two starter templates: [`sketch_explainer_9x16_master.aep`](./templates/sketch_explainer_9x16_master.aep) and [`kinetic_svg_studio_16x9.aep`](./templates/kinetic_svg_studio_16x9.aep).

## What is new in v3.0

Version 3.0 focuses on helping AI agents reason cleanly inside After Effects without hitting DOM traps:

- **Safe direct interactive default (`AE_MCP_PROFILE=direct`)**: defaults to `96` structured tools tailored for direct live editing (including `ae_selection_get`, enriched `ae_project_snapshot` active-comp status, `ae_property_get_value` keyframe/expression readbacks, strict server+host `ae_batch_execute` validation, and `isError: true` error signaling), excluding raw JSX eval, `.jsx` runners, generic menu commands, CLI headless runners, and free-form expression injection.
- **Permanent `layerId` everywhere**: all layer, property, shape, mask, text, effect, and expression tools that previously required fragile 1-based `layerIndex` now accept `layerId`, `layerName` (with ambiguity checks on duplicate names), or `layerIndex`.
- **Inline multimodal PNG vision**: `ae_comp_save_frame_png` and `ae_qa_render_stills_batch` wait for AE's async disk flush and attach compact PNG `ImageContent` directly in the tool response (`returnImages: true` by default) so multimodal clients see the rendered frame immediately.
- **Self-healing host helpers**: hex strings (`"#fbc50f"`), `[0..1]`, and `[0..255]` color arrays work across all color parameters; PostScript fonts are validated against `app.fonts.allFonts` with automatic typo correction (`SegoeUI-Black` to `SegoeUIBlack`) and fallback suggestions; missing comps, layers, or properties return valid available options in the error message.
- **MCP guidance and profiles**: ships profile-aware server `instructions`, `ToolAnnotations` on all `113` tools, `4` MCP resources (`ae://project/snapshot`, `ae://guides/gotchas`, `ae://guides/matchnames`, `ae://guides/recipes`), `4` MCP prompts (`build_sketch_reel`, `build_kinetic_typography`, `build_documentary_scene`, `audit_and_fix_comp`), and `AE_MCP_PROFILE=direct|production|core|full` (`96`, `39`, `96`, or `113` tools; default `"direct"`).
- **Seven new studio tools**: compact `ae_project_snapshot`, zero-dependency `ae_svg_import_as_shapes`, `sourceRectAtTime`-based `ae_layout_arrange`, automated `ae_comp_audit_layout`, 12 motion presets in `ae_motion_apply_preset`, 1:1-framed `ae_camera_add_rig`, and local ffmpeg `ae_audio_detect_beats`.

Rendered natively in 9.6 seconds by `scripts/eval-v3.mjs` using `ae_svg_import_as_shapes`, `ae_layout_arrange`, `ae_motion_apply_preset`, `ae_camera_add_rig`, font auto-correction, and `ae_comp_audit_layout` (`pass: true`, `0` errors):

<p align="center">
  <img src="./assets/showcase/v3_kinetic_svg_studio.png" alt="Kinetic SVG Studio 16:9 render generated natively in AE 2024 with ae-mcp v3.0" width="820" />
</p>

## Before and after

Building multi-scene animations with raw low-level calls hit several After Effects quirks: layout drift from null parenting, shrinking grid expressions, and broken font fallbacks. Wrapping those recurring patterns into v2.0 and v3.0 tools produced the output on the right.

<table>
  <thead>
    <tr>
      <th width="33%">v1.0: raw primitive calls</th>
      <th width="33%">v1.5: parenting and grid bugs</th>
      <th width="33%">v2.0 / v3.0: macros with visual checks</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./assets/showcase/before_v1_flat_caption.png" alt="v1.0 raw primitives render" width="260" />
      </td>
      <td align="center">
        <img src="./assets/showcase/before_v1_5_bugs.png" alt="v1.5 parenting offset and grid bug render" width="260" />
      </td>
      <td align="center">
        <img src="./assets/showcase/after_v2_scene1_hook.png" alt="v2.0 macro render" width="260" />
      </td>
    </tr>
    <tr>
      <td>
        <ul>
          <li>Static caption pill with no word-level timing or yellow marker boxes.</li>
          <li>Default sans-serif banners with no sketch feel.</li>
          <li>Dozens of sequential calls that broke easily whenever adding a layer shifted every existing <code>layerIndex</code> by +1.</li>
        </ul>
      </td>
      <td>
        <ul>
          <li>Parenting the whiteboard while the drop-in null sat off its resting frame threw the whole stage to the bottom right.</li>
          <li>Animating <code>ADBE Grid</code> <code>Anchor</code> without updating <code>Corner</code> shrank the 80px grid squares down to ~15px.</li>
          <li>Passing <code>SegoeUI-Black</code> (with a hyphen) fell back to Times New Roman, and centering each word by its own bounding box left baselines uneven.</li>
        </ul>
      </td>
      <td>
        <ul>
          <li><code>ae_sketch_create_stage_shelf</code> parents the whiteboard at the resting pose before writing keyframes, keeping the stage centered on the shelf.</li>
          <li><code>ae_sketch_create_paper_bg</code> moves <code>Corner</code> along with <code>Anchor</code> so the 80x80px grid stays constant during drift.</li>
          <li><code>ae_sketch_create_karaoke_captions</code> and v3.0 font safety auto-correct <code>SegoeUI-Black</code> to <code>SegoeUIBlack</code>, reset <code>baselineShift</code> to 0, and align every word to one cap-height baseline.</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

## Remotion output vs native After Effects

To test visual parity, we recreated an existing 9:16 Remotion explainer (`rumah_cash_vs_kpr_explainer`) natively inside After Effects 2024 using the production macros. The left column is the original React/SVG render from Remotion; the right column is rendered straight from `templates/sketch_explainer_9x16_master.aep`.

<table>
  <thead>
    <tr>
      <th width="16%">Scene</th>
      <th width="42%">Remotion reference (React / SVG)</th>
      <th width="42%">After Effects 2024 (<code>ae-mcp</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Scene 1<br/>Hook: Cash vs KPR</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene1.png" alt="Remotion Scene 1" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene1_hook.png" alt="After Effects Scene 1" width="240" /></td>
    </tr>
    <tr>
      <td>Scene 2<br/>Line chart and live karaoke</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene2.png" alt="Remotion Scene 2" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene2_chart.png" alt="After Effects Scene 2" width="240" /></td>
    </tr>
    <tr>
      <td>Scene 3<br/>Stacked KPR bar chart</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene3.png" alt="Remotion Scene 3" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene3_bars.png" alt="After Effects Scene 3" width="240" /></td>
    </tr>
    <tr>
      <td>Scene 4<br/>30% rule and emergency fund</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene4.png" alt="Remotion Scene 4" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene4_rules.png" alt="After Effects Scene 4" width="240" /></td>
    </tr>
  </tbody>
</table>

## Rendered frames and live bridge

All six verification frames below were exported from [`templates/sketch_explainer_9x16_master.aep`](./templates/sketch_explainer_9x16_master.aep) in one pass through `ae_qa_render_stills_batch`.

<table>
  <tbody>
    <tr>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene1_hook.png" alt="Scene 1 hook" width="240" /><br/>
        1. Hook stage and karaoke pill
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_transition_wipe.png" alt="Diagonal highlighter wipe" width="240" /><br/>
        2. Diagonal highlighter wipe (12 deg)
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene2_chart.png" alt="Scene 2 line chart" width="240" /><br/>
        3. Line chart with spoken vs upcoming words
      </td>
    </tr>
    <tr>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene3_bars.png" alt="Scene 3 stacked bar chart" width="240" /><br/>
        4. Stacked bar chart (1x vs 2x)
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene4_rules.png" alt="Scene 4 cashflow rules" width="240" /><br/>
        5. 30% bar and Trim Paths checkmark
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene5_outro.png" alt="Scene 5 outro" width="240" /><br/>
        6. Outro CTA stage
      </td>
    </tr>
  </tbody>
</table>

When working interactively, the CEP extension `com.ae.mcp.bridge` runs inside After Effects 2024 and listens on `http://127.0.0.1:49152` using a per-session token written to `%LOCALAPPDATA%\ae-mcp\session.json`:

<p align="center">
  <img src="./assets/showcase/ae_cep_bridge_live.png" alt="AE MCP Bridge panel running inside Adobe After Effects 2024" width="820" />
</p>

## How it works

### Multi-channel architecture

`ae-mcp` routes each tool call through the fastest available channel depending on whether it needs the live AE DOM, a headless batch process, or local disk and audio analysis.

```mermaid
flowchart LR
    AI["AI Agent / MCP Client"] <-->|"MCP over stdio (96 direct default / 113 full tools, 4 resources, 4 prompts, inline PNG)"| MCP["ae-mcp-server v3.0 (Node.js, TypeScript, Zod, SVG Parser, ffmpeg)"]

    subgraph CH1["Channel A: Live GUI (Default Direct Mode)"]
        CEP["CEP Extension CSXS 11/12 (127.0.0.1:48152+ fallback + X-AE-MCP-Token)"]
        JSX["ExtendScript ES3 Dispatcher (json2 + helpers + 108 handlers)"]
        GUI["Adobe After Effects 2024 Active Project"]
        CEP -->|"CSInterface.evalScript"| JSX
        JSX -->|"Single UndoGroup"| GUI
    end

    subgraph CH2["Channel B: Headless CLI (Opt-in core/full/production only)"]
        FXCOM["AfterFX.com -noui -m -s (108 handlers preloaded)"]
        AER["aerender.exe (22 CLI flags, MFR)"]
        OUT["Saved .aep, QA .png, final .mp4"]
        FXCOM --> OUT
        AER --> OUT
    end

    subgraph CH3["Channel C: Local reads and media"]
        LOCAL["Local scanners (702 .ffx presets, 23 scripts, 555 MenuIDs, ffmpeg beats)"]
    end

    MCP -->|"HTTP JSON-RPC + token"| CEP
    MCP -->|"child_process.spawn"| FXCOM
    MCP -->|"child_process.spawn"| AER
    MCP -->|"Direct disk / ffmpeg"| LOCAL
```

### Video production and self-repair flow

The `ae-video-production` skill and built-in MCP prompts guide the agent through a closed verification loop so layout, font, or expression mistakes get caught before final render:

```mermaid
flowchart TD
    S0["1. Script, audio assets, and ae_audio_detect_beats / Whisper timestamps"] --> S1["2. Orient with ae_project_snapshot and MCP resources"]
    S1 --> S2["3. Build scene geometry (ae_batch_execute, ae_svg_import_as_shapes, ae_sketch_*)"]
    S2 --> S3["4. Align and space layers optically (ae_layout_arrange)"]
    S3 --> S4["5. Apply motion presets, 3D camera rig, captions, and transitions"]
    S4 --> S5["6. Run ae_comp_audit_layout (clipping, overlaps, safe zones, expressions)"]
    S5 --> S6["7. Render inline PNG frames (ae_qa_render_stills_batch)"]
    S6 --> S7{"8. Audit pass and visual check clean?"}
    S7 -->|"Issue detected"| S8["Patch target layer via permanent layerId"]
    S8 --> S5
    S7 -->|"All frames clean"| S9["9. Save .aep and render MP4 via aerender.exe"]
```

### Safety and engine defaults

The CEP bridge binds strictly to loopback (`127.0.0.1`, preferring `48152` with automatic port fallback written dynamically to `%LOCALAPPDATA%\ae-mcp\session.json`) and rejects requests that do not send the random `X-AE-MCP-Token`. In the default **`direct`** profile, arbitrary ExtendScript (`ae_eval_extendscript_raw`), `.jsx` file execution, generic MenuID execution, headless CLI tools, and free-form expression writes are excluded from registration (`allowRawJsx` is forced `false` regardless of `ALLOW_RAW_JSX`), and `ae_batch_execute` runs strict pre-execution and post-reference-resolution validation across both Node.js and ES3 host layers. Any MCP error payload (`ok: false`) also sets `isError: true` at the MCP protocol layer.

Every mutating tool and every `ae_batch_execute` run wraps its work inside one `app.beginUndoGroup()` / `app.endUndoGroup()` pair, so `Ctrl+Z` rolls back an entire operation in one step. Inside the ES3 host layer, helper functions accept permanent `layerId` values (rejecting ambiguous duplicate `layerName` matches unless disambiguated by ID/index), normalize hex and RGB colors, validate and auto-correct Windows PostScript font names, reset `baselineShift = 0`, `fauxBold = false`, and `fauxItalic = false` on newly added text layers, place shape `Body` groups before `Shadow` groups, and poll until `saveFrameToPng()` finishes flushing each PNG to disk.

## Tool groups (113 tools)

| Group | Tools | Scope |
|---|---:|---|
| 1. System, diagnostics and discovery | 12 | Health checks, AE version, installed effects (`app.effects`), fonts, 702 `.ffx` presets, scripts, templates, viewer options |
| 2. Project and footage | 15 | New, open, save `.aep`, file and sequence import, folders, replace/reload footage, interpret footage, consolidate, XMP |
| 3. Compositions and timeline | 11 | Create and edit comps, work area, current time, guides, markers, inline PNG frame capture, 3D renderers, `.mogrt` export |
| 4. Layers and transform | 16 | Inspect active timeline selection (`ae_selection_get`); add AV, solid, null, text, shape, camera, light, and 3D model layers; transforms, switches, parenting by `layerId`, track mattes, precompose |
| 5. Properties and keyframes | 10 | Property tree inspection, get/set values (with keyframes & expression readback), batch keyframes, interpolation, temporal ease, spatial tangents, separate dimensions, Essential Graphics |
| 6. Shapes, masks and paths | 5 | Vector groups, rectangles, ellipses, fills, strokes, Trim Paths, custom bezier paths, masks |
| 7. Text and typography | 4 | `TextDocument` styling with PostScript auto-correction, `characterRange` styling (AE 24.x), text animators |
| 8. Effects and `.ffx` presets | 6 | Add, list, modify, reorder, and remove effects; dropdown controls; apply or save `.ffx` presets |
| 9. Expressions | 4 | Get expressions (`ae_expression_get`) and scan errors (`ae_expression_scan_errors`); free-form `ae_expression_set` & `autoFixExpressions` (non-`direct` profiles) |
| 10. Render queue, AME and CLI | 8 | Render Queue items and Output Modules, live render, Media Encoder handoff; headless `aerender.exe` / `AfterFX.com -noui` (non-`direct` profiles) |
| 11. Menu commands, scripts and raw | 5 | Static 555-ID MenuID search and execution, `.jsx` runner, BridgeTalk, opt-in raw ExtendScript (non-`direct` profiles) |
| 12. Production macros (v2.0) | 10 | Validated atomic batch execute, 9:16 sketch explainers (paper grid, banners, shelf, line boil, wipes, karaoke, charts), 16:9 Stabilo follow-cam, batch still QA |
| 13. Studio and vision (v3.0) | 7 | Compact `ae_project_snapshot`, SVG to native shapes, optical auto-layout, automated layout linter, 12 motion presets, 3D camera rig, ffmpeg beat detector |

Tool profiles (`AE_MCP_PROFILE`):
- **`direct`** *(default when unset)* — `96` safe interactive editing tools (live GUI DOM, selection & property readbacks, validated `ae_batch_execute`, macros, layout audit, PNG vision QA, live RQ/AME; zero raw JSX/scripts/CLI/menu/free-form expressions).
- **`production`** — `39` high-leverage tools for automated render/batch pipelines.
- **`core`** — `96` Domain 1–11 tools (full DOM, expressions, CLI, and opt-in script/menu tools).
- **`full`** — all `113` tools across all 13 domains.

<details>
<summary>List of all 7 Studio and Vision tools in group 13 (v3.0)</summary>

- `ae_project_snapshot`: compact one-call overview of open comps, active comp layers (with permanent IDs), effects, text previews, and expression errors.
- `ae_svg_import_as_shapes`: zero-dependency parser turning inline SVG or `.svg` files (`<path>`, `<rect>`, `<circle>`, `<ellipse>`, `<line>`, `<polygon>`, `<polyline>`, `<g transform>`) into native AE vector shape groups with painter's order, optional Trim Paths draw-on, and optional line boil.
- `ae_layout_arrange`: optical auto-anchor via `sourceRectAtTime`, alignment to the comp or a `referenceLayerId`, and flex-like `row`/`column` distribution with exact pixel gaps.
- `ae_comp_audit_layout`: automated composition linter checking `OFF_CANVAS` clipping, `TEXT_OVERLAP` collisions in pixels, `SAFE_ZONE_VIOLATION` (`reels_9x16` and `hd_16x9`), `DIRTY_BASELINE_SHIFT`, `EXPRESSION_ERROR`, and `MISSING_FOOTAGE`.
- `ae_motion_apply_preset`: 12 tuned motion presets (`expo_slide_up/down/left/right`, `masked_reveal_up/left` with automatic Track Matte, `spring_pop`, `overshoot_land`, `counter_up`, `typewriter_reveal`, `handheld_float`, `cinematic_push`).
- `ae_camera_add_rig`: 3D Camera matched to `z = -zoomPx` for 1:1 framing parented to a centered 3D Orbit/Dolly Null Rig (`dolly_in`, `dolly_out`, `orbit_pan`, `tilt_reveal`, `static`, optional Depth of Field).
- `ae_audio_detect_beats`: local `ffmpeg` onset/beat and silence detector returning `estimatedBpm`, `beats[]`, `silenceSegments[]`, and optional comp marker placement.

</details>

<details>
<summary>List of all 10 production macros in group 12 (v2.0)</summary>

- `ae_batch_execute`: run multiple tool commands in one HTTP call and one UndoGroup, referencing prior outputs via `$prev.id` or `$0.stageNullId`.
- `ae_sketch_create_paper_bg`: graph-paper solid with constant 80x80px squares and synchronized `Anchor`/`Corner` parallax drift.
- `ae_sketch_create_banner`: rounded comic banner with auto-measured text padding, `Body` above `Shadow`, slight tilt, and spring pop-in.
- `ae_sketch_create_stage_shelf`: wooden shelf, brackets, whiteboard card, zero-offset SquashLand null, and optional landing dust puffs.
- `ae_sketch_add_line_boil`: 6fps hand-inked crinkly outline (`ADBE Turbulent Displace` with `Amount: 8.5, Size: 6.0, Complexity: 4.0` plus `ADBE Roughen Edges` `Border: 2.2, Scale: 26`, both stepped with `posterizeTime(6)`) and subtle scale breathing.
- `ae_sketch_add_highlighter_wipe`: 12-degree `ADBE Linear Wipe` synced to a sweeping highlighter bar.
- `ae_sketch_create_karaoke_captions`: word-timed caption precomp using `SegoeUIBlack`, uniform cap-height baseline alignment, `#a9a49c` upcoming words, `#16161a` spoken words, and `#fbc50f` pop-in marker boxes.
- `ae_sketch_create_chart`: animated line charts (Trim Paths, endpoint dots, callout pills) and stacked bar charts with top badges.
- `ae_doc_stabilo_follow_cam`: 16:9 clipping card with a `Multiply` Stabilo sweep and 2.5D camera pan/tilt.
- `ae_qa_render_stills_batch`: render a list of timestamps to PNG, wait for disk flush, and return inline preview images alongside byte counts.

</details>

## Repository layout

```text
ae-mcp/
├── README.md                              # Project overview, visual comparisons, flows, and setup
├── CONTRIBUTING.md                        # Contributor setup and ExtendScript ES3 rules
├── LICENSE                                # MIT license
├── package.json                           # Build, start, CEP installer, and smoke test scripts
├── tsconfig.json
│
├── src/                                   # TypeScript MCP server (stdio, Zod, 112 tools)
│   ├── index.ts                           # Server entrypoint with instructions, resources, prompts
│   ├── config.ts                          # AE 2024 paths, session.json path, AE_MCP_PROFILE, ALLOW_RAW_JSX
│   ├── bridge/
│   │   ├── cepClient.ts                   # HTTP JSON-RPC client for live CEP panel
│   │   ├── cliClient.ts                   # aerender.exe and AfterFX.com -noui -m -s runners
│   │   └── localAudit.ts                  # Local scanner for .ffx presets, scripts, and MenuIDs
│   ├── mcp/
│   │   └── guidance.ts                    # Server instructions, 4 MCP resources, 4 MCP prompts
│   ├── utils/
│   │   ├── svgParser.ts                   # Zero-dependency SVG to native AE vector Shape paths
│   │   ├── audioBeats.ts                  # Local ffmpeg beat/onset and silence detector
│   │   └── imageContent.ts                # Compact PNG ImageContent loader for inline vision
│   ├── data/menuIds.json                  # 555 numeric AE 2024 MenuIDs
│   └── tools/
│       ├── batchValidation.ts             # Strict pre-execution batch allowlist, ref & code-arg validator
│       └── registerTools.ts               # Zod schemas, ToolAnnotations, direct/prod/core/full profiles (113 tools)
│
├── cep/com.ae.mcp.bridge/                 # CEP 11/12 extension bundle
│   ├── CSXS/manifest.xml
│   ├── index.html                         # Bridge panel UI (v3.0.0)
│   ├── client/main.js                     # Loopback HTTP server (48152 fallback -> session.json)
│   └── host/                              # ES3 ExtendScript dispatcher (108 handlers)
│       ├── index.jsx
│       ├── json2.jsx
│       ├── helpers.jsx
│       ├── domains_1_5.jsx
│       ├── domains_6_11.jsx
│       ├── domains_macros.jsx
│       └── domains_v3.jsx
│
├── templates/                             # Starter AE projects
│   ├── README.md
│   ├── sketch_explainer_9x16_master.aep
│   └── kinetic_svg_studio_16x9.aep
│
├── skills/ae-video-production/            # Agent skill for native AE video workflows
│   └── SKILL.md
│
├── assets/showcase/                       # Before/after renders, v3.0 studio frame, Remotion comparisons, panel capture
├── docs/                                  # Local AE 2024 installation audit and tool specs (Indonesian)
├── web/                                   # Next.js promotional studio site deployed to GitHub Pages
└── scripts/                               # install-cep.ps1, test-mcp.mjs, and eval-v3.mjs
```

## Quick start

1. Clone and build the TypeScript server:

```powershell
git clone https://github.com/aoisaki01/ae-mcp.git
cd ae-mcp
npm install
npm run build
```

2. Install the CEP extension. This sets `PlayerDebugMode = "1"` under `HKCU:\Software\Adobe\CSXS.11` and `CSXS.12`, then copies the bundle to `%APPDATA%\Adobe\CEP\extensions\com.ae.mcp.bridge`:

```powershell
npm run install:cep
```

3. Run the smoke test suite to verify the default `direct` profile (`96` tools), strict batch pre-validation, profile fail-closed behavior, resources, prompts, and legacy profiles (`production`, `core`, `full`):

```powershell
npm run test:smoke
```

4. Open Adobe After Effects 2024 and launch `Window > Extensions > AE MCP Bridge` until the badge shows `Listening`. Register the stdio MCP server in your MCP client pointing `node` at the absolute path of `dist/index.js` with `AE_MCP_PROFILE=direct`:

JSON (`mcp_config.json` / Claude Desktop / Cursor / Antigravity):

```json
{
  "mcpServers": {
    "after-effects": {
      "command": "node",
      "args": ["C:\\Users\\Carlos\\Desktop\\ae mcp\\dist\\index.js"],
      "env": {
        "AE_MCP_PROFILE": "direct"
      }
    }
  }
}
```

TOML (`~/.codex/config.toml`):

```toml
[mcp_servers.after-effects]
command = "node"
args = ["C:\\Users\\Carlos\\Desktop\\ae mcp\\dist\\index.js"]
env = { AE_MCP_PROFILE = "direct" }
```

5. Restart or reload your MCP client, confirm that `ae_*` tools appear to the agent (`96` tools in `direct` mode), and verify the live bridge with an initial read-only inspection call:

```text
1. ae_get_app_info()
2. ae_project_snapshot({ maxLayers: 20 })
3. ae_selection_get()
```

`ae_project_snapshot` should return `"ok": true` with the active comp (or `activeCompSource: "none"` when no comp is active), and the MCP client should perform edits directly via `ae_*` tool calls without generating external scripts or shell commands.

If you want your AI agent to follow the same macro workflow and visual check loop, copy [`skills/ae-video-production`](./skills/ae-video-production/SKILL.md) and [`skills/ae-mograph-promo`](./skills/ae-mograph-promo/SKILL.md) into your agent's skills directory.

## Local audit docs

The [`docs/`](./docs/README.md) directory archives the original read-only audit of the local Adobe After Effects 2024 (`24.6.1.2`) installation (written in Indonesian):

| # | File | Contents |
|---:|---|---|
| 0 | [Audit index](./docs/README.md) | Summary of local findings and acceptance criteria |
| 1 | [01-audit-instalasi-dan-runtime.md](./docs/01-audit-instalasi-dan-runtime.md) | Build `24.6.1.2`, binaries, Windows Registry keys, `Prefs.txt`, Node and Python runtimes |
| 2 | [02-audit-kemampuan-bawaan-dan-api.md](./docs/02-audit-kemampuan-bawaan-dan-api.md) | ExtendScript DOM (`58+` classes, `59` enums), `1,242` MenuIDs, `javascript-1.0` expressions, CLI flags |
| 3 | [03-inventaris-efek-dan-plugin.md](./docs/03-inventaris-efek-dan-plugin.md) | `295` built-in effects, `108` `PresetEffects.xml` entries, `889+` third-party plugins |
| 4 | [04-inventaris-preset-skrip-ekstensi.md](./docs/04-inventaris-preset-skrip-ekstensi.md) | `702` `.ffx` presets, `29+` scripts, `12` CEP bundles, `5` UXP entries |
| 5 | [05-arsitektur-koneksi-dan-keamanan.md](./docs/05-arsitektur-koneksi-dan-keamanan.md) | Comparison of 8 connection methods, CEP + CLI architecture, UXP/COM findings, security model |
| 6 | [06-katalog-tool-mcp-after-effects.md](./docs/06-katalog-tool-mcp-after-effects.md) | Detailed parameter, output, and undo specs for the core `ae_*` tools |

## Contributing and license

See [CONTRIBUTING.md](./CONTRIBUTING.md) for local development steps and ExtendScript ES3 rules. Licensed under the [MIT License](./LICENSE).
