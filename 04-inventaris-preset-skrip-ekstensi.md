# Inventaris Lengkap Preset (`.ffx`), Skrip (`.jsx`/`.jsxbin`), Ekstensi CEP, dan UXP Adobe After Effects 2024

> **Navigasi Dokumentasi**: [Indeks Utama (`README.md`)](./README.md) | [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md) | [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md) | [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md) | **04 — Inventaris Preset, Skrip & Ekstensi** | [05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md) | [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md)

Dokumen ini menyajikan inventaris lengkap tanpa pemotongan seluruh berkas **Animation Presets (`.ffx`)**, **Skrip ExtendScript (`.jsx`/`.jsxbin`)** termasuk skrip konektor BridgeTalk, **12 bundle ekstensi CEP** beserta isi `CSXS/manifest.xml`, **5 entri ekstensi UXP** beserta `manifest.json`, serta deklarasi eksplisit seluruh folder terkait yang kosong atau tidak ada di PC ini (cakupan Fitur **F5** dan **F6**).

---

## Ringkasan Eksekutif

| Kategori | Jumlah Terverifikasi | Lokasi Utama | Catatan Penting untuk Agen MCP |
|---|---:|---|---|
| Preset Instalasi (`.ffx`) | **679** (`621` Adobe + `58` Trapcode) | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Presets\` | Dapat diterapkan ke layer via `layer.applyPreset(File(path))` |
| Preset Pengguna (`.ffx`) | **23** `.ffx` (+`20` non-`.ffx`) | `C:\Users\Carlos\Documents\Adobe\After Effects 2024\User Presets\` | Termasuk `Shuffle It!`, `Vermii Sliding Text II`, `shake_gacor`, `cc ixta`, dll. |
| Skrip Instalasi (`.jsx`/`.jsxbin`) | **29** `.jsx` (+`4` `.txt`) | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\` | Termasuk `Startup\commandLineRenderer.jsx` (mesin `aerender.exe`) dan `7` `ScriptUI Panels` (`5` pihak ketiga/kustom) |
| BridgeTalk Startup Script | **1** `.jsx` (`377` baris) | `C:\Program Files\Common Files\Adobe\Startup Scripts CC\Adobe After Effects\aftereffects-24.0.jsx` | Mengekspos target `aftereffects-24.0` (`executeScript`, `applyPreset`, `open`, `quit`) |
| Bundle Ekstensi CEP | **12** bundle (`11` Adobe + `1` pihak ketiga) | `Support Files\`, `Program Files (x86)\Common Files\Adobe\CEP\extensions\`, `Program Files\Common Files\Adobe\CEP\extensions\` | 1 ekstensi pihak ketiga: `com.redgiant.uni.dashboard` v`2024.4.0`. `PlayerDebugMode` **belum diset** di `CSXS.11`/`CSXS.12` |
| Entri Ekstensi UXP | **5** entri (`com.adobe.ccx.start`) | `Support Files\UXP\plugins\` & `Program Files\Common Files\Adobe\UXP\extensions\` | Hanya First-Party (`Home Screen`); UXP pihak ketiga tidak diaktifkan pada AE `24.6.1` |

### Ringkasan Aset Pendukung Trapcode Terkait
- `C:\Program Files\Adobe\Common\Plug-ins\7.0\MediaCore\Trapcode\Trapcode\SVG\`: **40** berkas `.svg` (jalur bersarang `Trapcode\Trapcode\SVG`, terkoreksi dari survei awal).
- `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\Trapcode\EnvMaps\`: **18** berkas `.png` (`DIF_01.png` s.d. `DIF_09.png` dan `REF_01.png` s.d. `REF_09.png`).

---

## 1. Inventaris Lengkap 679 Preset Instalasi (`.ffx`) (`C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Presets\`)

**Total Berkas `.ffx` Terverifikasi**: **679** (`621` preset bawaan Adobe + `33` `Trapcode Mir 3` + `25` `Trapcode Tao`; `0` berkas `.ffx` di root `Presets\`, tanpa pemotongan).

### `Presets\Adobe Express\In` (9 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 1 | 1 | `Bungee In.ffx` | 119,563 |
| 2 | 2 | `Fade In.ffx` | 125,666 |
| 3 | 3 | `Flicker In.ffx` | 54,597 |
| 4 | 4 | `Grow In.ffx` | 82,176 |
| 5 | 5 | `Pop In.ffx` | 95,236 |
| 6 | 6 | `Shrink In.ffx` | 133,560 |
| 7 | 7 | `Slide In.ffx` | 118,483 |
| 8 | 8 | `Spin In.ffx` | 125,016 |
| 9 | 9 | `Tumble In.ffx` | 218,091 |

### `Presets\Adobe Express\Looping` (9 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 10 | 1 | `Blinking Loop.ffx` | 227,162 |
| 11 | 2 | `Bob Loop.ffx` | 318,548 |
| 12 | 3 | `Breathe Loop.ffx` | 327,360 |
| 13 | 4 | `Flicker Loop.ffx` | 93,057 |
| 14 | 5 | `Jitter Loop.ffx` | 120,493 |
| 15 | 6 | `Pulse Loop.ffx` | 381,105 |
| 16 | 7 | `Spin Loop.ffx` | 236,717 |
| 17 | 8 | `Wiggle Loop.ffx` | 143,073 |
| 18 | 9 | `Yoyo Loop.ffx` | 270,629 |

### `Presets\Adobe Express\Out` (9 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 19 | 1 | `Bungee Out.ffx` | 123,022 |
| 20 | 2 | `Fade Out.ffx` | 72,787 |
| 21 | 3 | `Flicker Out.ffx` | 57,211 |
| 22 | 4 | `Grow Out.ffx` | 146,650 |
| 23 | 5 | `Pop Out.ffx` | 85,745 |
| 24 | 6 | `Shrink Out.ffx` | 107,272 |
| 25 | 7 | `Slide Out.ffx` | 104,381 |
| 26 | 8 | `Spin Out.ffx` | 122,866 |
| 27 | 9 | `Tumble Out.ffx` | 119,190 |

### `Presets\Backgrounds` (24 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 28 | 1 | `Anime Radial.ffx` | 864,310 |
| 29 | 2 | `Anime Speed Lines.ffx` | 2,174,256 |
| 30 | 3 | `Apparition.ffx` | 1,320,387 |
| 31 | 4 | `Blocks.ffx` | 718,256 |
| 32 | 5 | `Cinders.ffx` | 2,863,537 |
| 33 | 6 | `Circuit.ffx` | 2,175,684 |
| 34 | 7 | `Cosmic Power.ffx` | 1,510,645 |
| 35 | 8 | `Creepy.ffx` | 720,687 |
| 36 | 9 | `Curtain.ffx` | 2,891,020 |
| 37 | 10 | `Deep Tissue.ffx` | 4,434,461 |
| 38 | 11 | `Fog Lights.ffx` | 1,853,469 |
| 39 | 12 | `Green Crystals.ffx` | 3,807,435 |
| 40 | 13 | `Indigestion.ffx` | 3,813,434 |
| 41 | 14 | `Infection.ffx` | 3,994,729 |
| 42 | 15 | `Lightning Bend.ffx` | 1,434,713 |
| 43 | 16 | `Magma.ffx` | 4,438,363 |
| 44 | 17 | `Orb.ffx` | 1,740,895 |
| 45 | 18 | `Racing Rectangles.ffx` | 5,427,409 |
| 46 | 19 | `Red Speed.ffx` | 668,576 |
| 47 | 20 | `River.ffx` | 2,250,237 |
| 48 | 21 | `Rose Light.ffx` | 2,256,894 |
| 49 | 22 | `Silk.ffx` | 920,100 |
| 50 | 23 | `Smoke Rising.ffx` | 4,017,094 |
| 51 | 24 | `Sweeping Curves.ffx` | 2,502,673 |

### `Presets\Behaviors` (27 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 52 | 1 | `Autoscroll - horizontal.ffx` | 4,975,558 |
| 53 | 2 | `Autoscroll - vertical.ffx` | 4,311,559 |
| 54 | 3 | `Blinking Opacity.ffx` | 134,108 |
| 55 | 4 | `Drift Over Time.ffx` | 3,920,640 |
| 56 | 5 | `Fade In Over Layer Below.ffx` | 1,085,233 |
| 57 | 6 | `Fade In+Out - frames.ffx` | 1,221,712 |
| 58 | 7 | `Fade In+Out - msec.ffx` | 1,202,370 |
| 59 | 8 | `Fade Out Over Layer Below.ffx` | 1,109,064 |
| 60 | 9 | `Lock Anchor Point.ffx` | 59,804 |
| 61 | 10 | `Opacity Flash - layer markers.ffx` | 1,478,050 |
| 62 | 11 | `Opacity Flash - random.ffx` | 1,259,934 |
| 63 | 12 | `Random Colors.ffx` | 355,643 |
| 64 | 13 | `Random On-Off.ffx` | 83,608 |
| 65 | 14 | `Random Whole Numbers.ffx` | 112,415 |
| 66 | 15 | `Rotate Over Time.ffx` | 2,751,691 |
| 67 | 16 | `Scale Bounce - layer markers.ffx` | 1,721,630 |
| 68 | 17 | `Scale Bounce - random.ffx` | 2,250,356 |
| 69 | 18 | `Separate XYZ Scale.ffx` | 192,208 |
| 70 | 19 | `Trim Paths - at layer in.ffx` | 37,949 |
| 71 | 20 | `Trim Paths - at layer out.ffx` | 36,068 |
| 72 | 21 | `Wave Value Generator.ffx` | 316,188 |
| 73 | 22 | `Wiggle - gelatin.ffx` | 7,101,688 |
| 74 | 23 | `Wiggle - position.ffx` | 4,713,501 |
| 75 | 24 | `Wiggle - rotation.ffx` | 4,150,934 |
| 76 | 25 | `Wiggle - scale.ffx` | 6,929,709 |
| 77 | 26 | `Wiggle - shear.ffx` | 4,410,333 |
| 78 | 27 | `Wigglerama.ffx` | 4,029,216 |

### `Presets\Image - Creative` (30 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 79 | 1 | `Bloom - brights+darks.ffx` | 195,607 |
| 80 | 2 | `Bloom - brights.ffx` | 173,054 |
| 81 | 3 | `Bloom - crystallize 1.ffx` | 182,198 |
| 82 | 4 | `Bloom - crystallize 2.ffx` | 160,495 |
| 83 | 5 | `Colorize - blue wash.ffx` | 202,350 |
| 84 | 6 | `Colorize - gold dip.ffx` | 219,302 |
| 85 | 7 | `Colorize - infrared.ffx` | 260,374 |
| 86 | 8 | `Colorize - moonshadows.ffx` | 141,642 |
| 87 | 9 | `Colorize - red hand tint.ffx` | 170,860 |
| 88 | 10 | `Colorize - royal purple.ffx` | 246,221 |
| 89 | 11 | `Colorize - sepia.ffx` | 221,761 |
| 90 | 12 | `Colorize - sky blue.ffx` | 227,540 |
| 91 | 13 | `Colorize - sky orange.ffx` | 228,260 |
| 92 | 14 | `Colorize - sunset gradient.ffx` | 238,410 |
| 93 | 15 | `Contrast - luminance.ffx` | 203,146 |
| 94 | 16 | `Contrast - saturation.ffx` | 194,694 |
| 95 | 17 | `Dimension - bevel+shadow.ffx` | 178,485 |
| 96 | 18 | `Dimension - glow+shadow.ffx` | 187,656 |
| 97 | 19 | `Grayscale 1.ffx` | 159,220 |
| 98 | 20 | `Grayscale 2.ffx` | 162,312 |
| 99 | 21 | `Grayscale 3.ffx` | 155,589 |
| 100 | 22 | `Grayscale 4.ffx` | 141,684 |
| 101 | 23 | `Hand Drawn Effect.ffx` | 108,442 |
| 102 | 24 | `Mood Lighting - amorphous.ffx` | 4,121,744 |
| 103 | 25 | `Mood Lighting - digital.ffx` | 4,323,037 |
| 104 | 26 | `Mood Lighting - streaks.ffx` | 4,996,229 |
| 105 | 27 | `Noisy Vignette.ffx` | 3,021,847 |
| 106 | 28 | `Stacked Drop Shadows.ffx` | 79,580 |
| 107 | 29 | `VHS Flicker Effect.ffx` | 434,961 |
| 108 | 30 | `Vignette Lighting.ffx` | 225,764 |

### `Presets\Image - Special Effects` (8 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 109 | 1 | `Bad TV 1 - warp.ffx` | 12,166,735 |
| 110 | 2 | `Bad TV 2 - old.ffx` | 12,455,771 |
| 111 | 3 | `Bad TV 3 - weak.ffx` | 14,439,908 |
| 112 | 4 | `Cracked Tiles.ffx` | 6,391,712 |
| 113 | 5 | `Light Leaks - layer markers.ffx` | 4,927,192 |
| 114 | 6 | `Light Leaks - random.ffx` | 4,244,206 |
| 115 | 7 | `Motion Registration Errors.ffx` | 6,489,396 |
| 116 | 8 | `Night Vision.ffx` | 5,742,211 |

### `Presets\Image - Utilities` (14 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 117 | 1 | `Alpha From Lightness (Unmult).ffx` | 10,647 |
| 118 | 2 | `Compress-Expand Dynamic Range.ffx` | 4,142 |
| 119 | 3 | `Crop Edges.ffx` | 170,894 |
| 120 | 4 | `Flip + Flop.ffx` | 200,814 |
| 121 | 5 | `Flip.ffx` | 200,918 |
| 122 | 6 | `Flop.ffx` | 200,465 |
| 123 | 7 | `Invert Alpha.ffx` | 52,119 |
| 124 | 8 | `Keying - blue blur.ffx` | 211,911 |
| 125 | 9 | `Keying - green blur.ffx` | 211,552 |
| 126 | 10 | `Keylight + Key Cleaner + Advanced Spill Suppressor.ffx` | 209,180 |
| 127 | 11 | `Levels - Video to Computer.ffx` | 230,936 |
| 128 | 12 | `Levels - computer to video.ffx` | 212,019 |
| 129 | 13 | `Magnify & Preserve Alpha.ffx` | 15,369 |
| 130 | 14 | `Sample Image Expression.ffx` | 215,353 |

### `Presets\Legacy` (65 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 131 | 1 | `3D Lines Zoom In.ffx` | 149,860 |
| 132 | 2 | `3D Rotate around Circle.ffx` | 41,533 |
| 133 | 3 | `Bars Blinky.ffx` | 79,426 |
| 134 | 4 | `Blue Flash.ffx` | 73,480 |
| 135 | 5 | `Boxes - concentric NTSC.ffx` | 136,658 |
| 136 | 6 | `Boxes - concentric PAL.ffx` | 135,432 |
| 137 | 7 | `Boxes - random 1 NTSC.ffx` | 102,651 |
| 138 | 8 | `Boxes - random 1 PAL.ffx` | 101,245 |
| 139 | 9 | `Boxes - random 2 NTSC.ffx` | 120,584 |
| 140 | 10 | `Boxes - random 2 PAL.ffx` | 118,891 |
| 141 | 11 | `Boxes - random 3 NTSC.ffx` | 108,381 |
| 142 | 12 | `Boxes - random 3 PAL.ffx` | 105,943 |
| 143 | 13 | `Boxes - stroked NTSC.ffx` | 190,875 |
| 144 | 14 | `Boxes - stroked PAL.ffx` | 188,906 |
| 145 | 15 | `Centipede.ffx` | 18,029 |
| 146 | 16 | `Contract - Expand.ffx` | 151,955 |
| 147 | 17 | `DialTone-US.ffx` | 4,622 |
| 148 | 18 | `Digital.ffx` | 282,452 |
| 149 | 19 | `Drop Bounce.ffx` | 229,913 |
| 150 | 20 | `Embossed Multiple Exposure.ffx` | 31,560 |
| 151 | 21 | `Emerge.ffx` | 35,182 |
| 152 | 22 | `Ethereal.ffx` | 184,803 |
| 153 | 23 | `Fluctuate.ffx` | 71,309 |
| 154 | 24 | `Fly to Inset.ffx` | 206,412 |
| 155 | 25 | `Frenzy.ffx` | 16,683 |
| 156 | 26 | `Front - Back.ffx` | 138,261 |
| 157 | 27 | `Frontside - Backside.ffx` | 163,988 |
| 158 | 28 | `Green Dots.ffx` | 120,692 |
| 159 | 29 | `Incoming.ffx` | 57,790 |
| 160 | 30 | `Inflammation.ffx` | 73,910 |
| 161 | 31 | `Inset Video - framed.ffx` | 52,134 |
| 162 | 32 | `Inset Video - torn edges.ffx` | 38,514 |
| 163 | 33 | `Left Third - scoop mask NTSC.ffx` | 13,119 |
| 164 | 34 | `Left Third - scoop mask PAL.ffx` | 13,119 |
| 165 | 35 | `Lightning - Horizontal.ffx` | 304,930 |
| 166 | 36 | `Lightning - Vertical.ffx` | 192,400 |
| 167 | 37 | `Lower Third - scoop mask NTSC.ffx` | 13,119 |
| 168 | 38 | `Lower Third - scoop mask PAL.ffx` | 13,119 |
| 169 | 39 | `Lower Third Holdout - darken.ffx` | 43,901 |
| 170 | 40 | `Lower Third Holdout - saturate.ffx` | 43,832 |
| 171 | 41 | `Lyrical.ffx` | 116,289 |
| 172 | 42 | `Multi-Line Flip.ffx` | 165,290 |
| 173 | 43 | `Organism.ffx` | 88,323 |
| 174 | 44 | `Outgoing - Incoming.ffx` | 190,595 |
| 175 | 45 | `Ovals - concentric NTSC.ffx` | 128,275 |
| 176 | 46 | `Ovals - concentric PAL.ffx` | 125,492 |
| 177 | 47 | `Ovals - random 1 NTSC.ffx` | 115,967 |
| 178 | 48 | `Ovals - random 1 PAL.ffx` | 114,099 |
| 179 | 49 | `Ovals - random 2 NTSC.ffx` | 114,525 |
| 180 | 50 | `Ovals - random 2 PAL.ffx` | 112,321 |
| 181 | 51 | `Paper Clip.ffx` | 77,605 |
| 182 | 52 | `Pinwheel.ffx` | 68,067 |
| 183 | 53 | `Pulse Exposure.ffx` | 91,211 |
| 184 | 54 | `Reduce DV blockiness.ffx` | 45,529 |
| 185 | 55 | `Separate XYZ Position.ffx` | 3,240 |
| 186 | 56 | `Shadows.ffx` | 37,842 |
| 187 | 57 | `Silhouettes.ffx` | 148,571 |
| 188 | 58 | `Sonar Ping.ffx` | 64,453 |
| 189 | 59 | `Spin Flash.ffx` | 78,341 |
| 190 | 60 | `Spirograph.ffx` | 340,979 |
| 191 | 61 | `Twisty Ribbons 2.ffx` | 150,563 |
| 192 | 62 | `Twisty Ribbons.ffx` | 118,037 |
| 193 | 63 | `Walk Of Stars.ffx` | 17,683 |
| 194 | 64 | `White Trim.ffx` | 296,631 |
| 195 | 65 | `Word Flash.ffx` | 37,015 |

### `Presets\Shapes\Backgrounds` (6 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 196 | 1 | `Box Swarm.ffx` | 1,337,885 |
| 197 | 2 | `Composition Border.ffx` | 84,274 |
| 198 | 3 | `Kaleidoscopic.ffx` | 1,806,537 |
| 199 | 4 | `Nerve Net - Circular.ffx` | 1,736,866 |
| 200 | 5 | `Nerve Net - Penta.ffx` | 1,974,624 |
| 201 | 6 | `Sunburst.ffx` | 743,253 |

### `Presets\Shapes\Elements` (22 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 202 | 1 | `2D Text Box (Shape).ffx` | 236,672 |
| 203 | 2 | `Analogue Clock.ffx` | 309,496 |
| 204 | 3 | `Bar Graph.ffx` | 571,400 |
| 205 | 4 | `Bouncing Map Icons.ffx` | 620,045 |
| 206 | 5 | `Bounding Box.ffx` | 155,711 |
| 207 | 6 | `Burst Pop.ffx` | 121,257 |
| 208 | 7 | `Chasing Line - Boxes.ffx` | 67,740 |
| 209 | 8 | `Crinkle Cut Sticker.ffx` | 142,862 |
| 210 | 9 | `DNA Helix.ffx` | 322,555 |
| 211 | 10 | `Grid of Crosses.ffx` | 157,142 |
| 212 | 11 | `Line Graph.ffx` | 216,837 |
| 213 | 12 | `Marquee Chasers.ffx` | 132,543 |
| 214 | 13 | `Popping Map Pin.ffx` | 457,629 |
| 215 | 14 | `Postage Stamp.ffx` | 219,508 |
| 216 | 15 | `Radial Graph.ffx` | 466,473 |
| 217 | 16 | `Repeating Lines.ffx` | 264,881 |
| 218 | 17 | `Ring Chart.ffx` | 405,773 |
| 219 | 18 | `Scalloped Frame.ffx` | 186,635 |
| 220 | 19 | `Simple Map Marker.ffx` | 178,801 |
| 221 | 20 | `Switchable Cursor Element.ffx` | 77,101 |
| 222 | 21 | `Wireframe Worm.ffx` | 402,579 |
| 223 | 22 | `Write On Arrow.ffx` | 134,886 |

### `Presets\Shapes\Sprites - Animated` (8 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 224 | 1 | `Alien Face - animated.ffx` | 608,094 |
| 225 | 2 | `Circular - cellular division.ffx` | 225,161 |
| 226 | 3 | `Dancing Knot.ffx` | 275,297 |
| 227 | 4 | `Mandala - animated.ffx` | 1,032,727 |
| 228 | 5 | `Phase Scope.ffx` | 376,899 |
| 229 | 6 | `SpiroMandala.ffx` | 878,569 |
| 230 | 7 | `TwinkleStar.ffx` | 229,319 |
| 231 | 8 | `Vintage Star.ffx` | 152,606 |

### `Presets\Shapes\Sprites - Still` (22 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 232 | 1 | `Alien Calligraphy.ffx` | 78,048 |
| 233 | 2 | `Alien Face.ffx` | 83,656 |
| 234 | 3 | `Box - dashed lines.ffx` | 64,467 |
| 235 | 4 | `Bullseye.ffx` | 85,282 |
| 236 | 5 | `Circular - half round.ffx` | 59,938 |
| 237 | 6 | `Circular - tri dash.ffx` | 61,411 |
| 238 | 7 | `Crosshair - brackets.ffx` | 75,031 |
| 239 | 8 | `Crosshair - round.ffx` | 91,208 |
| 240 | 9 | `Crosshair - square.ffx` | 93,211 |
| 241 | 10 | `Fan Blades.ffx` | 71,826 |
| 242 | 11 | `Flower Power.ffx` | 118,421 |
| 243 | 12 | `Gear 1.ffx` | 100,237 |
| 244 | 13 | `Gear 2.ffx` | 83,000 |
| 245 | 14 | `Holy Light.ffx` | 82,320 |
| 246 | 15 | `Indian Sun.ffx` | 127,274 |
| 247 | 16 | `Mandala.ffx` | 126,671 |
| 248 | 17 | `RayStar-4.ffx` | 56,153 |
| 249 | 18 | `RayStar-8.ffx` | 64,063 |
| 250 | 19 | `Rounded Bracket - beveled.ffx` | 69,486 |
| 251 | 20 | `Rounded Bracket - double.ffx` | 64,283 |
| 252 | 21 | `Seaside Daisy.ffx` | 132,520 |
| 253 | 22 | `Tri Cog.ffx` | 77,866 |

### `Presets\Sound Effects` (6 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 254 | 1 | `Blaster.ffx` | 8,898 |
| 255 | 2 | `Busy.ffx` | 5,038 |
| 256 | 3 | `CallAdobe.ffx` | 6,798 |
| 257 | 4 | `DTMF.ffx` | 6,606 |
| 258 | 5 | `PhoneCompany.ffx` | 15,438 |
| 259 | 6 | `RingingPhone-US.ffx` | 4,846 |

### `Presets\Synthetics` (11 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 260 | 1 | `Blue Bars.ffx` | 1,202,600 |
| 261 | 2 | `CD Back.ffx` | 2,224,348 |
| 262 | 3 | `Cells.ffx` | 8,947,862 |
| 263 | 4 | `Chip Foil.ffx` | 8,575,753 |
| 264 | 5 | `Gold Ambiance.ffx` | 3,178,862 |
| 265 | 6 | `Holographic Foil.ffx` | 14,243,077 |
| 266 | 7 | `Mosaic.ffx` | 843,589 |
| 267 | 8 | `Orange Streaks.ffx` | 3,780,868 |
| 268 | 9 | `Smoke - Drifting.ffx` | 4,990,021 |
| 269 | 10 | `Starburst Spin.ffx` | 2,553,630 |
| 270 | 11 | `Topographic Lines.ffx` | 395,944 |

### `Presets\Text\3D Text` (30 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 271 | 1 | `3D Basic Position Z Cascade In.ffx` | 239,875 |
| 272 | 2 | `3D Basic Position Z Type In.ffx` | 98,473 |
| 273 | 3 | `3D Basic Rotate X Cascade In.ffx` | 150,556 |
| 274 | 4 | `3D Basic Rotate Y Cascade In.ffx` | 151,318 |
| 275 | 5 | `3D Bouncing In Centered.ffx` | 200,728 |
| 276 | 6 | `3D Fall Back Scale & Skew In.ffx` | 271,283 |
| 277 | 7 | `3D Fall Back Scramble & Blur In.ffx` | 551,708 |
| 278 | 8 | `3D Flip In Rotate X.ffx` | 172,390 |
| 279 | 9 | `3D Flip Out Rotate X.ffx` | 119,663 |
| 280 | 10 | `3D Flip Up Reflection.ffx` | 141,241 |
| 281 | 11 | `3D Flutter In From Left.ffx` | 439,348 |
| 282 | 12 | `3D Flutter In Random Order.ffx` | 521,598 |
| 283 | 13 | `3D Flutter Out From Right.ffx` | 448,610 |
| 284 | 14 | `3D Fly In & Unfold.ffx` | 393,371 |
| 285 | 15 | `3D Fly In From Behind Camera.ffx` | 474,714 |
| 286 | 16 | `3D Fly In Random & Rotate Y.ffx` | 342,801 |
| 287 | 17 | `3D Rain In By Word.ffx` | 150,740 |
| 288 | 18 | `3D Random Spike Tumble In.ffx` | 754,267 |
| 289 | 19 | `3D Random Tumble In By Word.ffx` | 138,542 |
| 290 | 20 | `3D Resolve Position In.ffx` | 258,849 |
| 291 | 21 | `3D Rotate in by Character X.ffx` | 180,311 |
| 292 | 22 | `3D Rotate in by Character.ffx` | 164,826 |
| 293 | 23 | `3D Rotate out by Character X.ffx` | 191,879 |
| 294 | 24 | `3D Rotate out by Word.ffx` | 193,889 |
| 295 | 25 | `3D Scramble in Position Z.ffx` | 372,375 |
| 296 | 26 | `3D Spiral Down & Unfold.ffx` | 803,848 |
| 297 | 27 | `3D Spiral Rotate In by Line.ffx` | 289,704 |
| 298 | 28 | `3D Spiral Rotate Out by Line.ffx` | 201,227 |
| 299 | 29 | `3D Swing In On Path.ffx` | 174,998 |
| 300 | 30 | `3D Twist & color characters.ffx` | 231,323 |

### `Presets\Text\Animate In` (40 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 301 | 1 | `Alternating Characters In.ffx` | 164,917 |
| 302 | 2 | `Blinking Cursor Typewriter Console.ffx` | 123,923 |
| 303 | 3 | `Center Spiral In.ffx` | 315,546 |
| 304 | 4 | `Characters Shuffle In.ffx` | 196,060 |
| 305 | 5 | `Decode In By Random Character.ffx` | 113,070 |
| 306 | 6 | `Decoder Fade In.ffx` | 116,242 |
| 307 | 7 | `Drop In By Character.ffx` | 98,194 |
| 308 | 8 | `Espresso Eye Chart.ffx` | 326,730 |
| 309 | 9 | `Fade Up And Flip.ffx` | 109,969 |
| 310 | 10 | `Fade Up Characters.ffx` | 96,961 |
| 311 | 11 | `Fade Up Lines.ffx` | 391,910 |
| 312 | 12 | `Fade Up Words.ffx` | 113,278 |
| 313 | 13 | `Fly In From Bottom.ffx` | 92,275 |
| 314 | 14 | `Fly In With A Twist.ffx` | 107,544 |
| 315 | 15 | `Opacity Flicker In.ffx` | 86,436 |
| 316 | 16 | `Pop Buzz Words.ffx` | 71,202 |
| 317 | 17 | `Raining Characters In.ffx` | 831,944 |
| 318 | 18 | `Random Fade In.ffx` | 89,985 |
| 319 | 19 | `Random Shuffle In.ffx` | 150,520 |
| 320 | 20 | `Random Word Shuffle In.ffx` | 162,226 |
| 321 | 21 | `Slide Down By Character.ffx` | 137,426 |
| 322 | 22 | `Slide In By Line.ffx` | 126,203 |
| 323 | 23 | `Slide In From Comp Edge.ffx` | 184,648 |
| 324 | 24 | `Slide Up By Character.ffx` | 107,589 |
| 325 | 25 | `Slide Up By Word.ffx` | 93,492 |
| 326 | 26 | `Slide and Pop In.ffx` | 216,462 |
| 327 | 27 | `Slow Fade On.ffx` | 163,303 |
| 328 | 28 | `Smooth Move In.ffx` | 407,342 |
| 329 | 29 | `Spin In By Character.ffx` | 116,704 |
| 330 | 30 | `Spin In By Word.ffx` | 134,060 |
| 331 | 31 | `Straight In By Character.ffx` | 114,124 |
| 332 | 32 | `Straight In By Word.ffx` | 117,883 |
| 333 | 33 | `Straight In Multi-Line 2.ffx` | 338,442 |
| 334 | 34 | `Straight In Multi-Line.ffx` | 193,606 |
| 335 | 35 | `Stretch In Each Line.ffx` | 200,464 |
| 336 | 36 | `Stretch In Each Word.ffx` | 137,196 |
| 337 | 37 | `Twirl On Each Line.ffx` | 358,204 |
| 338 | 38 | `Twirl On Each Word.ffx` | 252,013 |
| 339 | 39 | `Typewriter.ffx` | 56,214 |
| 340 | 40 | `Wipe In To Center.ffx` | 75,311 |

### `Presets\Text\Animate Out` (18 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 341 | 1 | `Alternating Characters Out.ffx` | 172,311 |
| 342 | 2 | `Decode Out By Random Character.ffx` | 124,437 |
| 343 | 3 | `Encoder Fade Out.ffx` | 120,868 |
| 344 | 4 | `Fade Out By Character.ffx` | 99,147 |
| 345 | 5 | `Fade Out Slow.ffx` | 167,633 |
| 346 | 6 | `Opacity Flicker Out.ffx` | 94,102 |
| 347 | 7 | `Raining Characters Out.ffx` | 956,412 |
| 348 | 8 | `Random Fly Off.ffx` | 124,856 |
| 349 | 9 | `Random Word Fly Off.ffx` | 128,000 |
| 350 | 10 | `Slide Off Right By Character.ffx` | 105,360 |
| 351 | 11 | `Slide Off Right By Word.ffx` | 96,053 |
| 352 | 12 | `Slide Out By Line.ffx` | 134,230 |
| 353 | 13 | `Slide Out To Comp Edge.ffx` | 184,332 |
| 354 | 14 | `Slide and Pop Out.ffx` | 222,019 |
| 355 | 15 | `Stretch Out Each Line.ffx` | 229,272 |
| 356 | 16 | `Stretch Out Each Word.ffx` | 149,171 |
| 357 | 17 | `Twirl Off Each Line.ffx` | 329,510 |
| 358 | 18 | `Twirl Off Each Word.ffx` | 233,330 |

### `Presets\Text\Blurs` (10 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 359 | 1 | `Blur Glitch.ffx` | 537,658 |
| 360 | 2 | `Blur In By Word.ffx` | 165,869 |
| 361 | 3 | `Blur and Fade In.ffx` | 162,570 |
| 362 | 4 | `Blur and Fade Out.ffx` | 167,830 |
| 363 | 5 | `Bullet Train In.ffx` | 96,047 |
| 364 | 6 | `Evaporate Out.ffx` | 310,869 |
| 365 | 7 | `Foggy In.ffx` | 267,012 |
| 366 | 8 | `Harsh Blur In By Character.ffx` | 157,015 |
| 367 | 9 | `Harsh Blur Out By Character.ffx` | 160,019 |
| 368 | 10 | `Transporter In.ffx` | 510,550 |

### `Presets\Text\Curves and Spins` (19 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 369 | 1 | `Bloom Flower In.ffx` | 335,039 |
| 370 | 2 | `Clockwise Entry.ffx` | 257,945 |
| 371 | 3 | `Counter Rotate.ffx` | 536,699 |
| 372 | 4 | `Dust Devil Out.ffx` | 190,878 |
| 373 | 5 | `Lasso In.ffx` | 100,413 |
| 374 | 6 | `Lasso Tumble In.ffx` | 131,803 |
| 375 | 7 | `Musical Chairs.ffx` | 322,537 |
| 376 | 8 | `Newton.ffx` | 184,730 |
| 377 | 9 | `Radial Flare In.ffx` | 179,513 |
| 378 | 10 | `Retrograde.ffx` | 218,547 |
| 379 | 11 | `Rotate.ffx` | 167,388 |
| 380 | 12 | `Somersault In.ffx` | 156,735 |
| 381 | 13 | `Spin Fast In.ffx` | 251,056 |
| 382 | 14 | `Spiral In.ffx` | 244,463 |
| 383 | 15 | `Spiral Out.ffx` | 196,153 |
| 384 | 16 | `Swoop In.ffx` | 186,163 |
| 385 | 17 | `Tea Leaves In.ffx` | 590,735 |
| 386 | 18 | `Tire Rim In.ffx` | 164,995 |
| 387 | 19 | `Whirl In.ffx` | 132,578 |

### `Presets\Text\Expressions` (7 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 388 | 1 | `2D Text Box (Mask & Effects).ffx` | 197,305 |
| 389 | 2 | `Cycle Word List.ffx` | 63,532 |
| 390 | 3 | `Display Comp Time.ffx` | 95,293 |
| 391 | 4 | `Frame Number.ffx` | 80,267 |
| 392 | 5 | `Inch Worm.ffx` | 254,593 |
| 393 | 6 | `Text Bounce.ffx` | 385,167 |
| 394 | 7 | `Word List Highlight.ffx` | 77,893 |

### `Presets\Text\Fill and Stroke` (11 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 395 | 1 | `Chasing Stroke.ffx` | 426,960 |
| 396 | 2 | `Chill Hue Shift.ffx` | 498,577 |
| 397 | 3 | `Color Wash Behavior.ffx` | 545,251 |
| 398 | 4 | `Cycle Fill Hue.ffx` | 296,741 |
| 399 | 5 | `Fill Color Wipe.ffx` | 125,813 |
| 400 | 6 | `Flicker Color.ffx` | 544,360 |
| 401 | 7 | `Pulse Orange.ffx` | 293,981 |
| 402 | 8 | `Pulsing Strokes.ffx` | 248,277 |
| 403 | 9 | `Sliding Color Flicker.ffx` | 228,228 |
| 404 | 10 | `Stroke Ease Down.ffx` | 352,506 |
| 405 | 11 | `Wiggly Stroke Width By Line.ffx` | 1,104,129 |

### `Presets\Text\Graphical` (8 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 406 | 1 | `Blue Note.ffx` | 131,800 |
| 407 | 2 | `Cut Shapes.ffx` | 137,638 |
| 408 | 3 | `Exchange.ffx` | 214,463 |
| 409 | 4 | `Hazard.ffx` | 240,931 |
| 410 | 5 | `Red Circles.ffx` | 214,813 |
| 411 | 6 | `Scratchy Film.ffx` | 477,159 |
| 412 | 7 | `Snowflakes.ffx` | 163,166 |
| 413 | 8 | `Yellow Boxes.ffx` | 184,146 |

### `Presets\Text\Lights and Optical` (7 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 414 | 1 | `Broadway.ffx` | 246,650 |
| 415 | 2 | `Bubble Pulse.ffx` | 653,503 |
| 416 | 3 | `Flash.ffx` | 81,071 |
| 417 | 4 | `Flicker Exposure.ffx` | 452,702 |
| 418 | 5 | `Fluorescent Light.ffx` | 559,358 |
| 419 | 6 | `Office Light.ffx` | 136,844 |
| 420 | 7 | `Overlay.ffx` | 261,744 |

### `Presets\Text\Mechanical` (20 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 421 | 1 | `Algorithm In.ffx` | 216,502 |
| 422 | 2 | `Algorithm Loop.ffx` | 231,822 |
| 423 | 3 | `Automation.ffx` | 211,984 |
| 424 | 4 | `Bad Reception.ffx` | 497,254 |
| 425 | 5 | `Doppler.ffx` | 300,682 |
| 426 | 6 | `Electro Magnet In.ffx` | 175,909 |
| 427 | 7 | `Helicopter In.ffx` | 256,041 |
| 428 | 8 | `Insert Text In.ffx` | 109,419 |
| 429 | 9 | `Kinematic In.ffx` | 603,462 |
| 430 | 10 | `Mechanical In.ffx` | 536,849 |
| 431 | 11 | `Pistons.ffx` | 257,747 |
| 432 | 12 | `Rack & Pinion.ffx` | 436,538 |
| 433 | 13 | `Roadtrip 2.ffx` | 404,226 |
| 434 | 14 | `Roadtrip.ffx` | 344,213 |
| 435 | 15 | `Scale Bounce.ffx` | 234,413 |
| 436 | 16 | `Screen Roll.ffx` | 387,946 |
| 437 | 17 | `Stairstep.ffx` | 119,563 |
| 438 | 18 | `Submarine.ffx` | 387,088 |
| 439 | 19 | `Underscore In.ffx` | 105,097 |
| 440 | 20 | `Warp 9.8.ffx` | 431,687 |

### `Presets\Text\Miscellaneous` (24 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 441 | 1 | `Angle Fly-In.ffx` | 95,737 |
| 442 | 2 | `Back Flip.ffx` | 222,511 |
| 443 | 3 | `Blow Away Out.ffx` | 91,321 |
| 444 | 4 | `Bounce In.ffx` | 126,401 |
| 445 | 5 | `Bungee.ffx` | 323,133 |
| 446 | 6 | `Chaotic In.ffx` | 221,460 |
| 447 | 7 | `Clay Pigeons Out.ffx` | 136,538 |
| 448 | 8 | `Explode Out.ffx` | 162,326 |
| 449 | 9 | `Glitchy Text Decoder.ffx` | 247,165 |
| 450 | 10 | `Hop Skip And A Jump.ffx` | 325,356 |
| 451 | 11 | `Pendulum In.ffx` | 235,503 |
| 452 | 12 | `Question.ffx` | 84,584 |
| 453 | 13 | `Rattle.ffx` | 161,134 |
| 454 | 14 | `Roll Bounce In.ffx` | 274,492 |
| 455 | 15 | `Sequential Jump.ffx` | 252,229 |
| 456 | 16 | `Six-Shooter in.ffx` | 184,707 |
| 457 | 17 | `Slide Bounce In.ffx` | 264,994 |
| 458 | 18 | `Slip In.ffx` | 72,761 |
| 459 | 19 | `Smokey.ffx` | 252,893 |
| 460 | 20 | `Squeeze.ffx` | 536,884 |
| 461 | 21 | `Superhero In.ffx` | 131,099 |
| 462 | 22 | `Vanishing Point In.ffx` | 246,777 |
| 463 | 23 | `Wiggly Lines In.ffx` | 275,969 |
| 464 | 24 | `Yo-Yo.ffx` | 159,798 |

### `Presets\Text\Multi-Line` (14 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 465 | 1 | `Alphabet Soup.ffx` | 1,326,010 |
| 466 | 2 | `Alternating Stack In.ffx` | 102,777 |
| 467 | 3 | `Currents In.ffx` | 292,368 |
| 468 | 4 | `Data Packet.ffx` | 620,037 |
| 469 | 5 | `Data Stream In.ffx` | 606,502 |
| 470 | 6 | `Deal In.ffx` | 131,635 |
| 471 | 7 | `Encryption In.ffx` | 373,889 |
| 472 | 8 | `Fly In By Characters.ffx` | 445,019 |
| 473 | 9 | `Fly In By Words.ffx` | 425,008 |
| 474 | 10 | `Ideas.ffx` | 691,824 |
| 475 | 11 | `Jetstream In.ffx` | 1,058,533 |
| 476 | 12 | `Pneumatic In.ffx` | 165,501 |
| 477 | 13 | `Word Processor In.ffx` | 158,146 |
| 478 | 14 | `Zippy In.ffx` | 221,829 |

### `Presets\Text\Number Counters` (4 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 479 | 1 | `Counter Countdown Monospaced.ffx` | 287,854 |
| 480 | 2 | `Currency Counter Monospaced.ffx` | 321,007 |
| 481 | 3 | `Percentage Counter Monospaced.ffx` | 289,911 |
| 482 | 4 | `Timer Countdown Monospaced.ffx` | 338,101 |

### `Presets\Text\Organic` (31 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 483 | 1 | `Autumn.ffx` | 165,350 |
| 484 | 2 | `Boiling.ffx` | 536,442 |
| 485 | 3 | `Boomerang In.ffx` | 243,530 |
| 486 | 4 | `Chewing Gum In.ffx` | 139,834 |
| 487 | 5 | `Climb In.ffx` | 404,874 |
| 488 | 6 | `Diagonal Bounce In.ffx` | 228,673 |
| 489 | 7 | `Dip-Bounce.ffx` | 263,016 |
| 490 | 8 | `Double-Helix.ffx` | 178,838 |
| 491 | 9 | `Fish Bait.ffx` | 357,320 |
| 492 | 10 | `Flying Formation.ffx` | 683,322 |
| 493 | 11 | `Horsefly In.ffx` | 587,347 |
| 494 | 12 | `Hummingbird In.ffx` | 265,246 |
| 495 | 13 | `Insect Wipe.ffx` | 113,580 |
| 496 | 14 | `Insects In.ffx` | 90,455 |
| 497 | 15 | `Labrador In.ffx` | 183,949 |
| 498 | 16 | `Leapfrog.ffx` | 385,194 |
| 499 | 17 | `Loose Line.ffx` | 605,333 |
| 500 | 18 | `Ocean Tide.ffx` | 394,570 |
| 501 | 19 | `Quiver.ffx` | 271,772 |
| 502 | 20 | `Ripple In.ffx` | 217,185 |
| 503 | 21 | `Rubber Floor.ffx` | 314,942 |
| 504 | 22 | `Rubber.ffx` | 241,389 |
| 505 | 23 | `Sea-Sick.ffx` | 424,922 |
| 506 | 24 | `Shuffle.ffx` | 217,300 |
| 507 | 25 | `Simmer.ffx` | 146,341 |
| 508 | 26 | `Slice and Dice In.ffx` | 195,139 |
| 509 | 27 | `Sprouts In.ffx` | 178,267 |
| 510 | 28 | `Tag Team.ffx` | 122,542 |
| 511 | 29 | `Wheatfield.ffx` | 372,788 |
| 512 | 30 | `Wind Current.ffx` | 522,037 |
| 513 | 31 | `Wobble In.ffx` | 233,367 |

### `Presets\Text\Paths` (27 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 514 | 1 | `360 Loop.ffx` | 269,996 |
| 515 | 2 | `Antelope.ffx` | 316,701 |
| 516 | 3 | `Ants.ffx` | 1,223,470 |
| 517 | 4 | `Balance.ffx` | 431,065 |
| 518 | 5 | `Balloon.ffx` | 343,411 |
| 519 | 6 | `Bouncing.ffx` | 252,665 |
| 520 | 7 | `Bubble Pop Out.ffx` | 263,767 |
| 521 | 8 | `Bump And Slide On.ffx` | 212,306 |
| 522 | 9 | `Circuit Board Out.ffx` | 150,661 |
| 523 | 10 | `Conveyor Belt.ffx` | 308,091 |
| 524 | 11 | `Double Spiral.ffx` | 334,324 |
| 525 | 12 | `Down And Out.ffx` | 169,392 |
| 526 | 13 | `Downhill Slide Off.ffx` | 196,190 |
| 527 | 14 | `Hurdles.ffx` | 230,533 |
| 528 | 15 | `Karate Chop.ffx` | 91,720 |
| 529 | 16 | `Long Spiral Out.ffx` | 245,406 |
| 530 | 17 | `Loop In and Out.ffx` | 146,969 |
| 531 | 18 | `Pipes.ffx` | 184,521 |
| 532 | 19 | `Rat Nest.ffx` | 242,475 |
| 533 | 20 | `Reel To Reel.ffx` | 736,475 |
| 534 | 21 | `Reel-To-Reel 2.ffx` | 428,561 |
| 535 | 22 | `Rope Bridge.ffx` | 488,810 |
| 536 | 23 | `Serpent.ffx` | 298,578 |
| 537 | 24 | `Springy.ffx` | 251,570 |
| 538 | 25 | `Symmetry.ffx` | 246,771 |
| 539 | 26 | `Tchotchke.ffx` | 320,393 |
| 540 | 27 | `Zig-Zag.ffx` | 175,925 |

### `Presets\Text\Rotation` (10 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 541 | 1 | `Drip Down.ffx` | 118,012 |
| 542 | 2 | `Flip Up.ffx` | 87,633 |
| 543 | 3 | `Full Rotation.ffx` | 125,841 |
| 544 | 4 | `Loopy Loop.ffx` | 119,678 |
| 545 | 5 | `Random Rotation.ffx` | 145,540 |
| 546 | 6 | `Rotate Per Character.ffx` | 238,413 |
| 547 | 7 | `Rotate Per Word.ffx` | 470,161 |
| 548 | 8 | `Spin In.ffx` | 101,188 |
| 549 | 9 | `Swirly Rotation.ffx` | 249,533 |
| 550 | 10 | `Whirlwind.ffx` | 162,389 |

### `Presets\Text\Scale` (11 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 551 | 1 | `Lets Dance.ffx` | 213,425 |
| 552 | 2 | `Random Scale In.ffx` | 101,466 |
| 553 | 3 | `Scale In By Word.ffx` | 89,302 |
| 554 | 4 | `Scale In From Point.ffx` | 220,606 |
| 555 | 5 | `Scale In.ffx` | 109,039 |
| 556 | 6 | `Scale Out By Word.ffx` | 82,927 |
| 557 | 7 | `Scale Out From Point.ffx` | 224,835 |
| 558 | 8 | `Scale Out.ffx` | 123,258 |
| 559 | 9 | `Wiggly Scale Wipe.ffx` | 297,549 |
| 560 | 10 | `Zoom Away.ffx` | 105,759 |
| 561 | 11 | `Zoom Forward.ffx` | 157,385 |

### `Presets\Text\Tracking` (9 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 562 | 1 | `Contract.ffx` | 150,765 |
| 563 | 2 | `Decrease Tracking.ffx` | 248,331 |
| 564 | 3 | `Extend.ffx` | 133,844 |
| 565 | 4 | `Increase Tracking.ffx` | 239,191 |
| 566 | 5 | `Magnify.ffx` | 230,591 |
| 567 | 6 | `Shift In By Tracking.ffx` | 154,894 |
| 568 | 7 | `Shift Out By Tracking.ffx` | 163,258 |
| 569 | 8 | `Spasm.ffx` | 228,252 |
| 570 | 9 | `Stretchy.ffx` | 173,567 |

### `Presets\Transitions - Dissolves` (16 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 571 | 1 | `Block Dissolve - digital.ffx` | 472,501 |
| 572 | 2 | `Block Dissolve - random.ffx` | 221,568 |
| 573 | 3 | `Block Dissolve - scanlines.ffx` | 632,679 |
| 574 | 4 | `Dissolve - blobs.ffx` | 265,277 |
| 575 | 5 | `Dissolve - dither.ffx` | 1,625,404 |
| 576 | 6 | `Dissolve - ripple.ffx` | 1,390,912 |
| 577 | 7 | `Dissolve - sand.ffx` | 1,705,299 |
| 578 | 8 | `Dissolve - unmelt.ffx` | 1,080,624 |
| 579 | 9 | `Dissolve - vapor.ffx` | 533,454 |
| 580 | 10 | `Fade - dip to black.ffx` | 610,150 |
| 581 | 11 | `Fade - flash to white.ffx` | 696,354 |
| 582 | 12 | `Fade - overexposed.ffx` | 1,056,291 |
| 583 | 13 | `Flickering Opacity - at layer in.ffx` | 57,213 |
| 584 | 14 | `Flickering Opacity - at layer out.ffx` | 50,076 |
| 585 | 15 | `Inky Dissolve.ffx` | 3,385,233 |
| 586 | 16 | `Pixelated Dissolve.ffx` | 2,940,665 |

### `Presets\Transitions - Movement` (18 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 587 | 1 | `Card Wipe - 2D fractured.ffx` | 3,231,823 |
| 588 | 2 | `Card Wipe - 3D pixelstorm.ffx` | 2,583,818 |
| 589 | 3 | `Card Wipe - 3D swing.ffx` | 1,076,920 |
| 590 | 4 | `Pop and Wobble In.ffx` | 47,331 |
| 591 | 5 | `Scale - Cardinal.ffx` | 811,267 |
| 592 | 6 | `Slide - drop.ffx` | 952,932 |
| 593 | 7 | `Slide - straight.ffx` | 1,042,963 |
| 594 | 8 | `Slide - swoop.ffx` | 866,982 |
| 595 | 9 | `Stretch & Blur.ffx` | 1,102,852 |
| 596 | 10 | `Stretch & Slide.ffx` | 1,117,195 |
| 597 | 11 | `Stretch - Edge.ffx` | 1,067,623 |
| 598 | 12 | `Stretch Over - horizontal.ffx` | 1,238,138 |
| 599 | 13 | `Stretch Over - vertical.ffx` | 1,100,612 |
| 600 | 14 | `Zoom - 2D spin.ffx` | 950,430 |
| 601 | 15 | `Zoom - 3D tumble.ffx` | 764,195 |
| 602 | 16 | `Zoom - bubble.ffx` | 1,123,876 |
| 603 | 17 | `Zoom - spiral.ffx` | 972,586 |
| 604 | 18 | `Zoom - wobbling.ffx` | 960,741 |

### `Presets\Transitions - Wipes` (17 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 605 | 1 | `Band Wipe - Build HD.ffx` | 857,866 |
| 606 | 2 | `Band Wipe - Zig Zag HD.ffx` | 954,090 |
| 607 | 3 | `Band Wipe - crossing HD.ffx` | 678,524 |
| 608 | 4 | `Barn Doors.ffx` | 592,224 |
| 609 | 5 | `Checker Wipe HD.ffx` | 584,829 |
| 610 | 6 | `Clam Shell.ffx` | 549,768 |
| 611 | 7 | `Clock Wipe.ffx` | 157,015 |
| 612 | 8 | `Corner Reveal.ffx` | 753,654 |
| 613 | 9 | `Grid Wipe.ffx` | 1,031,514 |
| 614 | 10 | `Inky Iris Wipe.ffx` | 3,396,461 |
| 615 | 11 | `Inky Linear Wipe.ffx` | 1,644,885 |
| 616 | 12 | `Linear Wipe.ffx` | 186,053 |
| 617 | 13 | `Paint On.ffx` | 1,085,982 |
| 618 | 14 | `Pixelated Iris Wipe.ffx` | 7,236,300 |
| 619 | 15 | `Pixelated Linear Wipe.ffx` | 1,278,046 |
| 620 | 16 | `Radial Wipe - Cardinal.ffx` | 185,392 |
| 621 | 17 | `Venetian Blinds.ffx` | 597,512 |

### `Presets\Trapcode Mir 3` (33 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 622 | 1 | `MIR 3 AlmostThere 1080p.ffx` | 86,725 |
| 623 | 2 | `MIR 3 Digital Tunnel 1 1080p.ffx` | 86,723 |
| 624 | 3 | `MIR 3 Digital Tunnel 2 1080p.ffx` | 86,723 |
| 625 | 4 | `MIR 3 Donor 1080p.ffx` | 86,745 |
| 626 | 5 | `MIR 3 Falling Sheet 1080p.ffx` | 86,727 |
| 627 | 6 | `MIR 3 Flowing 3D Grid 1 1080p.ffx` | 86,745 |
| 628 | 7 | `MIR 3 Flowing Banner 1 1080p.ffx` | 86,745 |
| 629 | 8 | `MIR 3 Flowing Banner 2 1080p.ffx` | 86,745 |
| 630 | 9 | `MIR 3 Flowing Banner 3 1080p.ffx` | 86,745 |
| 631 | 10 | `MIR 3 Hologram Sphere 1080p.ffx` | 87,509 |
| 632 | 11 | `MIR 3 Large 3D Grid 1080p.ffx` | 86,705 |
| 633 | 12 | `MIR 3 Looping BG 01 1080p.ffx` | 95,939 |
| 634 | 13 | `MIR 3 Looping BG 02 1080p.ffx` | 95,939 |
| 635 | 14 | `MIR 3 Looping BG 03 1080p.ffx` | 95,939 |
| 636 | 15 | `MIR 3 Looping BG 04 1080p.ffx` | 86,995 |
| 637 | 16 | `MIR 3 Looping BG 05 1080p.ffx` | 87,103 |
| 638 | 17 | `MIR 3 Organic Sphere 1080p.ffx` | 86,853 |
| 639 | 18 | `MIR 3 Origami 1080p.ffx` | 86,763 |
| 640 | 19 | `MIR 3 Origamiscope 1080p.ffx` | 86,763 |
| 641 | 20 | `MIR 3 Rocky Dark 1080p.ffx` | 86,723 |
| 642 | 21 | `MIR 3 Rocky Hills 1080p.ffx` | 86,723 |
| 643 | 22 | `MIR 3 Rocky Tunnel 1080p.ffx` | 88,073 |
| 644 | 23 | `MIR 3 Rolling Low Poly Landscape 1080p.ffx` | 86,975 |
| 645 | 24 | `MIR 3 Shattered 1080p.ffx` | 101,419 |
| 646 | 25 | `MIR 3 Slow Drain 1080p.ffx` | 86,763 |
| 647 | 26 | `MIR 3 Slow River 1080p.ffx` | 86,763 |
| 648 | 27 | `MIR 3 Static 1080p.ffx` | 86,995 |
| 649 | 28 | `MIR 3 Stayin Alive 1080p.ffx` | 97,665 |
| 650 | 29 | `MIR 3 Stylized Mountains 1080p.ffx` | 86,723 |
| 651 | 30 | `MIR 3 Wireframe Spiral 1 1080p.ffx` | 86,723 |
| 652 | 31 | `MIR 3 Wireframe Spiral 2 1080p.ffx` | 86,723 |
| 653 | 32 | `MIR 3 Wireframe Spiral 3 1080p.ffx` | 86,723 |
| 654 | 33 | `MIR 3 Wireframe Tunnel 1080p.ffx` | 86,723 |

### `Presets\Trapcode Tao` (25 `.ffx`)

| # | # Folder | Nama Berkas Persis | Ukuran (B) |
|---:|---:|---|---:|
| 655 | 1 | `TAO Abstract Wireframes 1080p.ffx` | 145,897 |
| 656 | 2 | `TAO Concentric Circles 1080p.ffx` | 145,659 |
| 657 | 3 | `TAO FernBot 1080p.ffx` | 145,641 |
| 658 | 4 | `TAO JellyTAO 1080p.ffx` | 145,661 |
| 659 | 5 | `TAO Manifold 1080p.ffx` | 145,897 |
| 660 | 6 | `TAO Mask - Bevel 1 1080p.ffx` | 151,269 |
| 661 | 7 | `TAO Mask - Bevel 2 1080p.ffx` | 151,269 |
| 662 | 8 | `TAO Mask - Bevel Extrude 1080p.ffx` | 151,269 |
| 663 | 9 | `TAO Mask Bounce 1080p.ffx` | 147,113 |
| 664 | 10 | `TAO Mask Chrome Pipe 1080p.ffx` | 146,349 |
| 665 | 11 | `TAO Mask Chrome Twist 1080p.ffx` | 146,349 |
| 666 | 12 | `TAO Mask Color Tube 1080p.ffx` | 146,349 |
| 667 | 13 | `TAO Mask Gold 1080p.ffx` | 146,349 |
| 668 | 14 | `TAO Mask Lines 1080p.ffx` | 146,349 |
| 669 | 15 | `TAO Mask Spheres 1080p.ffx` | 146,349 |
| 670 | 16 | `TAO Mask Tapered Tube 1080p.ffx` | 146,477 |
| 671 | 17 | `TAO Mask Twist 1080p.ffx` | 146,349 |
| 672 | 18 | `TAO Noodles 1080p.ffx` | 145,663 |
| 673 | 19 | `TAO Purple Machine 1080p.ffx` | 145,681 |
| 674 | 20 | `TAO Stereo Meters 1080p.ffx` | 167,315 |
| 675 | 21 | `TAO Tapered Twist 1080p.ffx` | 146,477 |
| 676 | 22 | `TAO Triangle Echoes 1080p.ffx` | 145,641 |
| 677 | 23 | `TAO Triangle Tunnel 1 1080p.ffx` | 145,641 |
| 678 | 24 | `TAO Triangle Tunnel 2 1080p.ffx` | 145,641 |
| 679 | 25 | `TAO Triangles Echoes 1080p.ffx` | 145,641 |

## 2. Preset Pengguna, AppData, dan ProgramData

### 2.1 `C:\Users\Carlos\Documents\Adobe\After Effects 2024\User Presets\` (23 `.ffx` + 20 Berkas Non-`.ffx`)

| # | Tipe | Path Relatif | Ukuran (B) |
|---:|---|---|---:|
| 1 | `.ffx` | `Shuffle It!.ffx` | 341,466 |
| 2 | `.ffx` | `Untitled.ffx` | 6,659 |
| 3 | `.ffx` | `Vermii Sliding Text II 3D.ffx` | 184,404 |
| 4 | `.ffx` | `Vermii Sliding Text II.ffx` | 145,810 |
| 5 | `.ffx` | `capur X.ffx` | 5,995 |
| 6 | `.ffx` | `cc ixta.ffx` | 67,875 |
| 7 | `.ffx` | `poster psfx df.ffx` | 59,849 |
| 8 | `.ffx` | `ruby.textevorandom (CC18+).ffx` | 216,771 |
| 9 | `.ffx` | `shake 3d.ffx` | 6,191 |
| 10 | `.ffx` | `shake lumayan gacor.ffx` | 6,807 |
| 11 | `.ffx` | `shake_gacor.ffx` | 7,495 |
| 12 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 1.ffx` | 341,334 |
| 13 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 10.ffx` | 341,014 |
| 14 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 11.ffx` | 341,014 |
| 15 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 12.ffx` | 341,014 |
| 16 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 2.ffx` | 341,334 |
| 17 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 3.ffx` | 341,558 |
| 18 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 4.ffx` | 341,558 |
| 19 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 5.ffx` | 341,334 |
| 20 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 6.ffx` | 341,526 |
| 21 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 7.ffx` | 341,526 |
| 22 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 8.ffx` | 341,526 |
| 23 | `.ffx` | `Shuffle It! Presets\Shuffle It!_Preset 9.ffx` | 341,014 |
| 24 | Non-`.ffx` | `(Adobe)` | 1,293 |
| 25 | Non-`.ffx` | `CHANGELOG.txt` | 881 |
| 26 | Non-`.ffx` | `Comp 1.mp4` | 4,588,187 |
| 27 | Non-`.ffx` | `HOW TO INSTALL.txt` | 539 |
| 28 | Non-`.ffx` | `IMPORTANT.jpg` | 106,781 |
| 29 | Non-`.ffx` | `LICENSE.txt` | 410 |
| 30 | Non-`.ffx` | `dedi.aep` | 563,600 |
| 31 | Non-`.ffx` | `Adobe After Effects Auto-Save\dedi auto-save 1.aep` | 189,952 |
| 32 | Non-`.ffx` | `Adobe After Effects Auto-Save\dedi auto-save 2.aep` | 432,650 |
| 33 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1.aep` | 275,460 |
| 34 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_1.aep` | 276,564 |
| 35 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_10.aep` | 552,684 |
| 36 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_2.aep` | 276,564 |
| 37 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_3.aep` | 276,564 |
| 38 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_4.aep` | 599,178 |
| 39 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_5.aep` | 561,088 |
| 40 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_6.aep` | 552,684 |
| 41 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_7.aep` | 552,684 |
| 42 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_8.aep` | 552,684 |
| 43 | Non-`.ffx` | `dedi_AME\tmpAEtoAMEProject-Comp 1_9.aep` | 552,684 |

