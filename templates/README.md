# Master templates

Starter `.aep` files built with `ae-mcp` v2.0 so you can inspect the layer structure or duplicate a working timeline.

## sketch_explainer_9x16_master.aep

Format: 1080x1920 (9:16 vertical), 30 fps, 35.4 seconds.

Project folders:

- `Comp 1`: main assembly with an 80x80px parallax graph-paper background, five scene precomps with 6fps line boil and gentle scale breathing, four 12-degree highlighter wipes, `CaptionPill_Karaoke`, and VO/BGM/SFX audio tracks.
- `01_Scenes/`: five precomps (`Scene 1 - Hook`, `Scene 2 - Line Chart`, `Scene 3 - Stacked Bar`, `Scene 4 - Cashflow Rules`, `Scene 5 - Outro CTA`), each rigged with a zero-offset SquashLand null.
- `02_Audio/`: placeholders for voiceover (`voiceover.mp3`), background music (`bgm.wav`), and SFX cues.
- `03_Captions/`: `CaptionPill_Karaoke` precomp with expression-driven per-word color switching (`#a9a49c` upcoming to `#16161a` spoken) and `#fbc50f` keyword marker pills.

Windows fonts used: `ComicSansMS-Bold` for banners and labels, and `SegoeUIBlack` for karaoke captions.

## Reusing the template

Open `templates/sketch_explainer_9x16_master.aep` in After Effects 2024, save a copy under a new filename, and edit any precomp directly. To generate a new topic automatically, load [`skills/ae-video-production/SKILL.md`](../skills/ae-video-production/SKILL.md), open the `AE MCP Bridge` panel, and call the `ae_sketch_*` macros.
