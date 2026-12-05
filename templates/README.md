# Master Templates (Adobe After Effects 2024)

Folder ini menyimpan proyek `.aep` referensi siap pakai yang dibangun 100% secara otomatis menggunakan **AE MCP Server v2.0 (105 Tools)**.

## `sketch_explainer_9x16_master.aep`

- **Format**: Vertical Reels / Shorts / TikTok (`1080×1920`, `30 fps`, durasi `35.4s`).
- **Struktur Komposisi**:
  - `Comp 1` — Master timeline (Graph Paper Parallax BG 80×80px, 5 Precomp Scene dengan 6fps Line Boil & Camera Breathe, 4 Diagonal Highlighter Wipes, precomp Karaoke `CaptionPill_Karaoke`, serta track VO/BGM/SFX).
  - `01_Scenes/` — 5 precomp scene terpisah (`Scene 1 - Hook`, `Scene 2 - Line Chart`, `Scene 3 - Stacked Bar`, `Scene 4 - Cashflow Rules`, `Scene 5 - Outro CTA`), masing-masing dilengkapi **Zero-Offset SquashLand Null**.
  - `02_Audio/` — Struktur folder audio siap ganti (`voiceover.mp3`, `bgm.wav`, cue SFX).
  - `03_Captions/` — Precomp `CaptionPill_Karaoke` berbasis ekspresi warna per-kata (upcoming abu-abu `#a9a49c` → spoken ink `#16161a` + pil highlight kuning `#fbc50f`).
- **Font Windows yang Dipakai**:
  - `ComicSansMS-Bold` (banner & label sketsa)
  - `SegoeUIBlack` (caption karaoke per-kata)

## Cara Menggunakan Ulang

1. **Manual di AE**: Buka `templates/sketch_explainer_9x16_master.aep`, lalu *Save As* ke proyek baru dan ubah teks/grafik langsung di setiap precomp.
2. **Otomatis via AI Agent**: Aktifkan skill [skills/ae-video-production/SKILL.md](../skills/ae-video-production/SKILL.md), buka panel **AE MCP Bridge**, lalu minta AI membangun topik video baru dengan macro `ae_sketch_*` atau memodifikasi template ini.