### 2.2 Status Direktori Preset Lainnya yang Diperiksa
- `C:\Users\Carlos\OneDrive\Documents\Adobe\After Effects CC 2017\User Presets\`: Legacy CC 2017 only (`(Adobe).lnk` shortcut only, 0 `.ffx`).
- `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Presets\`: **EXISTS — EMPTY** (0 files).
- `C:\ProgramData\Adobe\After Effects\24.0\User Pres Presets\`: **EXISTS — EMPTY** (0 files; folder name on disk has typo `User Pres Presets`).
- `C:\ProgramData\Adobe\After Effects\24.0\User Presets\`: **DOES NOT EXIST**.

## 3. Inventaris Lengkap Skrip (`.jsx`/`.jsxbin`) & BridgeTalk Startup Script

Isi terverifikasi `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\`: **29 berkas `.jsx`** (`14` root + `2` `(instructional)\` + `4` `(support)\` + `7` `ScriptUI Panels\` + `2` `Startup\`; catatan: `Motion 2.jsx` berformat `JSXBIN`, `textevo2.jsx` berbasis DuAEF v2.0.0) + **4 berkas `.txt`** + folder kosong `New folder\` + `Shutdown\` (`0` `.jsx`, hanya `.txt`).

| # | Path Relatif | Tipe | Ukuran (B) |
|---:|---|---|---:|
| 1 | `Change Render Locations.jsx` | `.jsx` | 1,051 |
| 2 | `Convert Selected Properties to Markers.jsx` | `.jsx` | 3,661 |
| 3 | `Demo Palette.jsx` | `.jsx` | 6,108 |
| 4 | `Double-Up.jsx` | `.jsx` | 1,959 |
| 5 | `EZInertia.jsx` | `.jsx` | 14,503 |
| 6 | `Find and Replace Text.jsx` | `.jsx` | 10,562 |
| 7 | `Render and Email.jsx` | `.jsx` | 5,238 |
| 8 | `Scale Composition.jsx` | `.jsx` | 8,586 |
| 9 | `Scale Selected Layers.jsx` | `.jsx` | 6,663 |
| 10 | `Smart Import.jsx` | `.jsx` | 3,756 |
| 11 | `Sort Layers by In Point.jsx` | `.jsx` | 1,643 |
| 12 | `Update Legacy Expressions.jsx` | `.jsx` | 35,244 |
| 13 | `UpgradeLegacyBlurs.jsx` | `.jsx` | 10,851 |
| 14 | `Why_the_parentheses_in_folder_names.txt` | `.txt` | 114 |
| 15 | `textevo2.jsx` | `.jsx` | 7,837,052 |
| 16 | `(instructional)\call_nested_script.jsx` | `.jsx` | 596 |
| 17 | `(instructional)\nested_script.jsx` | `.jsx` | 161 |
| 18 | `(support)\Always Disable Advanced OpenGL.jsx` | `.jsx` | 765 |
| 19 | `(support)\Change Email Settings.jsx` | `.jsx` | 3,312 |
| 20 | `(support)\Reduce OpenGL Texture Size.jsx` | `.jsx` | 865 |
| 21 | `(support)\email_methods.jsx` | `.jsx` | 8,327 |
| 22 | `New folder\ (EMPTY DIR)` | `DIR` | 0 |
| 23 | `ScriptUI Panels\About the ScriptUI Panels folder.txt` | `.txt` | 580 |
| 24 | `ScriptUI Panels\AnimatorDinamis.jsx` | `.jsx` | 5,789 |
| 25 | `ScriptUI Panels\Create Nulls From Paths.jsx` | `.jsx` | 14,082 |
| 26 | `ScriptUI Panels\EZInertia.jsx` | `.jsx` | 14,503 |
| 27 | `ScriptUI Panels\Motion 2.jsx` | `.jsx` | 177,920 |
| 28 | `ScriptUI Panels\VR Comp Editor.jsx` | `.jsx` | 205,536 |
| 29 | `ScriptUI Panels\textevo2.jsx` | `.jsx` | 7,837,052 |
| 30 | `ScriptUI Panels\textpsfx.jsx` | `.jsx` | 4,813 |
| 31 | `Shutdown\About the Shutdown folder.txt` | `.txt` | 228 |
| 32 | `Startup\1_startup.jsx` | `.jsx` | 79 |
| 33 | `Startup\About the Startup folder.txt` | `.txt` | 593 |
| 34 | `Startup\commandLineRenderer.jsx` | `.jsx` | 39,031 |

### 3.1 `C:\Program Files\Common Files\Adobe\Startup Scripts CC\Adobe After Effects\aftereffects-24.0.jsx` (377 lines)
- **Target Specifier**: `aftereffects24.AfterEffectsTargetName = "aftereffects-24.0"`, `AfterEffectsDocumentOwner = "aftereffects-24.0"`, `AfterEffectsAppName = "aftereffects"`, `AfterEffectsVersion = "24.0"`, `BridgeTargetName = "bridge"`.
- **Exported Cross-DOM Methods (`aftereffects24` / `aftereffects`)**:
  - `executeScript(script)` — sends `BridgeTalk` message to `aftereffects-24.0` with `btMessage.body = script`.
  - `applyPreset(filepath)` — applies `.ffx` preset to `activeItem.selectedLayers[0]` if a layer is selected, else `activeItem.applyPreset(File(filepath))`.
  - `open(target)` — brings AE to front (`BridgeTalk.bringToFront`, `app.activate()`), opens `.aep` (`app.open`), `.aet` (`app.openTemplate`), applies `.ffx` (`aftereffects24.applyPreset`), or imports footage / numbered sequences (`ImportOptions`, `app.project.importFile`); when invoked from Bridge, serializes file arrays via `fileArrayToString(files)` and dispatches via `executeScript(...)`.
  - `quit()` — executes `app.quit()` locally or via BridgeTalk.
  - `eventHandler(event)` + Bridge menu integration (`MenuElement.create` for `submenu/Place` -> `In Adobe After Effects 2024` / `PlaceInAE24.0` and `Thumbnail` context menu `ContextPlaceInAE2024`).
  - Note: Adobe Bridge 2024 is NOT installed on this PC (`C:\Program Files\Adobe\Adobe Bridge 2024` absent), though the BridgeTalk script is installed and active for AE.

### 3.2 Status Folder Skrip Pengguna
- `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\Startup\`: **EXISTS — EMPTY** (0 files).
- `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\Shutdown\`: **EXISTS — EMPTY** (0 files).
- `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\ScriptUI Panels\`: **DOES NOT EXIST**.
- `C:\Users\Carlos\Documents\Adobe\After Effects 2024\Scripts\`: **DOES NOT EXIST** (`User Libraries\` and `Video Libraries\` exist and are EMPTY).

## 4. Inventaris Lengkap 12 Bundle Ekstensi CEP (`CSXS/manifest.xml`)

- **Registry `HKCU\Software\Adobe\CSXS.11` & `CSXS.12`**: Both contain only `LogLevel = "1"` (`PlayerDebugMode` is **NOT set**).
- **Absent CEP Folders**: `%APPDATA%\Adobe\CEP\extensions`, `Support Files\Required\CEP`, `Support Files\CEP` do **NOT** exist.

### 4.1 `com.adobe.frameio` v`2.18.0` (`Frame.io`)
- **Path**: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\com.adobe.frameio`
- **HostList**: `PPRO 13.0`, `AEFT 15.0`
- **RequiredRuntime**: `CSXS 6.0`
- **Extension Id**: `com.adobe.frameio` | Menu: `Frame.io` | Type: `Panel` | AutoVisible: `true` | MainPath: `./welcome.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`, `--mixed-context`, `--allow-file-access`, `--allow-file-access-from-files`

