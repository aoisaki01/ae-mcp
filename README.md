<div align="center">

# After Effects 2024 MCP Server (`ae-mcp`)

**Kendalikan 100% Adobe After Effects 2024 secara native melalui AI Agent — bukan sekadar render video kaku, tapi komposisi, shape layer, keyframe, expression, dan precomp `.aep` asli yang 100% bisa diedit ulang.**

[![Version](https://img.shields.io/badge/version-2.0.1-blue.svg)](#12-domain-tool-mcp-105-tools)
[![After Effects](https://img.shields.io/badge/Adobe%20After%20Effects-2024%20(v24.6.1)-9999FF.svg)](./docs/01-audit-instalasi-dan-runtime.md)
[![MCP Tools](https://img.shields.io/badge/MCP%20Tools-105%20(95%20Core%20%2B%2010%20Macros)-success.svg)](#12-domain-tool-mcp-105-tools)
[![Architecture](https://img.shields.io/badge/Bridge-CEP%20CSXS%2011%2F12%20%2B%20Headless%20CLI-orange.svg)](#arsitektur--cara-kerja)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

[Before vs After](#before-vs-after-evolusi-v10--v20) •
[Paritas 1:1 Remotion vs AE](#bukti-paritas-11-remotion-code-vs-native-after-effects-2024) •
[Showcase 6 Frame](#full-production-showcase) •
[Arsitektur & Flow](#arsitektur--cara-kerja) •
[Quick Start](#quick-start) •
[Dokumentasi Audit](./docs/README.md)

</div>

---

## Ringkasan

**`ae-mcp`** adalah **Dual-Channel Hybrid Model Context Protocol (MCP) Server** untuk **Adobe After Effects 2024** (`v24.6.1`, x64). Proyek ini menggabungkan:

1. **95 Core DOM & CLI Tools** di 11 domain (project, composition, layers dengan `layerId` permanen, shape vectors, text, keyframes/easing, expressions, 1.326+ efek & preset `.ffx`, 555 numeric MenuIDs, render queue, `aerender.exe`, dan headless `AfterFX.com`).
2. **10 High-Level Production Macro Tools (Domain 12)** yang mengenkapsulasi seluruh *gotcha* After Effects (urutan paint Shape Group, Zero-Offset SquashLand Null, grid parallax expression, reset `baselineShift`, karaoke per-kata, dan batch Visual QA PNG) menjadi 1 panggilan tool atomic.
3. **Bundled AI Skill ([`ae-video-production`](./skills/ae-video-production/SKILL.md))** + **Master Template `.aep` ([`sketch_explainer_9x16_master.aep`](./templates/sketch_explainer_9x16_master.aep))** agar AI Agent langsung menghasilkan video 9:16 Sketch Explainer dan 16:9 Documentary Paper-Cut dengan kualitas studio.

---

## Before vs After (Evolusi v1.0 → v2.0)

Perbandingan nyata hasil render langsung dari After Effects 2024 sebelum dan sesudah penerapan **Production Macro Engine v2.0**, `layerId` permanen, dan gerbang Visual QA:

<table>
  <thead>
    <tr>
      <th width="33%">Before — v1.0 (Raw Primitives)</th>
      <th width="33%">Before — v1.5 (Gotcha AE Sebelum Macro)</th>
      <th width="33%">After — v2.0 (Macro Engine + Visual QA)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./assets/showcase/before_v1_flat_caption.png" alt="Before v1.0 Raw Primitives" width="260" />
      </td>
      <td align="center">
        <img src="./assets/showcase/before_v1_5_bugs.png" alt="Before v1.5 Parenting and Grid Bug" width="260" />
      </td>
      <td align="center">
        <img src="./assets/showcase/after_v2_scene1_hook.png" alt="After v2.0 Macro Engine" width="260" />
      </td>
    </tr>
    <tr>
      <td>
        <ul>
          <li>Caption datar (tanpa karaoke per-kata & tanpa highlight kuning)</li>
          <li>Font generik & banner statis tanpa nuansa sketsa</li>
          <li>Butuh puluhan call manual yang rentan pergeseran <code>layerIndex</code></li>
        </ul>
      </td>
      <td>
        <ul>
          <li><b>Bug SquashLand Null</b>: whiteboard terlempar ke pojok kanan bawah saat parenting di frame animasi</li>
          <li><b>Bug Grid Parallax</b>: kotak grid menyusut jadi ~15px karena <code>Corner</code> tidak mengikuti <code>Anchor</code></li>
          <li><b>Font Fallback</b>: jatuh ke Times New Roman + baseline kata naik-turun</li>
        </ul>
      </td>
      <td>
        <ul>
          <li><b>Zero-Offset SquashLand Null</b>: whiteboard & ilustrasi 100% center di atas rak kayu</li>
          <li><b>Grid 80×80px Konstan</b>: <code>Corner</code> otomatis mengikuti <code>Anchor</code></li>
          <li><b>Karaoke <code>SegoeUIBlack</code></b>: baseline optikal rata + reset <code>baselineShift = 0</code> + pil highlight <code>#fbc50f</code></li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

---

## Bukti Paritas 1:1: Remotion Code vs Native After Effects 2024

Target proyek uji adalah mereplikasi video explainer 9:16 (`rumah_cash_vs_kpr_explainer`) dari kode React/SVG (**Remotion**) menjadi proyek **native Adobe After Effects 2024** dengan hasil visual **1:1**, namun seluruh layer, kurva animasi, audio, dan teks sepenuhnya bisa diedit ulang oleh editor manusia di AE:

<table>
  <thead>
    <tr>
      <th width="16%">Scene</th>
      <th width="42%">Referensi Remotion (React / SVG Code)</th>
      <th width="42%">Output Native AE 2024 (<code>ae-mcp</code> v2.0)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Scene 1</b><br/>Hook Cash vs KPR</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene1.png" alt="Remotion Scene 1" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene1_hook.png" alt="AE MCP v2.0 Scene 1" width="240" /></td>
    </tr>
    <tr>
      <td><b>Scene 2</b><br/>Grafik Inflasi + Live Karaoke</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene2.png" alt="Remotion Scene 2" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene2_chart.png" alt="AE MCP v2.0 Scene 2" width="240" /></td>
    </tr>
    <tr>
      <td><b>Scene 3</b><br/>Stacked Bar KPR ≈ 2× Lipat</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene3.png" alt="Remotion Scene 3" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene3_bars.png" alt="AE MCP v2.0 Scene 3" width="240" /></td>
    </tr>
    <tr>
      <td><b>Scene 4</b><br/>Aturan 30% & Dana Darurat</td>
      <td align="center"><img src="./assets/showcase/ref_remotion_scene4.png" alt="Remotion Scene 4" width="240" /></td>
      <td align="center"><img src="./assets/showcase/after_v2_scene4_rules.png" alt="AE MCP v2.0 Scene 4" width="240" /></td>
    </tr>
  </tbody>
</table>

---

## Full Production Showcase

Seluruh 6 frame QA berikut dirender otomatis menggunakan tool `ae_qa_render_stills_batch` langsung dari proyek [`templates/sketch_explainer_9x16_master.aep`](./templates/sketch_explainer_9x16_master.aep):

<table>
  <tbody>
    <tr>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene1_hook.png" alt="Scene 1 Hook" width="240" /><br/>
        <b>1. Hook Stage + Karaoke Pill</b>
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_transition_wipe.png" alt="Diagonal Highlighter Wipe" width="240" /><br/>
        <b>2. Diagonal Highlighter Wipe (12°)</b>
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene2_chart.png" alt="Scene 2 Line Chart" width="240" /><br/>
        <b>3. Line Chart + Live Karaoke State</b>
      </td>
    </tr>
    <tr>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene3_bars.png" alt="Scene 3 Stacked Bar" width="240" /><br/>
        <b>4. Stacked Bar Chart (1× vs 2×)</b>
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene4_rules.png" alt="Scene 4 Cashflow Rules" width="240" /><br/>
        <b>5. Progress 30% + Trim-Path Shield</b>
      </td>
      <td align="center" width="33%">
        <img src="./assets/showcase/after_v2_scene5_outro.png" alt="Scene 5 Outro CTA" width="240" /><br/>
        <b>6. Outro CTA Stage</b>
      </td>
    </tr>
  </tbody>
</table>

### Panel CEP Bridge Berjalan Live di Adobe After Effects 2024

Panel ekstensi `com.ae.mcp.bridge` membuka server JSON-RPC lokal di `http://127.0.0.1:49152` dengan token autentikasi sesi (`%LOCALAPPDATA%\ae-mcp\session.json`) dan jembatan langsung ke ExtendScript DOM:

<p align="center">
  <img src="./assets/showcase/ae_cep_bridge_live.png" alt="AE MCP Bridge panel running inside Adobe After Effects 2024" width="820" />
</p>

---

## Arsitektur & Cara Kerja

### 1. Dual-Channel Hybrid Architecture

`ae-mcp` bekerja melalui **dua jalur paralel** agar AI tetap produktif baik saat After Effects terbuka secara interaktif maupun saat ditutup (batch/automation):

```mermaid
flowchart LR
    AI["AI Agent / MCP Client"] <-->|"MCP Protocol (stdio / JSON-RPC)"| MCP["ae-mcp-server (Node.js + TS + Zod, 105 Tools)"]

    subgraph CH1["Channel A — Live Interactive GUI"]
        CEP["CEP Extension CSXS 11/12 (127.0.0.1:49152 + X-AE-MCP-Token)"]
        JSX["ExtendScript ES3 Dispatcher (json2 + helpers + 101 handlers)"]
        GUI["Adobe After Effects 2024 Active Project & Timeline"]
        CEP -->|"CSInterface.evalScript"| JSX
        JSX -->|"Atomic UndoGroup"| GUI
    end

    subgraph CH2["Channel B — Headless Batch & Render"]
        FXCOM["AfterFX.com -noui -m -s (Preloaded 101 Handlers)"]
        AER["aerender.exe (22 CLI Flags, Multi-Frame Render)"]
        OUT["Output Artifacts (.aep / QA .png / Final .mp4)"]
        FXCOM --> OUT
        AER --> OUT
    end

    subgraph CH3["Channel C — Zero-Latency Local Audit"]
        LOCAL["Local Scanner (702 .ffx Presets, 23 Scripts, 555 MenuIDs)"]
    end

    MCP -->|"HTTP JSON-RPC + Session Token"| CEP
    MCP -->|"spawn child_process"| FXCOM
    MCP -->|"spawn child_process"| AER
    MCP -->|"Direct FS / Static Index"| LOCAL
```

### 2. End-to-End Video Production Flow

Begini alur kerja lengkap dari prompt/naskah pengguna hingga proyek `.aep` terverifikasi secara visual:

```mermaid
flowchart TD
    S0["1. Brief / Naskah + Timestamps Kata + Audio VO/BGM/SFX"] --> S1["2. AI Membaca Skill ae-video-production"]
    S1 --> S2["3. Setup Master Comp & Graph Paper Parallax (ae_sketch_create_paper_bg)"]
    S2 --> S3["4. Bangun Setiap Precomp Scene via ae_batch_execute"]
    S3 --> S3A["Wooden Shelf + Zero-Offset SquashLand Null (ae_sketch_create_stage_shelf)"]
    S3A --> S3B["Top & Bottom Banners Auto-Fit (ae_sketch_create_banner)"]
    S3B --> S3C["Artwork / Line & Bar Charts (ae_sketch_create_chart + layerId)"]
    S3C --> S4["5. Mount Scenes + 6fps Line Boil + Highlighter Wipes 12 deg"]
    S4 --> S5["6. Generate Per-Word Karaoke Captions (ae_sketch_create_karaoke_captions)"]
    S5 --> S6["7. Import & Mix Audio VO, BGM, dan SFX Cues"]
    S6 --> S7["8. Render 6 Frame QA PNG (ae_qa_render_stills_batch)"]
    S7 --> S8{"9. Visual QA Check Lolos?"}
    S8 -->|"Ada defect layout/font/timing"| S9["Perbaiki Layer via layerId / Macro Parameter"]
    S9 --> S7
    S8 -->|"6/6 Frame Presisi"| S10["10. Save Editable .aep & Render Final MP4 via aerender.exe"]
```

### Keamanan & Proteksi Otomatis

- **Localhost-only + Token Acak per Sesi**: Bridge CEP hanya mengikat `127.0.0.1:49152` dan menolak seluruh request tanpa header `X-AE-MCP-Token` yang cocok dengan `%LOCALAPPDATA%\ae-mcp\session.json`.
- **Guard `ALLOW_RAW_JSX=false` (Default)**: Tool escape-hatch `ae_eval_extendscript_raw` nonaktif secara default dan hanya bisa dijalankan jika pengguna mengaktifkannya eksplisit.
- **Single-Click Undo (`app.beginUndoGroup`)**: Seluruh tool mutasi dan `ae_batch_execute` dibungkus undo group tunggal sehingga satu `Ctrl+Z` mengembalikan seluruh aksi secara bersih.
- **Proteksi Gotcha AE di Level Engine**:
  - `layerId` permanen (kebal terhadap pergeseran `layerIndex`).
  - Reset otomatis `baselineShift = 0`, `fauxBold = false`, `fauxItalic = false` di setiap pembuatan text layer.
  - Urutan grup Shape `Body` sebelum `Shadow` dan sinkronisasi tunggu file flush PNG pada `saveFrameToPng`.

---

## 12 Domain Tool MCP (105 Tools)

| Domain | Jumlah | Cakupan Utama |
|---|---:|---|
| **1. App, Environment & Discovery** | 8 | Health check, versi AE, daftar efek (`app.effects`), font, preferensi, viewer options |
| **2. Project & Footage** | 11 | New/open/save `.aep`, import file/sequence, folder, interpret footage, collect/consolidate |
| **3. Compositions & Timeline** | 9 | Create/update comp, work area, frame time, markers, precompose, duplicate |
| **4. Layers & Transform (`layerId`)** | 12 | Add AV/Solid/Null/Text/Shape/Camera/Light, transform, switches, parenting/track matte, geometry |
| **5. Properties, Keyframes & Easing** | 9 | Get/set property value, batch keyframes, temporal/spatial ease, expression get/set |
| **6. Shape Vectors & Masks** | 8 | Add vector groups/rects/ellipses/fills/strokes/trim paths, custom bezier paths, masks |
| **7. Text & Typography** | 5 | TextDocument styling, animators, sourceRect bounds |
| **8. Effects & Presets (`.ffx`)** | 8 | Add/modify/remove effects, apply 702 `.ffx` presets, list local presets/scripts |
| **9. Menu Commands & Scripts** | 7 | Pencarian & eksekusi 555 numeric MenuIDs, jalankan skrip `.jsx` |
| **10. Render Queue & Output** | 8 | Queue management, RS/OM templates, `saveFrameToPng`, Media Encoder |
| **11. Headless CLI & Batch** | 10 | `aerender.exe` (22 flag + decode exit codes `0..15`), `AfterFX.com -noui -m -s` |
| **12. Production Macros (v2.0)** | **10** | Macro siap produksi untuk Sketch Explainer 9:16, Documentary 16:9, Batch Execute & Visual QA |

<details>
<summary><b>Lihat daftar lengkap 10 Production Macro Tools (Domain 12)</b></summary>

1. `ae_batch_execute` — Jalankan banyak command dalam 1 HTTP round-trip + 1 Undo Group dengan referensi hasil langkah sebelumnya (`$prev.id`, `$0.stageNullId`).
2. `ae_sketch_create_paper_bg` — Background kertas kotak-kotak 80×80px dengan parallax drift konstan (`Corner` otomatis mengikuti `Anchor`).
3. `ae_sketch_create_banner` — Banner teks komik auto-fit padding, sudut miring, `Body` di atas `Shadow`, dan animasi pop-in spring.
4. `ae_sketch_create_stage_shelf` — Rak kayu + whiteboard + **Zero-Offset SquashLand Null** + opsional 6 dust puffs saat mendarat.
5. `ae_sketch_add_line_boil` — Efek sketsa tangan 6fps (`ADBE Turbulent Displace` + `posterizeTime(6)`) dan camera breathe halus.
6. `ae_sketch_add_highlighter_wipe` — Transisi `ADBE Linear Wipe` diagonal 12° tersinkron dengan bar stabilo melintas.
7. `ae_sketch_create_karaoke_captions` — Precomp karaoke per-kata (`SegoeUIBlack`, baseline optikal seragam, kata belum diucap abu-abu `#a9a49c`, kata aktif ink `#16161a`, pil kuning `#fbc50f` pop-in pada keyword).
8. `ae_sketch_create_chart` — Grafik garis animasi (Trim Paths + endpoint dot + callout pill) & grafik batang bertumpuk (stacked bar + badge).
9. `ae_doc_stabilo_follow_cam` — Kliping editorial 16:9 dengan sapuan Stabilo `Multiply` + 2.5D macro tilt & camera tracking ala Vox / Johnny Harris.
10. `ae_qa_render_stills_batch` — Render beberapa timestamp kunci ke PNG dengan polling sinkronisasi flush file untuk verifikasi visual otomatis.

</details>

---

## Struktur Repositori

```text
ae-mcp/
├── README.md                              # Dokumentasi utama, Before/After, showcase & arsitektur
├── CONTRIBUTING.md                        # Panduan kontribusi & aturan wajib ExtendScript ES3
├── LICENSE                                # Lisensi MIT
├── package.json                           # Skrip build, start, install:cep, test:smoke
├── tsconfig.json
│
├── src/                                   # TypeScript MCP Server (stdio, Zod, 105 tools)
│   ├── index.ts                           # Entrypoint server MCP
│   ├── config.ts                          # Konfigurasi path AE 2024, session.json & security guard
│   ├── bridge/
│   │   ├── cepClient.ts                   # Klien HTTP JSON-RPC ke panel CEP live
│   │   ├── cliClient.ts                   # Runner aerender.exe & AfterFX.com -noui -m -s
│   │   └── localAudit.ts                  # Scanner lokal preset .ffx, skrip, dan MenuIDs
│   ├── data/menuIds.json                  # Indeks statis 555 numeric MenuIDs AE 2024
│   └── tools/registerTools.ts             # Registrasi seluruh 105 tool MCP
│
├── cep/com.ae.mcp.bridge/                 # Bundle Ekstensi CEP CSXS 11/12
│   ├── CSXS/manifest.xml
│   ├── index.html                         # Panel UI (v2.0.0 — 105 tools)
│   ├── client/main.js                     # HTTP server 127.0.0.1:49152 + auth token
│   └── host/                              # Engine ExtendScript ES3 (101 handler)
│       ├── index.jsx
│       ├── json2.jsx
│       ├── helpers.jsx
│       ├── domains_1_5.jsx
│       ├── domains_6_11.jsx
│       └── domains_macros.jsx
│
├── templates/                             # Master template .aep siap pakai
│   ├── README.md
│   └── sketch_explainer_9x16_master.aep
│
├── skills/ae-video-production/            # Bundled AI Agent Skill untuk produksi native AE
│   └── SKILL.md
│
├── assets/showcase/                       # Foto bukti Before/After, 1:1 Remotion vs AE, dan CEP live
├── docs/                                  # 7 dokumen audit & spesifikasi teknis mendalam
└── scripts/                               # Installer CEP (install-cep.ps1) & smoke test (test-mcp.mjs)
```

---

## Quick Start

### 1. Clone, Install & Build

```powershell
git clone https://github.com/aoisaki01/ae-mcp.git
cd ae-mcp
npm install
npm run build
```

### 2. Pasang Ekstensi CEP ke After Effects 2024

Skrip ini otomatis mengaktifkan `PlayerDebugMode = "1"` pada `CSXS.11` & `CSXS.12` lalu menyalin ekstensi ke `%APPDATA%\Adobe\CEP\extensions\com.ae.mcp.bridge`:

```powershell
npm run install:cep
```

### 3. Jalankan Smoke Test (Verifikasi 105 Tools + `aerender.exe`)

```powershell
npm run test:smoke
```

Output yang diharapkan:
```text
[ae-mcp-server] Ready on stdio (105 tools registered — v2.0)
Registered MCP tools: 105
ae_list_presets: ok=true, total=702
ae_list_scripts: ok=true, total=23
ae_list_render_templates: ok=true, RS=5, OM=3
ae_menu_find_command_id: ok=true, matches=2, firstId=3973
ae_cli_aerender -version: ok=true, exitCode=15, stdout="aerender version 24.6.1x2"
ALL SMOKE TESTS PASSED!
```

### 4. Buka Panel Bridge & Daftarkan di MCP Client

1. Buka **Adobe After Effects 2024**, lalu klik **`Window -> Extensions -> AE MCP Bridge`** hingga status menampilkan **`Listening`** pada `http://127.0.0.1:49152`.
2. Tambahkan konfigurasi berikut ke MCP client kamu (sesuaikan path absolut repo):

```json
{
  "mcpServers": {
    "after-effects": {
      "command": "node",
      "args": ["C:\\path\\to\\ae-mcp\\dist\\index.js"],
      "env": {
        "ALLOW_RAW_JSX": "false"
      }
    }
  }
}
```

3. *(Opsional)* Salin folder [`skills/ae-video-production`](./skills/ae-video-production/SKILL.md) ke direktori skills agen AI kamu agar AI otomatis memakai pola produksi macro v2.0 + Visual QA.

---

## Dokumentasi Audit & Spesifikasi Teknis (`docs/`)

Seluruh hasil audit mendalam terhadap instalasi lokal Adobe After Effects 2024 disimpan rapi di folder [`docs/`](./docs/README.md):

| # | Dokumen | Ringkasan Isi |
|---:|---|---|
| 0 | [Indeks Audit & Matriks Kriteria](./docs/README.md) | Ringkasan eksekutif, daftar temuan kunci, dan matriks pemenuhan kriteria |
| 1 | [01 — Audit Instalasi & Runtime](./docs/01-audit-instalasi-dan-runtime.md) | Versi `24.6.1.2`, biner executable, Windows Registry, `Prefs.txt`, runtime Node & Python |
| 2 | [02 — Audit Kemampuan Bawaan & API](./docs/02-audit-kemampuan-bawaan-dan-api.md) | ExtendScript DOM (`58+` kelas, `59` enum), `1.242` MenuIDs, `javascript-1.0` expressions, CLI flags |
| 3 | [03 — Inventaris Efek & Plugin](./docs/03-inventaris-efek-dan-plugin.md) | `295` efek bawaan, `108` `PresetEffects.xml`, dan `889+` plugin pihak ketiga aktif |
| 4 | [04 — Inventaris Preset, Skrip & Ekstensi](./docs/04-inventaris-preset-skrip-ekstensi.md) | `702` preset `.ffx`, `29+` skrip `.jsx`, `12` CEP bundles, `5` UXP entries |
| 5 | [05 — Arsitektur Koneksi & Keamanan](./docs/05-arsitektur-koneksi-dan-keamanan.md) | Evaluasi 8 mekanisme koneksi, arsitektur Dual-Channel Hybrid, bukti negatif UXP/COM, keamanan |
| 6 | [06 — Katalog Tool MCP After Effects](./docs/06-katalog-tool-mcp-after-effects.md) | Spesifikasi rinci seluruh tool MCP (`ae_*`), parameter input/output, dan kebijakan undo |

---

## Kontribusi

Ingin menambah macro animasi baru atau mendukung plugin pihak ketiga? Baca [CONTRIBUTING.md](./CONTRIBUTING.md) terlebih dahulu. Dirilis di bawah lisensi [MIT](./LICENSE).
