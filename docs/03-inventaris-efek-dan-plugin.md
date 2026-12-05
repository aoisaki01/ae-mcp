# Inventaris Lengkap Efek Bawaan, `PresetEffects.xml`, Plugin Internal, dan Plugin Pihak Ketiga Adobe After Effects 2024

> **Navigasi Dokumentasi**: [Indeks Utama (`README.md`)](./README.md) | [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md) | [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md) | **03 — Inventaris Efek & Plugin** | [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md) | [05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md) | [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md)

Dokumen ini menyajikan inventaris lengkap tanpa pemotongan seluruh plugin internal, plugin format/AEGP bawaan, efek bawaan (`Effects\`, `295` `.aex` + `13` `.grain`), `108` definisi *pseudo-effect* di `PresetEffects.xml`, serta `889` `.aex` + `1` `.blaceplugin` plugin pihak ketiga pada instalasi **Adobe After Effects 2024 (`24.6.1`, build `24.6.1.2`)** (cakupan Fitur **F3** dan **F4**).

---

## Ringkasan Eksekutif & Catatan Koreksi Teknis

| Kategori | Jumlah Terverifikasi | Lokasi Utama | Catatan Verifikasi |
|---|---:|---|---|
| Plugin Inti & Panel (`Required\`) | `24 .aex` (+`1 .aep`, `1 .xpi`) | `Support Files\Required\` | Total `26` berkas |
| Media Core PlugIns (`(Media Core PlugIns)\`) | `38 .prm` (+`1 .irf`, `1 .dll`) | `Support Files\(Media Core PlugIns)\` | Total `40` berkas (`2` root + `36` `Common\`); koreksi atas survei awal yang mencatat `37 .prm`. Folder `en_US\` **tidak ada di disk** |
| Akselerator `(AdobePSL)\` | `4 .8BX` | `Support Files\Plug-ins\(AdobePSL)\extensions\` | Mesin akselerasi Photoshop v24.4 |
| Bundled Maxon Cineware | `4 .aex` (+`34` berkas pendukung) | `Support Files\Plug-ins\Cineware by Maxon\` | Total `38` berkas |
| Extensions AEGPs | `4 .aex` | `Support Files\Plug-ins\Extensions\` | `Anywhere2`, `CEPManager`, `LocalizePresets`, `Renoir` |
| Format I/O (`Format\`) | `14` Adobe/Duck (+`15` support + `1` 3rd-party `.AEX`) | `Support Files\Plug-ins\Format\` | `13` Adobe/bundled (`OpenEXR` ProEXR, `Radiance.8BI`, `Standard MultiPlugin.8BF`, dll.) + `Pro Import AE.aex` (+15 berkas pendukung) + `TrapcodeOBJ.AEX` (pihak ketiga) = `30` berkas |
| Keyframe & Panel AEGPs (`Keyframe\`) | `19 .aex` | `Support Files\Plug-ins\Keyframe\` | Termasuk `Scripting.aex` (`19,194,832` B) |
| Efek Bawaan & Bundled (`Effects\`) | `295 .aex` + `13 .grain` | `Support Files\Plug-ins\Effects\` | `215` root + `76` `CycoreFXHD\` (`65` `CC *` + `11` `CS *`) + `1` `Keylight\KeylightPro.AEX` + `3` `mochaAE\` + `13` `Film Stocks\*.grain` |
| *Pseudo-Effects* (`PresetEffects.xml`) | `108` `<Effect>` (`644` node parameter) | `Support Files\PresetEffects.xml` | `107` `matchname` unik (`ADBE CM Animated Shape 3` muncul dua kali) |
| Plugin Pihak Ketiga (`Support Files\Plug-ins\`) | `13 .aex` (+`1 .key`, `18 .png`) | `Support Files\Plug-ins\` | `DisplacerPro`, `TextBox2`, `twitch`, `OpticalFlares`, `8` Trapcode efek + `1` `Format\Trapcode\TrapcodeOBJ.AEX` |
| Plugin Pihak Ketiga (`7.0\MediaCore\`) | `876 .aex` + `1 .blaceplugin` | `C:\Program Files\Adobe\Common\Plug-ins\7.0\MediaCore\` | `20` Twixtor/DepthScanner/Magic Bullet/Trapcode/RGSGrowBounds + `99` Universe + `478` Continuum 18 + `279` Sapphire (`2022.02`) |
| **Total Plugin Pihak Ketiga Aktif** | **`889 .aex` + `1 .blaceplugin`** | `Support Files\Plug-ins\` + `7.0\MediaCore\` | Seluruh `889` `.aex` memiliki resource PE `PIPL` `16000` |
| Folder Legacy Tidak Aktif (`CS5`, `CS5.5`, `CS6`) | `283 .aex` per folder | `C:\Program Files\Adobe\Common\Plug-ins\CS*\MediaCore\` | **Tidak dipindai / tidak dimuat** oleh AE 2024 |

### Penjelasan Teknis: `PluginCache\en_US`, `Ignore=1`, dan Rekonsiliasi Match Name
1. **Makna `Ignore=1` di `HKCU\SOFTWARE\Adobe\After Effects\24.6\PluginCache\en_US`**:
   `PluginCache\en_US` menyimpan cache untuk pemindai MediaCore/Premiere `GPUVideoFilter.0`, `Importer`, `Exporter`, `Player`, dan `AELibraryPlugins`. Seluruh `478` `.aex` Continuum 18, `76` CycoreFXHD, `3` Trapcode di `7.0\MediaCore\`, `9` Twixtor/RGSGrowBounds, `1` DepthScanner, `1` Keylight, `3` MochaAE, serta beberapa efek CPU bawaan ditandai `Ignore=1` di cache ini agar tidak di-probe ulang sebagai efek GPU Premiere setiap peluncuran; **After Effects 2024 tetap memuatnya secara penuh** melalui *native AE plug-in loader* (terbukti di `Plugin Loading.log`).
2. **Rekonsiliasi Jumlah String `ADBE *` pada `Effects\*.aex`**:
   Pemindaian biner menghasilkan **293 string `ADBE *` mentah** di `Effects\*.aex` (`223` match name efek pada `188` `.aex` + `ADBE Playgnd` dan `67` token atribut partikel internal di `Particle_Playground.aex` + `3` string target ekspor `ADBE Corner Pin`, `ADBE Corner Pin-0001`, `ADBE Mask Parade` di `MochaAE.aex`). Bila token partikel disaring, `215` berkas `.aex` root `Effects\` menghasilkan tepat **251 match name efek unik**: `224` `ADBE *`, `3` `VISINF *`, `9` `APC *`, `12` `Mettle SkyBox *`, dan `3` ProEXR/fnord (`Cryptomatte`, `EXtractoR`, `IDentifier`).
3. **API Penemuan Otoritatif saat Runtime**:
   Di luar inventaris statis ini, ExtendScript DOM mengekspos `app.effects` (mengembalikan `{displayName, category, matchName, version}` untuk seluruh efek internal maupun pihak ketiga yang sedang termuat di sesi AE).

---

## 1. Inventaris Plugin Internal dan Bundled (`Support Files\`)

### 1.1 `Support Files\Required\` (24 `.aex` + `secret.aep` + `REDHandler.xpi` = 26 Berkas)

Lokasi: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Required\`.

| # | Path Relatif | Ukuran (B) | Modified | FileVersion | Company | Peran / Keterangan |
|---:|---|---:|---|---|---|---|
| 1 | `3DModelImporter.aex` | 42,960 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Importer model 3D inti (glTF, GLB, OBJ, USD) |
| 2 | `AEDynamicLinkServer.aex` | 1,382,864 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Server Dynamic Link untuk Premiere Pro dan AME |
| 3 | `AEGPDriver.aex` | 822,224 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Driver antarmuka AEGP inti |
| 4 | `Advanced3D.aex` | 548,816 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin renderer komposisi Advanced 3D |
| 5 | `Audio Palette.aex` | 399,312 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Audio |
| 6 | `Brush Palette.aex` | 558,032 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Brushes |
| 7 | `Calder.aex` | 22,860,752 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin komposisi/grafis inti Calder |
| 8 | `Character Palette.aex` | 972,240 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Character (tipografi) |
| 9 | `Ernst.aex` | 247,248 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Integrasi Ernst / 3D spline & C4D |
| 10 | `Expressions and Scripting Palette.aex` | 764,880 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel kontrol Expressions & Scripting |
| 11 | `Info Palette.aex` | 484,816 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Info |
| 12 | `Paint Palette.aex` | 609,232 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Paint |
| 13 | `Paint.aex` | 42,960 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin alat Paint |
| 14 | `Paragraph Palette.aex` | 558,544 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Paragraph |
| 15 | `Properties Palette.aex` | 916,944 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Properties (kontekstual AE 2024) |
| 16 | `Puppet.aex` | 183,248 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin alat Puppet Pin / Mesh Deformation |
| 17 | `RefineMatte.aex` | 364,496 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin Refine Matte (v1) |
| 18 | `RefineMatte2.aex` | 1,438,160 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin Refine Matte (v2) |
| 19 | `Roto Brush.aex` | 2,053,584 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin Roto Brush & Roto Brush 3 |
| 20 | `Standard3D.aex` | 40,400 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Mesin renderer Classic 3D |
| 21 | `Time Palette.aex` | 735,696 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Timeline |
| 22 | `Tool Palette.aex` | 1,504,208 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Tools |
| 23 | `Tracker Palette.aex` | 530,896 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Tracker |
| 24 | `WorkQueue Palette.aex` | 324,560 | 2025-02-20 00:29:15 | `24.6.1` | Adobe Systems Incorporated | Panel Render Queue / Work Queue |
| 25 | `secret.aep` | 10,043,026 | 2025-02-20 00:29:15 | `-` | — | Templat proyek internal AE |
| 26 | `XMPFiles\REDHandler.xpi` | 252,880 | 2025-02-20 00:29:15 | `-` | — | Handler metadata XMP untuk berkas RED |

### 1.2 `Support Files\(Media Core PlugIns)\` (38 `.prm` + 1 `.irf` + 1 `.dll` = 40 Berkas)

Lokasi: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\(Media Core PlugIns)\`.
*(Koreksi terverifikasi atas survei awal: jumlah `.prm` adalah tepat **38** berkas — `2` di root + `7` Exporters + `25` Importers + `4` Playback/Transmit di `Common\` — ditambah `TransmitScopes.irf` dan `SMDK-VC140-x64-4_24_0.dll` sehingga total `40` berkas. Subdirektori `(Media Core PlugIns)\en_US\` **tidak ada di disk**.)*

| # | Path Relatif | Ukuran (B) | Modified | FileVersion | Company | Kategori / Peran |
|---:|---|---:|---|---|---|---|
| 1 | `ImporterIllustratorAE.prm` | 32,720 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer vektor Adobe Illustrator |
| 2 | `ImporterPhotoshopAE.prm` | 209,872 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer berlapis Adobe Photoshop |
| 3 | `Common\ExporterAIFF.prm` | 112,080 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Exporter audio AIFF |
| 4 | `Common\ExporterAVI.prm` | 292,816 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Exporter video AVI |
| 5 | `Common\ExporterMP3.prm` | 134,096 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Exporter audio MP3 |
| 6 | `Common\ExporterMPEG4.prm` | 1,349,584 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Exporter video MPEG-4 / H.264 |
| 7 | `Common\ExporterQuickTimeHost.prm` | 1,067,472 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Exporter host QuickTime / ProRes |
| 8 | `Common\ExporterTIFF.prm` | 107,472 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Exporter sekuens TIFF |
| 9 | `Common\ExporterWave.prm` | 239,056 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Exporter audio WAV |
| 10 | `Common\ImporterAIDE.prm` | 78,288 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer MediaCore AIDE |
| 11 | `Common\ImporterAIFF.prm` | 166,352 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer audio AIFF |
| 12 | `Common\ImporterARRIRAW.prm` | 446,416 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer kamera ARRI RAW |
| 13 | `Common\ImporterAVI.prm` | 487,376 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer video AVI |
| 14 | `Common\ImporterDPX.prm` | 213,456 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer sekuens DPX |
| 15 | `Common\ImporterDirectShow.prm` | 97,232 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer DirectShow |
| 16 | `Common\ImporterF65.prm` | 5,705,168 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer Sony F65 RAW |
| 17 | `Common\ImporterFFMPEG.prm` | 537,040 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer berbasis FFmpeg |
| 18 | `Common\ImporterFastMPEG.prm` | 293,328 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer FastMPEG |
| 19 | `Common\ImporterFlash.prm` | 144,848 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer Flash / SWF |
| 20 | `Common\ImporterJPEG.prm` | 684,496 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer citra JPEG |
| 21 | `Common\ImporterMP3.prm` | 116,176 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer audio MP3 |
| 22 | `Common\ImporterMP4.prm` | 1,826,768 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer MP4 / H.264 / HEVC |
| 23 | `Common\ImporterMPEG.prm` | 1,603,024 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer MPEG |
| 24 | `Common\ImporterMXF.prm` | 9,628,624 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer kontainer MXF |
| 25 | `Common\ImporterMultiStill.prm` | 65,488 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer sekuens citra statis |
| 26 | `Common\ImporterPNG.prm` | 292,304 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer citra PNG |
| 27 | `Common\ImporterQuickTime.prm` | 2,451,920 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer QuickTime / MOV |
| 28 | `Common\ImporterRED.prm` | 2,952,144 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer RED `.r3d` |
| 29 | `Common\ImporterSensorManager.prm` | 163,280 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer sensor kamera |
| 30 | `Common\ImporterTarga.prm` | 54,736 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer citra Targa |
| 31 | `Common\ImporterTiff.prm` | 70,096 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer citra TIFF |
| 32 | `Common\ImporterWave.prm` | 195,536 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer audio WAV |
| 33 | `Common\ImporterWindowsMedia.prm` | 179,664 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer Windows Media (WMV/WMA) |
| 34 | `Common\ImporterXDCAMEX.prm` | 398,288 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Importer Sony XDCAM EX |
| 35 | `Common\PlayerMediaCore.prm` | 1,181,136 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Player playback MediaCore |
| 36 | `Common\SMDK-VC140-x64-4_24_0.dll` | 5,386,192 | 2025-02-20 00:28:48 | `4, 24, 0, 172` | Sony Corporation | SMDK Dynamic Link Library |
| 37 | `Common\TransmitDesktopAudio.prm` | 36,816 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Transmit audio desktop |
| 38 | `Common\TransmitFullScreen.prm` | 130,000 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Transmit Mercury Transmit layar penuh |
| 39 | `Common\TransmitScopes.irf` | 611,604 | 2025-02-20 00:28:48 | `-` | — | Data sumber daya Lumetri Scopes |
| 40 | `Common\TransmitScopes.prm` | 2,986,960 | 2025-02-20 00:28:48 | `24.6.1.2` | Adobe | Transmit Lumetri Scopes |

### 1.3 `Support Files\Plug-ins\(AdobePSL)\` (4 Berkas `.8BX`)

| # | Path Relatif | Ukuran (B) | Modified | FileVersion | Company | Deskripsi |
|---:|---|---:|---|---|---|---|
| 1 | `extensions\FastCore.8BX` | 75,728 | 2025-02-20 00:29:06 | `24.4` | Adobe | Akselerator Photoshop FastCore |
| 2 | `extensions\HalideBottlenecks.8BX` | 8,200,144 | 2025-02-20 00:29:06 | `24.4` | Adobe | Akselerator HalideBottlenecks |
| 3 | `extensions\MMXCore.8BX` | 493,008 | 2025-02-20 00:29:06 | `24.4` | Adobe | Akselerator MMXCore |
| 4 | `extensions\MultiProcessor Support.8BX` | 753,104 | 2025-02-20 00:29:06 | `24.4` | Adobe | Akselerator MultiProcessor Support |

### 1.4 `Support Files\Plug-ins\Cineware by Maxon\` (4 `.aex` + 34 Pendukung = 38 Berkas)

| # | Path Relatif | Ukuran (B) | Modified | Peran |
|---:|---|---:|---|---|
| 1 | `Cineware_AE_Effect.aex` | 2,930,808 | 2025-02-20 00:29:06 | Efek Cineware (Maxon Cinema 4D bridge) |
| 2 | `Cineware_AE_Exporter.aex` | 2,883,192 | 2025-02-20 00:29:06 | Exporter proyek AE ke `.c4d` |
| 3 | `Cineware_AE_LiveLink.aex` | 2,550,384 | 2025-02-20 00:29:06 | Sinkronisasi Live Link Cinema 4D |
| 4 | `Cineware_AE_SceneLayer.aex` | 2,777,720 | 2025-02-20 00:29:06 | Layer adegan `.c4d` Cineware |
| 5 | `Ernst\std_high.c4d` | 106,237 | 2025-02-20 00:29:06 | Templat adegan C4D kualitas tinggi |
| 6 | `Ernst\std_low.c4d` | 106,252 | 2025-02-20 00:29:06 | Templat adegan C4D kualitas rendah |
| 7 | `Ernst\std_med.c4d` | 106,192 | 2025-02-20 00:29:06 | Templat adegan C4D kualitas sedang |
| 8 | `support\default.c4d` | 87,366 | 2025-02-20 00:29:06 | Templat adegan C4D default |
| 9 | `support\res\dialogs\dlg_about.jsx` | 2,619 | 2025-02-20 00:29:06 | Dialog UI skrip Cineware |
| 10 | `support\res\dialogs\dlg_camera.jsx` | 2,403 | 2025-02-20 00:29:06 | Dialog kamera Cineware |
| 11 | `support\res\dialogs\dlg_layer.jsx` | 4,059 | 2025-02-20 00:29:06 | Dialog layer Cineware |
| 12 | `support\res\dialogs\dlg_missing_lite.jsx` | 2,435 | 2025-02-20 00:29:06 | Dialog peringatan C4D Lite |
| 13 | `support\res\dialogs\dlg_multipass.jsx` | 2,417 | 2025-02-20 00:29:06 | Dialog multi-pass Cineware |
| 14 | `support\res\dialogs\dlg_savescene.jsx` | 5,312 | 2025-02-20 00:29:06 | Dialog simpan adegan Cineware |
| 15 | `support\res\dialogs\dlg_settings.jsx` | 4,400 | 2025-02-20 00:29:06 | Dialog pengaturan Cineware |
| 16 | `support\res\dialogs\dlg_startup_settings.jsx` | 2,077 | 2025-02-20 00:29:06 | Dialog pengaturan awal Cineware |
| 17 | `support\res\dialogs\dlg_take.jsx` | 2,395 | 2025-02-20 00:29:06 | Dialog Take C4D |
| 18 | `support\res\dialogs\dlg_textexport.jsx` | 2,522 | 2025-02-20 00:29:06 | Dialog ekspor teks ke C4D |
| 19 | `support\res\dialogs\includes\JSON.jsx` | 18,071 | 2025-02-20 00:29:06 | Polyfill JSON internal Cineware |
| 20 | `support\res\dialogs\strings\str_dlg_about.jsx` | 9,468 | 2025-02-20 00:29:06 | String dialog About |
| 21 | `support\res\dialogs\strings\str_dlg_camera.jsx` | 1,111 | 2025-02-20 00:29:06 | String dialog Camera |
| 22 | `support\res\dialogs\strings\str_dlg_layer.jsx` | 1,160 | 2025-02-20 00:29:06 | String dialog Layer |
| 23 | `support\res\dialogs\strings\str_dlg_multipass.jsx` | 9,037 | 2025-02-20 00:29:06 | String dialog Multi-Pass |
| 24 | `support\res\dialogs\strings\str_dlg_savescene.jsx` | 7,578 | 2025-02-20 00:29:06 | String dialog Save Scene |
| 25 | `support\res\dialogs\strings\str_dlg_settings.jsx` | 7,543 | 2025-02-20 00:29:06 | String dialog Settings |
| 26 | `support\res\dialogs\strings\str_dlg_startup_settings.jsx` | 4,313 | 2025-02-20 00:29:06 | String dialog Startup Settings |
| 27 | `support\res\dialogs\strings\str_dlg_take.jsx` | 1,088 | 2025-02-20 00:29:06 | String dialog Take |
| 28 | `support\res\dialogs\strings\str_dlg_textexport.jsx` | 1,900 | 2025-02-20 00:29:06 | String dialog Text Export |
| 29 | `support\res\html\redirect.html` | 404 | 2025-02-20 00:29:06 | Pengalihan HTML Cineware |
| 30 | `support\res\images\CINEMA4D_BANNER.png` | 30,404 | 2025-02-20 00:29:06 | Aset banner Cinema 4D |
| 31 | `support\res\images\CINEWARE_BANNER.png` | 27,606 | 2025-02-20 00:29:06 | Aset banner Cineware |
| 32 | `support\res\images\CINEWARE_RGB.bmp` | 23,684 | 2025-02-20 00:29:06 | Ikon RGB Cineware |
| 33 | `support\res\images\CINEWARE_alpha.bmp` | 23,684 | 2025-02-20 00:29:06 | Ikon alpha Cineware |
| 34 | `support\res\strings\str_de_DE.txt` | 9,615 | 2025-02-20 00:29:06 | Lokalisasi Jerman |
| 35 | `support\res\strings\str_en_US.txt` | 9,132 | 2025-02-20 00:29:06 | Lokalisasi Inggris |
| 36 | `support\res\strings\str_es_ES.txt` | 9,599 | 2025-02-20 00:29:06 | Lokalisasi Spanyol |
| 37 | `support\res\strings\str_fr_FR.txt` | 9,793 | 2025-02-20 00:29:06 | Lokalisasi Prancis |
| 38 | `support\res\strings\str_it_IT.txt` | 9,453 | 2025-02-20 00:29:06 | Lokalisasi Italia |

### 1.5 `Support Files\Plug-ins\Extensions\` (4 Berkas `.aex`)

| # | Path Relatif | Ukuran (B) | Modified | FileVersion | Company | Peran |
|---:|---|---:|---|---|---|---|
| 1 | `Anywhere2.aex` | 1,314,768 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Host Team Projects / Adobe Anywhere |
| 2 | `CEPManager.aex` | 787,408 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Manajer host ekstensi CEP (`CEPHtmlEngine`) |
| 3 | `LocalizePresets.aex` | 150,480 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Lokalisasi nama preset dan `PresetEffects.xml` |
| 4 | `Renoir.aex` | 205,776 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Integrasi Renoir / aset UI |

### 1.6 `Support Files\Plug-ins\Format\` (30 Berkas Total: 13 Adobe + 1 Automatic Duck + 15 Pendukung + 1 Pihak Ketiga)

| # | Path Relatif | Ukuran (B) | Modified | FileVersion | Company | Peran / Keterangan |
|---:|---|---:|---|---|---|---|
| 1 | `AIFF.aex` | 66,000 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | AEIO audio AIFF |
| 2 | `AnimateImporter.aex` | 373,712 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Importer Adobe Animate `.fla`/`.swf` |
| 3 | `HashIO.aex` | 94,160 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | AEIO format Hash |
| 4 | `JPEG.aex` | 168,400 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | AEIO JPEG |
| 5 | `OpenEXR.aex` | 3,761,104 | 2025-02-20 00:29:10 | `2.5` | — | ProEXR (AEIO OpenEXR multichannel) |
| 6 | `PNGIO.aex` | 340,432 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | AEIO PNG |
| 7 | `PS Layer Export.aex` | 340,944 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Ekspor layer Photoshop `.psd` |
| 8 | `PS Layer Import.aex` | 379,344 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Impor layer Photoshop `.psd` |
| 9 | `PremiereProImport.aex` | 1,933,776 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Impor proyek Premiere Pro `.prproj` |
| 10 | `Radiance.8BI` | 65,488 | 2025-02-20 00:29:10 | `24.4` | Adobe | Format HDR Radiance `.hdr`/`.pic` |
| 11 | `SGI.aex` | 53,200 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | AEIO SGI |
| 12 | `Standard MultiPlugin.8BF` | 11,218,896 | 2025-02-20 00:29:10 | `24.4` | Adobe Inc. | Standard MultiPlugin Photoshop |
| 13 | `Targa (AE).aex` | 91,088 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | AEIO Targa `.tga` |
| 14 | `ProImport\Pro Import AE.aex` | 6,754,768 | 2025-02-20 00:29:10 | `8.00.01` | Automatic Duck, Inc. | Pro Import AE (impor AAF/OMF/FCP XML) |
| 15 | `ProImport\Supporting Files\AAFCOAPI.dll` | 2,237,904 | 2025-02-20 00:29:10 | `1.1.3.301` | AAF Association | Advanced Authoring Format API |
| 16 | `ProImport\Supporting Files\ADCompPresets.xml` | 5,525 | 2025-02-20 00:29:10 | `-` | — | Preset komposisi Pro Import |
| 17 | `ProImport\Supporting Files\ADFontTable.xml` | 1,487 | 2025-02-20 00:29:10 | `-` | — | Tabel pemetaan font Pro Import |
| 18 | `ProImport\Supporting Files\ADNameTable2.xml` | 689 | 2025-02-20 00:29:10 | `-` | — | Tabel pemetaan nama Pro Import |
| 19 | `ProImport\Supporting Files\Automatic Duck.exe` | 5,376,976 | 2025-02-20 00:29:10 | `8.00.01` | Automatic Duck, Inc. | Biner pembantu x86 Pro Import AE |
| 20 | `ProImport\Supporting Files\UserGuide.pdf` | 802,394 | 2025-02-20 00:29:10 | `-` | — | Panduan Pro Import AE |
| 21 | `ProImport\Supporting Files\aeImportLogTemplate.html` | 1,694 | 2025-02-20 00:29:10 | `-` | — | Templat log impor HTML |
| 22 | `ProImport\Supporting Files\error_slide.jpg` | 13,832 | 2025-02-20 00:29:10 | `-` | — | Slide placeholder error |
| 23 | `ProImport\Supporting Files\media_slide.jpg` | 14,673 | 2025-02-20 00:29:10 | `-` | — | Slide placeholder media |
| 24 | `ProImport\Supporting Files\no_media_descriptor.jpg` | 19,666 | 2025-02-20 00:29:10 | `-` | — | Slide deskriptor media hilang |
| 25 | `ProImport\Supporting Files\offline_slide.jpg` | 11,231 | 2025-02-20 00:29:10 | `-` | — | Slide placeholder offline |
| 26 | `ProImport\Supporting Files\psd_layer_slide.jpg` | 19,256 | 2025-02-20 00:29:10 | `-` | — | Slide placeholder layer PSD |
| 27 | `ProImport\Supporting Files\text_generator_slide.jpg` | 14,460 | 2025-02-20 00:29:10 | `-` | — | Slide generator teks |
| 28 | `ProImport\Supporting Files\aafext\AAFINTP.dll` | 35,792 | 2025-02-20 00:29:10 | `-` | — | Ekstensi AAF |
| 29 | `ProImport\Supporting Files\aafext\AAFPGAPI.dll` | 360,400 | 2025-02-20 00:29:10 | `-` | — | Ekstensi AAF PG API |
| 30 | `Trapcode\TrapcodeOBJ.AEX` | 6,256,640 | 2025-07-24 11:52:57 | `1.1.0.0` | Red Giant LLC | **Pihak ketiga**: Trapcode OBJ AEIO (importer `.obj` untuk Trapcode) |

### 1.7 `Support Files\Plug-ins\Keyframe\` (19 Berkas `.aex`)

| # | Path Relatif | Ukuran (B) | Modified | FileVersion | Company | Peran / Keterangan |
|---:|---|---:|---|---|---|---|
| 1 | `Align.aex` | 438,736 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Panel Align |
| 2 | `Analyzer.aex` | 166,864 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Penganalisis keyframe/audio |
| 3 | `EasyEase.aex` | 41,936 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Keyframe Assistant Easy Ease |
| 4 | `EssentialGraphics.aex` | 1,030,096 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Panel Essential Graphics / MOGRT |
| 5 | `ExpScale.aex` | 47,568 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Exponential Scale |
| 6 | `Filler.aex` | 5,266,384 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Content-Aware Fill |
| 7 | `LumetriScopesPal.aex` | 373,712 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Panel Lumetri Scopes |
| 8 | `MayaImport.aex` | 91,088 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Importer kamera/data Autodesk Maya `.ma` |
| 9 | `MediaBrowser.aex` | 445,392 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Panel Media Browser |
| 10 | `MetaPal.aex` | 435,152 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Panel Metadata |
| 11 | `MotionSketch.aex` | 358,864 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Panel Motion Sketch |
| 12 | `RPFImport.aex` | 48,592 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Importer data kamera RPF |
| 13 | `RQMonitor.aex` | 137,168 | 2025-02-20 00:29:10 | `24.6.1` | Adobe Systems Incorporated | Monitor Render Queue |
| 14 | `Scripting.aex` | 19,194,832 | 2025-02-20 00:29:11 | `24.6.1` | Adobe Systems Incorporated | **Host ExtendScript DOM & `DVAAEScripting` (`require('aftereffects')`)** |
| 15 | `Sequence.aex` | 74,192 | 2025-02-20 00:29:11 | `24.6.1` | Adobe Systems Incorporated | Sequence Layers Keyframe Assistant |
| 16 | `SmartMask.aex` | 478,160 | 2025-02-20 00:29:11 | `24.6.1` | Adobe Systems Incorporated | Mask Interpolation |
| 17 | `Smoother.aex` | 337,872 | 2025-02-20 00:29:11 | `24.6.1` | Adobe Systems Incorporated | Panel The Smoother |
| 18 | `TRKeys.aex` | 41,936 | 2025-02-20 00:29:11 | `24.6.1` | Adobe Systems Incorporated | Time-Reverse Keyframes |
| 19 | `Wiggler.aex` | 367,568 | 2025-02-20 00:29:11 | `24.6.1` | Adobe Systems Incorporated | Panel The Wiggler |

---

## 2. Efek Bawaan & Bundled (`Support Files\Plug-ins\Effects\` — 295 `.aex` + 13 `.grain`)

Lokasi: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\Effects\`.
Subdirektori `Synthetic Aperture` **tidak ada di disk** (Color Finesse dihapus pada AE 2024).

### 2.1 Seluruh 215 Efek Inti & Bundled di Root `Effects\`

| # | Berkas `.aex` | Ukuran (B) | PE FileVersion | Match Name (`app.effects` / `addProperty`) | Display Name (`en_US`) | Kategori | Status `PluginCache` |
|---:|---|---:|---|---|---|---|---|
| 1 | `3D Camera Tracker.aex` | 2,001,872 | `24.6.1` | `ADBE 3D Tracker` | 3D Camera Tracker | Perspective | `no-Ignore` |
| 2 | `3DGlasses.aex` | 80,336 | `24.6.1` | `ADBE 3D Glasses2`, `ADBE 3D Glasses` | 3D Glasses; 3D Glasses (Obsolete) | Perspective | `no-Ignore` |
| 3 | `AddGrain.aex` | 689,616 | `24.6.1.2` | `VISINF Grain Implant` | Add Grain | Noise & Grain | `no-Ignore` |
| 4 | `Alpha_Levels.aex` | 50,128 | `24.6.1.2` | `ADBE Alpha Levels2`, `ADBE Alpha Levels3` | Alpha Levels | Channel | `no-Ignore` |
| 5 | `ApplyColorLUT.aex` | 551,376 | `24.6.1` | `ADBE Apply Color LUT2`, `ADBE Apply Color LUT` | Apply Color LUT | Utility | `no-Ignore` |
| 6 | `Arithmetic.aex` | 38,352 | `24.6.1.2` | `ADBE Arithmetic` | Arithmetic | Channel | `no-Ignore` |
| 7 | `AudSpect.aex` | 220,624 | `24.6.1` | `ADBE AudSpect` | Audio Spectrum | Generate | `no-Ignore` |
| 8 | `AudWave.aex` | 171,984 | `24.6.1` | `ADBE AudWave` | Audio Waveform | Generate | `no-Ignore` |
| 9 | `Aud_BT.aex` | 48,080 | `24.6.1.2` | `ADBE Aud BT` | Bass & Treble | Audio | `no-Ignore` |
| 10 | `Aud_Delay.aex` | 49,616 | `24.6.1.2` | `ADBE Aud Delay` | Delay | Audio | `no-Ignore` |
| 11 | `Aud_Flange.aex` | 51,152 | `24.6.1.2` | `ADBE Aud_Flange` | Flange & Chorus | Audio | `no-Ignore` |
| 12 | `Aud_HiLo.aex` | 51,664 | `24.6.1.2` | `ADBE Aud HiLo` | High-Low Pass | Audio | `no-Ignore` |
| 13 | `Aud_Mixer.aex` | 39,376 | `24.6.1.2` | `ADBE Aud Stereo Mixer` | Stereo Mixer | Audio | `no-Ignore` |
| 14 | `Aud_Modulator.aex` | 44,496 | `24.6.1.2` | `ADBE Aud Modulator` | Modulator | Audio | `no-Ignore` |
| 15 | `Aud_ParamEQ.aex` | 72,144 | `24.6.1.2` | `ADBE Param EQ` | Parametric EQ | Audio | `no-Ignore` |
| 16 | `Aud_Reverb.aex` | 60,880 | `24.6.1.2` | `ADBE Aud Reverb` | Reverb | Audio | `no-Ignore` |
| 17 | `Aud_Reverse.aex` | 37,840 | `24.6.1.2` | `ADBE Aud Reverse` | Backwards | Audio | `no-Ignore` |
| 18 | `Aud_Tone.aex` | 55,760 | `24.6.1.2` | `ADBE Aud Tone` | Tone | Audio | `no-Ignore` |
| 19 | `AutoColor.aex` | 233,936 | `24.6.1` | `ADBE AutoColor` | Auto Color | Color Correction | `no-Ignore` |
| 20 | `AutoContrast.aex` | 233,936 | `24.6.1` | `ADBE AutoContrast` | Auto Contrast | Color Correction | `no-Ignore` |
| 21 | `AutoLevels.aex` | 233,424 | `24.6.1` | `ADBE AutoLevels` | Auto Levels | Color Correction | `no-Ignore` |
| 22 | `Aux_Channel_Extract.aex` | 61,392 | `24.6.1` | `ADBE AUX CHANNEL EXTRACT` | 3D Channel Extract | 3D Channel | `no-Ignore` |
| 23 | `B-C.aex` | 36,816 | `24.6.1.2` | `ADBE Brightness & Contrast` | Brightness & Contrast | Color Correction | `no-Ignore` |
| 24 | `Basic_3D.aex` | 62,928 | `24.6.1` | `ADBE Basic 3D` | Basic 3D | Perspective | `no-Ignore` |
| 25 | `Basic_Text.aex` | 578,512 | `24.6.1` | `ADBE Basic Text2` | Basic Text | Text | `no-Ignore` |
| 26 | `Beam.aex` | 155,600 | `24.6.1` | `ADBE Laser` | Beam | Generate | `no-Ignore` |
| 27 | `Bevel_Alpha.aex` | 48,080 | `24.6.1` | `ADBE Bevel Alpha` | Bevel Alpha | Perspective | `Ignore=1` (`AELibraryPlugins`) |
| 28 | `Bevel_Edges.aex` | 39,376 | `24.6.1.2` | `ADBE Bevel Edges` | Bevel Edges | Perspective | `no-Ignore` |
| 29 | `BezWarp_New.aex` | 149,456 | `24.6.1` | `ADBE BEZMESH` | Bezier Warp | Distort | `no-Ignore` |
| 30 | `Bilateral.aex` | 660,432 | `24.6.1` | `ADBE Bilateral` | Bilateral Blur | Blur & Sharpen | `Ignore=0` (`AE.ADBE Bilateral`) |
| 31 | `Blend.aex` | 40,400 | `24.6.1.2` | `ADBE Blend` | Blend | Channel | `no-Ignore` |
| 32 | `Block_Dissolve.aex` | 157,136 | `24.6.1` | `ADBE Block Dissolve` | Block Dissolve | Transition | `no-Ignore` |
| 33 | `Box_Blur.aex` | 163,280 | `24.6.1` | `ADBE Box Blur2`, `ADBE Box Blur` | Fast Box Blur; Box Blur | Blur & Sharpen | `no-Ignore` |
| 34 | `Broadcast_Colors.aex` | 40,912 | `24.6.1.2` | `ADBE Broadcast Colors` | Broadcast Colors | Color Correction | `no-Ignore` |
| 35 | `Brush_Strokes.aex` | 41,936 | `24.6.1.2` | `ADBE Brush Strokes` | Brush Strokes | Stylize | `Ignore=1` (`AELibraryPlugins`) |
| 36 | `Bulge.aex` | 59,856 | `24.6.1.2` | `ADBE Bulge` | Bulge | Distort | `no-Ignore` |
| 37 | `Calculations.aex` | 41,424 | `24.6.1.2` | `ADBE Calculations` | Calculations | Channel | `no-Ignore` |
| 38 | `CannedWarp.aex` | 176,592 | `24.6.1` | `ADBE WRPMESH` | Warp | Distort | `no-Ignore` |
| 39 | `Card Dance.aex` | 222,672 | `24.6.1` | `APC CardDanceCam` | Card Dance | Simulation | `no-Ignore` |
| 40 | `Card Wipe.aex` | 221,648 | `24.6.1` | `APC CardWipeCam` | Card Wipe | Transition | `no-Ignore` |
| 41 | `Cartoon.aex` | 92,624 | `24.6.1` | `ADBE VidAbs`, `ADBE Cartoonify` | Video Abstraction; Cartoon | Debug, Stylize | `no-Ignore` |
| 42 | `Caustics.aex` | 236,496 | `24.6.1` | `APC Caustics` | Caustics | Simulation | `no-Ignore` |
| 43 | `CellPattern.aex` | 62,928 | `24.6.1` | `ADBE Cell Pattern` | Cell Pattern | Generate | `no-Ignore` |
| 44 | `ChangeToColor.aex` | 51,664 | `24.6.1` | `ADBE Change To Color` | Change to Color | Color Correction | `no-Ignore` |
| 45 | `Change_Color.aex` | 127,952 | `24.6.1` | `ADBE Change Color` | Change Color | Color Correction | `no-Ignore` |
| 46 | `ChannelCombiner.aex` | 186,832 | `24.6.1` | `ADBE Channel Combiner` | Channel Combiner | Channel | `no-Ignore` |
| 47 | `Channel_Blur.aex` | 50,640 | `24.6.1` | `ADBE Channel Blur` | Channel Blur | Blur & Sharpen | `no-Ignore` |
| 48 | `Channel_Mixer.aex` | 50,640 | `24.6.1` | `ADBE CHANNEL MIXER` | Channel Mixer | Color Correction | `no-Ignore` |
| 49 | `Checkerboard.aex` | 43,984 | `24.6.1` | `ADBE Checkerboard` | Checkerboard | Generate | `no-Ignore` |
| 50 | `CineonEffect.aex` | 62,928 | `24.6.1.2` | `ADBE Cineon Converter`, `ADBE Cineon Converter2` | Cineon Converter | Utility | `no-Ignore` |
| 51 | `Circle.aex` | 45,008 | `24.6.1` | `ADBE Circle` | Circle | Generate | `no-Ignore` |
| 52 | `ColorLink.aex` | 45,008 | `24.6.1` | `ADBE Color Link` | Color Link | Color Correction | `no-Ignore` |
| 53 | `Color_Balance.aex` | 37,328 | `24.6.1.2` | `ADBE Color Balance` | Color Balance | Color Correction | `no-Ignore` |
| 54 | `Color_Balance_2.aex` | 49,616 | `24.6.1` | `ADBE Color Balance 2` | Color Balance | Color Correction | `no-Ignore` |
| 55 | `Color_Diff.aex` | 103,376 | `24.6.1` | `ADBE Color Difference Key` | Color Difference Key | Keying | `no-Ignore` |
| 56 | `Color_Emboss.aex` | 152,528 | `24.6.1` | `ADBE Color Emboss` | Color Emboss | Stylize | `no-Ignore` |
| 57 | `Color_HLS.aex` | 115,664 | `24.6.1` | `ADBE Color Balance (HLS)` | Color Balance (HLS) | Color Correction | `no-Ignore` |
| 58 | `Color_Key.aex` | 44,496 | `24.6.1` | `ADBE Color Key` | Color Key | Keying | `no-Ignore` |
| 59 | `Color_Range.aex` | 99,792 | `24.6.1` | `ADBE Color Range` | Color Range | Keying | `no-Ignore` |
| 60 | `Colorama.aex` | 156,112 | `24.6.1.2` | `APC Colorama` | Colorama | Color Correction | `no-Ignore` |
| 61 | `ColorsQuad.aex` | 157,648 | `24.6.1` | `ADBE 4ColorGradient` | 4-Color Gradient | Generate | `no-Ignore` |
| 62 | `Compound_Arith.aex` | 42,448 | `24.6.1.2` | `ADBE Compound Arithmetic` | Compound Arithmetic | Channel | `no-Ignore` |
| 63 | `Compound_Blur.aex` | 55,760 | `24.6.1` | `ADBE Compound Blur` | Compound Blur | Blur & Sharpen | `no-Ignore` |
| 64 | `Corner_Pin.aex` | 148,432 | `24.6.1` | `ADBE Corner Pin` | Corner Pin | Distort | `no-Ignore` |
| 65 | `Cryptomatte.aex` | 139,728 | `2.0` | `Cryptomatte` | Cryptomatte | 3D Channel | `Ignore=1` |
| 66 | `Curves.aex` | 978,384 | `24.6.1` | `ADBE CurvesCustom` | Curves | Color Correction | `no-Ignore` |
| 67 | `Deblur.aex` | 298,448 | `24.6.1` | `ADBE CameraShakeDeblur` | Camera-Shake Deblur | Blur & Sharpen | `no-Ignore` |
| 68 | `Deflicker.aex` | 58,832 | `24.6.1` | `ADBE Deflicker` | Color Stabilizer | Color Correction | `no-Ignore` |
| 69 | `Depth_Field.aex` | 52,176 | `24.6.1.2` | `ADBE DEPTH FIELD` | Depth of Field | 3D Channel | `no-Ignore` |
| 70 | `Depth_Matte.aex` | 47,568 | `24.6.1.2` | `ADBE DEPTH MATTE` | Depth Matte | 3D Channel | `no-Ignore` |
| 71 | `Difference.aex` | 41,936 | `24.6.1.2` | `ADBE Difference Matte2` | Difference Matte | Keying | `no-Ignore` |
| 72 | `Difference2.aex` | 40,912 | `24.6.1` | `ADBE Difference` | Time Difference | Time | `no-Ignore` |
| 73 | `DirectionalBlur.aex` | 137,168 | `24.6.1` | `ADBE Directional Motion Blur`, `ADBE Motion Blur` | Directional Blur | Blur & Sharpen | `Ignore=0` (`AE.ADBE Motion Blur`) |
| 74 | `Displacement.aex` | 60,880 | `24.6.1` | `ADBE Displacement Map` | Displacement Map | Distort | `no-Ignore` |
| 75 | `Drop_Shadow.aex` | 135,120 | `24.6.1` | `ADBE Drop Shadow` | Drop Shadow | Perspective | `no-Ignore` |
| 76 | `Dust.aex` | 97,744 | `24.6.1.2` | `ADBE Dust & Scratches` | Dust & Scratches | Noise & Grain | `no-Ignore` |
| 77 | `EXtractoR.aex` | 100,304 | `-` | `EXtractoR` | EXtractoR | 3D Channel | `Ignore=1` |
| 78 | `Echo.aex` | 52,688 | `24.6.1` | `ADBE Echo` | Echo | Time | `no-Ignore` |
| 79 | `Ellipse.aex` | 148,432 | `24.6.1` | `ADBE ELLIPSE` | Ellipse | Generate | `no-Ignore` |
| 80 | `Emboss.aex` | 48,080 | `24.6.1` | `ADBE Emboss` | Emboss | Stylize | `no-Ignore` |
| 81 | `Equalize.aex` | 38,864 | `24.6.1.2` | `ADBE Equalize` | Equalize | Color Correction | `no-Ignore` |
| 82 | `Exposure.aex` | 138,192 | `24.6.1` | `ADBE Compander`, `ADBE Exposure2`, `ADBE Exposure` | HDR Compander; Exposure | Color Correction, Utility | `no-Ignore` |
| 83 | `ExpressionControls.aex` | 46,032 | `24.6.1` | `ADBE Checkbox Control`, `ADBE Slider Control`, `ADBE Layer Control`, `ADBE Color Control`, `ADBE Point3D Control`, `ADBE Point Control`, `ADBE Angle Control`, `ADBE Dropdown Control` | Checkbox Control; Slider Control; Layer Control; Color Control; 3D Point Control; Point Control; Angle Control; Dropdown Menu Control | Expression Controls | `no-Ignore` |
| 84 | `Extract.aex` | 80,336 | `24.6.1` | `ADBE Extract` | Extract | Keying | `no-Ignore` |
| 85 | `EyedropperFill.aex` | 40,912 | `24.6.1` | `ADBE Eyedropper Fill` | Eyedropper Fill | Generate | `no-Ignore` |
| 86 | `Fast_Blur.aex` | 109,520 | `24.6.1` | `ADBE Fast Blur`, `ADBE Reduce Interlace Flicker` | Fast Blur (Legacy); Reduce Interlace Flicker | Blur & Sharpen | `no-Ignore` |
| 87 | `Fill.aex` | 134,096 | `24.6.1` | `ADBE Fill` | Fill | Generate | `no-Ignore` |
| 88 | `Find_Edges.aex` | 43,984 | `24.6.1` | `ADBE Find Edges` | Find Edges | Stylize | `no-Ignore` |
| 89 | `Foam.aex` | 472,016 | `24.6.1` | `APC Foam` | Foam | Simulation | `no-Ignore` |
| 90 | `Fog_3d.aex` | 54,736 | `24.6.1` | `ADBE FOG_3D` | Fog 3D | 3D Channel | `no-Ignore` |
| 91 | `Fractal.aex` | 72,144 | `24.6.1` | `ADBE Fractal` | Fractal | Generate | `no-Ignore` |
| 92 | `FractalNoise.aex` | 309,200 | `24.6.1` | `ADBE Fractal Noise` | Fractal Noise | Noise & Grain | `Ignore=0` (`AE.ADBE Fractal Noise`) |
| 93 | `Gaussian_Blur.aex` | 45,520 | `24.6.1` | `ADBE Gaussian Blur` | Gaussian Blur (Legacy) | Blur & Sharpen | `no-Ignore` |
| 94 | `Gaussian_Blur_MC.aex` | 84,944 | `24.6.1` | `ADBE Gaussian Blur 2` | Gaussian Blur | Blur & Sharpen | `no-Ignore` |
| 95 | `Glow.aex` | 79,824 | `24.6.1` | `ADBE Glo2` | Glow | Stylize | `Ignore=1` |
| 96 | `Gpg.aex` | 40,400 | `24.6.1` | `ADBE Gamma/Pedestal/Gain2` | Gamma/Pedestal/Gain | Color Correction | `no-Ignore` |
| 97 | `Gradient_Wipe.aex` | 120,784 | `24.6.1` | `ADBE Gradient Wipe` | Gradient Wipe | Transition | `no-Ignore` |
| 98 | `Grid.aex` | 45,008 | `24.6.1` | `ADBE Grid` | Grid | Generate | `no-Ignore` |
| 99 | `Grow_Bounds.aex` | 35,280 | `24.6.1.2` | `ADBE GROW BOUNDS` | Grow Bounds | Utility | `no-Ignore` |
| 100 | `Hue_Sat.aex` | 94,672 | `24.6.1.2` | `ADBE HUE SATURATION` | Hue/Saturation | Color Correction | `no-Ignore` |
| 101 | `ID_Matte.aex` | 51,664 | `24.6.1` | `ADBE ID MATTE` | ID Matte | 3D Channel | `no-Ignore` |
| 102 | `IDentifier.aex` | 63,952 | `-` | `IDentifier` | IDentifier | 3D Channel | `Ignore=1` |
| 103 | `Inner-Outer-Key.aex` | 89,040 | `24.6.1` | `ADBE ATG Extract` | Inner/Outer Key | Keying | `no-Ignore` |
| 104 | `Invert.aex` | 57,296 | `24.6.1` | `ADBE Invert` | Invert | Channel | `no-Ignore` |
| 105 | `Iris_Wipe.aex` | 53,200 | `24.6.1` | `ADBE IRIS_WIPE` | Iris Wipe | Transition | `no-Ignore` |
| 106 | `KeyCleaner.aex` | 828,368 | `24.6.1` | `ADBE KeyCleaner` | Key Cleaner | Keying | `no-Ignore` |
| 107 | `Leave_Color.aex` | 38,864 | `24.6.1.2` | `ADBE Leave Color` | Leave Color | Color Correction | `no-Ignore` |
| 108 | `Lens_Flare.aex` | 71,632 | `24.6.1.2` | `ADBE Lens Flare` | Lens Flare | Generate | `no-Ignore` |
| 109 | `Levels2.aex` | 319,952 | `24.6.1` | `ADBE Easy Levels`, `ADBE Easy Levels2`, `ADBE Pro Levels2`, `ADBE Pro Levels` | Levels; Levels (Individual Controls) | Color Correction | `Ignore=0` (`AE.ADBE Easy Levels`) |
| 110 | `Lightning.aex` | 61,392 | `24.6.1.2` | `ADBE Lightning` | Lightning | Generate | `no-Ignore` |
| 111 | `Lightning2.aex` | 59,344 | `24.6.1` | `ADBE Lightning 2` | Advanced Lightning | Generate | `no-Ignore` |
| 112 | `Linear_CK.aex` | 104,400 | `24.6.1` | `ADBE Linear Color Key2` | Linear Color Key | Keying | `no-Ignore` |
| 113 | `Linear_Wipe.aex` | 194,512 | `24.6.1` | `ADBE Linear Wipe` | Linear Wipe | Transition | `no-Ignore` |
| 114 | `Liquify.aex` | 301,008 | `24.6.1` | `ADBE LIQUIFY` | Liquify | Distort | `no-Ignore` |
| 115 | `Luma_Key.aex` | 45,008 | `24.6.1` | `ADBE Luma Key` | Luma Key | Keying | `no-Ignore` |
| 116 | `Lumetri.aex` | 5,169,616 | `24.6.1` | `ADBE Lumetri` | Lumetri Color | Color Correction | `Ignore=0` (`AE.ADBE Lumetri`) |
| 117 | `Magnify.aex` | 160,720 | `24.6.1` | `ADBE Magnify` | Magnify | Distort | `no-Ignore` |
| 118 | `MatchGrain.aex` | 301,008 | `24.6.1` | `VISINF Grain Duplication` | Match Grain | Noise & Grain | `no-Ignore` |
| 119 | `Matte_Choker.aex` | 43,472 | `24.6.1.2` | `ADBE Matte Choker` | Matte Choker | Matte | `no-Ignore` |
| 120 | `Median.aex` | 69,584 | `24.6.1` | `ADBE Median` | Median (Legacy) | Noise & Grain | `no-Ignore` |
| 121 | `Minimax.aex` | 190,416 | `24.6.1` | `ADBE Minimax` | Minimax | Channel | `no-Ignore` |
| 122 | `Mirror.aex` | 106,960 | `24.6.1` | `ADBE Mirror` | Mirror | Distort | `no-Ignore` |
| 123 | `Mosaic.aex` | 39,888 | `24.6.1.2` | `ADBE Mosaic` | Mosaic | Stylize | `Ignore=1` |
| 124 | `MshWrp_New.aex` | 182,736 | `24.6.1` | `ADBE MESH WARP` | Mesh Warp | Distort | `no-Ignore` |
| 125 | `Noise.aex` | 173,008 | `24.6.1` | `ADBE Noise2`, `ADBE Noise` | Noise | Noise & Grain | `no-Ignore` |
| 126 | `NoiseAlpha.aex` | 49,616 | `24.6.1` | `ADBE Noise Alpha2`, `ADBE Noise Alpha` | Noise Alpha | Noise & Grain | `no-Ignore` |
| 127 | `NoiseHLS.aex` | 60,368 | `24.6.1` | `ADBE Noise HLS`, `ADBE Noise HLS2` | Noise HLS | Noise & Grain | `no-Ignore` |
| 128 | `NoiseHLSAuto.aex` | 60,880 | `24.6.1` | `ADBE Noise HLS Auto2`, `ADBE Noise HLS Auto` | Noise HLS Auto | Noise & Grain | `no-Ignore` |
| 129 | `Numbers.aex` | 580,560 | `24.6.1` | `ADBE Numbers2` | Numbers | Text | `no-Ignore` |
| 130 | `OCIOCDLTransform.aex` | 231,376 | `24.6.1` | `ADBE OCIO CDL Transform` | OCIO CDL Transform | Color Correction | `no-Ignore` |
| 131 | `OCIOColorSpaceTransform.aex` | 290,256 | `24.6.1` | `ADBE OCIO Color Space Transform` | OCIO Color Space Transform | Color Correction | `no-Ignore` |
| 132 | `OCIODisplayTransform.aex` | 298,960 | `24.6.1` | `ADBE OCIO Display Transform` | OCIO Display Transform | Color Correction | `no-Ignore` |
| 133 | `OCIOFileTransform.aex` | 222,672 | `24.6.1` | `ADBE OCIO FILE Transform` | OCIO File Transform | Color Correction | `no-Ignore` |
| 134 | `OCIOLookTransform.aex` | 297,936 | `24.6.1` | `ADBE OCIO Look Transform` | OCIO Look Transform | Color Correction | `no-Ignore` |
| 135 | `Offset.aex` | 44,496 | `24.6.1` | `ADBE Offset` | Offset | Distort | `no-Ignore` |
| 136 | `OpticsComp.aex` | 62,416 | `24.6.1` | `ADBE Optics Compensation` | Optics Compensation | Distort | `no-Ignore` |
| 137 | `PSL_Adjustments.aex` | 754,640 | `24.6.1` | `ADBE PhotoFilterPS`, `ADBE SelectiveColor`, `ADBE Vibrance`, `ADBE Brightness & Contrast 2`, `ADBE PS Median`, `ADBE Black&White` | Photo Filter; Selective Color; Vibrance; Brightness & Contrast; Median; Black & White | Color Correction, Noise & Grain | `no-Ignore` |
| 138 | `PSL_Bevel_Emboss.aex` | 77,776 | `24.6.1.2` | `ADBE PSL Bevel Emboss` | Photoshop Bevel And Emboss | Photoshop Layer Effects | `no-Ignore` |
| 139 | `PSL_Drop_Shadow.aex` | 78,288 | `24.6.1.2` | `ADBE PSL Drop Shadow` | Photoshop Drop Shadow | Photoshop Layer Effects | `no-Ignore` |
| 140 | `PSL_Inner_Glow.aex` | 77,776 | `24.6.1.2` | `ADBE PSL Inner Glow` | Photoshop Inner Glow | Photoshop Layer Effects | `no-Ignore` |
| 141 | `PSL_Inner_Shadow.aex` | 78,288 | `24.6.1.2` | `ADBE PSL Inner Shadow` | Photoshop Inner Shadow | Photoshop Layer Effects | `no-Ignore` |
| 142 | `PSL_Outer_Glow.aex` | 77,776 | `24.6.1.2` | `ADBE PSL Outer Glow` | Photoshop Outer Glow | Photoshop Layer Effects | `no-Ignore` |
| 143 | `PSL_Solid_Fill.aex` | 37,328 | `24.6.1.2` | `ADBE PSL Solid Fill` | Photoshop Solid Fill | Photoshop Layer Effects | `no-Ignore` |
| 144 | `PS_Arb_Map.aex` | 48,592 | `24.6.1` | `ADBE PS Arbitrary Map` | PS Arbitrary Map | Color Correction | `no-Ignore` |
| 145 | `PaintBucket.aex` | 54,224 | `24.6.1` | `ADBE Paint Bucket` | Paint Bucket | Generate | `no-Ignore` |
| 146 | `Particle_Playground.aex` | 842,192 | `24.6.1` | `ADBE Playgnd` | Particle Playground | Simulation | `no-Ignore` *(67 token atribut internal `ADBE *`)* |
| 147 | `Path_Text.aex` | 632,784 | `24.6.1` | `ADBE Path Text` | Path Text | Text | `no-Ignore` |
| 148 | `Photo Filter.aex` | 46,544 | `24.6.1` | `ADBE Photo Filter` | Photo Filter | Color Correction | `no-Ignore` |
| 149 | `Polar.aex` | 50,128 | `24.6.1.2` | `ADBE Polar Coordinates` | Polar Coordinates | Distort | `no-Ignore` |
| 150 | `Posterize.aex` | 50,640 | `24.6.1` | `ADBE Posterize` | Posterize | Stylize | `no-Ignore` |
| 151 | `Posterize_Time.aex` | 117,200 | `24.6.1` | `ADBE Posterize Time` | Posterize Time | Time | `no-Ignore` |
| 152 | `ProfileToProfile.aex` | 567,248 | `24.6.1` | `ADBE ProfileToProfile`, `ADBE HDR ToneMap` | Color Profile Converter; HDR Highlight Compression | Utility | `no-Ignore` |
| 153 | `RadialShadow.aex` | 45,008 | `24.6.1` | `ADBE Radial Shadow` | Radial Shadow | Perspective | `no-Ignore` |
| 154 | `Radial_Blur.aex` | 72,656 | `24.6.1` | `ADBE Radial Blur` | Radial Blur | Blur & Sharpen | `no-Ignore` |
| 155 | `Radial_Wipe.aex` | 130,000 | `24.6.1` | `ADBE Radial Wipe` | Radial Wipe | Transition | `no-Ignore` |
| 156 | `Radio_Waves.aex` | 180,688 | `24.6.1` | `APC Radio Waves` | Radio Waves | Generate | `no-Ignore` |
| 157 | `Ramp.aex` | 134,096 | `24.6.1` | `ADBE Ramp` | Gradient Ramp | Generate | `no-Ignore` |
| 158 | `RemoveGrain.aex` | 297,424 | `24.6.1` | `VISINF Grain Removal` | Remove Grain | Noise & Grain | `no-Ignore` |
| 159 | `Reshape_New.aex` | 91,088 | `24.6.1` | `ADBE RESHAPE` | Reshape | Distort | `no-Ignore` |
| 160 | `Ripple.aex` | 56,272 | `24.6.1` | `ADBE Ripple` | Ripple | Distort | `no-Ignore` |
| 161 | `RollingShutter.aex` | 1,092,560 | `24.6.1` | `ADBE OFMotionBlur`, `ADBE Rolling Shutter`, `ADBE Timewarp` | Pixel Motion Blur; Rolling Shutter Repair; Timewarp | Distort, Time | `no-Ignore` |
| 162 | `RoughenEdges.aex` | 232,400 | `24.6.1` | `ADBE Roughen Edges` | Roughen Edges | Stylize | `no-Ignore` |
| 163 | `Scatter.aex` | 47,568 | `24.6.1.2` | `ADBE Scatter` | Scatter | Stylize | `no-Ignore` |
| 164 | `Scribble.aex` | 781,776 | `24.6.1` | `ADBE Scribble Fill` | Scribble | Generate | `no-Ignore` |
| 165 | `Set_Channels.aex` | 129,488 | `24.6.1` | `ADBE Set Channels` | Set Channels | Channel | `no-Ignore` |
| 166 | `Set_Matte.aex` | 133,072 | `24.6.1` | `ADBE Set Matte3`, `ADBE Set Matte2` | Set Matte | Channel | `no-Ignore` |
| 167 | `ShadowHighlight.aex` | 231,376 | `24.6.1` | `ADBE ShadowHighlight` | Shadow/Highlight | Color Correction | `no-Ignore` |
| 168 | `ShapeBlur.aex` | 75,728 | `24.6.1` | `ADBE Camera Lens Blur` | Camera Lens Blur | Blur & Sharpen | `no-Ignore` |
| 169 | `Sharpen.aex` | 41,424 | `24.6.1` | `ADBE Sharpen` | Sharpen | Blur & Sharpen | `no-Ignore` |
| 170 | `Shatter.aex` | 366,032 | `24.6.1` | `APC Shatter` | Shatter | Simulation | `no-Ignore` |
| 171 | `Shift_Channels.aex` | 126,416 | `24.6.1` | `ADBE Shift Channels` | Shift Channels | Channel | `no-Ignore` |
| 172 | `Simple_Choker.aex` | 55,760 | `24.6.1` | `ADBE Simple Choker` | Simple Choker | Matte | `no-Ignore` |
| 173 | `SmartBlur.aex` | 52,688 | `24.6.1` | `ADBE Smart Blur` | Smart Blur | Blur & Sharpen | `no-Ignore` |
| 174 | `Smear_New.aex` | 67,536 | `24.6.1` | `ADBE SCHMEAR` | Smear | Distort | `no-Ignore` |
| 175 | `SolidComposite.aex` | 47,056 | `24.6.1` | `ADBE Solid Composite` | Solid Composite | Channel | `no-Ignore` |
| 176 | `Spherize.aex` | 108,496 | `24.6.1` | `ADBE Spherize` | Spherize | Distort | `no-Ignore` |
| 177 | `Spill.aex` | 49,104 | `24.6.1.2` | `ADBE Spill Suppressor` | Spill Suppressor | Keying | `no-Ignore` |
| 178 | `Spill2.aex` | 504,272 | `24.6.1` | `ADBE Spill2` | Advanced Spill Suppressor | Keying | `no-Ignore` |
| 179 | `Stabilizer.aex` | 1,038,800 | `24.6.1` | `ADBE SubspaceStabilizer` | Warp Stabilizer | Distort | `no-Ignore` |
| 180 | `Strobe_Light.aex` | 145,872 | `24.6.1` | `ADBE Strobe` | Strobe Light | Stylize | `no-Ignore` |
| 181 | `Stroke.aex` | 54,736 | `24.6.1` | `ADBE Stroke` | Stroke | Generate | `no-Ignore` |
| 182 | `Texturize.aex` | 39,376 | `24.6.1.2` | `ADBE Texturize` | Texturize | Stylize | `no-Ignore` |
| 183 | `Three_Way_Color_Corrector.aex` | 120,272 | `24.6.1` | `ADBE Three-Way Color Corrector` | Three-Way Color Corrector | Color Correction | `no-Ignore` |
| 184 | `Threshold.aex` | 50,640 | `24.6.1` | `ADBE Threshold`, `ADBE Threshold2` | Threshold | Stylize | `Ignore=1` (`AELibraryPlugins`) |
| 185 | `Tile.aex` | 54,736 | `24.6.1` | `ADBE Tile` | Motion Tile | Stylize | `no-Ignore` |
| 186 | `Time_Displace.aex` | 47,056 | `24.6.1` | `ADBE Time Displacement` | Time Displacement | Time | `no-Ignore` |
| 187 | `Timecode.aex` | 521,680 | `24.6.1` | `ADBE Timecode` | Timecode | Text | `no-Ignore` |
| 188 | `Tint.aex` | 133,072 | `24.6.1` | `ADBE Tint` | Tint | Color Correction | `Ignore=1` |
| 189 | `Transform.aex` | 252,880 | `24.6.1` | `ADBE Geometry`, `ADBE Geometry2` | Transform | Distort, Transform | `Ignore=0` (`AE.ADBE Geometry`) |
| 190 | `Tritone.aex` | 118,736 | `24.6.1` | `ADBE Tritone` | Tritone | Color Correction | `no-Ignore` |
| 191 | `TurbulentDisplace.aex` | 103,888 | `24.6.1` | `ADBE Turbulent Displace` | Turbulent Displace | Distort | `no-Ignore` |
| 192 | `TurbulentNoise.aex` | 99,792 | `24.6.1` | `ADBE AIF Perlin Noise 3D` | Turbulent Noise | Noise & Grain | `no-Ignore` |
| 193 | `Twirl.aex` | 202,704 | `24.6.1` | `ADBE Twirl` | Twirl | Distort | `no-Ignore` |
| 194 | `Unmultiply.aex` | 46,544 | `24.6.1` | `ADBE Remove Color Matting` | Remove Color Matting | Channel | `no-Ignore` |
| 195 | `Unsharp_Mask.aex` | 170,448 | `24.6.1` | `ADBE Unsharp Mask2`, `ADBE Unsharp Mask` | Unsharp Mask | Blur & Sharpen | `no-Ignore` |
| 196 | `Upscale.aex` | 208,848 | `24.6.1` | `ADBE Upscale` | Detail-preserving Upscale | Distort | `no-Ignore` |
| 197 | `VRChromaticAberration.aex` | 693,712 | `24.6.1` | `Mettle SkyBox Chromatic Aberrations` | VR Chromatic Aberrations | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Chromatic Aberrations`) |
| 198 | `VRColorGradient.aex` | 698,320 | `24.6.1` | `Mettle SkyBox Color Gradients` | VR Color Gradients | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Color Gradients`) |
| 199 | `VRConverter.aex` | 706,512 | `24.6.1` | `Mettle SkyBox Converter` | VR Converter | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Converter`) |
| 200 | `VRDenoise.aex` | 691,664 | `24.6.1` | `Mettle SkyBox Denoise` | VR De-Noise | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Denoise`) |
| 201 | `VRDigitalGlitch.aex` | 716,240 | `24.6.1` | `Mettle SkyBox Digital Glitch` | VR Digital Glitch | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Digital Glitch`) |
| 202 | `VRFractalNoise.aex` | 700,880 | `24.6.1` | `Mettle SkyBox Fractal Noise` | VR Fractal Noise | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Fractal Noise`) |
| 203 | `VRGaussianBlur.aex` | 697,808 | `24.6.1` | `Mettle SkyBox Blur` | VR Blur | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Blur`) |
| 204 | `VRGlow.aex` | 706,000 | `24.6.1` | `Mettle SkyBox Glow` | VR Glow | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Glow`) |
| 205 | `VRPlaneToSphere.aex` | 703,440 | `24.6.1` | `Mettle SkyBox Project 2D` | VR Plane to Sphere | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Project 2D`) |
| 206 | `VRRotateSphere.aex` | 693,712 | `24.6.1` | `Mettle SkyBox Rotate Sphere` | VR Rotate Sphere | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Rotate Sphere`) |
| 207 | `VRSharpen.aex` | 691,152 | `24.6.1` | `Mettle SkyBox Sharpen` | VR Sharpen | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Sharpen`) |
| 208 | `VRSphereToPlane.aex` | 735,184 | `24.6.1` | `Mettle SkyBox Viewer` | VR Sphere To Plane | Immersive Video | `Ignore=0` (`AE.Mettle SkyBox Viewer`) |
| 209 | `VectorPaint.aex` | 121,296 | `24.6.1` | `ADBE Vector Paint` | Vector Paint | Paint | `no-Ignore` |
| 210 | `Vegas.aex` | 163,280 | `24.6.1.2` | `APC Vegas` | Vegas | Generate | `no-Ignore` |
| 211 | `Venetian_Blinds.aex` | 173,520 | `24.6.1` | `ADBE Venetian Blinds` | Venetian Blinds | Transition | `no-Ignore` |
| 212 | `VideoLimiter.aex` | 159,184 | `24.6.1` | `ADBE DigitalVideoLimiter` | Video Limiter | Color Correction | `Ignore=0` (`AE.ADBE DigitalVideoLimiter`) |
| 213 | `Wave World.aex` | 192,464 | `24.6.1` | `APC Wave World` | Wave World | Simulation | `no-Ignore` |
| 214 | `Wave_Warp.aex` | 182,224 | `24.6.1.2` | `ADBE Wave Warp` | Wave Warp | Distort | `no-Ignore` |
| 215 | `Write_on.aex` | 49,616 | `24.6.1.2` | `ADBE Write-on` | Write-on | Generate | `no-Ignore` |