### 4.2 `com.adobe.LABOR.LearningPanel` v`4.8.2` (`Learning Panel`)
- **Path**: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\com.adobe.LABOR.LearningPanel`
- **HostList**: `PPRO [22,99.9]`, `AEFT [22,99.9]`, `PPRO `, `AEFT `
- **RequiredRuntime**: `CSXS 11.0`
- **Extension Id**: `com.adobe.LABORLearningPanel.course` | Menu: `%UI_panelMenuName` | Type: `Panel` | AutoVisible: `true` | MainPath: `./panel/index.html` | ScriptPath: `./jsx/base.jsx` | CEFCommandLine: `--allow-file-access`, `--allow-file-access-from-files`, `--enable-nodejs`, `--mixed-context`
- **Extension Id**: `com.adobe.LABOR.LearningPanel.AEFT` | Menu: `%UI_panelMenuName` | Type: `Panel` | AutoVisible: `true` | MainPath: `./panel/index.html` | ScriptPath: `./jsx/base.jsx` | CEFCommandLine: `--allow-file-access`, `--allow-file-access-from-files`, `--enable-nodejs`, `--mixed-context`

### 4.3 `com.adobe.susi-dva` v`1.0` (`SUSI`)
- **Path**: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\com.adobe.susi-dva.extension`
- **HostList**: `PPRO [9.0,99.9]`, `AME [9.0,99.9]`, `AEFT [13.5,99.9]`
- **RequiredRuntime**: `CSXS 6.0`
- **Extension Id**: `com.adobe.susi-dva.extension` | Menu: `Adobe SUSI Login` | Type: `Panel` | AutoVisible: `` | MainPath: `./index.html` | ScriptPath: `(none)` | CEFCommandLine: *(none)*

