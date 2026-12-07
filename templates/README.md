# Master templates

Starter `.aep` files built with `ae-mcp` v2.0 and v3.0 so you can inspect the layer structure or duplicate a working timeline.

## sketch_explainer_9x16_master.aep

Format: 1080x1920 (9:16 vertical), 30 fps, 35.4 seconds.

Project folders:

- `Comp 1`: main assembly with an 80x80px parallax graph-paper background, five scene precomps with 6fps line boil and gentle scale breathing, four 12-degree highlighter wipes, `CaptionPill_Karaoke`, and VO/BGM/SFX audio tracks.
- `01_Scenes/`: five precomps (`Scene 1 - Hook`, `Scene 2 - Line Chart`, `Scene 3 - Stacked Bar`, `Scene 4 - Cashflow Rules`, `Scene 5 - Outro CTA`), each rigged with a zero-offset SquashLand null.
- `02_Audio/`: placeholders for voiceover (`voiceover.mp3`), background music (`bgm.wav`), and SFX cues.
- `03_Captions/`: `CaptionPill_Karaoke` precomp with expression-driven per-word color switching (`#a9a49c` upcoming to `#16161a` spoken) and `#fbc50f` keyword marker pills.

Windows fonts used: `ComicSansMS-Bold` for banners and labels, and `SegoeUIBlack` for karaoke captions.

## kinetic_svg_studio_16x9.aep

Format: 1920x1080 (16:9 widescreen), 30 fps, 6.0 seconds. Built end-to-end by `scripts/eval-v3.mjs` in headless After Effects 2024 using all v3.0 Studio tools.

Contents:

- `Studio Dark Grid BG` and `Ambient Top Glow`: dark architectural grid (`#0c0f16`, 96px cells with parallax) paired with a full-frame radial `ADBE Ramp` highlight.
- `Studio Aperture Emblem`: 6-group native AE Shape Layer parsed directly from inline SVG (`<rect rx>`, `<circle>`, `<path A/L/Z>`) with `ae_svg_import_as_shapes`, Trim Paths draw-on, and `spring_pop`.
- `Hero Headline` and `Hero Subheadline`: `SegoeUIBlack` typography revealed through an automatic Track Matte (`masked_reveal_up`) and exponential slide (`expo_slide_up`).
- Three KPI cards (`112`, `4`, `100%`): spaced symmetrically via `ae_layout_arrange` (`distribute: "row"`, `gap: 44`), animated with staggered `spring_pop` and `counter_up` expressions.
- `Studio Camera 35mm` and `Camera Orbit Rig`: 3D camera matched to `z = -zoomPx` for 1:1 framing with a smooth 6-second `dolly_in` move, passing `ae_comp_audit_layout` with zero errors and zero warnings.

## Reusing the templates

Open either file in After Effects 2024, save a copy under a new filename, and edit any layer or precomp directly. To build a new video automatically, load [`skills/ae-video-production/SKILL.md`](../skills/ae-video-production/SKILL.md), open the `AE MCP Bridge` panel, and call the v2.0/v3.0 tools or MCP prompts (`build_sketch_reel`, `build_kinetic_typography`, `build_documentary_scene`, `audit_and_fix_comp`).