### 2.2 Seluruh 76 Efek `Effects\CycoreFXHD\` (65 `CC *` + 11 `CS *`)

Lokasi: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\Effects\CycoreFXHD\`.
Seluruh 76 berkas terverifikasi melalui resource PE `PIPL` (`16000`): **65** memakai awalan match name `CC *` dan **11** memakai awalan `CS *` (`CS BlockLoad`, `CS Color Neutralizer`, `CS Composite`, `CS CrossBlur`, `CS HexTile`, `CS Kernel`, `CS LineSweep`, `CSRainfall`, `CSSnowfall`, `CS Threads`, `CS Vignette`). Pada `PluginCache\en_US`, entri tingkat atas memiliki `Ignore=1` dan `75` di antaranya ter-cache pada `AELibraryPlugins\AfterEffects Legacy Video Filter.0`.

| # | Berkas `.aex` | Ukuran (B) | Match Name (`eMNA`) | Display Name (`name`) | Kategori (`catg`) | `eVER` |
|---:|---|---:|---|---|---|---|
| 1 | `CycoreFXHD\BallAction.aex` | 84,432 | `CC Ball Action` | CC Ball Action | Simulation | `2.4.0` |
| 2 | `CycoreFXHD\BendIt.aex` | 43,984 | `CC Bend It` | CC Bend It | Distort | `1.6.0` |
| 3 | `CycoreFXHD\Bender.aex` | 50,640 | `CC Bender` | CC Bender | Distort | `1.6.0` |
| 4 | `CycoreFXHD\Blobbylize.aex` | 72,656 | `CC Blobbylize` | CC Blobbylize | Distort | `1.10.0` |
| 5 | `CycoreFXHD\BlockLoad.aex` | 46,032 | `CS BlockLoad` | CC Block Load | Stylize | `1.3.0` |
| 6 | `CycoreFXHD\Bubbles.aex` | 56,784 | `CC Bubbles` | CC Bubbles | Simulation | `2.5.0` |
| 7 | `CycoreFXHD\BurnFilm.aex` | 48,592 | `CC Burn Film` | CC Burn Film | Stylize | `1.8.0` |
| 8 | `CycoreFXHD\ColorNeutralizer.aex` | 61,392 | `CS Color Neutralizer` | CC Color Neutralizer | Color Correction | `1.3.0` |
| 9 | `CycoreFXHD\ColorOffset.aex` | 40,400 | `CC Color Offset` | CC Color Offset | Color Correction | `1.9.0` |
| 10 | `CycoreFXHD\Composite.aex` | 46,544 | `CS Composite` | CC Composite | Channel | `2.0.0` |
| 11 | `CycoreFXHD\CompositeObsolete.aex` | 40,912 | `CC Composite` | CC Composite (obsolete) | Channel | `1.10.0` |
| 12 | `CycoreFXHD\CrossBlur.aex` | 43,984 | `CS CrossBlur` | CC Cross Blur | Blur & Sharpen | `1.5.0` |
| 13 | `CycoreFXHD\Cylinder.aex` | 68,560 | `CC Cylinder` | CC Cylinder | Perspective | `1.10.0` |
| 14 | `CycoreFXHD\Drizzle.aex` | 77,264 | `CC Drizzle` | CC Drizzle | Simulation | `1.9.0` |
| 15 | `CycoreFXHD\Environment.aex` | 99,792 | `CC Environment` | CC Environment | Perspective | `1.6.0` |
| 16 | `CycoreFXHD\FloMotion.aex` | 49,104 | `CC Flo Motion` | CC Flo Motion | Distort | `1.10.0` |
| 17 | `CycoreFXHD\ForceMB.aex` | 46,544 | `CC Force Motion Blur` | CC Force Motion Blur | Time | `2.1.0` |
| 18 | `CycoreFXHD\Glass.aex` | 72,144 | `CC Glass` | CC Glass | Stylize | `1.9.0` |
| 19 | `CycoreFXHD\GlassWipe.aex` | 50,640 | `CC Glass Wipe` | CC Glass Wipe | Transition | `1.11.0` |
| 20 | `CycoreFXHD\GlueGun.aex` | 80,336 | `CC Glue Gun` | CC Glue Gun | Generate | `1.10.0` |
| 21 | `CycoreFXHD\GridWipe.aex` | 55,248 | `CC Grid Wipe` | CC Grid Wipe | Transition | `1.7.0` |
| 22 | `CycoreFXHD\Griddler.aex` | 50,640 | `CC Griddler` | CC Griddler | Distort | `2.3.0` |
| 23 | `CycoreFXHD\Hair.aex` | 60,368 | `CC Hair` | CC Hair | Simulation | `1.7.0` |
| 24 | `CycoreFXHD\HexTile.aex` | 505,296 | `CS HexTile` | CC HexTile | Stylize | `1.2.0` |
| 25 | `CycoreFXHD\ImageWipe.aex` | 50,640 | `CC Image Wipe` | CC Image Wipe | Transition | `1.8.0` |
| 26 | `CycoreFXHD\Jaws.aex` | 53,712 | `CC Jaws` | CC Jaws | Transition | `1.7.0` |
| 27 | `CycoreFXHD\Kaleida.aex` | 54,736 | `CC Kaleida` | CC Kaleida | Stylize | `1.10.0` |
| 28 | `CycoreFXHD\Kernel.aex` | 50,640 | `CS Kernel` | CC Kernel | Color Correction | `1.2.0` |
| 29 | `CycoreFXHD\Lens.aex` | 45,520 | `CC Lens` | CC Lens | Distort | `2.2.0` |
| 30 | `CycoreFXHD\LightBurst.aex` | 80,336 | `CC Light Burst 2.5` | CC Light Burst 2.5 | Generate | `3.6.0` |
| 31 | `CycoreFXHD\LightRays.aex` | 60,880 | `CC Light Rays` | CC Light Rays | Generate | `1.10.0` |
| 32 | `CycoreFXHD\LightSweep.aex` | 48,592 | `CC Light Sweep` | CC Light Sweep | Generate | `1.9.0` |
| 33 | `CycoreFXHD\LightWipe.aex` | 53,712 | `CC Light Wipe` | CC Light Wipe | Transition | `1.7.0` |
| 34 | `CycoreFXHD\LineSweep.aex` | 48,080 | `CS LineSweep` | CC Line Sweep | Transition | `1.2.0` |
| 35 | `CycoreFXHD\MrMercury.aex` | 99,280 | `CC Mr. Mercury` | CC Mr. Mercury | Simulation | `1.11.0` |
| 36 | `CycoreFXHD\MrSmoothie.aex` | 55,760 | `CC Mr. Smoothie` | CC Mr. Smoothie | Stylize | `1.6.0` |
| 37 | `CycoreFXHD\Overbrights.aex` | 51,664 | `CC Overbrights` | CC Overbrights | Utility | `1.3.0` |
| 38 | `CycoreFXHD\PW.aex` | 239,568 | `CC Particle World` | CC Particle World | Simulation | `1.14.0` |
| 39 | `CycoreFXHD\PageTurn.aex` | 61,904 | `CC Page Turn` | CC Page Turn | Distort | `2.4.0` |
| 40 | `CycoreFXHD\ParticleSystems.aex` | 75,216 | `CC PS Classic` | CC PS Classic (obsolete) | Simulation | `1.7.0` |
| 41 | `CycoreFXHD\ParticleSystemsII.aex` | 183,248 | `CC Particle Systems II` | CC Particle Systems II | Simulation | `2.2.0` |
| 42 | `CycoreFXHD\ParticleSystemsLE.aex` | 72,144 | `CC PS LE Classic` | CC PS LE Classic (obsolete) | Simulation | `1.7.0` |
| 43 | `CycoreFXHD\PixelPolly.aex` | 83,920 | `CC Pixel Polly` | CC Pixel Polly | Simulation | `1.11.0` |
| 44 | `CycoreFXHD\Plastic.aex` | 72,656 | `CC Plastic` | CC Plastic | Stylize | `1.5.0` |
| 45 | `CycoreFXHD\PowerPin.aex` | 130,512 | `CC Power Pin` | CC Power Pin | Distort | `1.12.0` |
| 46 | `CycoreFXHD\RadialBlur.aex` | 66,000 | `CC Radial Blur` | CC Radial Blur | Blur & Sharpen | `1.7.0` |
| 47 | `CycoreFXHD\RadialFastBlur.aex` | 48,080 | `CC Radial Fast Blur` | CC Radial Fast Blur | Blur & Sharpen | `1.7.0` |
| 48 | `CycoreFXHD\RadialScaleWipe.aex` | 43,984 | `CC Radial ScaleWipe` | CC Radial ScaleWipe | Transition | `1.10.0` |
| 49 | `CycoreFXHD\Rain.aex` | 45,008 | `CC Rain` | CC Rain (obsolete) | Simulation | `2.2.0` |
| 50 | `CycoreFXHD\Rainfall.aex` | 72,656 | `CSRainfall` | CC Rainfall | Simulation | `1.3.0` |
| 51 | `CycoreFXHD\RepeTile.aex` | 49,616 | `CC RepeTile` | CC RepeTile | Stylize | `1.10.0` |
| 52 | `CycoreFXHD\RipplePulse.aex` | 53,712 | `CC Ripple Pulse` | CC Ripple Pulse | Distort | `1.8.0` |
| 53 | `CycoreFXHD\ScaleWipe.aex` | 42,448 | `CC Scale Wipe` | CC Scale Wipe | Transition | `1.8.0` |
| 54 | `CycoreFXHD\Scatterize.aex` | 50,128 | `CC Scatterize` | CC Scatterize | Simulation | `1.10.0` |
| 55 | `CycoreFXHD\SimpleWireRemove.aex` | 52,176 | `CC Simple Wire Removal` | CC Simple Wire Removal | Keying | `1.10.0` |
| 56 | `CycoreFXHD\Slant.aex` | 45,520 | `CC Slant` | CC Slant | Distort | `2.2.0` |
| 57 | `CycoreFXHD\Smear.aex` | 49,616 | `CC Smear` | CC Smear | Distort | `1.10.0` |
| 58 | `CycoreFXHD\Snow.aex` | 46,544 | `CC Snow` | CC Snow (obsolete) | Simulation | `2.2.0` |
| 59 | `CycoreFXHD\Snowfall.aex` | 77,264 | `CSSnowfall` | CC Snowfall | Simulation | `1.3.0` |
| 60 | `CycoreFXHD\Sphere.aex` | 90,064 | `CC Sphere` | CC Sphere | Perspective | `2.5.0` |
| 61 | `CycoreFXHD\Split.aex` | 39,888 | `CC Split` | CC Split | Distort | `1.6.0` |
| 62 | `CycoreFXHD\Split2.aex` | 70,608 | `CC Split 2` | CC Split 2 | Distort | `1.10.0` |
| 63 | `CycoreFXHD\Spotlight.aex` | 58,320 | `CC Spotlight` | CC Spotlight | Perspective | `1.10.0` |
| 64 | `CycoreFXHD\StarBurst.aex` | 55,248 | `CC Star Burst` | CC Star Burst | Simulation | `2.4.0` |
| 65 | `CycoreFXHD\Threads.aex` | 49,104 | `CS Threads` | CC Threads | Generate | `1.2.0` |
| 66 | `CycoreFXHD\Threshold.aex` | 42,448 | `CC Threshold` | CC Threshold | Stylize | `1.8.0` |
| 67 | `CycoreFXHD\ThresholdRGB.aex` | 41,936 | `CC Threshold RGB` | CC Threshold RGB | Stylize | `1.8.0` |
| 68 | `CycoreFXHD\Tiler.aex` | 45,520 | `CC Tiler` | CC Tiler | Distort | `1.9.0` |
| 69 | `CycoreFXHD\TimeBlend.aex` | 50,640 | `CC Time Blend` | CC Time Blend | Time | `1.8.0` |
| 70 | `CycoreFXHD\TimeBlendFX.aex` | 50,128 | `CC Time Blend FX` | CC Time Blend FX | Time | `1.7.0` |
| 71 | `CycoreFXHD\Toner.aex` | 47,568 | `CC Toner` | CC Toner | Color Correction | `1.7.0` |
| 72 | `CycoreFXHD\Twister.aex` | 45,008 | `CC Twister` | CC Twister | Transition | `1.8.0` |
| 73 | `CycoreFXHD\VectorBlur.aex` | 68,560 | `CC Vector Blur` | CC Vector Blur | Blur & Sharpen | `1.7.0` |
| 74 | `CycoreFXHD\Vignette.aex` | 500,176 | `CS Vignette` | CC Vignette | Stylize | `1.3.0` |
| 75 | `CycoreFXHD\WarpoMatic.aex` | 76,240 | `CC WarpoMatic` | CC WarpoMatic | Transition | `1.5.0` |
| 76 | `CycoreFXHD\WideTime.aex` | 47,056 | `CC Wide Time` | CC Wide Time | Time | `1.9.0` |

### 2.3 `Effects\Keylight\` (1 `.AEX`) dan `Effects\mochaAE\` (3 `.aex`)

| # | Path Relatif terhadap `Effects\` | Ukuran (B) | PE FileVersion | Jenis / Match Name (`eMNA`) | Display Name & Kategori | Catatan |
|---:|---|---:|---|---|---|---|
| 1 | `Keylight\KeylightPro.AEX` | 3,041,232 | `1.2.0.21` (`eVER`) | `eFKT` / `Keylight 906` | `Keylight (1.2)` (Kategori: `Keying`) | The Foundry & Framestore; dokumentasi `Keylight_1.2_AE.pdf` ada di folder yang sama |
| 2 | `mochaAE\mochashape4ae_adobe.aex` | 41,439,696 | `9.5.7.45` | `eFKT` / `ISL MochaShapeImporter` | `mocha shape` (Kategori: `Obsolete`) | Importer shape Mocha legacy (`eVER` `1.0.0.1`) |
| 3 | `mochaAE\mochashapeconverter4ae.aex` | 40,832,976 | `9.5.7.45` | `AEgx` *(AEGP, bukan efek)* | `MochaShapeConverter` (Kategori: `General Plugin`) | Mereferensikan target match name `ADBE Mask Parade` |
| 4 | `mochaAE\MochaAE.bundle\Contents\Win64\MochaAE.aex` | 397,776 | `130.0.6.22` (`eVER`) | `eFKT` / `mochaAECC` | `Mocha AE` (Kategori: `Boris FX Mocha`) | Meluncurkan `mocha4ae_adobe.exe` (`10.0.6.22`); target ekspor `ADBE Corner Pin`, `ADBE Corner Pin-0001`, `ADBE Mask Parade` |

### 2.4 `Effects\Film Stocks\` (13 Profil Grain `.grain`)

Lokasi: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\Effects\Film Stocks\` (seluruhnya bertanggal `2025-02-20 00:29:06`).

| # | Nama Berkas | Ukuran (B) |
|---:|---|---:|
| 1 | `100T (5247).grain` | 123,230 |
| 2 | `100T (5248).grain` | 123,221 |
| 3 | `100T (5254).grain` | 123,227 |
| 4 | `200T (5274).grain` | 123,222 |
| 5 | `250D (5246).grain` | 123,222 |
| 6 | `320T (5277).grain` | 123,222 |
| 7 | `400T (5294).grain` | 123,238 |
| 8 | `500T (5279).grain` | 123,222 |
| 9 | `500T (5284).grain` | 123,226 |
| 10 | `500T (5296).grain` | 123,221 |
| 11 | `50D (5245).grain` | 123,220 |
| 12 | `800T (5289).grain` | 123,222 |
| 13 | `SFX 200T.grain` | 123,212 |

---

## 3. Seluruh 108 Definisi *Pseudo-Effect* di `Support Files\PresetEffects.xml`

Sumber: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\PresetEffects.xml` (`88,478` byte, `1,116` baris, `108` elemen `<Effect>`, `644` node parameter).
Catatan: `matchname="ADBE CM Animated Shape 3"` muncul dua kali berturut-turut di berkas XML sumber (indeks #96 dan #97, baris 778–781 dan 783–786), menghasilkan `107` `matchname` unik dari `108` blok `<Effect>`. Tipe kontrol XML mencakup `Group`, `Angle`, `Checkbox`, `Popup`, `Popup_UTF8`, `Color`, `Layer`, `Point`, `Point3D`, dan `Slider`.

| # | `matchname` | Atribut `name` Mentah (`ZString`) | Display Name (`en_US`) | Seluruh Parameter Kontrol & Grup UI |
|---:|---|---|---|---|
| 1 | `ADBE Color Swirl` | `$$$/AE/Preset/ColorSwirl=Color Swirl` | Color Swirl | `Slider:Transition Completion[%]`; `Color:Final Color` |
| 2 | `ADBE Getting Jiggy` | `$$$/AE/Preset/GettingJiggy=Getting Jiggy` | Getting Jiggy | `Slider:Oh Boy 1`; `Slider:Oh Boy 2`; `Slider:Oh Boy Percent[%]`; `Slider:Oh Boy Pixel[px]`; `Layer:Follow Layer`; `Color:Hopscotch`; `Point:Center Point`; `Point:Left Edge Point`; `Group(Jig: Checkbox:Enable Jig; Angle:Jig Angle)`; `Group(Funky Chicken: Checkbox:Enable Funky Chicken; Angle:Funky Chicken Angle)` |
| 3 | `ADBE Separate XYZ Position` | `$$$/AE/Preset/SeparateXYZPosition=Separate XYZ Position` | Separate XYZ Position | `Slider:X Position`; `Slider:Y Position`; `Slider:Z Position` |
| 4 | `ADBE Separate XYZ Scale` | `$$$/AE/Preset/SeparateXYZScale=Separate XYZ Scale` | Separate XYZ Scale | `Slider:X Scale[%]`; `Slider:Y Scale[%]`; `Slider:Z Scale[%]` |
| 5 | `ADBE CM InsetVideoFramed` | `$$$/AE/Preset/InsetVideoframed=Inset Video - framed` | Inset Video - framed | `Slider:Crop Amount[%]`; `Slider:Frame Size`; `Color:Frame Color` |
| 6 | `ADBE CM InsetVideoTorn` | `$$$/AE/Preset/InsetVideotornedges=Inset Video - torn edges` | Inset Video - torn edges | `Slider:Crop Amount[%]` |
| 7 | `ADBE CM MoodLightAmorph` | `$$$/AE/Preset/MoodLightingamorphous=Mood Lighting - amorphous` | Mood Lighting - amorphous | `Slider:Evolution Speed`; `Slider:Cloud Size`; `Slider:Intensity[%]` |
| 8 | `ADBE CM MoodLightDigital` | `$$$/AE/Preset/MoodLightingdigital=Mood Lighting - digital` | Mood Lighting - digital | `Slider:Evolution Speed`; `Slider:Block Size`; `Slider:Intensity[%]` |
| 9 | `ADBE CM MoodLightStreaks` | `$$$/AE/Preset/MoodLightingstreaks=Mood Lighting - streaks` | Mood Lighting - streaks | `Slider:Evolution Speed`; `Slider:Streak Width`; `Slider:Intensity[%]` |
| 10 | `ADBE CM CrackedTiles` | `$$$/AE/Preset/CrackedTiles=Cracked Tiles` | Cracked Tiles | `Slider:Tile Cracking[%]`; `Slider:Tiles Across` |
| 11 | `ADBE CM LightLeaksMarkers` | `$$$/AE/Preset/LightLeakslayermarkers=Light Leaks - layer markers` | Light Leaks - layer markers | `Slider:Flash Width (msec)` |
| 12 | `ADBE CM LightLeaksRandom` | `$$$/AE/Preset/LightLeaksrandom=Light Leaks - random` | Light Leaks - random | `Slider:Chance of Flashing[%]`; `Slider:Flash Nervousness` |
| 13 | `ADBE CM OpacityFlashMarkers` | `$$$/AE/Preset/OpacityFlashlayermarkers=Opacity Flash - layer markers` | Opacity Flash - layer markers | `Slider:Flash Width (msec)` |
| 14 | `ADBE CM OpacityFlashRandom` | `$$$/AE/Preset/OpacityFlashrandom=Opacity Flash - random` | Opacity Flash - random | `Slider:Chance of Flashing[%]`; `Slider:Flash Nervousness` |
| 15 | `ADBE CM CropEdges` | `$$$/AE/Preset/CropEdges=Crop Edges` | Crop Edges | `Slider:Crop Amount (per edge)[%]`; `Slider:Feather` |
| 16 | `ADBE CM AutoscrollHorizontal` | `$$$/AE/Preset/Autoscrollhorizontal=Autoscroll - horizontal` | Autoscroll - horizontal | `Slider:Speed (pixels/second)` |
| 17 | `ADBE CM AutoscrollVertical` | `$$$/AE/Preset/Autoscrollvertical=Autoscroll - vertical` | Autoscroll - vertical | `Slider:Speed (pixels/second)` |
| 18 | `ADBE CM Throw` | `$$$/AE/Preset/DriftOverTime=Drift Over Time` | Drift Over Time | `Angle:Direction`; `Slider:Speed (pixels/second)` |
| 19 | `ADBE CM FadeInOutFrames` | `$$$/AE/Preset/FadeInOutframes=Fade In+Out - frames` | Fade In+Out - frames | `Slider:Fade In Duration (frames)`; `Slider:Fade Out Duration (frames)` |
| 20 | `ADBE CM FadeInOutmsec` | `$$$/AE/Preset/FadeInOutmsec=Fade In+Out - msec` | Fade In+Out - msec | `Slider:Fade In Duration (msec)`; `Slider:Fade Out Duration (msec)` |
| 21 | `ADBE CM Spin` | `$$$/AE/Preset/RotateOverTime=Rotate Over Time` | Rotate Over Time | `Angle:Rotation (degrees/second)` |
| 22 | `ADBE CM ScaleBounceMarkers` | `$$$/AE/Preset/ScaleBouncelayermarkers=Scale Bounce - layer markers` | Scale Bounce - layer markers | `Slider:Bounce Duration (msec)`; `Slider:Target Scale Change[%]` |
| 23 | `ADBE CM ScaleBounceRandom` | `$$$/AE/Preset/ScaleBouncerandom=Scale Bounce - random` | Scale Bounce - random | `Slider:Chance of Bouncing[%]`; `Slider:Bounce Nervousness`; `Slider:Target Scale Change[%]` |
| 24 | `ADBE CM WiggleGelatin` | `$$$/AE/Preset/Wigglegelatin=Wiggle - gelatin` | Wiggle - gelatin | `Slider:Wiggle Speed (wigs/sec)`; `Slider:Wiggle Amount` |
| 25 | `ADBE CM WigglePosition` | `$$$/AE/Preset/Wiggleposition=Wiggle - position` | Wiggle - position | `Slider:Wiggle Speed (wigs/sec)`; `Slider:Wiggle Amount (pixels)` |
| 26 | `ADBE CM WiggleRotation` | `$$$/AE/Preset/Wigglerotation=Wiggle - rotation` | Wiggle - rotation | `Slider:Wiggle Speed (wigs/sec)`; `Angle:Wiggle Amount (degrees)` |
| 27 | `ADBE CM WiggleScale` | `$$$/AE/Preset/Wigglescale=Wiggle - scale` | Wiggle - scale | `Slider:Wiggle Speed (wigs/sec)`; `Slider:Wiggle Amount[%]`; `Checkbox:Wiggle Width Separately?`; `Slider:Wiggle Width[%]` |
| 28 | `ADBE CM WiggleShear` | `$$$/AE/Preset/Wiggleshear=Wiggle - shear` | Wiggle - shear | `Slider:Wiggle Speed (wigs/sec)`; `Slider:Wiggle Amount` |
| 29 | `ADBE CM Wigglerama` | `$$$/AE/Preset/Wigglerama=Wigglerama` | Wigglerama | `Slider:Wiggle Speed (wigs/sec)`; `Slider:Wiggle Nervousness`; `Slider:Wiggle Position (pixels)`; `Angle:Wiggle Rotation (degrees)`; `Slider:Wiggle Scale[%]`; `Checkbox:Wiggle Width Separately?`; `Slider:Wiggle Width[%]` |
| 30 | `ADBE CM DissolveUnmelt` | `$$$/AE/Preset/Dissolveunmelt=Dissolve - unmelt` | Dissolve - unmelt | `Slider:Transition Completion[%]`; `Slider:Maximum Distortion` |
| 31 | `ADBE CM Zoom2DSpin` | `$$$/AE/Preset/Zoom2Dspin=Zoom - 2D spin` | Zoom - 2D spin | `Slider:Transition Completion[%]`; `Angle:Spin Amount` |
| 32 | `ADBE CM Zoom3DTumble` | `$$$/AE/Preset/Zoom3Dtumble=Zoom - 3D tumble` | Zoom - 3D tumble | `Slider:Transition Completion[%]`; `Angle:X tumble`; `Angle:Y tumble` |
| 33 | `ADBE CM ZoomWobble` | `$$$/AE/Preset/Zoomwobble=Zoom - wobble` | Zoom - wobble | `Slider:Transition Completion[%]`; `Angle:Wobble Amount` |
| 34 | `ADBE CM ZoomBubble` | `$$$/AE/Preset/Zoombubble=Zoom - bubble` | Zoom - bubble | `Slider:Transition Completion[%]` |
| 35 | `ADBE CM ZoomSpiral` | `$$$/AE/Preset/Zoomspiral=Zoom - spiral` | Zoom - spiral | `Slider:Transition Completion[%]`; `Slider:Spiral Size (pixels)`; `Angle:Spiral Start Angle (degrees)`; `Angle:Spiral End Angle (degrees)` |
| 36 | `ADBE CM SlideVariable` | `$$$/AE/Preset/Slidevariable=Slide - variable` | Slide - variable | `Slider:Transition Completion[%]`; `Angle:Entrance Angle`; `Slider:Initial Scale[%]` |
| 37 | `ADBE CM FlyToInset` | `$$$/AE/Preset/FlytoInset=Fly to Inset` | Fly to Inset | `Slider:Transition Completion[%]`; `Slider:Target Scale[%]`; `Point:Target Position`; `Slider:Frame Size`; `Color:Frame Color` |
| 38 | `ADBE CM CornerReveal` | `$$$/AE/Preset/CornerReveal=Corner Reveal` | Corner Reveal | `Slider:Transition Completion[%]`; `Checkbox:right (not left)`; `Checkbox:bottom (not top)`; `Slider:Feather` |
| 39 | `ADBE CM GridWipe` | `$$$/AE/Preset/GridWipe=Grid Wipe` | Grid Wipe | `Slider:Transition Completion[%]`; `Slider:Cell Size`; `Angle:Grid Angle`; `Slider:Feather` |
| 40 | `ADBE CM TransComplete` | `$$$/AE/Preset/TransitionMasterControl=Transition Master Control` | Transition Master Control | `Slider:Transition Completion[%]` |
| 41 | `ADBE CM TransStretch` | `$$$/AE/Preset/StretchMasterControl=Stretch Master Control` | Stretch Master Control | `Slider:Transition Completion[%]` |
| 42 | `ADBE CM TransDissolve` | `$$$/AE/Preset/DissolveMasterControl=Dissolve Master Control` | Dissolve Master Control | `Slider:Transition Completion[%]` |
| 43 | `ADBE CM TransFade` | `$$$/AE/Preset/FadeMasterControl=Fade Master Control` | Fade Master Control | `Slider:Transition Completion[%]` |
| 44 | `ADBE CM TransFadeMask` | `$$$/AE/Preset/MaskFadeControls=Mask Fade Controls` | Mask Fade Controls | `Slider:Transition Completion[%]`; `Slider:Feather` |
| 45 | `ADBE CM TransWipe` | `$$$/AE/Preset/WipeMasterControl=Wipe Master Control` | Wipe Master Control | `Slider:Transition Completion[%]` |
| 46 | `ADBE CM TransWipeFeath` | `$$$/AE/Preset/WipeMasterControls=Wipe Master Controls` | Wipe Master Controls | `Slider:Transition Completion[%]`; `Slider:Feather` |
| 47 | `ADBE CM TransCard` | `$$$/AE/Preset/CardWipeMasterControl=Card Wipe Master Control` | Card Wipe Master Control | `Slider:Transition Completion[%]`; `Checkbox:reverse direction` |
| 48 | `ADBE CM TransSlide` | `$$$/AE/Preset/SlideMasterControl=Slide Master Control` | Slide Master Control | `Slider:Transition Completion[%]`; `Checkbox:reverse direction` |
| 49 | `ADBE CM TransCorner` | `$$$/AE/Preset/StretchMasterControlcorner=Stretch Master Control(corner)` | Stretch Master Control(corner) | `Slider:Transition Completion[%]`; `Checkbox:...the other corner` |
| 50 | `ADBE CM TransDirection` | `$$$/AE/Preset/StretchMasterControledge=Stretch Master Control (edge)` | Stretch Master Control (edge) | `Slider:Transition Completion[%]`; `Checkbox:...the other side` |
| 51 | `ADBE CM TransIris` | `$$$/AE/Preset/IrisWipeMasterControls=Iris Wipe Master Controls` | Iris Wipe Master Controls | `Slider:Transition Completion[%]`; `Checkbox:Invert Alpha`; `Slider:Feather` |
| 52 | `ADBE CM TransRadial` | `$$$/AE/Preset/RadialWipeMasterControls=Radial Wipe Master Controls` | Radial Wipe Master Controls | `Slider:Transition Completion[%]`; `Checkbox:...the other corner`; `Checkbox:counterclockwise`; `Slider:Feather` |
| 53 | `ADBE DE Jiggle` | `$$$/AE/Preset/Jiggle=Jiggle` | Jiggle | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Delay`; `Slider:Cycle Time` |
| 54 | `ADBE DE Jiggle At Marker` | `$$$/AE/Preset/JiggleAtMarker=Jiggle At Marker` | Jiggle At Marker | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay` |
| 55 | `ADBE DE Jiggle On Beat` | `$$$/AE/Preset/JiggleOnBeat=Jiggle On Beat` | Jiggle On Beat | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Layer:Audio Keyframe Layer`; `Slider:Audio Threshold` |
| 56 | `ADBE DE Jiggle Random` | `$$$/AE/Preset/JiggleRandom=Jiggle Random` | Jiggle Random | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Min Delay`; `Slider:Max Delay` |
| 57 | `ADBE DE Pulse` | `$$$/AE/Preset/Pulse=Pulse` | Pulse | `Slider:Amplitude`; `Slider:Decay`; `Slider:Delay`; `Slider:Cycle Time` |
| 58 | `ADBE DE Pulse At Marker` | `$$$/AE/Preset/PulseAtMarker=Pulse At Marker` | Pulse At Marker | `Slider:Amplitude`; `Slider:Decay` |
| 59 | `ADBE DE Pulse On Beat` | `$$$/AE/Preset/PulseOnBeat=Pulse On Beat` | Pulse On Beat | `Slider:Amplitude`; `Slider:Decay`; `Layer:Audio Keyframe Layer`; `Slider:Audio Threshold` |
| 60 | `ADBE DE Pulse Random` | `$$$/AE/Preset/PulseRandom=Pulse Random` | Pulse Random | `Slider:Amplitude`; `Slider:Decay`; `Slider:Min Delay`; `Slider:Max Delay` |
| 61 | `ADBE DE Bounce` | `$$$/AE/Preset/Bounce=Bounce` | Bounce | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Delay`; `Slider:Cycle Time` |
| 62 | `ADBE DE Bounce At Marker` | `$$$/AE/Preset/BounceAtMarker=Bounce At Marker` | Bounce At Marker | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay` |
| 63 | `ADBE DE Bounce On Beat` | `$$$/AE/Preset/BounceOnBeat=Bounce On Beat` | Bounce On Beat | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Layer:Audio Keyframe Layer`; `Slider:Audio Threshold` |
| 64 | `ADBE DE Bounce Random` | `$$$/AE/Preset/BounceRandom=Bounce Random` | Bounce Random | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Min Delay`; `Slider:Max Delay` |
| 65 | `ADBE DE Opacity Pulse` | `$$$/AE/Preset/OpacityPulse=Opacity Pulse` | Opacity Pulse | `Slider:Min Opacity`; `Slider:Max Opacity`; `Slider:Attack`; `Slider:Decay`; `Slider:Delay`; `Slider:Cycle Time` |
| 66 | `ADBE DE Opacity Pulse At Marker` | `$$$/AE/Preset/OpacityPulseAtMarker=Opacity Pulse At Marker` | Opacity Pulse At Marker | `Slider:Min Opacity`; `Slider:Max Opacity`; `Slider:Attack`; `Slider:Decay` |
| 67 | `ADBE DE Opacity Pulse On Beat` | `$$$/AE/Preset/OpacityPulseOnBeat=Opacity Pulse On Beat` | Opacity Pulse On Beat | `Slider:Min Opacity`; `Slider:Max Opacity`; `Slider:Attack`; `Slider:Decay`; `Layer:Audio Keyframe Layer`; `Slider:Audio Threshold` |
| 68 | `ADBE DE Opacity Pulse Random` | `$$$/AE/Preset/OpacityPulseRandom=Opacity Pulse Random` | Opacity Pulse Random | `Slider:Min Opacity`; `Slider:Max Opacity`; `Slider:Attack`; `Slider:Decay`; `Slider:Min Delay`; `Slider:Max Delay` |
| 69 | `ADBE DE Oscillate` | `$$$/AE/Preset/Oscillate=Oscillate` | Oscillate | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Angle:Direction`; `Slider:Delay`; `Slider:Cycle Time` |
| 70 | `ADBE DE Oscillate At Marker` | `$$$/AE/Preset/OscillateAtMarker=Oscillate At Marker` | Oscillate At Marker | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Angle:Direction` |
| 71 | `ADBE DE Oscillate On Beat` | `$$$/AE/Preset/OscillateOnBeat=Oscillate On Beat` | Oscillate On Beat | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Angle:Direction`; `Layer:Audio Keyframe Layer`; `Slider:Audio Threshold` |
| 72 | `ADBE DE Oscillate Random` | `$$$/AE/Preset/OscillateRandom=Oscillate Random` | Oscillate Random | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Checkbox:Random Direction`; `Angle:Direction`; `Slider:Min Delay`; `Slider:Max Delay` |
| 73 | `ADBE DE Pendulum` | `$$$/AE/Preset/Pendulum=Pendulum` | Pendulum | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Delay`; `Slider:Cycle Time` |
| 74 | `ADBE DE Pendulum At Marker` | `$$$/AE/Preset/PendulumAtMarker=Pendulum At Marker` | Pendulum At Marker | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay` |
| 75 | `ADBE DE Pendulum On Beat` | `$$$/AE/Preset/PendulumOnBeat=Pendulum On Beat` | Pendulum On Beat | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Layer:Audio Keyframe Layer`; `Slider:Audio Threshold` |
| 76 | `ADBE DE Pendulum Random` | `$$$/AE/Preset/PendulumRandom=Pendulum Random` | Pendulum Random | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Min Delay`; `Slider:Max Delay` |
| 77 | `ADBE DE Swarm` | `$$$/AE/Preset/Swarm=Swarm` | Swarm | `Slider:Amplitude`; `Slider:Frequency`; `Layer:Leader` |
| 78 | `ADBE DE Follow` | `$$$/AE/Preset/Follow=Follow` | Follow | `Slider:Delay`; `Layer:Leader`; `Checkbox:Position`; `Checkbox:Rotation`; `Checkbox:Scale`; `Checkbox:Opacity`; `Checkbox:Based On Index` |
| 79 | `ADBE DE Orbit` | `$$$/AE/Preset/Orbit=Orbit` | Orbit | `Slider:Radius`; `Slider:Frequency`; `Angle:Starting Phase`; `Layer:Layer To Orbit` |
| 80 | `ADBE DE Orbit 3D` | `$$$/AE/Preset/Orbit3D=Orbit 3D` | Orbit 3D | `Slider:Radius`; `Slider:Frequency`; `Angle:Starting Phase`; `Layer:Layer To Orbit`; `Angle:Z Tilt`; `Angle:X Tilt`; `Slider:Elevation` |
| 81 | `ADBE DE Random Motion 1D` | `$$$/AE/Preset/RandomMotion1D=Random Motion 1D` | Random Motion 1D | `Slider:Travel Time`; `Slider:Travel Time Variation`; `Slider:Range`; `Checkbox:Random Start Time`; `Checkbox:Random Start Value`; `Checkbox:Vertical Motion` |
| 82 | `ADBE DE Random Motion` | `$$$/AE/Preset/RandomMotion=Random Motion` | Random Motion | `Slider:Travel Time`; `Slider:Travel Time Variation`; `Slider:Horizontal Range`; `Slider:Vertical Range`; `Checkbox:Random Start Time`; `Checkbox:Random Start Value` |
| 83 | `ADBE DE Random Rotation` | `$$$/AE/Preset/RandomRotation=Random Rotation` | Random Rotation | `Slider:Travel Time`; `Slider:Travel Time Variation`; `Slider:Min Rotation`; `Slider:Max Rotation`; `Checkbox:Random Start Time`; `Checkbox:Random Start Value` |
| 84 | `ADBE DE Random Rotation 3D` | `$$$/AE/Preset/RandomRotation3D=Random Rotation 3D` | Random Rotation 3D | `Slider:Travel Time`; `Slider:Travel Time Variation`; `Slider:Min X Rotation`; `Slider:Max X Rotation`; `Slider:Min Y Rotation`; `Slider:Max Y Rotation`; `Slider:Min Z Rotation`; `Slider:Max Z Rotation`; `Checkbox:Random Start Time`; `Checkbox:Random Start Value` |
| 85 | `ADBE DE Random Opacity` | `$$$/AE/Preset/RandomOpacity=Random Opacity` | Random Opacity | `Slider:Travel Time`; `Slider:Travel Time Variation`; `Slider:Min Opacity`; `Slider:Max Opacity`; `Checkbox:Random Start Time`; `Checkbox:Random Start Value` |
| 86 | `ADBE DE Random Scale` | `$$$/AE/Preset/RandomScale=Random Scale` | Random Scale | `Slider:Travel Time`; `Slider:Travel Time Variation`; `Slider:Min Scale`; `Slider:Max Scale`; `Checkbox:Lock X And Y`; `Checkbox:Random Start Time`; `Checkbox:Random Start Value` |
| 87 | `ADBE DE Random Fill Color` | `$$$/AE/Preset/RandomFillColor=Random Fill Color` | Random Fill Color | `Slider:Transition Time`; `Slider:Transition Time Variation`; `Color:Base Color`; `Slider:Max Hue Variation`; `Slider:Max Saturation Variation`; `Slider:Max Lightness Variation`; `Checkbox:Random Start Time`; `Checkbox:Random Start Value` |
| 88 | `ADBE DE Z Spring` | `$$$/AE/Preset/ZSpring=Z Spring` | Z Spring | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Wander Amount`; `Slider:Rotational Amplitude`; `Slider:Rotational Frequency`; `Slider:Delay`; `Slider:Cycle Time` |
| 89 | `ADBE DE Z Spring At Marker` | `$$$/AE/Preset/ZSpringAtMarker=Z Spring At Marker` | Z Spring At Marker | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Wander Amount`; `Slider:Rotational Amplitude`; `Slider:Rotational Frequency` |
| 90 | `ADBE DE Wobble Bounce` | `$$$/AE/Preset/WobbleBounce=Wobble Bounce` | Wobble Bounce | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Wobble Amplitude`; `Slider:Wobble Frequency`; `Slider:Wobble Decay`; `Slider:Delay`; `Slider:Cycle Time` |
| 91 | `ADBE DE Wobble Bounce At Marker` | `$$$/AE/Preset/WobbleBounceAtMarker=Wobble Bounce At Marker` | Wobble Bounce At Marker | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Wobble Amplitude`; `Slider:Wobble Frequency`; `Slider:Wobble Decay` |
| 92 | `ADBE DE Wobble Bounce On Beat` | `$$$/AE/Preset/WobbleBounceOnBeat=Wobble Bounce On Beat` | Wobble Bounce On Beat | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Wobble Amplitude`; `Slider:Wobble Frequency`; `Slider:Wobble Decay`; `Layer:Audio Keyframe Layer`; `Slider:Audio Threshold` |
| 93 | `ADBE DE Wobble Bounce Random` | `$$$/AE/Preset/WobbleBounceRandom=Wobble Bounce Random` | Wobble Bounce Random | `Slider:Amplitude`; `Slider:Frequency`; `Slider:Decay`; `Slider:Wobble Amplitude`; `Slider:Wobble Frequency`; `Slider:Wobble Decay`; `Slider:Min Delay`; `Slider:Max Delay`; `Slider:Internal Use Only` |
| 94 | `ADBE CM Animated Shape Control` | `$$$/AE/Preset/AnimatedShapeControl=Animated Shape Control` | Animated Shape Control | `Slider:Speed`; `Point:Dimensions`; `Slider:Rounding`; `Slider:Spread`; `Angle:Random Seed` |
| 95 | `ADBE CM Animated Shape 2` | `$$$/AE/Preset/ChaserControl=Chaser Control` | Chaser Control | `Slider:Box Step Speed`; `Point:Size`; `Slider:Spread`; `Slider:Elements` |
| 96 | `ADBE CM Animated Shape 3` | `$$$/AE/Preset/AnimatedShapeControl=Animated Shape Control` | Animated Shape Control | `Slider:Speed`; `Angle:Random Seed` |
| 97 | `ADBE CM Animated Shape 3` | `$$$/AE/Preset/AnimatedShapeControl=Animated Shape Control` | Animated Shape Control | `Slider:Speed`; `Angle:Random Seed` |
| 98 | `ADBE Sample Image` | `$$$/AE/Preset/SampleImage=Sample Image` | Sample Image | `Point:Center`; `Slider:Radius`; `Color:Sampled Color Output` |
| 99 | `ADBE Stereo 3D Controls` | `$$$/AE/Preset/Stereo3DControls=Stereo 3D Controls` | Stereo 3D Controls | `Group(Camera Separation: Popup:Configuration[Center\|Hero Left\|Hero Right]; Slider:Stereo Scene Depth[%])`; `Group(Convergence Options: Checkbox:Converge Cameras; Popup:Converge To[Camera Position\|Camera Point of Interest\|Zoom Distance]; Slider:Convergence Z Offset)` |
| 100 | `Pseudo/ADBE Animal Head66` | `$$$/AE/Preset/AnimalHead66=Face Track Points` | Face Track Points | `Group(Face [INVISIBLE]: Point3D:Position [INVISIBLE]; Slider:Scale[%] [INVISIBLE]; Slider:Orientation X [INVISIBLE]; Slider:Orientation Y [INVISIBLE]; Slider:Orientation Z [INVISIBLE])`; `Group(Left Eye: Point:Left Eyebrow Inner; Point:Left Eyebrow Inner Middle [INVISIBLE]; Point:Left Eyebrow Middle; Point:Left Eyebrow Outer Middle [INVISIBLE]; Point:Left Eyebrow Outer; Point:Left Eye Inner; Point:Left Eye Inner Top [INVISIBLE]; Point:Left Eye Outer Top [INVISIBLE]; Point:Left Eye Inner Bottom [INVISIBLE]; Point:Left Eye Outer Bottom [INVISIBLE]; Point:Left Pupil; Point:Left Eye Outer)`; `Group(Right Eye: Point:Right Eyebrow Inner; Point:Right Eyebrow Inner Middle [INVISIBLE]; Point:Right Eyebrow Middle; Point:Right Eyebrow Outer Middle [INVISIBLE]; Point:Right Eyebrow Outer; Point:Right Eye Inner; Point:Right Eye Inner Top [INVISIBLE]; Point:Right Eye Outer Top [INVISIBLE]; Point:Right Eye Inner Bottom [INVISIBLE]; Point:Right Eye Outer Bottom [INVISIBLE]; Point:Right Pupil; Point:Right Eye Outer)`; `Group(Nose: Point:Nose Bridge; Point:Nose Top Middle [INVISIBLE]; Point:Nose Bottom Middle [INVISIBLE]; Point:Nose Tip; Point:Nostrils Middle [INVISIBLE]; Point:Left Nostril Inner [INVISIBLE]; Point:Left Nostril; Point:Right Nostril Inner [INVISIBLE]; Point:Right Nostril)`; `Group(Mouth: Point:Mouth Left; Point:Mouth Top Outer Left [INVISIBLE]; Point:Mouth Top Inner Left [INVISIBLE]; Point:Mouth Top; Point:Mouth Top Inner Right [INVISIBLE]; Point:Mouth Top Outer Right [INVISIBLE]; Point:Mouth Right; Point:Mouth Bottom Outer Right [INVISIBLE]; Point:Mouth Bottom Inner Right [INVISIBLE]; Point:Mouth Bottom; Point:Mouth Bottom Inner Left [INVISIBLE]; Point:Mouth Bottom Outer Left [INVISIBLE]; Point:Mouth Inside Top Left [INVISIBLE]; Point:Mouth Inside Top Middle [INVISIBLE]; Point:Mouth Inside Top Right [INVISIBLE]; Point:Mouth Inside Bottom Left [INVISIBLE]; Point:Mouth Inside Bottom Middle [INVISIBLE]; Point:Mouth Inside Bottom Right [INVISIBLE])`; `Group(Cheeks and Chin: Point:Left Cheek Top; Point:Left Cheek 2 [INVISIBLE]; Point:Left Cheek 3 [INVISIBLE]; Point:Left Cheek Middle; Point:Left Cheek 5 [INVISIBLE]; Point:Left Cheek 6 [INVISIBLE]; Point:Left Cheek 7 [INVISIBLE]; Point:Right Cheek Top; Point:Right Cheek 2 [INVISIBLE]; Point:Right Cheek 3 [INVISIBLE]; Point:Right Cheek Middle; Point:Right Cheek 5 [INVISIBLE]; Point:Right Cheek 6 [INVISIBLE]; Point:Right Cheek 7 [INVISIBLE]; Point:Chin Left [INVISIBLE]; Point:Chin; Point:Chin Right [INVISIBLE])`; `Group(Face 3D [INVISIBLE]: Group(Left Eye: Point3D:Left Eyebrow Inner [INVISIBLE]; Point3D:Left Eyebrow Inner Middle [INVISIBLE]; Point3D:Left Eyebrow Middle [INVISIBLE]; Point3D:Left Eyebrow Outer Middle [INVISIBLE]; Point3D:Left Eyebrow Outer [INVISIBLE]; Point3D:Left Eye Inner [INVISIBLE]; Point3D:Left Eye Inner Top [INVISIBLE]; Point3D:Left Eye Outer Top [INVISIBLE]; Point3D:Left Eye Inner Bottom [INVISIBLE]; Point3D:Left Eye Outer Bottom [INVISIBLE]; Point3D:Left Pupil [INVISIBLE]; Point3D:Left Eye Outer [INVISIBLE]); Group(Right Eye: Point3D:Right Eyebrow Inner [INVISIBLE]; Point3D:Right Eyebrow Inner Middle [INVISIBLE]; Point3D:Right Eyebrow Middle [INVISIBLE]; Point3D:Right Eyebrow Outer Middle [INVISIBLE]; Point3D:Right Eyebrow Outer [INVISIBLE]; Point3D:Right Eye Inner [INVISIBLE]; Point3D:Right Eye Inner Top [INVISIBLE]; Point3D:Right Eye Outer Top [INVISIBLE]; Point3D:Right Eye Inner Bottom [INVISIBLE]; Point3D:Right Eye Outer Bottom [INVISIBLE]; Point3D:Right Pupil [INVISIBLE]; Point3D:Right Eye Outer [INVISIBLE]); Group(Nose: Point3D:Nose Bridge [INVISIBLE]; Point3D:Nose Top Middle [INVISIBLE]; Point3D:Nose Bottom Middle [INVISIBLE]; Point3D:Nose Tip [INVISIBLE]; Point3D:Nostrils Middle [INVISIBLE]; Point3D:Left Nostril Inner [INVISIBLE]; Point3D:Left Nostril [INVISIBLE]; Point3D:Right Nostril Inner [INVISIBLE]; Point3D:Right Nostril [INVISIBLE]); Group(Mouth: Point3D:Mouth Left [INVISIBLE]; Point3D:Mouth Top Outer Left [INVISIBLE]; Point3D:Mouth Top Inner Left [INVISIBLE]; Point3D:Mouth Top [INVISIBLE]; Point3D:Mouth Top Inner Right [INVISIBLE]; Point3D:Mouth Top Outer Right [INVISIBLE]; Point3D:Mouth Right [INVISIBLE]; Point3D:Mouth Bottom Outer Right [INVISIBLE]; Point3D:Mouth Bottom Inner Right [INVISIBLE]; Point3D:Mouth Bottom [INVISIBLE]; Point3D:Mouth Bottom Inner Left [INVISIBLE]; Point3D:Mouth Bottom Outer Left [INVISIBLE]; Point3D:Mouth Inside Top Left [INVISIBLE]; Point3D:Mouth Inside Top Middle [INVISIBLE]; Point3D:Mouth Inside Top Right [INVISIBLE]; Point3D:Mouth Inside Bottom Left [INVISIBLE]; Point3D:Mouth Inside Bottom Middle [INVISIBLE]; Point3D:Mouth Inside Bottom Right [INVISIBLE]); Group(Cheeks and Chin: Point3D:Left Cheek Top [INVISIBLE]; Point3D:Left Cheek 2 [INVISIBLE]; Point3D:Left Cheek 3 [INVISIBLE]; Point3D:Left Cheek Middle [INVISIBLE]; Point3D:Left Cheek 5 [INVISIBLE]; Point3D:Left Cheek 6 [INVISIBLE]; Point3D:Left Cheek 7 [INVISIBLE]; Point3D:Right Cheek Top [INVISIBLE]; Point3D:Right Cheek 2 [INVISIBLE]; Point3D:Right Cheek 3 [INVISIBLE]; Point3D:Right Cheek Middle [INVISIBLE]; Point3D:Right Cheek 5 [INVISIBLE]; Point3D:Right Cheek 6 [INVISIBLE]; Point3D:Right Cheek 7 [INVISIBLE]; Point3D:Chin Left [INVISIBLE]; Point3D:Chin [INVISIBLE]; Point3D:Chin Right [INVISIBLE]))` |
| 101 | `Pseudo/ADBE Animal Head14` | `$$$/AE/Preset/AnimalHead14=Face Measurements` | Face Measurements | `Group(Face Offset: Slider:Offset X[%]; Slider:Offset Y[%]; Slider:Offset Z[%])`; `Slider:Face Scale[%]`; `Group(Face Orientation: Angle:Orientation X; Angle:Orientation Y; Angle:Orientation Z)`; `Group(Left Eye: Slider:Left Eyebrow Distance[%]; Slider:Left Eyelid Openness[%]; Slider:Left Eye Gaze X[%]; Slider:Left Eye Gaze Y[%])`; `Group(Right Eye: Slider:Right Eyebrow Distance[%]; Slider:Right Eyelid Openness[%]; Slider:Right Eye Gaze X[%]; Slider:Right Eye Gaze Y[%])`; `Group(Mouth: Slider:Mouth Offset X[%]; Slider:Mouth Offset Y[%]; Slider:Mouth Scale Width[%]; Slider:Mouth Scale Height[%])` |
| 102 | `Pseudo/ADBE Trace Path` | `$$$/AE/Preset/TracePath=Trace Path` | Trace Path | `Slider:Progress[%]`; `Checkbox:Loop` |
| 103 | `Pseudo/ADBE Pattern Template` | `$$$/AE/Preset/PatternTemplate=Pattern Template` | Pattern Template | `Color:Color`; `Slider:Pattern Size[%]`; `Slider:Repeat Width (% of Comp)[%]`; `Slider:Repeat Height (% of Comp)[%]`; `Slider:Animation Speed` |
| 104 | `Pseudo/ADBE Counter Controls` | `$$$/AE/Preset/CounterControls=Counter Controls` | Counter Controls | `Slider:Animate Value`; `Slider:10x Value Multiplier`; `Slider:Pad Zeros`; `Slider:Digits After Decimal`; `Group(Formatting)`; `Popup:Number Format[1,234,567.01\|1.234.567,01\|1 234 567,01]`; `Popup:Show Original Text[Before Numbers\|After Numbers\|Hide Original Text]`; `Group(Grouping)`; `Checkbox:Show Group Separators`; `Slider:Group Spacing`; `Slider:Group Separator Offset`; `Popup:Align Group Spacing[Left\|Right\|Center]` |
| 105 | `Pseudo/ADBE Currency Controls` | `$$$/AE/Preset/CurrencyCounter=Currency Controls` | Currency Controls | `Slider:Animate Value`; `Slider:10x Value Multiplier`; `Slider:Pad Zeros`; `Slider:Digits After Decimal`; `Group(Formatting)`; `Popup:Currency Format[$1,234,567.01\|1.234.567,01 $\|1 234 567,01 $]`; `Popup:Currency Symbol[$ USD\|€ EUR\|¥ JPY\|£ GBP]`; `Checkbox:Use Currency Code`; `Point:Currency Symbol Position`; `Slider:Currency Symbol Scale[%]`; `Group(Grouping)`; `Checkbox:Show Group Separators`; `Slider:Group Spacing`; `Slider:Group Separator Offset`; `Popup:Align Group Spacing[Left\|Right\|Center]` |
| 106 | `Pseudo/ADBE Percentage Controls` | `$$$/AE/Preset/PercentageCounter=Percentage Controls` | Percentage Controls | `Slider:Animate Value`; `Slider:10x Value Multiplier`; `Slider:Pad Zeros`; `Slider:Digits After Decimal`; `Group(Formatting)`; `Popup:Number Format[1,234,567.01\|1.234.567,01\|1 234 567,01]`; `Point:Percent Symbol Position`; `Slider:Percent Symbol Scale[%]`; `Group(Grouping)`; `Checkbox:Show Group Separators`; `Slider:Group Spacing`; `Slider:Group Separator Offset`; `Popup:Align Group Spacing[Left\|Right\|Center]` |
| 107 | `Pseudo/ADBE Timer Controls` | `$$$/AE/Preset/TimerCountdown=Timer Controls` | Timer Controls | `Slider:Animate Value`; `Group(Formatting)`; `Popup:Time Format[MM:SS\|HH:MM:SS\|DD:HH:MM:SS]`; `Checkbox:Show Labels`; `Point:Label Position Offset`; `Slider:Label Size`; `Slider:Label Spacing`; `Group(Grouping)`; `Popup:Separator Character[Colons\|Dots\|Spaces]`; `Slider:Spacing` |
| 108 | `Pseudo/ADBE 2D Text Box` | `$$$/AE/Preset/2DTextBox=2D Text Box` | 2D Text Box | `Popup:Measure Text[At Single Time\|During Whole Comp\|After Time\|Before Time]`; `Slider:Measure At Time [sec]`; `Group(Scaling: Checkbox:Uniform Scale; Slider:Scale X[%]; Slider:Scale Y[%]; Popup:Scale Origin[Center\|Upper Left\|Upper Right\|Lower Right\|Lower Left])`; `Group(Padding: Slider:Padding Overall; Slider:Padding Left; Slider:Padding Right; Slider:Padding Top; Slider:Padding Bottom)`; `Group(Offset: Slider:Offset X; Slider:Offset Y)`; `Group(Round Corners: Slider:Roundness; Group(Shape: Checkbox:Uniform Roundness; Checkbox:Scale Roundness; Slider:Corner Sharpness); Group(Enable Per Corner: Checkbox:Round Upper Left; Checkbox:Round Upper Right; Checkbox:Round Lower Right; Checkbox:Round Lower Left))` |

---

## 4. Inventaris Lengkap Plugin & Efek Pihak Ketiga (`889 .aex` + `1 .blaceplugin`)

Seluruh **889** berkas `.aex` pihak ketiga aktif (terdiri atas **13** di `Support Files\Plug-ins\` dan **876** di `C:\Program Files\Adobe\Common\Plug-ins\7.0\MediaCore\`) telah diverifikasi memiliki resource PE `PIPL` `16000` (`name`, `catg`, `eMNA`) dan dicocokkan terhadap `HKCU\SOFTWARE\Adobe\After Effects\24.6\PluginCache\en_US`.

### 4.1 `Support Files\Plug-ins\` — Pihak Ketiga (13 `.aex` + 1 `.key` + 18 `.png`)

Lokasi: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\`.

| # | Path Relatif terhadap `Support Files\Plug-ins\` | Display Name (`name`) | Kategori (`catg`) | Match Name (`eMNA`) | Status `PluginCache` | Ukuran (B) |
|---:|---|---|---|---|---|---:|
| 1 | `DisplacerPro.aex` | Displacer Pro | Plugin Everything | `PEDX` | Tidak ter-cache | 348,672 |
| 2 | `Format\Trapcode\TrapcodeOBJ.AEX` | FormOBJ | General Plugin | *(AEGP `xgEA`)* | Tidak ter-cache | 6,256,640 |
| 3 | `TextBox2.aex` | TextBox 2 | Plugin Everything | `PETB2` | Tidak ter-cache | 1,193,984 |
| 4 | `Trapcode\Echospace.aex` | Echospace | RG Trapcode | `tc Echospace` | Tidak ter-cache | 1,224,704 |
| 5 | `Trapcode\Form.aex` | Form | RG Trapcode | `tc Form` | Tidak ter-cache | 12,841,984 |
| 6 | `Trapcode\Horizon.aex` | Horizon | RG Trapcode | `tc Trapcode Horizon` | Tidak ter-cache | 1,644,544 |
| 7 | `Trapcode\Lux.aex` | Lux | RG Trapcode | `tc Lux` | Tidak ter-cache | 1,103,872 |
| 8 | `Trapcode\Mir.aex` | Mir 3 | RG Trapcode | `rg Mir` | Tidak ter-cache | 2,274,816 |
| 9 | `Trapcode\Particular.aex` | Particular | RG Trapcode | `tc Particular` | Tidak ter-cache | 13,181,440 |
| 10 | `Trapcode\SoundKeys.aex` | Sound Keys | RG Trapcode | `tc Sound Keys` | Tidak ter-cache | 10,097,664 |
| 11 | `Trapcode\Tao.aex` | Tao | RG Trapcode | `tc Tao` | Tidak ter-cache | 2,030,080 |
| 12 | `twitch.aex` | Twitch | Video Copilot | `Videocopilot Twitch` | Tidak ter-cache | 864,768 |
| 13 | `VideoCopilot\OpticalFlares.aex` | Optical Flares | Video Copilot | `VIDEOCOPILOT OpticalFlares` | Tidak ter-cache | 2,751,488 |

**Berkas Pendukung pada `Support Files\Plug-ins\`**:
- Berkas kunci lisensi Twitch: `twitch_ae.key` (`4,469` B).
- **18 berkas Environment Maps (`Support Files\Plug-ins\Trapcode\EnvMaps\`)**:
  1. `DIF_01_Sunset_Field.png` (`62,329` B)
  2. `DIF_02_Dark_Industrial.png` (`64,069` B)
  3. `DIF_03_Church_Interior.png` (`59,292` B)
  4. `DIF_04_Green_Forest.png` (`62,961` B)
  5. `DIF_05_Graffiti_Ruin.png` (`64,410` B)
  6. `DIF_06_Bus_Garage.png` (`62,052` B)
  7. `DIF_07_Industrial_Room.png` (`56,837` B)
  8. `DIF_08_Desert_Horizon.png` (`52,277` B)
  9. `DIF_09_Monochrome_Horizon.png` (`23,540` B)
  10. `REF_01_Sunset_Field.png` (`4,190,611` B)
  11. `REF_02_Dark_Industrial.png` (`4,199,160` B)
  12. `REF_03_Church_Interior.png` (`4,272,598` B)
  13. `REF_04_Green_Forest.png` (`5,514,565` B)
  14. `REF_05_Graffiti_Ruin.png` (`4,467,068` B)
  15. `REF_06_Bus_Garage.png` (`4,061,509` B)
  16. `REF_07_Industrial_Room.png` (`3,883,615` B)
  17. `REF_08_Desert_Horizon.png` (`336,290` B)
  18. `REF_09_Monochrome_Horizon.png` (`274,022` B)

---

### 4.2 `C:\Program Files\Adobe\Common\Plug-ins\7.0\MediaCore\` — Twixtor, DepthScanner, Magic Bullet, Trapcode & RGSGrowBounds (20 `.aex` + 1 `.blaceplugin`)

| # | Path Relatif terhadap `7.0\MediaCore\` | Display Name (`name`) | Kategori (`catg`) | Match Name (`eMNA`) | Status `PluginCache` | Ukuran (B) |
|---:|---|---|---|---|---|---:|
| 1 | `CreateMotionVectors_64.aex` | Motion Vectors: Create | RE:Vision Plug-ins | `Create Motion Vectors 3.x` | `Ignore=1` | 17,123,328 |
| 2 | `RGSGrowBounds.aex` | RGS Grow Bounds | Red Giant | `Red Giant GrowBounds` | `Ignore=1` | 77,312 |
| 3 | `TwixtorProVectorsIn_64.aex` | Twixtor Pro, Vectors In | RE:Vision Plug-ins | `Twixtor 4 Vectors In` | `Ignore=1` | 17,122,304 |
| 4 | `TwixtorPro_64.aex` | Twixtor Pro | RE:Vision Plug-ins | `Twixtor 45` | `Ignore=1` | 66,185,216 |
| 5 | `Twixtor_64.aex` | Twixtor | RE:Vision Plug-ins | `Twixtor 45 Lite` | `Ignore=1` | 66,166,784 |
| 6 | `DepthScanner\DepthScannerWrapper.aex` | Depth Scanner | Blace Plugins | `ADBE DepthScanner` | `Ignore=1` | 284,160 |
| 7 | `Magic Bullet Colorista\Colorista-IV.aex` | Colorista IV | RG Magic Bullet | `RG MB COLORISTA IV` | `Ignore=0` (`AE.RG MB COLORISTA IV`) | 29,534,208 |
| 8 | `Magic Bullet Cosmo\MBCosmo-II.aex` | Cosmo II | RG Magic Bullet | `RG Cosmo_II` | `Ignore=1` | 1,166,336 |
| 9 | `Magic Bullet Denoiser\Denoiser-III.aex` | Denoiser III | RG Magic Bullet | `RG Denoiser3` | `Ignore=1` | 1,712,640 |
| 10 | `Magic Bullet Mojo\MBMojo-II.aex` | Mojo II | RG Magic Bullet | `Magic_Bullet_Mojo_II` | `Ignore=0` (`AE.Magic_Bullet_Mojo_II`) | 3,045,376 |
| 11 | `Magic Bullet Renoiser\MBRenoiser.aex` | Renoiser | RG Magic Bullet | `Magic_Bullet_Renoiser` | `Ignore=0` (`AE.Magic_Bullet_Renoiser`) | 2,412,544 |
| 12 | `MBFilm\MBFilm.aex` | Film | RG Magic Bullet | `Magic_Bullet_Suite_Magic_Bullet_Film` | `Ignore=0` (`AE.Magic_Bullet_Suite_Magic_Bullet_Film`) | 12,310,528 |
| 13 | `MBLooks\Looks3_64.aex` | Looks | RG Magic Bullet | `MB LookSuite3` | `Ignore=0` (`AE.MB LookSuite3`) | 1,292,288 |
| 14 | `Trapcode\3DStroke.aex` | 3D Stroke | RG Trapcode | `tc 3DStrokePath` | `Ignore=1` | 8,443,392 |
| 15 | `Trapcode\Shine.aex` | Shine | RG Trapcode | `tc Shine` | `Ignore=1` | 2,252,800 |
| 16 | `Trapcode\Starglow.aex` | Starglow | RG Trapcode | `tc Starglow` | `Ignore=1` | 1,898,496 |
| 17 | `Twixtor6AE\CreateMotionVectors_64.aex` | Motion Vectors: Create | RE:Vision Plug-ins | `Create Motion Vectors 3.x` | `Ignore=1` | 17,123,328 |
| 18 | `Twixtor6AE\TwixtorProVectorsIn_64.aex` | Twixtor Pro, Vectors In | RE:Vision Plug-ins | `Twixtor 4 Vectors In` | `Ignore=1` | 17,122,304 |
| 19 | `Twixtor6AE\TwixtorPro_64.aex` | Twixtor Pro | RE:Vision Plug-ins | `Twixtor 45` | `Ignore=1` | 66,185,216 |
| 20 | `Twixtor6AE\Twixtor_64.aex` | Twixtor | RE:Vision Plug-ins | `Twixtor 45 Lite` | `Ignore=1` | 66,166,784 |

**Komponen Non-`.aex` pada `7.0\MediaCore\DepthScanner\` (1 `.blaceplugin` + 11 `.bin` bobot neural)**:
- `DepthScanner.blaceplugin` (`9,367,552` B)
- `02921df69c59e6dd3bb17223d55c86be.bin` (`354,862,502` B)
- `1d208be63b96960dd46f6ac61f08b7c7.bin` (`1,373,395,084` B)
- `21423698cfc1df66d39b09634ea129c9.bin` (`9,994,350` B)
- `22fff4eb78f578272d1ba3095cf1288b.bin` (`6,854` B)
- `233c2978209e11303d2c3c99019966da.bin` (`9,990,235` B)
- `4145052a32d6ad7c91561e0d39ccd20b.bin` (`99,295,031` B)
- `7b9f721be9f73a7b16b2addf2736fe3c.bin` (`805,625,680` B)
- `856054e19154ea2cb7fc5721b9d6fe24.bin` (`114,642,624` B)
- `a7d77dc13fab5b66814f357c9cfa3dec.bin` (`289,894,353` B)
- `cda968fc663549835c7d829bd48587f6.bin` (`9,990,235` B)
- `d2444ffe1b8012ba188c5f3d357a5c87.bin` (`1,341,445,883` B)

**40 Berkas Preset SVG Trapcode di `C:\Program Files\Adobe\Common\Plug-ins\7.0\MediaCore\Trapcode\Trapcode\SVG\`**:
*(Koreksi jalur bersarang: `Trapcode\Trapcode\SVG\`, bukan `Trapcode\SVG\` sebagaimana tercatat pada survei awal.)*
1. `Basic Circle.svg` (`1,228` B)
2. `Basic Square.svg` (`651` B)
3. `Basic Star.svg` (`888` B)
4. `Basic Triangle.svg` (`675` B)
5. `Circle Cutout.svg` (`1,613` B)
6. `Concentric Circles.svg` (`2,087` B)
7. `Double Loops.svg` (`1,692` B)
8. `Eleven Point Star.svg` (`1,597` B)
9. `Funky star.svg` (`2,595` B)
10. `Gear shape 01.svg` (`1,994` B)
11. `Geometric Blots.svg` (`10,383` B)
12. `Grid 5 x 5 Lines.svg` (`1,376` B)
13. `Grid 7 x7.svg` (`8,599` B)
14. `Kidney 01.svg` (`1,270` B)
15. `Lightning Bolt.svg` (`819` B)
16. `Lots of Circles.svg` (`2,169` B)
17. `Moon.svg` (`909` B)
18. `Petals.svg` (`1,047` B)
19. `Random Circles.svg` (`4,180` B)
20. `Random Lines.svg` (`2,024` B)
21. `Rounded Hexagon.svg` (`970` B)
22. `Simple Magnifier.svg` (`1,003` B)
23. `Square of Lines.svg` (`1,428` B)
24. `Squiggle Line Open 01.svg` (`3,307` B)
25. `Squiggle Outline 01.svg` (`1,622` B)
26. `Squiggle Outline 02.svg` (`3,058` B)
27. `Squiggle Outline 03.svg` (`2,107` B)
28. `Squiggle Outline 04.svg` (`2,119` B)
29. `Squiggle Outline 05.svg` (`1,554` B)
30. `Squiggle Outline 06.svg` (`1,771` B)
31. `Squiggle Outline 07.svg` (`1,796` B)
32. `Squiggle Outline 08.svg` (`1,867` B)
33. `Squiggly Star.svg` (`3,489` B)
34. `Swirled Starfish.svg` (`4,384` B)
35. `Talk Ellipse.svg` (`1,108` B)
36. `Talk Square.svg` (`1,177` B)
37. `Tapered Flame.svg` (`1,057` B)
38. `Target Lines.svg` (`856` B)
39. `Wild Splat.svg` (`15,868` B)
40. `Wrinkled Petals.svg` (`8,594` B)

---

### 4.3 `7.0\MediaCore\Red Giant Universe\` (99 `.aex`)

Seluruh `99` berkas `.aex` Red Giant Universe (`96` di versi `5.1`, `3` di versi `2024.4`: `Universe_Blur_Blur_Premium_AE_Fx.aex`, `Universe_Blur_Box_Bokeh_AE_Fx.aex`, `Universe_Transitions_Bokeh_Transition_AE_Fx.aex`) berstatus `Ignore=0` dengan `GPUVideoFilter.MatchName` = `AE.<eMNA>`.

| # | Path Relatif terhadap `7.0\MediaCore\` | Display Name (`name`) | Kategori (`catg`) | Match Name (`eMNA`) | Status `PluginCache` | Ukuran (B) |
|---:|---|---|---|---|---|---:|
| 1 | `Red Giant Universe\Universe_Blur_Blur_Premium_AE_Fx.aex` | uni.Blur | RG Universe Blur | `Universe_Blur_Blur_Premium` | `Ignore=0` | 1,797,120 |
| 2 | `Red Giant Universe\Universe_Blur_Box_Bokeh_AE_Fx.aex` | uni.Bokeh | RG Universe Blur | `Universe_Blur_Box_Bokeh` | `Ignore=0` | 1,848,832 |
| 3 | `Red Giant Universe\Universe_Blur_Compound_Blur_Premium_AE_Fx.aex` | uni.Compound Blur | RG Universe Blur | `Universe_Compound_Blur_Premium` | `Ignore=0` | 989,904 |
| 4 | `Red Giant Universe\Universe_Blur_Spot_Blur_AE_Fx.aex` | uni.Spot Blur | RG Universe Blur | `Universe_Blur_Spot_Blur` | `Ignore=0` | 986,832 |
| 5 | `Red Giant Universe\Universe_CrumplePop_Finisher_AE_Fx.aex` | uni.Finisher | RG Universe Stylize | `Universe_CrumplePop_Finisher` | `Ignore=0` | 987,856 |
| 6 | `Red Giant Universe\Universe_CrumplePop_Fisheye_Fixer_AE_Fx.aex` | uni.Fisheye Fixer | RG Universe Utilities | `Universe_CrumplePop_Fisheye_Fixer` | `Ignore=0` | 984,784 |
| 7 | `Red Giant Universe\Universe_CrumplePop_Grain16_AE_Fx.aex` | uni.Grain16 | RG Universe Stylize | `Universe_CrumplePop_Grain16` | `Ignore=0` | 988,368 |
| 8 | `Red Giant Universe\Universe_CrumplePop_OverLight_AE_Fx.aex` | uni.OverLight | RG Universe Stylize | `Universe_CrumplePop_OverLight` | `Ignore=0` | 989,392 |
| 9 | `Red Giant Universe\Universe_CrumplePop_ShrinkRay_AE_Fx.aex` | uni.ShrinkRay | RG Universe Stylize | `Universe_CrumplePop_ShrinkRay` | `Ignore=0` | 994,000 |
| 10 | `Red Giant Universe\Universe_Distort_Camera_Shake_Pro_AE_Fx.aex` | uni.Camera Shake | RG Universe Utilities | `Universe_Distort_Camera_Shake_Pro` | `Ignore=0` | 991,440 |
| 11 | `Red Giant Universe\Universe_Distort_Chromatic_Aberration_AE_Fx.aex` | uni.Chromatic Aberration | RG Universe Distort | `Universe_Distort_Chromatic_Aberration` | `Ignore=0` | 1,033,424 |
| 12 | `Red Giant Universe\Universe_Distort_Heatwave_AE_Fx.aex` | uni.Heatwave | RG Universe Distort | `Universe_Distort_Heatwave` | `Ignore=0` | 997,072 |
| 13 | `Red Giant Universe\Universe_Distort_Picture_in_Picture_AE_Fx.aex` | uni.Picture in Picture | RG Universe Utilities | `Universe_Distort_Picture_in_Picture` | `Ignore=0` | 994,000 |
| 14 | `Red Giant Universe\Universe_Distort_Prism_Displacement_AE_Fx.aex` | uni.Prism Displacement | RG Universe Distort | `Universe_Distort_Prism_Displacement` | `Ignore=0` | 999,632 |
| 15 | `Red Giant Universe\Universe_Distort_RGB_Separation_AE_Fx.aex` | uni.RGB Separation | RG Universe Distort | `Universe_Distort_RGB_Separation` | `Ignore=0` | 986,320 |
| 16 | `Red Giant Universe\Universe_Generators_Fractal_Background_AE_Fx.aex` | uni.Fractal Background | RG Universe Generators | `Universe_Generators_Fractal_Background` | `Ignore=0` | 1,001,168 |
| 17 | `Red Giant Universe\Universe_Generators_Gradient_Ramp_AE_Fx.aex` | uni.Gradient Ramp | RG Universe Generators | `Universe_Generators_Gradient_Ramp` | `Ignore=0` | 991,952 |
| 18 | `Red Giant Universe\Universe_Generators_Soft_Gradient_Background_AE_Fx.aex` | uni.Soft Gradient Background | RG Universe Generators | `Universe_Generators_Soft_Gradient_Background` | `Ignore=0` | 999,632 |
| 19 | `Red Giant Universe\Universe_Generators_Spectralicious_AE_Fx.aex` | uni.Spectralicious | RG Universe Generators | `Universe_Generators_Spectralicious` | `Ignore=0` | 999,120 |
| 20 | `Red Giant Universe\Universe_Glow_Chromatic_Glow_AE_Fx.aex` | uni.Chromatic Glow | RG Universe Glow | `Universe_Glow_Chromatic_Glow` | `Ignore=0` | 995,536 |
| 21 | `Red Giant Universe\Universe_Glow_Edge_Glow_Premium_AE_Fx.aex` | uni.Edge Glow | RG Universe Glow | `Universe_Glow_Edge_Glow_Premium` | `Ignore=0` | 986,320 |
| 22 | `Red Giant Universe\Universe_Glow_Glimmer_AE_Fx.aex` | uni.Glimmer | RG Universe Glow | `Universe_Glow_Glimmer` | `Ignore=0` | 1,051,344 |
| 23 | `Red Giant Universe\Universe_Glow_Glo_Fi_Premium_AE_Fx.aex` | uni.Glo Fi | RG Universe Glow | `Universe_Glow_Glo_Fi_Premium` | `Ignore=0` | 994,512 |
| 24 | `Red Giant Universe\Universe_Glow_Glow_AE_Fx.aex` | uni.Glow | RG Universe Glow | `Universe_Glow_Glow` | `Ignore=0` | 1,997,008 |
| 25 | `Red Giant Universe\Universe_Glow_Point_Zoom_AE_Fx.aex` | uni.Point Zoom | RG Universe Glow | `Universe_Glow_Point_Zoom` | `Ignore=0` | 988,880 |
| 26 | `Red Giant Universe\Universe_Glow_Quantum_AE_Fx.aex` | uni.Quantum | RG Universe Glow | `RG_UNI_Glow_Quantum` | `Ignore=0` | 1,012,944 |
| 27 | `Red Giant Universe\Universe_Motion_Graphics_Array_Gun_AE_Fx.aex` | uni.Array Gun | RG Universe Motion Graphics | `Universe_M_G_Array_Gun` | `Ignore=0` | 1,055,952 |
| 28 | `Red Giant Universe\Universe_Motion_Graphics_HUD_Components_AE_Fx.aex` | uni.HUD Components | RG Universe Motion Graphics | `Universe_Visualizations_HUD_Components` | `Ignore=0` | 1,330,384 |
| 29 | `Red Giant Universe\Universe_Motion_Graphics_Line_AE_Fx.aex` | uni.Line | RG Universe Motion Graphics | `Universe_Motion_Graphics_Draw_Path` | `Ignore=0` | 1,069,776 |
| 30 | `Red Giant Universe\Universe_Motion_Graphics_Progresso_AE_Fx.aex` | uni.Progresso | RG Universe Motion Graphics | `Universe_M_G_Progresso` | `Ignore=0` | 1,057,488 |
| 31 | `Red Giant Universe\Universe_Motion_Graphics_Reframe_AE_Fx.aex` | uni.Reframe | RG Universe Motion Graphics | `RG_UNI_M_G_Reframe` | `Ignore=0` | 996,560 |
| 32 | `Red Giant Universe\Universe_Noise_Turbulence_Noise_AE_Fx.aex` | uni.Turbulence Noise | RG Universe Generators | `Universe_Generators_TurNoise` | `Ignore=0` | 991,440 |
| 33 | `Red Giant Universe\Universe_Stylize_Analog_AE_Fx.aex` | uni.Analog | RG Universe Stylize | `RG_UNI_Stylize_Analog` | `Ignore=0` | 1,031,888 |
| 34 | `Red Giant Universe\Universe_Stylize_Carousel_AE_Fx.aex` | uni.Carousel | RG Universe Stylize | `Universe_Stylize_Carousel` | `Ignore=0` | 993,488 |
| 35 | `Red Giant Universe\Universe_Stylize_ChromaTown_AE_Fx.aex` | uni.ChromaTown | RG Universe Stylize | `RG_UNI_Chromatown` | `Ignore=0` | 1,005,776 |
| 36 | `Red Giant Universe\Universe_Stylize_Electrify_AE_Fx.aex` | uni.Electrify | RG Universe Stylize | `RG_UNI_Stylize_Electrify` | `Ignore=0` | 1,005,264 |
| 37 | `Red Giant Universe\Universe_Stylize_Glitch_AE_Fx.aex` | uni.Glitch | RG Universe Stylize | `Universe_Stylize_Glitch` | `Ignore=0` | 1,007,312 |
| 38 | `Red Giant Universe\Universe_Stylize_Holomatrix_AE_Fx.aex` | uni.Holomatrix II | RG Universe Stylize | `Universe_Distort_Holomatrix` | `Ignore=0` | 1,054,416 |
| 39 | `Red Giant Universe\Universe_Stylize_Knoll_Light_Factory_EZ_AE_Fx.aex` | uni.Knoll Light Factory EZ | RG Universe Stylize | `Universe_Knoll_Light_Factory_EZ` | `Ignore=0` | 996,048 |
| 40 | `Red Giant Universe\Universe_Stylize_Misfire_Premium_AE_Fx.aex` | uni.MisFire | RG Universe Stylize | `Universe_Misfire_Premium` | `Ignore=0` | 1,019,600 |
| 41 | `Red Giant Universe\Universe_Stylize_Multitone_AE_Fx.aex` | uni.Multitone | RG Universe Stylize | `RG_UNI_Stylize_Multitone` | `Ignore=0` | 985,808 |
| 42 | `Red Giant Universe\Universe_Stylize_Noir_Moderne_AE_Fx.aex` | uni.Noir | RG Universe Stylize | `Universe_Stylize_Noir_Moderne` | `Ignore=0` | 989,904 |
| 43 | `Red Giant Universe\Universe_Stylize_RetroGrade_AE_Fx.aex` | uni.RetroGrade | RG Universe Stylize | `Universe_CrumplePop_RetroGrade` | `Ignore=0` | 1,002,192 |
| 44 | `Red Giant Universe\Universe_Stylize_Sketchify_AE_Fx.aex` | uni.Sketchify | RG Universe Stylize | `Universe_Stylize_Sketchify` | `Ignore=0` | 990,416 |
| 45 | `Red Giant Universe\Universe_Stylize_Symbol_Mapper_AE_Fx.aex` | uni.Symbol Mapper | RG Universe Stylize | `Universe_Stylize_Symbol_Mapper` | `Ignore=0` | 999,120 |
| 46 | `Red Giant Universe\Universe_Stylize_Texturize_AE_Fx.aex` | uni.Texturize | RG Universe Stylize | `Universe_Stylize_Texturize` | `Ignore=0` | 992,464 |
| 47 | `Red Giant Universe\Universe_Stylize_Texturize_Motion_AE_Fx.aex` | uni.Texturize Motion | RG Universe Stylize | `MX_UNI_Stylize_Texturize_Motion` | `Ignore=0` | 1,000,656 |
| 48 | `Red Giant Universe\Universe_Stylize_VHS_AE_Fx.aex` | uni.VHS | RG Universe Stylize | `Universe_Stylize_VHS` | `Ignore=0` | 1,019,088 |
| 49 | `Red Giant Universe\Universe_Text_AV_Club_AE_Fx.aex` | uni.AV Club | RG Universe Stylize | `Universe_Text_AV_Club` | `Ignore=0` | 992,464 |
| 50 | `Red Giant Universe\Universe_Text_Ecto_AE_Fx.aex` | uni.Ecto | RG Universe Stylize | `Universe_Text_Ecto` | `Ignore=0` | 1,005,776 |
| 51 | `Red Giant Universe\Universe_Text_Glo_Fi_II_AE_Fx.aex` | uni.Glo Fi II | RG Universe Stylize | `Universe_Text_Glo_Fi_II` | `Ignore=0` | 1,001,168 |
| 52 | `Red Giant Universe\Universe_Text_Hacker_Text_AE_Fx.aex` | uni.Hacker Text | RG Universe Text | `Universe_Text_Hacker_Text` | `Ignore=0` | 1,080,528 |
| 53 | `Red Giant Universe\Universe_Text_Long_Shadow_AE_Fx.aex` | uni.Long Shadow | RG Universe Stylize | `Universe_Text_Long_Shadow` | `Ignore=0` | 990,928 |
| 54 | `Red Giant Universe\Universe_Text_Luster_AE_Fx.aex` | uni.Luster | RG Universe Stylize | `Universe_Text_Luster` | `Ignore=0` | 1,004,752 |
| 55 | `Red Giant Universe\Universe_Text_Numbers_AE_Fx.aex` | uni.Numbers | RG Universe Text | `Universe_Text_Numbers` | `Ignore=0` | 1,059,536 |
| 56 | `Red Giant Universe\Universe_Text_Screen_Text_AE_Fx.aex` | uni.Screen Text | RG Universe Text | `Universe_Text_Screen_Text` | `Ignore=0` | 1,043,664 |
| 57 | `Red Giant Universe\Universe_Text_Text_Tile_AE_Fx.aex` | uni.Text Tile | RG Universe Text | `Universe_Text_Text_Tile` | `Ignore=0` | 1,372,880 |
| 58 | `Red Giant Universe\Universe_Text_Title_Motion_AE_Fx.aex` | uni.Title Motion | RG Universe Text | `Universe_Utilities_Title_Motion` | `Ignore=0` | 1,054,928 |
| 59 | `Red Giant Universe\Universe_Text_Type_Cast_AE_Fx.aex` | uni.Type Cast | RG Universe Text | `Universe_Text_Type_Cast` | `Ignore=0` | 1,041,616 |
| 60 | `Red Giant Universe\Universe_Text_Type_On_AE_Fx.aex` | uni.Type On | RG Universe Text | `Universe_Text_Type_On` | `Ignore=0` | 1,054,928 |
| 61 | `Red Giant Universe\Universe_Text_Typographic_AE_Fx.aex` | uni.Typographic | RG Universe Text | `RG_UNI_Text_Typographic` | `Ignore=0` | 1,079,504 |
| 62 | `Red Giant Universe\Universe_Transitions_Blinds_AE_Fx.aex` | uni.Blinds | RG Universe Transitions | `Universe_Transitions_Blinds` | `Ignore=0` | 993,488 |
| 63 | `Red Giant Universe\Universe_Transitions_Bokeh_Transition_AE_Fx.aex` | uni.Bokeh Transition | RG Universe Transitions | `Universe_Transitions_Bokeh` | `Ignore=0` | 1,819,136 |
| 64 | `Red Giant Universe\Universe_Transitions_Camera_Shake_Transition_AE_Fx.aex` | uni.Camera Shake Transition | RG Universe Transitions | `Universe_Transitions_Camera_Shake_Transition` | `Ignore=0` | 990,416 |
| 65 | `Red Giant Universe\Universe_Transitions_Carousel_Transition_AE_Fx.aex` | uni.Carousel Transition | RG Universe Transitions | `Universe_Transitions_Carousel_Transition` | `Ignore=0` | 997,584 |
| 66 | `Red Giant Universe\Universe_Transitions_Channel_Blur_AE_Fx.aex` | uni.Channel Blur | RG Universe Transitions | `Universe_Transitions_Channel_Blur` | `Ignore=0` | 988,368 |
| 67 | `Red Giant Universe\Universe_Transitions_Channel_Surf_AE_Fx.aex` | uni.Channel Surf | RG Universe Transitions | `Universe_Transitions_Channel_Surf` | `Ignore=0` | 997,584 |
| 68 | `Red Giant Universe\Universe_Transitions_Clock_Wipe_AE_Fx.aex` | uni.Clock Wipe | RG Universe Transitions | `Universe_Transitions_Clock_Wipe` | `Ignore=0` | 988,368 |
| 69 | `Red Giant Universe\Universe_Transitions_Color_Mosaic_AE_Fx.aex` | uni.Color Mosaic Transition | RG Universe Transitions | `Universe_Transitions_Color_Mosaic` | `Ignore=0` | 1,001,680 |
| 70 | `Red Giant Universe\Universe_Transitions_Color_Stripe_AE_Fx.aex` | uni.Color Stripe | RG Universe Transitions | `Universe_Transitions_Color_Stripe` | `Ignore=0` | 994,512 |
| 71 | `Red Giant Universe\Universe_Transitions_Cube_AE_Fx.aex` | uni.Cube | RG Universe Transitions | `Universe_Transitions_Cube` | `Ignore=0` | 990,416 |
| 72 | `Red Giant Universe\Universe_Transitions_Diamond_Wave_AE_Fx.aex` | uni.Diamond Wave | RG Universe Transitions | `Universe_Transitions_Diamond_Wave` | `Ignore=0` | 996,560 |
| 73 | `Red Giant Universe\Universe_Transitions_Dolly_Fade_AE_Fx.aex` | uni.Dolly Fade | RG Universe Transitions | `Universe_Transitions_Dolly_Fade` | `Ignore=0` | 988,880 |
| 74 | `Red Giant Universe\Universe_Transitions_Exposure_Blur_AE_Fx.aex` | uni.Exposure Blur | RG Universe Transitions | `Universe_Exposure_Blur_Premium` | `Ignore=0` | 998,096 |
| 75 | `Red Giant Universe\Universe_Transitions_Film_Transition_AE_Fx.aex` | uni.Film Transition | RG Universe Transitions | `Universe_Transitions_Film_Transition` | `Ignore=0` | 990,928 |
| 76 | `Red Giant Universe\Universe_Transitions_Flicker_Cut_AE_Fx.aex` | uni.Flicker Cut | RG Universe Transitions | `Universe_Transitions_Flicker_Cut` | `Ignore=0` | 990,928 |
| 77 | `Red Giant Universe\Universe_Transitions_Fold_AE_Fx.aex` | uni.Fold | RG Universe Transitions | `Universe_Transitions_Fold` | `Ignore=0` | 994,000 |
| 78 | `Red Giant Universe\Universe_Transitions_Glitch_Transition_AE_Fx.aex` | uni.Glitch Transition | RG Universe Transitions | `Universe_Transitions_Glitch_Transition` | `Ignore=0` | 1,014,992 |
| 79 | `Red Giant Universe\Universe_Transitions_HalfLight_AE_Fx.aex` | uni.HalfLight | RG Universe Transitions | `Universe_Transitions_HalfLight` | `Ignore=0` | 996,560 |
| 80 | `Red Giant Universe\Universe_Transitions_Inside_Cube_AE_Fx.aex` | uni.Inside Cube | RG Universe Transitions | `Universe_Transitions_Inside_Cube` | `Ignore=0` | 990,416 |
| 81 | `Red Giant Universe\Universe_Transitions_Knoll_Light_Transition_AE_Fx.aex` | uni.Knoll Light Transition | RG Universe Transitions | `Universe_Transitions_Knoll_Light_Transition` | `Ignore=0` | 996,560 |
| 82 | `Red Giant Universe\Universe_Transitions_Linear_Wipe_AE_Fx.aex` | uni.Linear Wipe | RG Universe Transitions | `Universe_Transitions_Linear_Wipe` | `Ignore=0` | 991,440 |
| 83 | `Red Giant Universe\Universe_Transitions_RetroGrade_Transition_AE_Fx.aex` | uni.RetroGrade Transition | RG Universe Transitions | `Universe_Transitions_RetroGrade_Transition` | `Ignore=0` | 1,003,216 |
| 84 | `Red Giant Universe\Universe_Transitions_Rubics_Cube_AE_Fx.aex` | uni.Rubix Cube | RG Universe Transitions | `Universe_Transitions_Rubics_Cube` | `Ignore=0` | 994,000 |
| 85 | `Red Giant Universe\Universe_Transitions_Shape_Wipe_AE_Fx.aex` | uni.Shape Wipe | RG Universe Transitions | `Universe_Transitions_Shape_Wipe` | `Ignore=0` | 992,976 |
| 86 | `Red Giant Universe\Universe_Transitions_Slide_AE_Fx.aex` | uni.Slide | RG Universe Transitions | `Universe_Transitions_Slide` | `Ignore=0` | 992,464 |
| 87 | `Red Giant Universe\Universe_Transitions_Soft_Edge_Wipe_Premium_AE_Fx.aex` | uni.Soft Edge Wipe | RG Universe Transitions | `Universe_Soft_Edge_Wipe_Premium` | `Ignore=0` | 993,488 |
| 88 | `Red Giant Universe\Universe_Transitions_Spectralicious_Transition_AE_Fx.aex` | uni.Spectralicious Transition | RG Universe Transitions | `Universe_Transitions_Spectralicious_Transition` | `Ignore=0` | 991,952 |
| 89 | `Red Giant Universe\Universe_Transitions_Stretch_AE_Fx.aex` | uni.Stretch | RG Universe Transitions | `RG_UNI_Transition_Stretch` | `Ignore=0` | 988,368 |
| 90 | `Red Giant Universe\Universe_Transitions_Swish_Pan_Premium_AE_Fx.aex` | uni.Swish Pan | RG Universe Transitions | `Universe_Swish_Pan_Premium` | `Ignore=0` | 989,392 |
| 91 | `Red Giant Universe\Universe_Transitions_Triangle_Wave_AE_Fx.aex` | uni.Triangle Wave | RG Universe Transitions | `Universe_Transitions_Triangle_Wave` | `Ignore=0` | 995,024 |
| 92 | `Red Giant Universe\Universe_Transitions_Turbulence_Transition_AE_Fx.aex` | uni.Turbulence Transition | RG Universe Transitions | `Universe_Transitions_Turbulence_Transition` | `Ignore=0` | 992,464 |
| 93 | `Red Giant Universe\Universe_Transitions_Unfold_AE_Fx.aex` | uni.Unfold | RG Universe Transitions | `Universe_Transitions_Unfold` | `Ignore=0` | 993,488 |
| 94 | `Red Giant Universe\Universe_Transitions_VHS_Transition_AE_Fx.aex` | uni.VHS Transition | RG Universe Transitions | `Universe_Transitions_VHS_Transition` | `Ignore=0` | 1,004,240 |
| 95 | `Red Giant Universe\Universe_Transitions_Warp_AE_Fx.aex` | uni.Warp | RG Universe Transitions | `RG_UNI_Transition_Warp` | `Ignore=0` | 995,024 |
| 96 | `Red Giant Universe\Universe_Utilities_Logo_Motion_AE_Fx.aex` | uni.Logo Motion | RG Universe Motion Graphics | `Universe_Utilities_Logo_Motion` | `Ignore=0` | 1,007,824 |
| 97 | `Red Giant Universe\Universe_Utilities_Modes_AE_Fx.aex` | uni.Modes | RG Universe Utilities | `RG_UNI_Utilities_Modes` | `Ignore=0` | 1,016,016 |
| 98 | `Red Giant Universe\Universe_Utilities_Socialize_AE_Fx.aex` | uni.Socialize | RG Universe Utilities | `RG_UNI_Utilities_Socialize` | `Ignore=0` | 987,344 |
| 99 | `Red Giant Universe\Universe_Utilities_Unmult_Premium_AE_Fx.aex` | uni.Unmult | RG Universe Utilities | `Universe_Utilities_Unmult_Premium` | `Ignore=0` | 1,965,776 |

---

### 4.4 `7.0\MediaCore\BorisFX\Continuum\` — BorisFX Continuum 18 (478 `.aex`)

Penerbit: `Boris FX, Inc.`, `FileVersion` `18.0.0.159` (`2024-10-29`), didukung pustaka bersama `BCCPlus.dll` (`27.26` MB) dan `C:\Program Files\BorisFX\ContinuumAE\18\lib\*` (termasuk `mocha4bcc.dll` `11.5.2.37`). Terdiri atas `159` stub `BCC+` / bernama non-`BCC` (`33,784` B) dan `319` stub `BCC*.aex` (`46,584`–`54,264` B, termasuk transisi Premiere `*PrTr.aex` dan efek ML: `DeNoise ML.aex`, `License Plate ML.aex`, `Motion Blur ML.aex`, `Retimer ML.aex`, `UpRes ML.aex`, `Witness Protection ML.aex`). Catatan cache: `477` berkas bertanda `Ignore=1`, sedangkan `Transform.aex` (`BCC+Transform`) memiliki `Ignore=0` (`AE.ADBE Geometry`).

| # | Path Relatif terhadap `7.0\MediaCore\` | Display Name (`name`) | Kategori (`catg`) | Match Name (`eMNA`) | Status `PluginCache` | Ukuran (B) |
|---:|---|---|---|---|---|---:|
| 1 | `BorisFX\Continuum\Ambient Light.aex` | BCC+Ambient Light | BCC Lights | `BCC_AMBIENTLIGHT` | `Ignore=1` | 33,784 |
| 2 | `BorisFX\Continuum\Atmospheric Glow Dissolve.aex` | BCC+Atmospheric Glow Dissolve | BCC Transitions | `BCC_ATMOSPHERICGLOWDISSOLVE` | `Ignore=1` | 33,784 |
| 3 | `BorisFX\Continuum\Atmospheric Glow.aex` | BCC+Atmospheric Glow | BCC Film Style | `BCC_ATMOSPHERICGLOW` | `Ignore=1` | 33,784 |
| 4 | `BorisFX\Continuum\Audio Visualizer.aex` | BCC+Audio Visualizer | BCC Time | `BCC_AUDIOVISUALIZER` | `Ignore=1` | 33,784 |
| 5 | `BorisFX\Continuum\BCC3WayColorGrade.aex` | BCC 3 Way Color Grade | BCC Color & Tone | `BCC6ThreeWayCC` | `Ignore=1` | 54,264 |
| 6 | `BorisFX\Continuum\BCC3dImageShatter.aex` | BCC 3D Image Shatter | BCC Perspective | `BCC33D Image Shatter` | `Ignore=1` | 54,264 |
| 7 | `BorisFX\Continuum\BCCAdvancedComposite.aex` | BCC Composite | BCC Key & Blend | `BCC3Composite` | `Ignore=1` | 54,264 |
| 8 | `BorisFX\Continuum\BCCAlphaPixelNoise.aex` | BCC Alpha Pixel Noise OBS | BCC Obsolete | `BCC3Alpha Pixel Noise` | `Ignore=1` | 54,264 |
| 9 | `BorisFX\Continuum\BCCAlphaProcess.aex` | BCC Alpha Process | BCC Key & Blend | `BCC3Alpha Process` | `Ignore=1` | 54,264 |
| 10 | `BorisFX\Continuum\BCCAlphaSpotlight.aex` | BCC Alpha Spotlight OBS | BCC Obsolete | `BCC3Alpha Spotlight` | `Ignore=1` | 54,264 |
| 11 | `BorisFX\Continuum\BCCArtistsPoster.aex` | BCC Artist's Poster | BCC Art Looks | `BCC3Artists Poster` | `Ignore=1` | 54,264 |
| 12 | `BorisFX\Continuum\BCCBeatReactor.aex` | BCC Beat Reactor | BCC Time | `BCC Beat Reactor` | `Ignore=1` | 54,264 |
| 13 | `BorisFX\Continuum\BCCBeautyStudio.aex` | BCC Beauty Studio OBSOLETE | BCC Obsolete | `BCC Beauty Studio` | `Ignore=1` | 54,264 |
| 14 | `BorisFX\Continuum\BCCBlobsWipe.aex` | BCC Blobs Wipe | BCC Transitions | `BCC Blobs Wipe` | `Ignore=1` | 54,264 |
| 15 | `BorisFX\Continuum\BCCBlobsWipePrTr.aex` | BCC Blobs Wipe | BCC Transitions | `BCC Blobs WipePrTr` | `Ignore=1` | 54,264 |
| 16 | `BorisFX\Continuum\BCCBlur.aex` | BCC Blur | BCC Obsolete | `BCC3Blur` | `Ignore=1` | 54,264 |
| 17 | `BorisFX\Continuum\BCCBlur4.aex` | BCC VR Blur | BCC VR | `BCC VR Blur` | `Ignore=1` | 54,264 |
| 18 | `BorisFX\Continuum\BCCBlurDissolve.aex` | BCC Blur Dissolve OBSOLETE | BCC Obsolete | `BCC Blur Dissolve` | `Ignore=1` | 54,264 |
| 19 | `BorisFX\Continuum\BCCBlurDissolvePrTr.aex` | BCC Blur Dissolve OBSOLETE | BCC Obsolete | `BCC Blur DissolvePrTr` | `Ignore=1` | 54,264 |
| 20 | `BorisFX\Continuum\BCCBoostBlend.aex` | BCC Boost Blend OBS | BCC Obsolete | `BCC3Boost Blend` | `Ignore=1` | 54,264 |
| 21 | `BorisFX\Continuum\BCCBrightnessContrast.aex` | BCC Brightness-Contrast | BCC Color & Tone | `BCC3Brightness-Contrast` | `Ignore=1` | 54,264 |
| 22 | `BorisFX\Continuum\BCCBroadcastSafe.aex` | BCC Broadcast Safe | BCC Image Restoration | `BCC Broadcast Safe` | `Ignore=1` | 54,264 |
| 23 | `BorisFX\Continuum\BCCBulge.aex` | BCC Bulge | BCC Warp | `BCC3Bulge` | `Ignore=1` | 54,264 |
| 24 | `BorisFX\Continuum\BCCBumpBrick.aex` | BCC Brick OBSOLETE | BCC Obsolete | `BCC3Brick` | `Ignore=1` | 54,264 |
| 25 | `BorisFX\Continuum\BCCBumpMap.aex` | BCC Bump Map | BCC Art Looks | `BCC3Bump Map` | `Ignore=1` | 54,264 |
| 26 | `BorisFX\Continuum\BCCBumpRock.aex` | BCC Rock OBSOLETE | BCC Obsolete | `BCC3Rock` | `Ignore=1` | 54,264 |
| 27 | `BorisFX\Continuum\BCCBurntFilm.aex` | BCC Burnt Film | BCC Transitions | `BCC3Burnt Film` | `Ignore=1` | 54,264 |
| 28 | `BorisFX\Continuum\BCCBurntFilmPrTr.aex` | BCC Burnt Film | BCC Transitions | `BCC Burnt FilmPrTr` | `Ignore=1` | 54,264 |
| 29 | `BorisFX\Continuum\BCCCardArray.aex` | BCC Wild Cards | BCC Particles | `BCC Card Array` | `Ignore=1` | 54,264 |
| 30 | `BorisFX\Continuum\BCCCartoonLight.aex` | BCC Rays Cartoon OBSOLETE | BCC Obsolete | `BCC3Rays Cartoon` | `Ignore=1` | 54,264 |
| 31 | `BorisFX\Continuum\BCCCartoonLook.aex` | BCC Cartoon Look | BCC Art Looks | `BCC6Cartoon2Look` | `Ignore=1` | 54,264 |
| 32 | `BorisFX\Continuum\BCCCartooner.aex` | BCC Cartooner | BCC Art Looks | `BCC3Cartooner` | `Ignore=1` | 54,264 |
| 33 | `BorisFX\Continuum\BCCCaustics.aex` | BCC Caustics | BCC Textures | `BCC3Caustics` | `Ignore=1` | 54,264 |
| 34 | `BorisFX\Continuum\BCCCheckerWipe.aex` | BCC Checker Wipe | BCC Transitions | `BCCChecker Wipe` | `Ignore=1` | 54,264 |
| 35 | `BorisFX\Continuum\BCCCheckerWipePrTr.aex` | BCC Checker Wipe | BCC Transitions | `BCCChecker WipePrTr` | `Ignore=1` | 54,264 |
| 36 | `BorisFX\Continuum\BCCChromaKey.aex` | BCC Chroma Key | BCC Key & Blend | `BCC3Chroma Key` | `Ignore=1` | 54,264 |
| 37 | `BorisFX\Continuum\BCCChromaKeyStudio.aex` | BCC Chroma Key Studio | BCC Key & Blend | `BCC Chroma Key Studio` | `Ignore=1` | 54,264 |
| 38 | `BorisFX\Continuum\BCCCloth.aex` | BCC Cloth OBSOLETE | BCC Obsolete | `BCC3Cloth` | `Ignore=1` | 54,264 |
| 39 | `BorisFX\Continuum\BCCClouds.aex` | BCC Clouds OBSOLETE | BCC Obsolete | `BCC3Clouds` | `Ignore=1` | 54,264 |
| 40 | `BorisFX\Continuum\BCCColorBalance.aex` | BCC Color Balance | BCC Color & Tone | `BCC3Color Balance` | `Ignore=1` | 54,264 |
| 41 | `BorisFX\Continuum\BCCColorChoker.aex` | BCC Color Choker | BCC Stylize | `BCC4Color Choker` | `Ignore=1` | 54,264 |
| 42 | `BorisFX\Continuum\BCCColorCorrection.aex` | BCC Color Correction | BCC Color & Tone | `BCC3Color Correction` | `Ignore=1` | 54,264 |
| 43 | `BorisFX\Continuum\BCCColorMatch.aex` | BCC Color Match | BCC Color & Tone | `BCC3Color Match` | `Ignore=1` | 54,264 |
| 44 | `BorisFX\Continuum\BCCColorPalette.aex` | BCC Color Palette OBS | BCC Obsolete | `BCC3Color Palette` | `Ignore=1` | 54,264 |
| 45 | `BorisFX\Continuum\BCCColorize.aex` | BCC Colorize | BCC Color & Tone | `BCC3Colorize` | `Ignore=1` | 54,264 |
| 46 | `BorisFX\Continuum\BCCColorizeGlow.aex` | BCC Colorize Glow | BCC Stylize | `BCC3Colorize Glow` | `Ignore=1` | 54,264 |
| 47 | `BorisFX\Continuum\BCCColorizeGlowDissolve.aex` | BCC Colorize Glow Dissolve | BCC Transitions | `BCC Colorize Glow Dissolve` | `Ignore=1` | 54,264 |
| 48 | `BorisFX\Continuum\BCCColorizeGlowDissolvePrTr.aex` | BCC Colorize Glow Dissolve | BCC Transitions | `BCC Colorize Glow DissolvePrTr` | `Ignore=1` | 54,264 |
| 49 | `BorisFX\Continuum\BCCComet.aex` | BCC Comet OBSOLETE | BCC Obsolete | `BCC3Comet` | `Ignore=1` | 54,264 |
| 50 | `BorisFX\Continuum\BCCCompositeChoker.aex` | BCC Composite Choker | BCC Key & Blend | `BCC3Composite Choker` | `Ignore=1` | 54,264 |
| 51 | `BorisFX\Continuum\BCCCompositeDissolve.aex` | BCC Composite Dissolve | BCC Transitions | `BCC Composite Dissolve` | `Ignore=1` | 54,264 |
| 52 | `BorisFX\Continuum\BCCCompositeDissolvePrTr.aex` | BCC Composite Dissolve | BCC Transitions | `BCC Composite DissolvePrTr` | `Ignore=1` | 54,264 |
| 53 | `BorisFX\Continuum\BCCCornerPin.aex` | BCC Corner Pin OBS | BCC Obsolete | `BCC3CornerPin` | `Ignore=1` | 54,264 |
| 54 | `BorisFX\Continuum\BCCCornerPinStudio.aex` | BCC Corner Pin Studio | BCC Match Move | `BCC Corner Pin Studio` | `Ignore=1` | 54,264 |
| 55 | `BorisFX\Continuum\BCCCorrectSelected.aex` | BCC Correct Selected Color | BCC Color & Tone | `BCC3Correct Selected Color` | `Ignore=1` | 54,264 |
| 56 | `BorisFX\Continuum\BCCCrashZoomDissolve.aex` | BCC Crash Zoom Dissolve OBSOLETE | BCC Obsolete | `BCC Crash Zoom Dissolve` | `Ignore=1` | 54,264 |
| 57 | `BorisFX\Continuum\BCCCrashZoomDissolvePrTr.aex` | BCC Crash Zoom Dissolve OBSOLETE | BCC Obsolete | `BCC Crash Zoom DissolvePrTr` | `Ignore=1` | 54,264 |
| 58 | `BorisFX\Continuum\BCCCrissCrossWipe.aex` | BCC Criss-Cross Wipe | BCC Transitions | `BCC3Criss-Cross Wipe` | `Ignore=1` | 54,264 |
| 59 | `BorisFX\Continuum\BCCCrissCrossWipePrTr.aex` | BCC Criss-Cross Wipe | BCC Transitions | `BCC Criss-Cross WipePrTr` | `Ignore=1` | 54,264 |
| 60 | `BorisFX\Continuum\BCCCrossGlitch.aex` | BCC Cross Glitch OBSOLETE | BCC Obsolete | `BCC Cross Glitch` | `Ignore=1` | 54,264 |
| 61 | `BorisFX\Continuum\BCCCrossGlitchPrTr.aex` | BCC Cross Glitch OBSOLETE | BCC Obsolete | `BCC Cross GlitchPrTr` | `Ignore=1` | 54,264 |
| 62 | `BorisFX\Continuum\BCCCrossMelt.aex` | BCC Cross Melt | BCC Transitions | `BCC Cross Melt` | `Ignore=1` | 54,264 |
| 63 | `BorisFX\Continuum\BCCCrossMeltPrTr.aex` | BCC Cross Melt | BCC Transitions | `BCC Cross MeltPrTr` | `Ignore=1` | 54,264 |
| 64 | `BorisFX\Continuum\BCCCrossZoom.aex` | BCC Cross Zoom OBSOLETE | BCC Obsolete | `BCC Cross Zoom` | `Ignore=1` | 54,264 |
| 65 | `BorisFX\Continuum\BCCCrossZoomPrTr.aex` | BCC Cross Zoom OBSOLETE | BCC Obsolete | `BCC Cross ZoomPrTr` | `Ignore=1` | 54,264 |
| 66 | `BorisFX\Continuum\BCCCube.aex` | BCC Cube | BCC Perspective | `BCC3Cube` | `Ignore=1` | 54,264 |
| 67 | `BorisFX\Continuum\BCCCurl.aex` | BCC Curl | BCC Warp | `BCC Curl` | `Ignore=1` | 54,264 |
| 68 | `BorisFX\Continuum\BCCCurlDissolve.aex` | BCC Curl Dissolve | BCC Transitions | `BCC Curl Dissolve` | `Ignore=1` | 54,264 |
| 69 | `BorisFX\Continuum\BCCCurlDissolvePrTr.aex` | BCC Curl Dissolve | BCC Transitions | `BCC Curl DissolvePrTr` | `Ignore=1` | 54,264 |
| 70 | `BorisFX\Continuum\BCCCylinder.aex` | BCC Cylinder | BCC Perspective | `BCC3Cylinder` | `Ignore=1` | 54,264 |
| 71 | `BorisFX\Continuum\BCCDVE.aex` | BCC DVE OBSOLETE | BCC Obsolete | `BCC3DVE` | `Ignore=1` | 54,264 |
| 72 | `BorisFX\Continuum\BCCDVEBasic.aex` | BCC DVE Basic OBSOLETE | BCC Obsolete | `BCC3DVE Basic` | `Ignore=1` | 54,264 |
| 73 | `BorisFX\Continuum\BCCDVFixer.aex` | BCC DV Fixer OBSOLETE | BCC Obsolete | `BCC6DV Fixer` | `Ignore=1` | 54,264 |
| 74 | `BorisFX\Continuum\BCCDamageTV.aex` | BCC Damaged TV | BCC Stylize | `BCC4Damaged TV` | `Ignore=1` | 54,264 |
| 75 | `BorisFX\Continuum\BCCDamagedTVDissolve.aex` | BCC Damaged TV Dissolve | BCC Transitions | `BCC Damaged TV Dissolve` | `Ignore=1` | 54,264 |
| 76 | `BorisFX\Continuum\BCCDamagedTVDissolvePrTr.aex` | BCC Damaged TV Dissolve | BCC Transitions | `BCC Damaged TV DissolvePrTr` | `Ignore=1` | 54,264 |
| 77 | `BorisFX\Continuum\BCCDeInterlace.aex` | BCC Deinterlace | BCC Film Style | `BCC3Deinterlace` | `Ignore=1` | 54,264 |
| 78 | `BorisFX\Continuum\BCCDeNoise.aex` | BCC DeNoise OBS | BCC Obsolete | `BCC3DeNoise` | `Ignore=1` | 54,264 |
| 79 | `BorisFX\Continuum\BCCDegrain.aex` | BCC DeGrain OBS | BCC Obsolete | `BCC3DeGrain` | `Ignore=1` | 54,264 |
| 80 | `BorisFX\Continuum\BCCDirectionalBlur.aex` | BCC Directional Blur OBSOLETE | BCC Obsolete | `BCC3Directional Blur` | `Ignore=1` | 54,264 |
| 81 | `BorisFX\Continuum\BCCDisplacementMap.aex` | BCC Displacement Map | BCC Warp | `BCC3Displacement Map` | `Ignore=1` | 54,264 |
| 82 | `BorisFX\Continuum\BCCDropShadow.aex` | BCC Drop Shadow | BCC Stylize | `BCC3Drop Shadow` | `Ignore=1` | 54,264 |
| 83 | `BorisFX\Continuum\BCCDropoutFixer.aex` | BCC Dropout Fixer | BCC Image Restoration | `BCC Dropout Fixer` | `Ignore=1` | 54,264 |
| 84 | `BorisFX\Continuum\BCCDustnScratches.aex` | BCC Dust and Scratches | BCC Image Restoration | `BCC3Dust and Scratches` | `Ignore=1` | 54,264 |
| 85 | `BorisFX\Continuum\BCCEdgeCleaner.aex` | BCC Edge Cleaner OBSOLETE | BCC Obsolete | `BCC Edge Cleaner` | `Ignore=1` | 54,264 |
| 86 | `BorisFX\Continuum\BCCEdgeGrunge.aex` | BCC Edge Grunge | BCC Stylize | `BCC Edge Grunge` | `Ignore=1` | 54,264 |
| 87 | `BorisFX\Continuum\BCCEdgeLighting.aex` | BCC Edge Lighting | BCC Lights | `BCC3Edge Lighting` | `Ignore=1` | 54,264 |
| 88 | `BorisFX\Continuum\BCCEmboss.aex` | BCC Emboss | BCC Stylize | `BCC3Emboss` | `Ignore=1` | 54,264 |
| 89 | `BorisFX\Continuum\BCCExtrudedEPS.aex` | BCC Extruded EPS | BCC 3D Objects | `ScriptEP` | `Ignore=1` | 46,584 |
| 90 | `BorisFX\Continuum\BCCExtrudedSpline.aex` | BCC Extruded Spline | BCC 3D Objects | `ScriptSP` | `Ignore=1` | 46,584 |
| 91 | `BorisFX\Continuum\BCCExtrudedText.aex` | BCC Extruded Text | BCC 3D Objects | `ScriptET` | `Ignore=1` | 53,240 |
| 92 | `BorisFX\Continuum\BCCFXBrowser.aex` | BCC FX Browser | BCC Browser | `BCCFXBrowser` | `Ignore=1` | 54,264 |
| 93 | `BorisFX\Continuum\BCCFastBlur.aex` | BCC Pyramid Blur OBSOLETE | BCC Obsolete | `BCC3Pyramid Blur` | `Ignore=1` | 54,264 |
| 94 | `BorisFX\Continuum\BCCFastFilmGlow.aex` | BCC Fast Film Glow OBSOLETE | BCC Obsolete | `BCC Fast Film Glow` | `Ignore=1` | 54,264 |
| 95 | `BorisFX\Continuum\BCCFastFilmGlowDissolve.aex` | BCC Fast Film Glow Dissolve OBSOLETE | BCC Obsolete | `BCC Fast Film Glow Dissolve` | `Ignore=1` | 54,264 |
| 96 | `BorisFX\Continuum\BCCFastFilmGlowDissolvePrTr.aex` | BCC Fast Film Glow Dissolve OBSOLETE | BCC Obsolete | `BCC Fast Film Glow DissolvePrTr` | `Ignore=1` | 54,264 |
| 97 | `BorisFX\Continuum\BCCFastFilmProcess.aex` | BCC Fast Film Process OBSOLETE | BCC Obsolete | `BCC Fast Film Process` | `Ignore=1` | 54,264 |
| 98 | `BorisFX\Continuum\BCCFastFlipper.aex` | BCC Fast Flipper | BCC Perspective | `BCC3Fast Flipper` | `Ignore=1` | 54,264 |
| 99 | `BorisFX\Continuum\BCCFastLensBlur.aex` | BCC Fast Lens Blur | BCC Blur | `BCC Fast Lens Blur` | `Ignore=1` | 54,264 |
| 100 | `BorisFX\Continuum\BCCFilmDamage.aex` | BCC Film Damage OBSOLETE | BCC Obsolete | `BCC3Film Damage` | `Ignore=1` | 54,264 |
| 101 | `BorisFX\Continuum\BCCFilmGlow.aex` | BCC Film Glow OBS | BCC Obsolete | `BCC3Ultra Glow` | `Ignore=1` | 54,264 |
| 102 | `BorisFX\Continuum\BCCFilmGlowDissolve.aex` | BCC Film Glow Dissolve OBS | BCC Obsolete | `BCC Film Glow Dissolve` | `Ignore=1` | 54,264 |
| 103 | `BorisFX\Continuum\BCCFilmGlowDissolvePrTr.aex` | BCC Film Glow Dissolve OBS | BCC Obsolete | `BCC Film Glow DissolvePrTr` | `Ignore=1` | 54,264 |
| 104 | `BorisFX\Continuum\BCCFilmGrain.aex` | BCC Film Grain OBSOLETE | BCC Obsolete | `BCC3Film Grain` | `Ignore=1` | 54,264 |
| 105 | `BorisFX\Continuum\BCCFilmProcess.aex` | BCC Film Process OBS | BCC Obsolete | `BCC3Film Process` | `Ignore=1` | 54,264 |
| 106 | `BorisFX\Continuum\BCCFire.aex` | BCC Fire OBS | BCC Obsolete | `BCC3Fire` | `Ignore=1` | 54,264 |
| 107 | `BorisFX\Continuum\BCCFlickerFixer.aex` | BCC Flicker Fixer | BCC Image Restoration | `BCC3Flicker Fixer` | `Ignore=1` | 54,264 |
| 108 | `BorisFX\Continuum\BCCFlutterCut.aex` | BCC Flutter Cut OBSOLETE | BCC Obsolete | `BCCFlutter` | `Ignore=1` | 54,264 |
| 109 | `BorisFX\Continuum\BCCFlutterCutPrTr.aex` | BCC Flutter Cut OBSOLETE | BCC Obsolete | `BCCFlutterPrTr` | `Ignore=1` | 54,264 |
| 110 | `BorisFX\Continuum\BCCFractalNoise.aex` | BCC Fractal Noise OBSOLETE | BCC Obsolete | `BCC3Fractal Noise` | `Ignore=1` | 54,264 |
| 111 | `BorisFX\Continuum\BCCGLImageShatter.aex` | BCC 3D Extruded Image Shatter | BCC Perspective | `BCC 3D Extruded Image Shatter` | `Ignore=1` | 54,264 |
| 112 | `BorisFX\Continuum\BCCGaussianBlur.aex` | BCC Gaussian Blur OBSOLETE | BCC Obsolete | `BCC3Gaussian Blur` | `Ignore=1` | 54,264 |
| 113 | `BorisFX\Continuum\BCCGlare.aex` | BCC Glare OBSOLETE | BCC Obsolete | `BCC3Glare` | `Ignore=1` | 54,264 |
| 114 | `BorisFX\Continuum\BCCGlint.aex` | BCC Glint OBSOLETE | BCC Obsolete | `BCC3Glint` | `Ignore=1` | 54,264 |
| 115 | `BorisFX\Continuum\BCCGlitter.aex` | BCC Glitter OBSOLETE | BCC Obsolete | `BCC3Glitter` | `Ignore=1` | 54,264 |
| 116 | `BorisFX\Continuum\BCCGlow2.aex` | BCC Glow OBS | BCC Obsolete | `BCC3Glow` | `Ignore=1` | 54,264 |
| 117 | `BorisFX\Continuum\BCCGlowEdges.aex` | BCC Glow Alpha Edges | BCC Stylize | `BCC3Glow Alpha Edges` | `Ignore=1` | 54,264 |
| 118 | `BorisFX\Continuum\BCCGlowMatte.aex` | BCC Glow Matte OBS | BCC Obsolete | `BCC3Glow Matte` | `Ignore=1` | 54,264 |
| 119 | `BorisFX\Continuum\BCCGranite.aex` | BCC Granite OBSOLETE | BCC Obsolete | `BCC3Granite` | `Ignore=1` | 54,264 |
| 120 | `BorisFX\Continuum\BCCGridWipe.aex` | BCC Grid Wipe | BCC Transitions | `BCC Grid Wipe` | `Ignore=1` | 54,264 |
| 121 | `BorisFX\Continuum\BCCGridWipePrTr.aex` | BCC Grid Wipe | BCC Transitions | `BCC Grid WipePrTr` | `Ignore=1` | 54,264 |
| 122 | `BorisFX\Continuum\BCCGrunge.aex` | BCC Grunge | BCC Stylize | `BCC Grunge` | `Ignore=1` | 54,264 |
| 123 | `BorisFX\Continuum\BCCHLS.aex` | BCC Hue-Sat-Lightness | BCC Color & Tone | `BCC3Hue-Sat-Lightness` | `Ignore=1` | 54,264 |
| 124 | `BorisFX\Continuum\BCCHalftone.aex` | BCC Halftone | BCC Art Looks | `BCC Halftone` | `Ignore=1` | 54,264 |
| 125 | `BorisFX\Continuum\BCCInvert.aex` | BCC Invert Solarize | BCC Color & Tone | `BCC3Invert Solarize` | `Ignore=1` | 54,264 |
| 126 | `BorisFX\Continuum\BCCJitter.aex` | BCC Jitter | BCC Time | `BCC3Jitter` | `Ignore=1` | 54,264 |
| 127 | `BorisFX\Continuum\BCCJitterBasic.aex` | BCC Jitter Basic | BCC Time | `BCC3Jitter Basic` | `Ignore=1` | 54,264 |
| 128 | `BorisFX\Continuum\BCCKaleidaDissolve.aex` | BCC Kaleida Dissolve | BCC Transitions | `BCC Kaleida Dissolve` | `Ignore=1` | 54,264 |
| 129 | `BorisFX\Continuum\BCCKaleidaDissolvePrTr.aex` | BCC Kaleida Dissolve | BCC Transitions | `BCC Kaleida DissolvePrTr` | `Ignore=1` | 54,264 |
| 130 | `BorisFX\Continuum\BCCLED.aex` | BCC LED OBSOLETE | BCC Obsolete | `BCC4LED` | `Ignore=1` | 54,264 |
| 131 | `BorisFX\Continuum\BCCLaserBeam.aex` | BCC Laser Beam | BCC Lights | `BCC Laser Beam` | `Ignore=1` | 54,264 |
| 132 | `BorisFX\Continuum\BCCLayerDeformer.aex` | BCC Layer Deformer | BCC 3D Objects | `ScriptLD` | `Ignore=1` | 46,584 |
| 133 | `BorisFX\Continuum\BCCLensBlur.aex` | BCC Lens Blur OBS | BCC Obsolete | `BCC6LensBlur` | `Ignore=1` | 54,264 |
| 134 | `BorisFX\Continuum\BCCLensBlurDissolve.aex` | BCC Lens Blur Dissolve | BCC Transitions | `BCC Lens Blur Dissolve` | `Ignore=1` | 54,264 |
| 135 | `BorisFX\Continuum\BCCLensBlurDissolvePrTr.aex` | BCC Lens Blur Dissolve | BCC Transitions | `BCC Lens Blur DissolvePrTr` | `Ignore=1` | 54,264 |
| 136 | `BorisFX\Continuum\BCCLensComp.aex` | BCC Lens Correction | BCC Image Restoration | `BCC Lens Correction` | `Ignore=1` | 54,264 |
| 137 | `BorisFX\Continuum\BCCLensDistortionWipe.aex` | BCC Lens Distortion Wipe | BCC Transitions | `BCC Lens Distortion Wipe` | `Ignore=1` | 54,264 |
| 138 | `BorisFX\Continuum\BCCLensDistortionWipePrTr.aex` | BCC Lens Distortion Wipe | BCC Transitions | `BCC Lens Distortion WipePrTr` | `Ignore=1` | 54,264 |
| 139 | `BorisFX\Continuum\BCCLensFlare.aex` | BCC Lens Flare Adv OBS | BCC Obsolete | `BCC3Lens Flare Adv` | `Ignore=1` | 54,264 |
| 140 | `BorisFX\Continuum\BCCLensFlare3D.aex` | BCC Lens Flare 3D | BCC Lights | `BCC3Lens Flare 3D` | `Ignore=1` | 54,264 |
| 141 | `BorisFX\Continuum\BCCLensFlareDissolve.aex` | BCC Lens Flare Dissolve | BCC Transitions | `BCC Lens Flare Dissolve` | `Ignore=1` | 54,264 |
| 142 | `BorisFX\Continuum\BCCLensFlareDissolvePrTr.aex` | BCC Lens Flare Dissolve | BCC Transitions | `BCC Lens Flare DissolvePrTr` | `Ignore=1` | 54,264 |
| 143 | `BorisFX\Continuum\BCCLensFlareRound.aex` | BCC Lens Flare Round | BCC Transitions | `BCC Lens Flare Round` | `Ignore=1` | 54,264 |
| 144 | `BorisFX\Continuum\BCCLensFlareRoundPrTr.aex` | BCC Lens Flare Round | BCC Transitions | `BCC Lens Flare RoundPrTr` | `Ignore=1` | 54,264 |
| 145 | `BorisFX\Continuum\BCCLensFlareSpiked.aex` | BCC Lens Flare Spiked | BCC Transitions | `BCC Lens Flare Spiked` | `Ignore=1` | 54,264 |
| 146 | `BorisFX\Continuum\BCCLensFlareSpikedPrTr.aex` | BCC Lens Flare Spiked | BCC Transitions | `BCC Lens Flare SpikedPrTr` | `Ignore=1` | 54,264 |
| 147 | `BorisFX\Continuum\BCCLensFlash.aex` | BCC Lens Flash | BCC Transitions | `BCC Lens Flash` | `Ignore=1` | 54,264 |
| 148 | `BorisFX\Continuum\BCCLensFlashPrTr.aex` | BCC Lens Flash | BCC Transitions | `BCC Lens FlashPrTr` | `Ignore=1` | 54,264 |
| 149 | `BorisFX\Continuum\BCCLensShape.aex` | BCC Lens Shape | BCC Blur | `BCC6LensShape` | `Ignore=1` | 54,264 |
| 150 | `BorisFX\Continuum\BCCLensTransition.aex` | BCC Lens Transition OBS | BCC Obsolete | `BCC6LensTransition` | `Ignore=1` | 54,264 |
| 151 | `BorisFX\Continuum\BCCLensTransitionPrTr.aex` | BCC Lens Transition OBS | BCC Obsolete | `BCC LensTransitionPrTr` | `Ignore=1` | 54,264 |
| 152 | `BorisFX\Continuum\BCCLevels.aex` | BCC Levels Gamma | BCC Color & Tone | `BCC3Levels Gamma` | `Ignore=1` | 54,264 |
| 153 | `BorisFX\Continuum\BCCLightLeaks.aex` | BCC Light Leaks OBSOLETE | BCC Obsolete | `BCC Light Leaks` | `Ignore=1` | 54,264 |
| 154 | `BorisFX\Continuum\BCCLightLeaksDissolve.aex` | BCC Light Leaks Dissolve OBSOLETE | BCC Obsolete | `BCCLightLeakDslv` | `Ignore=1` | 54,264 |
| 155 | `BorisFX\Continuum\BCCLightLeaksDissolvePrTr.aex` | BCC Light Leaks Dissolve OBSOLETE | BCC Obsolete | `BCCLightLeakDslvPrTr` | `Ignore=1` | 54,264 |
| 156 | `BorisFX\Continuum\BCCLightMatte.aex` | BCC Light Matte OBS | BCC Obsolete | `BCC3Light Matte` | `Ignore=1` | 54,264 |
| 157 | `BorisFX\Continuum\BCCLightSweep.aex` | BCC Light Sweep | BCC Lights | `BCC3Light Sweep` | `Ignore=1` | 54,264 |
| 158 | `BorisFX\Continuum\BCCLightWipe.aex` | BCC Light Wipe | BCC Transitions | `BCC Light Wipe` | `Ignore=1` | 54,264 |
| 159 | `BorisFX\Continuum\BCCLightWipePrTr.aex` | BCC Light Wipe | BCC Transitions | `BCC Light WipePrTr` | `Ignore=1` | 54,264 |
| 160 | `BorisFX\Continuum\BCCLightWrap.aex` | BCC Light Wrap OBSOLETE | BCC Obsolete | `BCC3Light Wrap` | `Ignore=1` | 54,264 |
| 161 | `BorisFX\Continuum\BCCLightZoom.aex` | BCC Light Zoom OBS | BCC Obsolete | `BCC3Light Zoom` | `Ignore=1` | 54,264 |
| 162 | `BorisFX\Continuum\BCCLightning.aex` | BCC Lightning | BCC Lights | `BCC3Lightning` | `Ignore=1` | 54,264 |
| 163 | `BorisFX\Continuum\BCCLinearColorKey.aex` | BCC Linear Color Key OBSOLETE | BCC Obsolete | `BCC3Linear Color Key` | `Ignore=1` | 54,264 |
| 164 | `BorisFX\Continuum\BCCLinearLumaKey.aex` | BCC Linear Luma Key OBSOLETE | BCC Obsolete | `BCC3Linear Luma Key` | `Ignore=1` | 54,264 |
| 165 | `BorisFX\Continuum\BCCLinearWipe.aex` | BCC Linear Wipe OBSOLETE | BCC Obsolete | `BCC3Linear Wipe` | `Ignore=1` | 54,264 |
| 166 | `BorisFX\Continuum\BCCLinearWipePrTr.aex` | BCC Linear Wipe OBSOLETE | BCC Obsolete | `BCC Linear WipePrTr` | `Ignore=1` | 54,264 |
| 167 | `BorisFX\Continuum\BCCLooper.aex` | BCC Looper | BCC Time | `BCC3Looper` | `Ignore=1` | 54,264 |
| 168 | `BorisFX\Continuum\BCCMagicSharp.aex` | BCC Magic Sharp OBSOLETE | BCC Obsolete | `BCC Magic Sharp` | `Ignore=1` | 54,264 |
| 169 | `BorisFX\Continuum\BCCMakeAlpha.aex` | BCC Make Alpha Key | BCC Key & Blend | `BCC3Make Alpha Key` | `Ignore=1` | 54,264 |
| 170 | `BorisFX\Continuum\BCCMatchGrain.aex` | BCC Match Grain | BCC Film Style | `BCC3Match Grain` | `Ignore=1` | 54,264 |
| 171 | `BorisFX\Continuum\BCCMatchMove.aex` | BCC Match Move | BCC Match Move | `BCC3MatchMove` | `Ignore=1` | 54,264 |
| 172 | `BorisFX\Continuum\BCCMatteChoker.aex` | BCC Matte Choker | BCC Key & Blend | `BCC3Matte Choker` | `Ignore=1` | 54,264 |
| 173 | `BorisFX\Continuum\BCCMatteCleanup.aex` | BCC Matte Cleanup | BCC Key & Blend | `BCC3Matte Cleanup` | `Ignore=1` | 54,264 |
| 174 | `BorisFX\Continuum\BCCMedian.aex` | BCC Median | BCC Art Looks | `BCC3Median` | `Ignore=1` | 54,264 |
| 175 | `BorisFX\Continuum\BCCMisalignment.aex` | BCC Misalignment | BCC Stylize | `BCC3Misalignment` | `Ignore=1` | 54,264 |
| 176 | `BorisFX\Continuum\BCCMixedColors.aex` | BCC Mixed Colors | BCC Textures | `BCC3Mixed Colors` | `Ignore=1` | 54,264 |
| 177 | `BorisFX\Continuum\BCCMorphing.aex` | BCC Morph | BCC Warp | `BCC4Morph` | `Ignore=1` | 54,264 |
| 178 | `BorisFX\Continuum\BCCMosaic.aex` | BCC Mosaic OBSOLETE | BCC Obsolete | `Boris3Pixelate` | `Ignore=1` | 54,264 |
| 179 | `BorisFX\Continuum\BCCMotionBlur.aex` | BCC Motion Blur OBSOLETE | BCC Obsolete | `BCC3Motion Blur` | `Ignore=1` | 54,264 |
| 180 | `BorisFX\Continuum\BCCMotionKey.aex` | BCC Motion Key OBSOLETE | BCC Obsolete | `BCC3MotionKey` | `Ignore=1` | 54,264 |
| 181 | `BorisFX\Continuum\BCCMultiShadow.aex` | BCC Multi Shadow | BCC Stylize | `BCC3Multi Shadow` | `Ignore=1` | 54,264 |
| 182 | `BorisFX\Continuum\BCCMultiStretchWipe.aex` | BCC Multi Stretch Wipe | BCC Transitions | `BCC3Multi Stretch Wipe` | `Ignore=1` | 54,264 |
| 183 | `BorisFX\Continuum\BCCMultiStretchWipePrTr.aex` | BCC Multi Stretch Wipe | BCC Transitions | `BCC Multi Stretch WipePrTr` | `Ignore=1` | 54,264 |
| 184 | `BorisFX\Continuum\BCCMultiStripeWipe.aex` | BCC Multi Stripe Wipe | BCC Transitions | `BCC3Multi Stripe Wipe` | `Ignore=1` | 54,264 |
| 185 | `BorisFX\Continuum\BCCMultiStripeWipePrTr.aex` | BCC Multi Stripe Wipe | BCC Transitions | `BCC Multi Stripe WipePrTr` | `Ignore=1` | 54,264 |
| 186 | `BorisFX\Continuum\BCCMultitone.aex` | BCC MultiTone Mix | BCC Color & Tone | `BCC3MultiTone Mix` | `Ignore=1` | 54,264 |
| 187 | `BorisFX\Continuum\BCCNoiseMap.aex` | BCC Noise Map OBS | BCC Obsolete | `BCC3Noise Map` | `Ignore=1` | 54,264 |
| 188 | `BorisFX\Continuum\BCCNoiseMap2.aex` | BCC Noise Map 2 | BCC Textures | `BCC4Noise Map 2` | `Ignore=1` | 54,264 |
| 189 | `BorisFX\Continuum\BCCNoiseReduction.aex` | BCC Noise Reduction OBSOLETE | BCC Obsolete | `BCC6Noise Reduction` | `Ignore=1` | 54,264 |
| 190 | `BorisFX\Continuum\BCCOpticalFlowRemap.aex` | BCC Optical Flow OBSOLETE | BCC Obsolete | `BCC3Optical Flow` | `Ignore=1` | 54,264 |
| 191 | `BorisFX\Continuum\BCCOrganicStrands.aex` | BCC Organic Strands | BCC Particles | `BCC Organic Strands` | `Ignore=1` | 54,264 |
| 192 | `BorisFX\Continuum\BCCPageTurn.aex` | BCC Page Turn | BCC Perspective | `BCC3Page Turn` | `Ignore=1` | 54,264 |
| 193 | `BorisFX\Continuum\BCCPanAndZoom.aex` | BCC Pan and Zoom | BCC Perspective | `BCC Pan and Zoom` | `Ignore=1` | 54,264 |
| 194 | `BorisFX\Continuum\BCCParticleArray.aex` | BCC Particle Array 3D | BCC Particles | `BCC Particle Array 3D` | `Ignore=1` | 54,264 |
| 195 | `BorisFX\Continuum\BCCParticleEmitter.aex` | BCC Particle Emitter 3D | BCC Particles | `BCC Particle Emitter 3D` | `Ignore=1` | 54,264 |
| 196 | `BorisFX\Continuum\BCCParticleIllusion.aex` | BCC Particle Illusion | BCC Particles | `BCC Particle Illusion` | `Ignore=1` | 54,264 |
| 197 | `BorisFX\Continuum\BCCParticleIllusionDissolve.aex` | BCC Particle Illusion Dissolve | BCC Transitions | `BCC PI Dissolve` | `Ignore=1` | 54,264 |
| 198 | `BorisFX\Continuum\BCCParticleIllusionDissolvePrTr.aex` | BCC Particle Illusion Dissolve | BCC Transitions | `BCC PI DissolvePrTr` | `Ignore=1` | 54,264 |
| 199 | `BorisFX\Continuum\BCCParticleSystem.aex` | BCC Particle System OBSOLETE | BCC Obsolete | `BCC3Particle System` | `Ignore=1` | 54,264 |
| 200 | `BorisFX\Continuum\BCCPinArt.aex` | BCC Pin Art 3D | BCC Particles | `BCC Pin Art 3D` | `Ignore=1` | 54,264 |
| 201 | `BorisFX\Continuum\BCCPixelChooser.aex` | BCC Pixel Chooser | BCC Key & Blend | `BCC3Pixel Chooser` | `Ignore=1` | 54,264 |
| 202 | `BorisFX\Continuum\BCCPixelFixer.aex` | BCC Pixel Fixer | BCC Image Restoration | `BCC6Pixel Fixer` | `Ignore=1` | 54,264 |
| 203 | `BorisFX\Continuum\BCCPolarDisplacement.aex` | BCC Polar Displacement | BCC Warp | `BCC3Polar Displacement` | `Ignore=1` | 54,264 |
| 204 | `BorisFX\Continuum\BCCPosterize.aex` | BCC Posterize | BCC Art Looks | `BCC3Posterize` | `Ignore=1` | 54,264 |
| 205 | `BorisFX\Continuum\BCCPosterizeTime.aex` | BCC Posterize Time | BCC Time | `BCC3Posterize Time` | `Ignore=1` | 54,264 |
| 206 | `BorisFX\Continuum\BCCPremultiply.aex` | BCC Premult | BCC Key & Blend | `BCC3Premult` | `Ignore=1` | 54,264 |
| 207 | `BorisFX\Continuum\BCCPrimatteStudio.aex` | BCC Primatte Studio | BCC Key & Blend | `BCC Primatte Studio` | `Ignore=1` | 54,264 |
| 208 | `BorisFX\Continuum\BCCPrism.aex` | BCC Prism OBSOLETE | BCC Obsolete | `BCC4Prism` | `Ignore=1` | 54,264 |
| 209 | `BorisFX\Continuum\BCCPrismDissolve.aex` | BCC Prism Dissolve OBSOLETE | BCC Obsolete | `BCC Prism Dissolve` | `Ignore=1` | 54,264 |
| 210 | `BorisFX\Continuum\BCCPrismDissolvePrTr.aex` | BCC Prism Dissolve OBSOLETE | BCC Obsolete | `BCC Prism DissolvePrTr` | `Ignore=1` | 54,264 |
| 211 | `BorisFX\Continuum\BCCPuffyLight.aex` | BCC Rays Puffy | BCC Lights | `BCC3Rays Puffy` | `Ignore=1` | 54,264 |
| 212 | `BorisFX\Continuum\BCCRGBBlend.aex` | BCC RGB Blend | BCC Key & Blend | `BCC3RGB Blend` | `Ignore=1` | 54,264 |
| 213 | `BorisFX\Continuum\BCCRGBBlurDissolve.aex` | BCC RGB Blur Dissolve OBSOLETE | BCC Obsolete | `BCC RGB Blur Dissolve` | `Ignore=1` | 54,264 |
| 214 | `BorisFX\Continuum\BCCRGBBlurDissolvePrTr.aex` | BCC RGB Blur Dissolve OBSOLETE | BCC Obsolete | `BCC RGB Blur DissolvePrTr` | `Ignore=1` | 54,264 |
| 215 | `BorisFX\Continuum\BCCRGBDisplacementDissolve.aex` | BCC RGB Displacement Dissolve | BCC Transitions | `BCC RGB Dspl Dissolve` | `Ignore=1` | 54,264 |
| 216 | `BorisFX\Continuum\BCCRGBDisplacementDissolvePrTr.aex` | BCC RGB Displacement Dissolve | BCC Transitions | `BCC RGB Dspl DissolvePrTr` | `Ignore=1` | 54,264 |
| 217 | `BorisFX\Continuum\BCCRGBEdges.aex` | BCC RGB Edges | BCC Stylize | `BCC3RGB Edges` | `Ignore=1` | 54,264 |
| 218 | `BorisFX\Continuum\BCCRGBPixelNoise.aex` | BCC RGB Pixel Noise | BCC Stylize | `BCC3RGB Pixel Noise` | `Ignore=1` | 54,264 |
| 219 | `BorisFX\Continuum\BCCRadialBlur.aex` | BCC Radial Blur OBSOLETE | BCC Obsolete | `BCC3Radial Blur` | `Ignore=1` | 54,264 |
| 220 | `BorisFX\Continuum\BCCRadialSpotlight.aex` | BCC Rays Radiant Spotlight OBSOLETE | BCC Obsolete | `BCC3Rays Radiant Spotlight` | `Ignore=1` | 54,264 |
| 221 | `BorisFX\Continuum\BCCRadialWipe.aex` | BCC Radial Wipe OBSOLETE | BCC Obsolete | `BCC3Radial Wipe` | `Ignore=1` | 54,264 |
| 222 | `BorisFX\Continuum\BCCRadialWipePrTr.aex` | BCC Radial Wipe OBSOLETE | BCC Obsolete | `BCC Radial WipePrTr` | `Ignore=1` | 54,264 |
| 223 | `BorisFX\Continuum\BCCRadiantEdges.aex` | BCC Rays Radiant Edges | BCC Lights | `BCC3Rays Radiant Edges` | `Ignore=1` | 54,264 |
| 224 | `BorisFX\Continuum\BCCRain.aex` | BCC Rain | BCC Particles | `BCC3Rain` | `Ignore=1` | 54,264 |
| 225 | `BorisFX\Continuum\BCCRays.aex` | BCC Rays OBSOLETE | BCC Obsolete | `BCC3Rays` | `Ignore=1` | 54,264 |
| 226 | `BorisFX\Continuum\BCCRaysDissolve.aex` | BCC Rays Dissolve OBSOLETE | BCC Obsolete | `BCC Rays Dissolve` | `Ignore=1` | 54,264 |
| 227 | `BorisFX\Continuum\BCCRaysDissolvePrTr.aex` | BCC Rays Dissolve OBSOLETE | BCC Obsolete | `BCC Rays DissolvePrTr` | `Ignore=1` | 54,264 |
| 228 | `BorisFX\Continuum\BCCRectangularWipe.aex` | BCC Rectangular Wipe OBSOLETE | BCC Obsolete | `BCC3Rectangular Wipe` | `Ignore=1` | 54,264 |
| 229 | `BorisFX\Continuum\BCCRectangularWipePrTr.aex` | BCC Rectangular Wipe OBSOLETE | BCC Obsolete | `BCC Rectangular WipePrTr` | `Ignore=1` | 54,264 |
| 230 | `BorisFX\Continuum\BCCReflectionImage.aex` | BCC Reflection | BCC Stylize | `BCC Reflection` | `Ignore=1` | 54,264 |
| 231 | `BorisFX\Continuum\BCCReframer.aex` | BCC Reframer | BCC Image Restoration | `BCC Reframer` | `Ignore=1` | 54,264 |
| 232 | `BorisFX\Continuum\BCCRemover.aex` | BCC Remover | BCC Image Restoration | `BCC Remover` | `Ignore=1` | 54,264 |
| 233 | `BorisFX\Continuum\BCCReorient.aex` | BCC VR Reorient | BCC VR | `BCC VR Reorient` | `Ignore=1` | 54,264 |
| 234 | `BorisFX\Continuum\BCCReptilian.aex` | BCC Reptilian OBSOLETE | BCC Obsolete | `BCC3Reptilian` | `Ignore=1` | 54,264 |
| 235 | `BorisFX\Continuum\BCCReverseSpotlight.aex` | BCC Reverse Spotlight | BCC Lights | `BCC3Reverse Spotlight` | `Ignore=1` | 54,264 |
| 236 | `BorisFX\Continuum\BCCRibbonWipe.aex` | BCC Ribbon Wipe | BCC Transitions | `BCC Ribbon Wipe` | `Ignore=1` | 54,264 |
| 237 | `BorisFX\Continuum\BCCRibbonWipePrTr.aex` | BCC Ribbon Wipe | BCC Transitions | `BCC Ribbon WipePrTr` | `Ignore=1` | 54,264 |
| 238 | `BorisFX\Continuum\BCCRingLight.aex` | BCC Rays Ring OBSOLETE | BCC Obsolete | `BCC3Rays Ring` | `Ignore=1` | 54,264 |
| 239 | `BorisFX\Continuum\BCCRingsWipe.aex` | BCC Rings Wipe | BCC Transitions | `BCC Rings Wipe` | `Ignore=1` | 54,264 |
| 240 | `BorisFX\Continuum\BCCRingsWipePrTr.aex` | BCC Rings Wipe | BCC Transitions | `BCC Rings WipePrTr` | `Ignore=1` | 54,264 |
| 241 | `BorisFX\Continuum\BCCRipple.aex` | BCC Ripple | BCC Warp | `BCC3Ripple` | `Ignore=1` | 54,264 |
| 242 | `BorisFX\Continuum\BCCRippleDissolve.aex` | BCC Ripple Dissolve | BCC Transitions | `BCC Ripple Dissolve` | `Ignore=1` | 54,264 |
| 243 | `BorisFX\Continuum\BCCRippleDissolvePrTr.aex` | BCC Ripple Dissolve | BCC Transitions | `BCC Ripple DissolvePrTr` | `Ignore=1` | 54,264 |
| 244 | `BorisFX\Continuum\BCCRipplyLight.aex` | BCC Rays Ripply OBSOLETE | BCC Obsolete | `BCC3Rays Ripply` | `Ignore=1` | 54,264 |
| 245 | `BorisFX\Continuum\BCCRoughGlow.aex` | BCC Rough Glow OBS | BCC Obsolete | `BCC3Rough Glow` | `Ignore=1` | 54,264 |
| 246 | `BorisFX\Continuum\BCCSafeColors.aex` | BCC Safe Colors OBS | BCC Obsolete | `BCC3Safe Colors` | `Ignore=1` | 54,264 |
| 247 | `BorisFX\Continuum\BCCScanline.aex` | BCC Scanline | BCC Stylize | `BCC4Scanline` | `Ignore=1` | 54,264 |
| 248 | `BorisFX\Continuum\BCCScatterize.aex` | BCC Scatterize | BCC Stylize | `BCC3Scatterize` | `Ignore=1` | 54,264 |
| 249 | `BorisFX\Continuum\BCCSequencer.aex` | BCC Sequencer OBS | BCC Obsolete | `BCC3Sequencer` | `Ignore=1` | 54,264 |
| 250 | `BorisFX\Continuum\BCCShadowImage.aex` | BCC Cast Shadow | BCC Stylize | `BCC Cast Shadow` | `Ignore=1` | 54,264 |
| 251 | `BorisFX\Continuum\BCCSimpleLensFlare.aex` | BCC Lens Flare OBS | BCC Obsolete | `BCC3Lens Flare` | `Ignore=1` | 54,264 |
| 252 | `BorisFX\Continuum\BCCSketch.aex` | BCC Pencil Sketch | BCC Art Looks | `BCC6Pencil Sketch` | `Ignore=1` | 54,264 |
| 253 | `BorisFX\Continuum\BCCSmoothTone.aex` | BCC Smooth Tone OBS | BCC Obsolete | `BCC6Smooth Tone` | `Ignore=1` | 54,264 |
| 254 | `BorisFX\Continuum\BCCSnow.aex` | BCC Snow | BCC Particles | `BCC3Snow` | `Ignore=1` | 54,264 |
| 255 | `BorisFX\Continuum\BCCSparks.aex` | BCC Sparks OBSOLETE | BCC Obsolete | `BCC3Sparks` | `Ignore=1` | 54,264 |
| 256 | `BorisFX\Continuum\BCCSphere.aex` | BCC Sphere | BCC Perspective | `BCC3Sphere` | `Ignore=1` | 54,264 |
| 257 | `BorisFX\Continuum\BCCSphereTransition.aex` | BCC Sphere Transition | BCC Perspective | `BCC3Sphere Transition` | `Ignore=1` | 54,264 |
| 258 | `BorisFX\Continuum\BCCSpillRemover.aex` | BCC Spill Remover OBSOLETE | BCC Obsolete | `BCC Spill Remover` | `Ignore=1` | 54,264 |
| 259 | `BorisFX\Continuum\BCCSpinBlurDissolve.aex` | BCC Spin Blur Dissolve OBSOLETE | BCC Obsolete | `BCC Spin Blur Dissolve` | `Ignore=1` | 54,264 |
| 260 | `BorisFX\Continuum\BCCSpinBlurDissolvePrTr.aex` | BCC Spin Blur Dissolve OBSOLETE | BCC Obsolete | `BCC Spin Blur DissolvePrTr` | `Ignore=1` | 54,264 |
| 261 | `BorisFX\Continuum\BCCSpiralBlur.aex` | BCC Spiral Blur OBSOLETE | BCC Obsolete | `BCC3Spiral Blur` | `Ignore=1` | 54,264 |
| 262 | `BorisFX\Continuum\BCCSpotlight.aex` | BCC Spotlight | BCC Lights | `BCC3Spotlight` | `Ignore=1` | 54,264 |
| 263 | `BorisFX\Continuum\BCCSprayPaintNoise.aex` | BCC Spray Paint Noise | BCC Art Looks | `BCC3Spray Paint Noise` | `Ignore=1` | 54,264 |
| 264 | `BorisFX\Continuum\BCCStabilizer.aex` | BCC Optical Stabilizer | BCC Image Restoration | `BCC3Stabilizer` | `Ignore=1` | 54,264 |
| 265 | `BorisFX\Continuum\BCCStageLight.aex` | BCC Stage Light | BCC Lights | `BCC3Stage Light` | `Ignore=1` | 54,264 |
| 266 | `BorisFX\Continuum\BCCStarMatte.aex` | BCC Star Matte OBS | BCC Obsolete | `BCC3Star Matte` | `Ignore=1` | 54,264 |
| 267 | `BorisFX\Continuum\BCCStars.aex` | BCC Stars OBSOLETE | BCC Obsolete | `BCC3Stars` | `Ignore=1` | 54,264 |
| 268 | `BorisFX\Continuum\BCCSteelPlate.aex` | BCC Steel Plate OBSOLETE | BCC Obsolete | `BCC3Steel Plate` | `Ignore=1` | 54,264 |
| 269 | `BorisFX\Continuum\BCCStreakyLight.aex` | BCC Rays Streaky OBSOLETE | BCC Obsolete | `BCC3Rays Streaky` | `Ignore=1` | 54,264 |
| 270 | `BorisFX\Continuum\BCCSuperBlend.aex` | BCC Super Blend OBS | BCC Obsolete | `BCC3Super Blend` | `Ignore=1` | 54,264 |
| 271 | `BorisFX\Continuum\BCCSwishPan.aex` | BCC Swish Pan OBSOLETE | BCC Obsolete | `BCC6Swish Pan` | `Ignore=1` | 54,264 |
| 272 | `BorisFX\Continuum\BCCSwishPanPrTr.aex` | BCC Swish Pan OBSOLETE | BCC Obsolete | `BCC Swish PanPrTr` | `Ignore=1` | 54,264 |
| 273 | `BorisFX\Continuum\BCCTemporalBlur.aex` | BCC Temporal Blur | BCC Time | `BCC3Temporal Blur` | `Ignore=1` | 54,264 |
| 274 | `BorisFX\Continuum\BCCTexturedLight.aex` | BCC Rays Textured OBSOLETE | BCC Obsolete | `BCC3Rays Textured` | `Ignore=1` | 54,264 |
| 275 | `BorisFX\Continuum\BCCTexturedWipe.aex` | BCC Textured Wipe OBSOLETE | BCC Obsolete | `BCC3Textured Wipe` | `Ignore=1` | 54,264 |
| 276 | `BorisFX\Continuum\BCCTexturedWipePrTr.aex` | BCC Textured Wipe OBSOLETE | BCC Obsolete | `BCC Textured WipePrTr` | `Ignore=1` | 54,264 |
| 277 | `BorisFX\Continuum\BCCThickLines.aex` | BCC Charcoal Sketch | BCC Art Looks | `BCC6Charcoal Sketch` | `Ignore=1` | 54,264 |
| 278 | `BorisFX\Continuum\BCCTileMosaic.aex` | BCC Tile Mosaic | BCC Art Looks | `BCC4Tile Mosaic` | `Ignore=1` | 54,264 |
| 279 | `BorisFX\Continuum\BCCTileWipe.aex` | BCC Tile Wipe | BCC Transitions | `BCC Tile Wipe` | `Ignore=1` | 54,264 |
| 280 | `BorisFX\Continuum\BCCTileWipePrTr.aex` | BCC Tile Wipe | BCC Transitions | `BCC Tile WipePrTr` | `Ignore=1` | 54,264 |
| 281 | `BorisFX\Continuum\BCCTimeDisplacement.aex` | BCC Time Displacement | BCC Time | `BCC3Time Displacement` | `Ignore=1` | 54,264 |
| 282 | `BorisFX\Continuum\BCCTitleStudio.aex` | BCC Title Studio | BCC 3D Objects | `BCCTS` | `Ignore=1` | 53,240 |
| 283 | `BorisFX\Continuum\BCCTrails.aex` | BCC Trails | BCC Time | `BCC3Trails` | `Ignore=1` | 54,264 |
| 284 | `BorisFX\Continuum\BCCTrailsBasic.aex` | BCC Trails Basic | BCC Time | `BCC3Trails Basic` | `Ignore=1` | 54,264 |
| 285 | `BorisFX\Continuum\BCCTritone.aex` | BCC Tritone | BCC Color & Tone | `BCC3Tritone` | `Ignore=1` | 54,264 |
| 286 | `BorisFX\Continuum\BCCTritoneDissolve.aex` | BCC Tritone Dissolve | BCC Transitions | `BCC Tritone Dissolve` | `Ignore=1` | 54,264 |
| 287 | `BorisFX\Continuum\BCCTritoneDissolvePrTr.aex` | BCC Tritone Dissolve | BCC Transitions | `BCC Tritone DissolvePrTr` | `Ignore=1` | 54,264 |
| 288 | `BorisFX\Continuum\BCCTurbulence.aex` | BCC Turbulence | BCC Warp | `BCC4Turbulence` | `Ignore=1` | 54,264 |
| 289 | `BorisFX\Continuum\BCCTwirl.aex` | BCC Twirl | BCC Warp | `BCC3Twirl` | `Ignore=1` | 54,264 |
| 290 | `BorisFX\Continuum\BCCTwister.aex` | BCC Twister | BCC Transitions | `BCC Twister` | `Ignore=1` | 54,264 |
| 291 | `BorisFX\Continuum\BCCTwisterPrTr.aex` | BCC Twister | BCC Transitions | `BCC TwisterPrTr` | `Ignore=1` | 54,264 |
| 292 | `BorisFX\Continuum\BCCTwoDParticles.aex` | BCC 2D Particles | BCC Particles | `BCC32D Particles` | `Ignore=1` | 54,264 |
| 293 | `BorisFX\Continuum\BCCTwoStripColor.aex` | BCC Two Strip Color OBSOLETE | BCC Obsolete | `BCC Two Strip Color` | `Ignore=1` | 54,264 |
| 294 | `BorisFX\Continuum\BCCTwoWayKey.aex` | BCC Two Way Key OBSOLETE | BCC Obsolete | `BCC3Two Way Key` | `Ignore=1` | 54,264 |
| 295 | `BorisFX\Continuum\BCCTypeOnText.aex` | BCC Type On Text | BCC 3D Objects | `ScriptTO` | `Ignore=1` | 46,584 |
| 296 | `BorisFX\Continuum\BCCUnsharpenMask.aex` | BCC Unsharp Mask | BCC Blur | `BCC3Unsharp Mask` | `Ignore=1` | 54,264 |
| 297 | `BorisFX\Continuum\BCCUpRez.aex` | BCC UpRez OBSOLETE | BCC Obsolete | `BCC UpRez` | `Ignore=1` | 54,264 |
| 298 | `BorisFX\Continuum\BCCVR2DInsert.aex` | BCC VR Insert | BCC VR | `BCC VR Insert` | `Ignore=1` | 54,264 |
| 299 | `BorisFX\Continuum\BCCVRFlickerFixer.aex` | BCC VR Flicker Fixer | BCC VR | `BCC VR Flicker Fixer` | `Ignore=1` | 54,264 |
| 300 | `BorisFX\Continuum\BCCVRSharpen.aex` | BCC VR Sharpen | BCC VR | `BCC VR Sharpen` | `Ignore=1` | 54,264 |
| 301 | `BorisFX\Continuum\BCCVectorBlurDissolve.aex` | BCC Vector Blur Dissolve | BCC Transitions | `BCC Vector Blur Dissolve` | `Ignore=1` | 54,264 |
| 302 | `BorisFX\Continuum\BCCVectorBlurDissolvePrTr.aex` | BCC Vector Blur Dissolve | BCC Transitions | `BCC Vector Blur DissolvePrTr` | `Ignore=1` | 54,264 |
| 303 | `BorisFX\Continuum\BCCVectorDisplacement.aex` | BCC Vector Displacement | BCC Warp | `BCC3Vector Displacement` | `Ignore=1` | 54,264 |
| 304 | `BorisFX\Continuum\BCCVeinedMarble.aex` | BCC Veined Marble OBSOLETE | BCC Obsolete | `BCC3Veined Marble` | `Ignore=1` | 54,264 |
| 305 | `BorisFX\Continuum\BCCVelocityRemap.aex` | BCC Velocity Remap OBSOLETE | BCC Obsolete | `BCC3Velocity Remap` | `Ignore=1` | 54,264 |
| 306 | `BorisFX\Continuum\BCCVideoGlitch.aex` | BCC Video Glitch OBSOLETE | BCC Obsolete | `BCC Video Glitch` | `Ignore=1` | 54,264 |
| 307 | `BorisFX\Continuum\BCCVideoMorph.aex` | BCC Video Morph | BCC Warp | `BCC4Video Morph` | `Ignore=1` | 54,264 |
| 308 | `BorisFX\Continuum\BCCVideoScopes.aex` | BCC Videoscope | BCC Color & Tone | `BCC6Videoscope` | `Ignore=1` | 54,264 |
| 309 | `BorisFX\Continuum\BCCVignette.aex` | BCC Vignette OBSOLETE | BCC Obsolete | `BCCVignette` | `Ignore=1` | 54,264 |
| 310 | `BorisFX\Continuum\BCCVignetteWipe.aex` | BCC Vignette Wipe OBSOLETE | BCC Obsolete | `BCCVignette Wipe` | `Ignore=1` | 54,264 |
| 311 | `BorisFX\Continuum\BCCVignetteWipePrTr.aex` | BCC Vignette Wipe OBSOLETE | BCC Obsolete | `BCCVignette WipePrTr` | `Ignore=1` | 54,264 |
| 312 | `BorisFX\Continuum\BCCWarping.aex` | BCC Warp | BCC Warp | `BCC4Warp` | `Ignore=1` | 54,264 |
| 313 | `BorisFX\Continuum\BCCWaterColor.aex` | BCC Water Color | BCC Art Looks | `BCC6Water Color` | `Ignore=1` | 54,264 |
| 314 | `BorisFX\Continuum\BCCWaterWaveDissolve.aex` | BCC Water Waves Dissolve | BCC Transitions | `BCC Water Waves Dissolve` | `Ignore=1` | 54,264 |
| 315 | `BorisFX\Continuum\BCCWaterWavesDissolvePrTr.aex` | BCC Water Waves Dissolve | BCC Transitions | `BCC Water Waves DissolvePrTr` | `Ignore=1` | 54,264 |
| 316 | `BorisFX\Continuum\BCCWave.aex` | BCC Wave | BCC Warp | `BCC3Wave` | `Ignore=1` | 54,264 |
| 317 | `BorisFX\Continuum\BCCWeave.aex` | BCC Weave OBSOLETE | BCC Obsolete | `BCC3Weave` | `Ignore=1` | 54,264 |
| 318 | `BorisFX\Continuum\BCCWedgeLight.aex` | BCC Rays Wedge OBSOLETE | BCC Obsolete | `BCC3Rays Wedge` | `Ignore=1` | 54,264 |
| 319 | `BorisFX\Continuum\BCCWireRemover.aex` | BCC Wire Remover | BCC Image Restoration | `BCC3Wire Remover` | `Ignore=1` | 54,264 |
| 320 | `BorisFX\Continuum\BCCWitnessProtection.aex` | &BCC WitnessProtection OBSOLETE | BCC Obsolete | `Boris3WitnessProtection` | `Ignore=1` | 54,264 |
| 321 | `BorisFX\Continuum\BCCWoodGrain.aex` | BCC Wood Grain OBSOLETE | BCC Obsolete | `BCC3Wood Grain` | `Ignore=1` | 54,264 |
| 322 | `BorisFX\Continuum\BCCWoodPlanks.aex` | BCC Wooden Planks OBSOLETE | BCC Obsolete | `BCC3Wooden Planks` | `Ignore=1` | 54,264 |
| 323 | `BorisFX\Continuum\BCCZBlur.aex` | BCC Z-Blur | BCC Blur | `BCC3Z-Blur` | `Ignore=1` | 54,264 |
| 324 | `BorisFX\Continuum\BCCZSpace1.aex` | BCC Z Space I OBS | BCC Obsolete | `BCC3Z Space I` | `Ignore=1` | 54,264 |
| 325 | `BorisFX\Continuum\BCCZSpace2.aex` | BCC Z Space II OBS | BCC Obsolete | `BCC3Z Space II` | `Ignore=1` | 54,264 |
| 326 | `BorisFX\Continuum\BCCZSpace3.aex` | BCC Z Space III OBS | BCC Obsolete | `BCC3Z Space III` | `Ignore=1` | 54,264 |
| 327 | `BorisFX\Continuum\Beauty Studio.aex` | BCC+Beauty Studio | BCC Image Restoration | `BCC_BEAUTYSTUDIO` | `Ignore=1` | 33,784 |
| 328 | `BorisFX\Continuum\Black and White.aex` | BCC+Black and White | BCC Color & Tone | `BCC_BLACKANDWHITE` | `Ignore=1` | 33,784 |
| 329 | `BorisFX\Continuum\Bleach Bypass.aex` | BCC+Bleach Bypass | BCC Film Style | `BCC_BLEACHBYPASS` | `Ignore=1` | 33,784 |
| 330 | `BorisFX\Continuum\Blur Dissolve.aex` | BCC+Blur Dissolve | BCC Transitions | `BCC_BLURDISSOLVE` | `Ignore=1` | 33,784 |
| 331 | `BorisFX\Continuum\Blur.aex` | BCC+Blur | BCC Blur | `BCC_BLUR` | `Ignore=1` | 33,784 |
| 332 | `BorisFX\Continuum\Borders.aex` | BCC+Borders | BCC Art Looks | `BCC_BORDERS` | `Ignore=1` | 33,784 |
| 333 | `BorisFX\Continuum\Camera Shake Dissolve.aex` | BCC+Camera Shake Dissolve | BCC Transitions | `BCC_CAMERASHAKEDISSOLVE` | `Ignore=1` | 33,784 |
| 334 | `BorisFX\Continuum\Camera Shake.aex` | BCC+Camera Shake | BCC Lens | `BCC_CAMERASHAKE` | `Ignore=1` | 33,784 |
| 335 | `BorisFX\Continuum\Center Spot.aex` | BCC+Center Spot | BCC Optical Diffusion | `BCC_CENTERSPOT` | `Ignore=1` | 33,784 |
| 336 | `BorisFX\Continuum\Channel Blur Dissolve.aex` | BCC+Channel Blur Dissolve | BCC Transitions | `BCC_CHANNELBLURDISSOLVE` | `Ignore=1` | 33,784 |
| 337 | `BorisFX\Continuum\Channel Blur YUV.aex` | BCC+Channel Blur YUV | BCC Blur | `BCC_CHANNELYUVBLUR` | `Ignore=1` | 33,784 |
| 338 | `BorisFX\Continuum\Channel Blur.aex` | BCC+Channel Blur | BCC Blur | `BCC_CHANNELBLUR` | `Ignore=1` | 33,784 |
| 339 | `BorisFX\Continuum\Chroma Bands.aex` | BCC+Chroma Bands | BCC Lights | `BCC_CHROMABANDS` | `Ignore=1` | 33,784 |
| 340 | `BorisFX\Continuum\Chromatic Aberration.aex` | BCC+Chromatic Aberration | BCC Lens | `BCC_CHROMATICABERRATION` | `Ignore=1` | 33,784 |
| 341 | `BorisFX\Continuum\Color Gradient.aex` | BCC+Color Gradient | BCC Grads & Tints | `BCC_COLORGRADIENT` | `Ignore=1` | 33,784 |
| 342 | `BorisFX\Continuum\Color Infrared.aex` | BCC+Color Infrared | BCC Art Looks | `BCC_COLORINFRARED` | `Ignore=1` | 33,784 |
| 343 | `BorisFX\Continuum\Color Link.aex` | BCC+Color Link | BCC Color & Tone | `BCC_COLORLINK` | `Ignore=1` | 33,784 |
| 344 | `BorisFX\Continuum\Color Paste.aex` | BCC+Color Paste | BCC Key & Blend | `BCC_COLORPASTE` | `Ignore=1` | 33,784 |
| 345 | `BorisFX\Continuum\Color Shadow.aex` | BCC+Color Shadow | BCC Art Looks | `BCC_COLORSHADOW` | `Ignore=1` | 33,784 |
| 346 | `BorisFX\Continuum\Color Spot.aex` | BCC+Color Spot | BCC Grads & Tints | `BCC_COLORSPOT` | `Ignore=1` | 33,784 |
| 347 | `BorisFX\Continuum\Colorize Gradient.aex` | BCC+Colorize Gradient | BCC Grads & Tints | `BCC_COLORIZEGRADIENT` | `Ignore=1` | 33,784 |
| 348 | `BorisFX\Continuum\Composite.aex` | BCC+Composite | BCC Key & Blend | `BCC_COMPOSITE` | `Ignore=1` | 33,784 |
| 349 | `BorisFX\Continuum\Crash Zoom Dissolve.aex` | BCC+Crash Zoom Dissolve | BCC Transitions | `BCC_CRASHZOOMDISSOLVE` | `Ignore=1` | 33,784 |
| 350 | `BorisFX\Continuum\Cross Processing.aex` | BCC+Cross Processing | BCC Film Style | `BCC_CROSSPROCESSING` | `Ignore=1` | 33,784 |
| 351 | `BorisFX\Continuum\Cross Zoom Dissolve.aex` | BCC+Cross Zoom Dissolve | BCC Transitions | `BCC_CROSSZOOMDISSOLVE` | `Ignore=1` | 33,784 |
| 352 | `BorisFX\Continuum\Day for Night.aex` | BCC+Day for Night | BCC Film Style | `BCC_DAYFORNIGHT` | `Ignore=1` | 33,784 |
| 353 | `BorisFX\Continuum\DeBand.aex` | BCC+DeBand | BCC Image Restoration | `BCC_DEBAND` | `Ignore=1` | 33,784 |
| 354 | `BorisFX\Continuum\DeBlock.aex` | BCC+DeBlock | BCC Image Restoration | `BCC_DEBLOCK` | `Ignore=1` | 33,784 |
| 355 | `BorisFX\Continuum\DeFog.aex` | BCC+DeFog | BCC Color & Tone | `BCC_DEFOG` | `Ignore=1` | 33,784 |
| 356 | `BorisFX\Continuum\DeFringe.aex` | BCC+DeFringe | BCC Lens | `BCC_DEFRINGE` | `Ignore=1` | 33,784 |
| 357 | `BorisFX\Continuum\DeNoise ML.aex` | BCC+DeNoise ML | BCC Image Restoration | `BCC_MLDENOISE` | `Ignore=1` | 33,784 |
| 358 | `BorisFX\Continuum\Depth of Field.aex` | BCC+Depth of Field | BCC Optical Diffusion | `BCC_DEPTHOFFIELD` | `Ignore=1` | 33,784 |
| 359 | `BorisFX\Continuum\Detail.aex` | BCC+Detail | BCC Blur | `BCC_DETAIL` | `Ignore=1` | 33,784 |
| 360 | `BorisFX\Continuum\Develop.aex` | BCC+Develop | BCC Color & Tone | `BCC_DEVELOP` | `Ignore=1` | 33,784 |
| 361 | `BorisFX\Continuum\Diffusion.aex` | BCC+Diffusion | BCC Optical Diffusion | `BCC_DIFFUSION` | `Ignore=1` | 33,784 |
| 362 | `BorisFX\Continuum\Directional Blur Dissolve.aex` | BCC+Directional Blur Dissolve | BCC Transitions | `BCC_DIRECTIONALBLURDISSOLVE` | `Ignore=1` | 33,784 |
| 363 | `BorisFX\Continuum\Directional Blur.aex` | BCC+Directional Blur | BCC Blur | `BCC_DIRECTIONALBLUR` | `Ignore=1` | 33,784 |
| 364 | `BorisFX\Continuum\Dissolve.aex` | BCC+Dissolve | BCC Transitions | `BCC_DISSOLVE` | `Ignore=1` | 33,784 |
| 365 | `BorisFX\Continuum\Double Fog.aex` | BCC+Double Fog | BCC Optical Diffusion | `BCC_DOUBLEFOG` | `Ignore=1` | 33,784 |
| 366 | `BorisFX\Continuum\Dual Gradient.aex` | BCC+Dual Gradient | BCC Grads & Tints | `BCC_DUALGRADIENT` | `Ignore=1` | 33,784 |
| 367 | `BorisFX\Continuum\Edge Cleaner.aex` | BCC+Edge Cleaner | BCC Key & Blend | `BCC_EDGECLEANER` | `Ignore=1` | 33,784 |
| 368 | `BorisFX\Continuum\Edge Composite.aex` | BCC+Edge Composite | BCC Key & Blend | `BCC_EDGECOMPOSITE` | `Ignore=1` | 33,784 |
| 369 | `BorisFX\Continuum\Enhancing.aex` | BCC+Enhancing | BCC Color & Tone | `BCC_ENHANCING` | `Ignore=1` | 33,784 |
| 370 | `BorisFX\Continuum\Eye Light.aex` | BCC+Eye Light | BCC Lights | `BCC_EYELIGHT` | `Ignore=1` | 33,784 |
| 371 | `BorisFX\Continuum\F-Stop.aex` | BCC+F-Stop | BCC Color & Tone | `BCC_FSTOP` | `Ignore=1` | 33,784 |
| 372 | `BorisFX\Continuum\Film Glow Dissolve.aex` | BCC+Film Glow Dissolve | BCC Transitions | `BCC_FILMGLOWDISSOLVE` | `Ignore=1` | 33,784 |
| 373 | `BorisFX\Continuum\Film Glow.aex` | BCC+Film Glow | BCC Film Style | `BCC_FILMGLOW` | `Ignore=1` | 33,784 |
| 374 | `BorisFX\Continuum\Film Grunge.aex` | BCC+Film Grunge | BCC Film Style | `BCC_FILMGRUNGE` | `Ignore=1` | 33,784 |
| 375 | `BorisFX\Continuum\Film Roll.aex` | BCC+Film Roll | BCC Transitions | `BCC_FILMROLL` | `Ignore=1` | 33,784 |
| 376 | `BorisFX\Continuum\Film Stocks.aex` | BCC+Film Stocks | BCC Film Style | `BCC_FILMSTOCKS` | `Ignore=1` | 33,784 |
| 377 | `BorisFX\Continuum\Flashing.aex` | BCC+Flashing | BCC Film Style | `BCC_FLASHING` | `Ignore=1` | 33,784 |
| 378 | `BorisFX\Continuum\Fluorescent.aex` | BCC+Fluorescent | BCC Color & Tone | `BCC_FLUORESCENT` | `Ignore=1` | 33,784 |
| 379 | `BorisFX\Continuum\Flutter Cut.aex` | BCC+Flutter Cut | BCC Transitions | `BCC_FLUTTERCUT` | `Ignore=1` | 33,784 |
| 380 | `BorisFX\Continuum\Fog.aex` | BCC+Fog | BCC Optical Diffusion | `BCC_FOG` | `Ignore=1` | 33,784 |
| 381 | `BorisFX\Continuum\Frost.aex` | BCC+Frost | BCC Optical Diffusion | `BCC_FROST` | `Ignore=1` | 33,784 |
| 382 | `BorisFX\Continuum\Gels.aex` | BCC+Gels | BCC Grads & Tints | `BCC_GELS` | `Ignore=1` | 33,784 |
| 383 | `BorisFX\Continuum\Glow Darks.aex` | BCC+Glow Darks | BCC Lights | `BCC_GLOWDARKS` | `Ignore=1` | 33,784 |
| 384 | `BorisFX\Continuum\Glow Edges.aex` | BCC+Glow Edges | BCC Lights | `BCC_GLOWEDGES` | `Ignore=1` | 33,784 |
| 385 | `BorisFX\Continuum\Glow.aex` | BCC+Glow | BCC Lights | `BCC_GLOW` | `Ignore=1` | 33,784 |
| 386 | `BorisFX\Continuum\Grade.aex` | BCC+Grade | BCC Color & Tone | `BCC_GRADE` | `Ignore=1` | 33,784 |
| 387 | `BorisFX\Continuum\Grain.aex` | BCC+Grain | BCC Film Style | `BCC_GRAIN` | `Ignore=1` | 33,784 |
| 388 | `BorisFX\Continuum\Halo.aex` | BCC+Halo | BCC Optical Diffusion | `BCC_HALO` | `Ignore=1` | 33,784 |
| 389 | `BorisFX\Continuum\Harris Shutter.aex` | BCC+Harris Shutter | BCC Art Looks | `BCC_HARRISSHUTTER` | `Ignore=1` | 33,784 |
| 390 | `BorisFX\Continuum\Haze.aex` | BCC+Haze | BCC Color & Tone | `BCC_HAZE` | `Ignore=1` | 33,784 |
| 391 | `BorisFX\Continuum\High Contrast.aex` | BCC+High Contrast | BCC Color & Tone | `BCC_HIGHCONTRAST` | `Ignore=1` | 33,784 |
| 392 | `BorisFX\Continuum\Holdout Composite.aex` | BCC+Holdout Composite | BCC Key & Blend | `BCC_HOLDOUTCOMPOSITE` | `Ignore=1` | 33,784 |
| 393 | `BorisFX\Continuum\Ice Halos.aex` | BCC+Ice Halos | BCC Lights | `BCC_ICEHALOS` | `Ignore=1` | 33,784 |
| 394 | `BorisFX\Continuum\Infrared.aex` | BCC+Infrared | BCC Art Looks | `BCC_INFRARED` | `Ignore=1` | 33,784 |
| 395 | `BorisFX\Continuum\Kelvin.aex` | BCC+Kelvin | BCC Color & Tone | `BCC_KELVIN` | `Ignore=1` | 33,784 |
| 396 | `BorisFX\Continuum\Key Light.aex` | BCC+Key Light | BCC Lights | `BCC_KEYLIGHT` | `Ignore=1` | 33,784 |
| 397 | `BorisFX\Continuum\Lens Distortion.aex` | BCC+Lens Distortion | BCC Lens | `BCC_LENSDISTORTION` | `Ignore=1` | 33,784 |
| 398 | `BorisFX\Continuum\Lens Flare.aex` | BCC+Lens Flare | BCC Lights | `BCC_LENSFLARE` | `Ignore=1` | 33,784 |
| 399 | `BorisFX\Continuum\License Plate ML.aex` | BCC+License Plate ML | BCC Match Move | `BCC_LICENSEPLATEML` | `Ignore=1` | 33,784 |
| 400 | `BorisFX\Continuum\Light Flicker.aex` | BCC+Light Flicker | BCC Film Style | `BCC_LIGHTFLICKER` | `Ignore=1` | 33,784 |
| 401 | `BorisFX\Continuum\Light Leaks Dissolve.aex` | BCC+Light Leaks Dissolve | BCC Transitions | `BCC_LIGHTLEAKSDISSOLVE` | `Ignore=1` | 33,784 |
| 402 | `BorisFX\Continuum\Light Leaks.aex` | BCC+Light Leaks | BCC Lights | `BCC_LIGHTLEAKS` | `Ignore=1` | 33,784 |
| 403 | `BorisFX\Continuum\Light Wrap.aex` | BCC+Light Wrap | BCC Key & Blend | `BCC_LIGHTWRAP` | `Ignore=1` | 33,784 |
| 404 | `BorisFX\Continuum\Light.aex` | BCC+Light | BCC Lights | `BCC_LIGHT` | `Ignore=1` | 33,784 |
| 405 | `BorisFX\Continuum\Linear Color Key.aex` | BCC+Linear Color Key | BCC Key & Blend | `BCC_LINEARCOLORKEY` | `Ignore=1` | 33,784 |
| 406 | `BorisFX\Continuum\Linear Luma Key.aex` | BCC+Linear Luma Key | BCC Key & Blend | `BCC_LINEARLUMAKEY` | `Ignore=1` | 33,784 |
| 407 | `BorisFX\Continuum\Linear Wipe.aex` | BCC+Linear Wipe | BCC Transitions | `BCC_LINEARWIPE` | `Ignore=1` | 33,784 |
| 408 | `BorisFX\Continuum\Looks.aex` | BCC+Looks | BCC Film Style | `BCC_LOOKS` | `Ignore=1` | 33,784 |
| 409 | `BorisFX\Continuum\Low Contrast.aex` | BCC+Low Contrast | BCC Color & Tone | `BCC_LOWCONTRAST` | `Ignore=1` | 33,784 |
| 410 | `BorisFX\Continuum\Magic Sharp.aex` | BCC+Magic Sharp | BCC Image Restoration | `BCC_MAGICSHARP` | `Ignore=1` | 33,784 |
| 411 | `BorisFX\Continuum\Math Composite.aex` | BCC+Math Composite | BCC Key & Blend | `BCC_MATHCOMPOSITE` | `Ignore=1` | 33,784 |
| 412 | `BorisFX\Continuum\Mist.aex` | BCC+Mist | BCC Optical Diffusion | `BCC_MIST` | `Ignore=1` | 33,784 |
| 413 | `BorisFX\Continuum\Mosaic Dissolve.aex` | BCC+Mosaic Dissolve | BCC Transitions | `BCC_MOSAICDISSOLVE` | `Ignore=1` | 33,784 |
| 414 | `BorisFX\Continuum\Mosaic.aex` | BCC+Mosaic | BCC Stylize | `BCC_MOSAIC` | `Ignore=1` | 33,784 |
| 415 | `BorisFX\Continuum\Motion Blur ML.aex` | BCC+Motion Blur ML | BCC Blur | `BCC_MOTIONBLURML` | `Ignore=1` | 33,784 |
| 416 | `BorisFX\Continuum\Multi-Star Dissolve.aex` | BCC+Multi-Star Dissolve | BCC Transitions | `BCC_MULTISTARDISSOLVE` | `Ignore=1` | 33,784 |
| 417 | `BorisFX\Continuum\Multi-Star.aex` | BCC+Multi-Star | BCC Lights | `BCC_MULTISTAR` | `Ignore=1` | 33,784 |
| 418 | `BorisFX\Continuum\ND Gradient.aex` | BCC+ND Gradient | BCC Grads & Tints | `BCC_NDGRADIENT` | `Ignore=1` | 33,784 |
| 419 | `BorisFX\Continuum\Net.aex` | BCC+Net | BCC Optical Diffusion | `BCC_NET` | `Ignore=1` | 33,784 |
| 420 | `BorisFX\Continuum\Night Vision.aex` | BCC+Night Vision | BCC Art Looks | `BCC_NIGHTVISION` | `Ignore=1` | 33,784 |
| 421 | `BorisFX\Continuum\Non-Additive Mix.aex` | BCC+Non-Additive Mix | BCC Key & Blend | `BCC_NONADDITIVEMIX` | `Ignore=1` | 33,784 |
| 422 | `BorisFX\Continuum\Optical Dissolve.aex` | BCC+Optical Dissolve | BCC Key & Blend | `BCC_OPTICALDISSOLVE` | `Ignore=1` | 33,784 |
| 423 | `BorisFX\Continuum\Orbs Dissolve.aex` | BCC+Orbs Dissolve | BCC Transitions | `BCC_ORBSDISSOLVE` | `Ignore=1` | 33,784 |
| 424 | `BorisFX\Continuum\Orbs.aex` | BCC+Orbs | BCC Film Style | `BCC_ORBS` | `Ignore=1` | 33,784 |
| 425 | `BorisFX\Continuum\Overexpose.aex` | BCC+Overexpose | BCC Lights | `BCC_OVEREXPOSE` | `Ignore=1` | 33,784 |
| 426 | `BorisFX\Continuum\Photographic.aex` | BCC+Photographic | BCC Grads & Tints | `BCC_PHOTOGRAPHIC` | `Ignore=1` | 33,784 |
| 427 | `BorisFX\Continuum\Pixel Chooser.aex` | BCC+Pixel Chooser | BCC Key & Blend | `BCC_PIXELCHOOSER` | `Ignore=1` | 33,784 |
| 428 | `BorisFX\Continuum\Polar Warp.aex` | BCC+Polar Warp | BCC Warp | `BCC_POLARWARP` | `Ignore=1` | 33,784 |
| 429 | `BorisFX\Continuum\Polarizer.aex` | BCC+Polarizer | BCC Color & Tone | `BCC_POLARIZER` | `Ignore=1` | 33,784 |
| 430 | `BorisFX\Continuum\Prism Dissolve.aex` | BCC+Prism Dissolve | BCC Transitions | `BCC_PRISMDISSOLVE` | `Ignore=1` | 33,784 |
| 431 | `BorisFX\Continuum\Prism.aex` | BCC+Prism | BCC Stylize | `BCC_PRISMBLUR` | `Ignore=1` | 33,784 |
| 432 | `BorisFX\Continuum\Rack Focus Dissolve.aex` | BCC+Rack Focus Dissolve | BCC Transitions | `BCC_RACKFOCUSDISSOLVE` | `Ignore=1` | 33,784 |
| 433 | `BorisFX\Continuum\Rack Focus.aex` | BCC+Rack Focus | BCC Optical Diffusion | `BCC_RACKFOCUS` | `Ignore=1` | 33,784 |
| 434 | `BorisFX\Continuum\Radial Blur.aex` | BCC+Radial Blur | BCC Blur | `BCC_RADIALBLUR` | `Ignore=1` | 33,784 |
| 435 | `BorisFX\Continuum\Radial Exposure.aex` | BCC+Radial Exposure | BCC Lens | `BCC_RADIALEXPOSURE` | `Ignore=1` | 33,784 |
| 436 | `BorisFX\Continuum\Radial Tint.aex` | BCC+Radial Tint | BCC Grads & Tints | `BCC_RADIALTINT` | `Ignore=1` | 33,784 |
| 437 | `BorisFX\Continuum\Radial Wipe.aex` | BCC+Radial Wipe | BCC Transitions | `BCC_RADIALWIPE` | `Ignore=1` | 33,784 |
| 438 | `BorisFX\Continuum\Rays Dissolve.aex` | BCC+Rays Dissolve | BCC Transitions | `BCC_RAYSDISSOLVE` | `Ignore=1` | 33,784 |
| 439 | `BorisFX\Continuum\Rays.aex` | BCC+Rays | BCC Lights | `BCC_RAYS` | `Ignore=1` | 33,784 |
| 440 | `BorisFX\Continuum\ReLight.aex` | BCC+ReLight | BCC Lights | `BCC_RELIGHT` | `Ignore=1` | 33,784 |
| 441 | `BorisFX\Continuum\Rectangular Wipe.aex` | BCC+Rectangular Wipe | BCC Transitions | `BCC_RECTANGULARWIPE` | `Ignore=1` | 33,784 |
| 442 | `BorisFX\Continuum\Reflector.aex` | BCC+Reflector | BCC Lights | `BCC_REFLECTOR` | `Ignore=1` | 33,784 |
| 443 | `BorisFX\Continuum\Retimer ML.aex` | BCC+Retimer ML | BCC Time | `BCC_MLRETIMER` | `Ignore=1` | 33,784 |
| 444 | `BorisFX\Continuum\Selective Saturation.aex` | BCC+Selective Saturation | BCC Color & Tone | `BCC_SELECTIVESATURATION` | `Ignore=1` | 33,784 |
| 445 | `BorisFX\Continuum\Sepia.aex` | BCC+Sepia | BCC Grads & Tints | `BCC_SEPIA` | `Ignore=1` | 33,784 |
| 446 | `BorisFX\Continuum\Shadows-Highlights.aex` | BCC+Shadows/Highlights | BCC Color & Tone | `BCC_SHADOWSHIGHLIGHTS` | `Ignore=1` | 33,784 |
| 447 | `BorisFX\Continuum\Silk.aex` | BCC+Silk | BCC Optical Diffusion | `BCC_SILK` | `Ignore=1` | 33,784 |
| 448 | `BorisFX\Continuum\Skin Tone.aex` | BCC+Skin Tone | BCC Grads & Tints | `BCC_SKINTONE` | `Ignore=1` | 33,784 |
| 449 | `BorisFX\Continuum\Smear Blur.aex` | BCC+Smear Blur | BCC Blur | `BCC_SMEARBLUR` | `Ignore=1` | 33,784 |
| 450 | `BorisFX\Continuum\Smoke Wipe.aex` | BCC+Smoke Wipe | BCC Transitions | `BCC_SMOKEWIPE` | `Ignore=1` | 33,784 |
| 451 | `BorisFX\Continuum\Smoke and Fog Dissolve.aex` | BCC+Smoke and Fog Dissolve | BCC Transitions | `BCC_SMOKEANDFOGDISSOLVE` | `Ignore=1` | 33,784 |
| 452 | `BorisFX\Continuum\Smoke and Fog.aex` | BCC+Smoke and Fog | BCC Film Style | `BCC_SMOKEANDFOG` | `Ignore=1` | 33,784 |
| 453 | `BorisFX\Continuum\Spill Remover.aex` | BCC+Spill Remover | BCC Key & Blend | `BCC_SPILLREMOVER` | `Ignore=1` | 33,784 |
| 454 | `BorisFX\Continuum\Spin Blur Dissolve.aex` | BCC+Spin Blur Dissolve | BCC Transitions | `BCC_SPINBLURDISSOLVE` | `Ignore=1` | 33,784 |
| 455 | `BorisFX\Continuum\Split Field.aex` | BCC+Split Field | BCC Optical Diffusion | `BCC_SPLITFIELD` | `Ignore=1` | 33,784 |
| 456 | `BorisFX\Continuum\Split Tone.aex` | BCC+Split Tone | BCC Grads & Tints | `BCC_SPLITTONE` | `Ignore=1` | 33,784 |
| 457 | `BorisFX\Continuum\Streaks.aex` | BCC+Streaks | BCC Lights | `BCC_STREAKS` | `Ignore=1` | 33,784 |
| 458 | `BorisFX\Continuum\Sunset.aex` | BCC+Sunset | BCC Grads & Tints | `BCC_SUNSET` | `Ignore=1` | 33,784 |
| 459 | `BorisFX\Continuum\Super LED.aex` | BCC+Super LED | BCC Stylize | `BCC_SUPERLED` | `Ignore=1` | 33,784 |
| 460 | `BorisFX\Continuum\Swish Glow.aex` | BCC+Swish Glow | BCC Transitions | `BCC_SWISHGLOW` | `Ignore=1` | 33,784 |
| 461 | `BorisFX\Continuum\Swish Pan.aex` | BCC+Swish Pan | BCC Transitions | `BCC_SWISH` | `Ignore=1` | 33,784 |
| 462 | `BorisFX\Continuum\Swish Prism.aex` | BCC+Swish Prism | BCC Transitions | `BCC_SWISHPRISM` | `Ignore=1` | 33,784 |
| 463 | `BorisFX\Continuum\Swish Warp.aex` | BCC+Swish Warp | BCC Transitions | `BCC_SWISHWARP` | `Ignore=1` | 33,784 |
| 464 | `BorisFX\Continuum\Texture Wipe.aex` | BCC+Texture Wipe | BCC Transitions | `BCC_TEXTUREWIPE` | `Ignore=1` | 33,784 |
| 465 | `BorisFX\Continuum\Textures.aex` | BCC+Textures | BCC Textures | `BCC_TEXTURES` | `Ignore=1` | 33,784 |
| 466 | `BorisFX\Continuum\Three Strip.aex` | BCC+Three Strip | BCC Film Style | `BCC_THREESTRIP` | `Ignore=1` | 33,784 |
| 467 | `BorisFX\Continuum\Tint.aex` | BCC+Tint | BCC Grads & Tints | `BCC_TINT` | `Ignore=1` | 33,784 |
| 468 | `BorisFX\Continuum\Transform.aex` | BCC+Transform | BCC Perspective | `BCC_TRANSFORM` | `Ignore=0` (`AE.ADBE Geometry`) | 33,784 |
| 469 | `BorisFX\Continuum\Two Strip.aex` | BCC+Two Strip | BCC Film Style | `BCC_TWOSTRIP` | `Ignore=1` | 33,784 |
| 470 | `BorisFX\Continuum\Two Way Key.aex` | BCC+Two Way Key | BCC Key & Blend | `BCC_TWOWAYKEY` | `Ignore=1` | 33,784 |
| 471 | `BorisFX\Continuum\UpRes ML.aex` | BCC+UpRes ML | BCC Image Restoration | `BCC_UPRESML` | `Ignore=1` | 33,784 |
| 472 | `BorisFX\Continuum\Video Glitch Dissolve.aex` | BCC+Video Glitch Dissolve | BCC Transitions | `BCC_VIDEOGLITCHDISSOLVE` | `Ignore=1` | 33,784 |
| 473 | `BorisFX\Continuum\Video Glitch.aex` | BCC+Video Glitch | BCC Stylize | `BCC_VIDEOGLITCH` | `Ignore=1` | 33,784 |
| 474 | `BorisFX\Continuum\Vignette Wipe.aex` | BCC+Vignette Wipe | BCC Transitions | `BCC_VIGNETTEWIPE` | `Ignore=1` | 33,784 |
| 475 | `BorisFX\Continuum\Vignette.aex` | BCC+Vignette | BCC Film Style | `BCC_VIGNETTE` | `Ignore=1` | 33,784 |
| 476 | `BorisFX\Continuum\Wide Angle Lens.aex` | BCC+Wide Angle Lens | BCC Lens | `BCC_WIDEANGLELENS` | `Ignore=1` | 33,784 |
| 477 | `BorisFX\Continuum\Witness Protection ML.aex` | BCC+Witness Protection ML | BCC Match Move | `BCC_WITNESSPROTECTIONML` | `Ignore=1` | 33,784 |
| 478 | `BorisFX\Continuum\X-Ray.aex` | BCC+X-Ray | BCC Art Looks | `BCC_XRAY` | `Ignore=1` | 33,784 |