### 4.4 `com.adobe.DesignLibraries.angular.2015.1` v`4.6.76` (`DesignLibrary`)
- **Path**: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Libraries`
- **HostList**: `ILST [27.0,99.9]`, `PHXS [24.0,99.9]`, `PHSP [24.0,99.9]`, `PPRO [23.0,99.9]`, `IDSN [18.0,99.9]`, `AEFT [23.0,99.9]`, `FLPR [23.0,99.9]`, `DRWV [21.2,99.9]`, `KBRG [13.0,99.9]`, `STGR [4.0,99.9]`
- **RequiredRuntime**: `CSXS 5.0`
- **Extension Id**: `com.adobe.DesignLibraries.angular` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Panel` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.DesignLibraries.touch` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Embedded` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.capture.extension` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/capture/capture.html` | ScriptPath: `./extensions/capture/applications/PHXS/capture.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.stock.panel.licensing-embedded` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/stock-panel-licensing/index.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`
- **Extension Id**: `com.adobe.cclibraries.manager` | Menu: `(none)` | Type: `Modeless` | AutoVisible: `true` | MainPath: `./manager.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`

### 4.5 `com.redgiant.uni.dashboard` v`2024.4.0` (`Red Giant Universe Dashboard`)
- **Path**: `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\com.redgiant.uni.dashboard`
- **HostList**: `PPRO 10.3`, `AEFT 13.8`
- **RequiredRuntime**: `CSXS 5.0`
- **Extension Id**: `com.redgiant.uni.dashboard.extension` | Menu: `Red Giant Universe Dashboard` | Type: `Panel` | AutoVisible: `` | MainPath: `./index.html` | ScriptPath: `./rgclient/rgpanel/rgpanel.full.min.jsx` | CEFCommandLine: `--enable-nodejs`, `--disable-accelerated-video-decode`

### 4.6 `com.adobe.ccx.start` v`2.16.0.8` (`Adobe CCX-Start`)
- **Path**: `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\com.adobe.ccx.start-2.16.0`
- **HostList**: `AEFT [17.1.1,99.9]`, `IDSN [15.1,99.9]`, `ILST [24.0,99.9]`, `PHXS [21.0,99.9]`, `PPRO [14.3,99.9]`
- **RequiredRuntime**: `CSXS 6.0`
- **Extension Id**: `com.adobe.ccx.start` | Menu: `%CCX_START_PANEL_NAME` | Type: `Dashboard` | AutoVisible: `true` | MainPath: `./index.html?v=2.16.0.8` | ScriptPath: `./hostbridge.jsx` | CEFCommandLine: `--nodejs-disabled`, `--high-dpi-support=1`, `--disable-pinch`

### 4.7 `com.adobe.ccx.start` v`2.7.2.15` (`Adobe CCX-Start`)
- **Path**: `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\com.adobe.ccx.start-2.7.2`
- **HostList**: `AEFT [16.0,99.9]`, `DRWV [19.0,99.9]`, `IDSN [14.0,99.9]`, `ILST [23.0,99.9]`, `PHXS [20.0,99.9]`, `PPRO [13.0,99.9]`
- **RequiredRuntime**: `CSXS 6.0`
- **Extension Id**: `com.adobe.ccx.start` | Menu: `%CCX_START_PANEL_NAME` | Type: `Dashboard` | AutoVisible: `true` | MainPath: `./index.html?v=2.7.2.15` | ScriptPath: `./hostbridge.jsx` | CEFCommandLine: `--nodejs-disabled`, `--high-dpi-support=1`, `--disable-pinch`

### 4.8 `com.adobe.ccx.fnft` v`3.5.0.4` (`CCX Start Cmd-N`)
- **Path**: `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\com.adobe.ccx.fnft-3.5.0`
- **HostList**: `IDSN [14.0,99.9]`, `ILST [24.1,99.9]`, `PHXS [20.0,99.9]`, `PHXS `, `ILST `, `IDSN `
- **RequiredRuntime**: `CSXS 6.0`
- **Extension Id**: `com.adobe.ccx.fnft` | Menu: `%CCX_FNFT_DIALOG_NAME` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./fnft.html?v=3.5.0.4` | ScriptPath: `./jsx/xsdom-host-ILST.js` | CEFCommandLine: `--nodejs-disabled`, `--high-dpi-support=1`, `--disable-pinch`

### 4.9 `com.adobe.DesignLibraries.angular.2015.1` v`4.10.74` (`DesignLibrary`)
- **Path**: `C:\Program Files\Common Files\Adobe\CEP\extensions\CC_LIBRARIES_PANEL_EXTENSION_4_10_74`
- **HostList**: `ILST [29.2,99.9]`, `PHXS [24.0,99.9]`, `PHSP [24.0,99.9]`, `PPRO [23.0,99.9]`, `IDSN [18.0,99.9]`, `AEFT [23.0,99.9]`, `FLPR [23.0,99.9]`, `DRWV [21.2,99.9]`, `KBRG [13.0,99.9]`, `STGR [4.0,99.9]`
- **RequiredRuntime**: `CSXS 5.0`
- **Extension Id**: `com.adobe.DesignLibraries.angular` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Panel` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.DesignLibraries.touch` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Embedded` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.capture.extension` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/capture/capture.html` | ScriptPath: `./extensions/capture/applications/PHXS/capture.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.stock.panel.licensing-embedded` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/stock-panel-licensing/index.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`
- **Extension Id**: `com.adobe.cclibraries.manager` | Menu: `(none)` | Type: `Modeless` | AutoVisible: `true` | MainPath: `./manager.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`

### 4.10 `com.adobe.DesignLibraries.angular.2015.1` v`3.25.28` (`DesignLibrary`)
- **Path**: `C:\Program Files\Common Files\Adobe\CEP\extensions\CC_LIBRARIES_PANEL_EXTENSION_3_25_28`
- **HostList**: `ILST [25.0,99.9]`, `PHXS [22.0,99.9]`, `PHSP [22.0,99.9]`, `PPRO [15.0,99.9]`, `IDSN [16.0,99.9]`, `AEFT [18.0,99.9]`, `FLPR [21.0,99.9]`, `DRWV [21.0,99.9]`, `KBRG [11.0,99.9]`, `STGR [1.0,99.9]`
- **RequiredRuntime**: `CSXS 5.0`
- **Extension Id**: `com.adobe.DesignLibraries.angular` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Panel` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.DesignLibraries.touch` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Embedded` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.capture.extension` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/capture/capture.html` | ScriptPath: `./extensions/capture/applications/PHXS/capture.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.stock.panel.licensing-embedded` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/stock-panel-licensing/index.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`
- **Extension Id**: `com.adobe.cclibraries.manager` | Menu: `(none)` | Type: `Modeless` | AutoVisible: `true` | MainPath: `./manager.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`

### 4.11 `com.adobe.DesignLibraries.angular.2015.1` v`3.13.164` (`DesignLibrary`)
- **Path**: `C:\Program Files\Common Files\Adobe\CEP\extensions\CC_LIBRARIES_PANEL_EXTENSION_3_13_164`
- **HostList**: `ILST [24.0,99.9]`, `PHXS [21.0,99.9]`, `PHSP [21.0,99.9]`, `PPRO [14.0,99.9]`, `IDSN [15.0,99.9]`, `AEFT [17.0,99.9]`, `FLPR [20.0,99.9]`, `DRWV [20.0,99.9]`, `KBRG [10.0,99.9]`, `STGR [1.0,99.9]`
- **RequiredRuntime**: `CSXS 5.0`
- **Extension Id**: `com.adobe.DesignLibraries.angular` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Panel` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.DesignLibraries.touch` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Embedded` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.capture.extension` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/capture/capture.html` | ScriptPath: `./extensions/capture/applications/PHXS/capture.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.stock.panel.licensing-embedded` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/stock-panel-licensing/index.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`
- **Extension Id**: `com.adobe.cclibraries.manager` | Menu: `(none)` | Type: `Modeless` | AutoVisible: `true` | MainPath: `./manager.html` | ScriptPath: `(none)` | CEFCommandLine: `--enable-nodejs`

### 4.12 `com.adobe.DesignLibraries.angular.2015.1` v`3.8.299` (`DesignLibrary`)
- **Path**: `C:\Program Files\Common Files\Adobe\CEP\extensions\CC_LIBRARIES_PANEL_EXTENSION_3_8_299`
- **HostList**: `ILST [23.0,99.9]`, `PHXS [20.0,99.9]`, `PHSP [20.0,99.9]`, `PPRO [13.0,99.9]`, `IDSN [14.0,99.9]`, `AEFT [16.0,99.9]`, `FLPR [19.0,99.9]`, `DRWV [19.0,99.9]`, `ESHR [1.0,99.9]`, `KBRG [9.0,99.9]`
- **RequiredRuntime**: `CSXS 5.0`
- **Extension Id**: `com.adobe.DesignLibraries.angular` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Panel` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.DesignLibraries.touch` | Menu: `%DL_LIBRARIES_PANEL_NAME` | Type: `Embedded` | AutoVisible: `true` | MainPath: `./index.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`
- **Extension Id**: `com.adobe.inapp.typekit.purchase` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./purchaseTypekit.html` | ScriptPath: `./jsx/core.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-pinch`
- **Extension Id**: `com.adobe.capture.extension` | Menu: `(none)` | Type: `ModalDialog` | AutoVisible: `true` | MainPath: `./extensions/capture/capture.html` | ScriptPath: `./extensions/capture/applications/PHXS/capture.jsx` | CEFCommandLine: `--high-dpi-support=1`, `--enable-nodejs`, `--mixed-context`, `--disable-accelerated-video-decode`, `--disable-threaded-scrolling`, `--disable-pinch`

## 5. Inventaris Lengkap 5 Entri Ekstensi UXP (`manifest.json`)

- **`Support Files\Required\UXP`**: **DOES NOT EXIST**.
- **`%APPDATA%\Adobe\UXP\PluginsStorage\`**: Contains `PHSP\` (`22`, `25`) only.
- **`%APPDATA%\Adobe\After Effects\24.6\UXP\PluginsStorage\Internal\`**: Contains `com.adobe.ccx.start\LocalStorage\` (LevelDB files `001288.ldb`, `001290.ldb`, `001293.ldb`, `001294.log`, `CURRENT`, `LOCK`, `MANIFEST-001292`) and empty `PluginData\`.

### 5.1 `com.adobe.ccx.start` v`10.7.0.9` (`Home Screen`)
- **Path**: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\UXP\plugins\com.adobe.ccx.start`
- **manifestVersion**: `5` | **main**: `index.html` | **host**: `[{"app": "PS", "minVersion": "25.1.0"}, {"app": "AI", "minVersion": "28.2.0"}, {"app": "AN", "minVersion": "20.0.0"}, {"app": "premierepro", "minVersion": "22.5.0"}, {"app": "aftereffects", "minVersion": "22.5.0"}, {"app": "ID", "minVersion": "19.3.0"}, {"app": "indesign", "minVersion": "19.3.0"}, {"app": "XD", "minVersion": "57.2.0"}]`
- **entryPoints (10)**: `homescreen:panel1`, `welcome:onShowWelcomeScreen`, `welcome-picker:onShowPicker`, `import-picker:multiInstanceImportDocumentPicker`, `link-assets:linkAssetsPicker`, `saveas-picker:multiInstanceSaveAsDocumentPicker`, `relink-assets:relinkAssetsPicker`, `close-saveas-picker:closeSaveAsDocumentPicker`, `close-import-picker:closeMultiInstanceImportDocumentPicker`, `popover:cloud-sync-popdown`
- **requiredPermissions**: `{"webview": {"allow": "yes", "domains": ["https://*.adobe.com"], "enableMessageBridge": "localAndRemote"}}`

### 5.2 `com.adobe.ccx.start` v`9.4.1.1` (`Home Screen`)
- **Path**: `C:\Program Files\Common Files\Adobe\UXP\extensions\com.adobe.ccx.start-9.4.1`
- **manifestVersion**: `5` | **main**: `index.html` | **host**: `[{"app": "PS", "minVersion": "25.1.0"}, {"app": "AI", "minVersion": "29.2.0"}, {"app": "AN", "minVersion": "20.0.0"}, {"app": "premierepro", "minVersion": "25.3.0"}, {"app": "aftereffects", "minVersion": "24.0.0"}, {"app": "ID", "minVersion": "19.3.0"}, {"app": "indesign", "minVersion": "19.3.0"}, {"app": "XD", "minVersion": "57.2.0"}]`
- **entryPoints (10)**: `homescreen:panel1`, `welcome:onShowWelcomeScreen`, `welcome-picker:onShowPicker`, `import-picker:multiInstanceImportDocumentPicker`, `link-assets:linkAssetsPicker`, `saveas-picker:multiInstanceSaveAsDocumentPicker`, `relink-assets:relinkAssetsPicker`, `close-saveas-picker:closeSaveAsDocumentPicker`, `close-import-picker:closeMultiInstanceImportDocumentPicker`, `popover:cloud-sync-popdown`
- **requiredPermissions**: `{"webview": {"allow": "yes", "domains": ["https://*.adobe.com"], "enableMessageBridge": "localAndRemote"}}`

### 5.3 `com.adobe.ccx.start` v`9.0.0.122` (`Home Screen`)
- **Path**: `C:\Program Files\Common Files\Adobe\UXP\extensions\com.adobe.ccx.start-9.0.0`
- **manifestVersion**: `5` | **main**: `index.html` | **host**: `[{"app": "PS", "minVersion": "25.1.0"}, {"app": "AI", "minVersion": "29.2.0"}, {"app": "AN", "minVersion": "20.0.0"}, {"app": "premierepro", "minVersion": "25.3.0"}, {"app": "aftereffects", "minVersion": "22.5.0"}, {"app": "ID", "minVersion": "19.3.0"}, {"app": "indesign", "minVersion": "19.3.0"}, {"app": "XD", "minVersion": "57.2.0"}]`
- **entryPoints (10)**: `homescreen:panel1`, `welcome:onShowWelcomeScreen`, `welcome-picker:onShowPicker`, `import-picker:multiInstanceImportDocumentPicker`, `link-assets:linkAssetsPicker`, `saveas-picker:multiInstanceSaveAsDocumentPicker`, `relink-assets:relinkAssetsPicker`, `close-saveas-picker:closeSaveAsDocumentPicker`, `close-import-picker:closeMultiInstanceImportDocumentPicker`, `popover:cloud-sync-popdown`
- **requiredPermissions**: `{"webview": {"allow": "yes", "domains": ["https://*.adobe.com"], "enableMessageBridge": "localAndRemote"}}`

### 5.4 `com.adobe.ccx.start` v`8.3.0.35` (`Home Screen`)
- **Path**: `C:\Program Files\Common Files\Adobe\UXP\extensions\com.adobe.ccx.start-8.3.0`
- **manifestVersion**: `5` | **main**: `index.html` | **host**: `[{"app": "PS", "minVersion": "25.1.0"}, {"app": "AI", "minVersion": "29.2.0"}, {"app": "AN", "minVersion": "20.0.0"}, {"app": "premierepro", "minVersion": "25.3.0"}, {"app": "aftereffects", "minVersion": "22.5.0"}, {"app": "ID", "minVersion": "19.3.0"}, {"app": "indesign", "minVersion": "19.3.0"}, {"app": "XD", "minVersion": "57.2.0"}]`
- **entryPoints (10)**: `homescreen:panel1`, `welcome:onShowWelcomeScreen`, `welcome-picker:onShowPicker`, `import-picker:multiInstanceImportDocumentPicker`, `link-assets:linkAssetsPicker`, `saveas-picker:multiInstanceSaveAsDocumentPicker`, `relink-assets:relinkAssetsPicker`, `close-saveas-picker:closeSaveAsDocumentPicker`, `close-import-picker:closeMultiInstanceImportDocumentPicker`, `popover:cloud-sync-popdown`
- **requiredPermissions**: `{"webview": {"allow": "yes", "domains": ["https://*.adobe.com"], "enableMessageBridge": "localAndRemote"}}`

### 5.5 `com.adobe.ccx.start` v`7.8.0.20` (`Home Screen`)
- **Path**: `C:\Program Files\Common Files\Adobe\UXP\extensions\com.adobe.ccx.start-7.8.0`
- **manifestVersion**: `5` | **main**: `index.html` | **host**: `[{"app": "PS", "minVersion": "25.1.0"}, {"app": "AI", "minVersion": "28.2.0"}, {"app": "AN", "minVersion": "20.0.0"}, {"app": "premierepro", "minVersion": "22.5.0"}, {"app": "aftereffects", "minVersion": "22.5.0"}, {"app": "ID", "minVersion": "19.3.0"}, {"app": "indesign", "minVersion": "19.3.0"}, {"app": "XD", "minVersion": "57.2.0"}]`
- **entryPoints (10)**: `homescreen:panel1`, `welcome:onShowWelcomeScreen`, `welcome-picker:onShowPicker`, `import-picker:multiInstanceImportDocumentPicker`, `link-assets:linkAssetsPicker`, `saveas-picker:multiInstanceSaveAsDocumentPicker`, `relink-assets:relinkAssetsPicker`, `close-saveas-picker:closeSaveAsDocumentPicker`, `close-import-picker:closeMultiInstanceImportDocumentPicker`, `popover:cloud-sync-popdown`
- **requiredPermissions**: `{"webview": {"allow": "yes", "domains": ["https://*.adobe.com"], "enableMessageBridge": "localAndRemote"}}`

---

## 6. Deklarasi Eksplisit Folder Preset, Skrip, CEP, dan UXP yang Kosong atau Tidak Ada

Tabel berikut merangkum seluruh direktori standar AE 2024 yang diverifikasi **kosong (`0` berkas)**, **hanya berisi berkas teks panduan**, atau **tidak ada di disk**:

| Kategori | Path Windows | Status Terverifikasi |
|---|---|---|
| Preset | `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Presets\` | **ADA — KOSONG** (`0` berkas) |
| Preset | `C:\ProgramData\Adobe\After Effects\24.0\User Pres Presets\` | **ADA — KOSONG** (`0` berkas; nama folder di disk memiliki typo `User Pres Presets`) |
| Preset | `C:\ProgramData\Adobe\After Effects\24.0\User Presets\` | **TIDAK ADA** di disk |
| Preset (Legacy) | `C:\Users\Carlos\OneDrive\Documents\Adobe\After Effects CC 2017\User Presets\` | Hanya pintasan `(Adobe).lnk` (`0` `.ffx`; legacy CC 2017) |
| Skrip | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\New folder\` | **ADA — KOSONG** (`0` berkas) |
| Skrip | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\Shutdown\` | **TIDAK ADA `.jsx`** (hanya `About the Shutdown folder.txt`) |
| Skrip | `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\Startup\` | **ADA — KOSONG** (`0` berkas) |
| Skrip | `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\Shutdown\` | **ADA — KOSONG** (`0` berkas) |
| Skrip | `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\ScriptUI Panels\` | **TIDAK ADA** di disk |
| Skrip | `C:\Users\Carlos\Documents\Adobe\After Effects 2024\Scripts\` | **TIDAK ADA** di disk (`User Libraries\` dan `Video Libraries\` ada namun **KOSONG**) |
| CEP | `C:\Users\Carlos\AppData\Roaming\Adobe\CEP\extensions\` | **TIDAK ADA** di disk (lokasi standar instalasi panel CEP per-user untuk pengembangan MCP) |
| CEP | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\CEP\` | **TIDAK ADA** di disk |
| CEP | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Required\CEP\` | **TIDAK ADA** di disk |
| UXP | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Required\UXP\` | **TIDAK ADA** di disk |
| UXP | `C:\Users\Carlos\AppData\Roaming\Adobe\UXP\PluginsStorage\` | Hanya berisi folder `PHSP\` (`22`, `25`); **tidak ada** data `AEFT` |
| UXP | `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\UXP\PluginsStorage\Internal\` | **TIDAK KOSONG** — berisi `com.adobe.ccx.start\LocalStorage\` (`7` berkas LevelDB) dan `PluginData\` yang **KOSONG** |

---

## 7. Referensi Silang

- Detail versi biner, registry (`CSXS.11`/`CSXS.12`, `HKLM\...\24.0`), dan preferensi keamanan skrip (`Pref_SCRIPTING_FILE_NETWORK_SECURITY = "1"`): lihat [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md).
- Detail API ExtendScript (`layer.applyPreset()`, `app.executeCommand()`, `commandLineRenderer.jsx`): lihat [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md).
- Daftar efek bawaan & pihak ketiga yang digunakan oleh preset `.ffx`: lihat [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md).
- Arsitektur pemasangan panel CEP MCP di `%APPDATA%\Adobe\CEP\extensions\` dan aktivasi `PlayerDebugMode`: lihat [05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md).
- Pemetaan tool MCP untuk preset, skrip, dan ekstensi (`ae_apply_preset`, `ae_list_presets`, `ae_run_script`, dll.): lihat [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md).
