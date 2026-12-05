# Audit & Spesifikasi Persiapan MCP Server — Adobe After Effects 2024

Dokumentasi ini merupakan hasil **audit menyeluruh (*read-only*)** terhadap instalasi lokal **Adobe After Effects 2024 (`v24.6.1`, build `24.6.1.2`, x64, `en_US`)** di `C:\Program Files\Adobe\Adobe After Effects 2024` beserta seluruh direktori pendukung, plugin, preset, skrip, ekstensi, preferensi, dan Windows Registry pada PC ini. Seluruh temuan dipetakan menjadi **arsitektur koneksi** serta **katalog 85 tool MCP (`ae_*`)** agar agen AI dapat mengendalikan **100% kemampuan After Effects** secara aman, terstruktur, dan siap diimplementasikan pada tahap berikutnya.

> **Status Tahap & Kepatuhan Batasan (R3)**: Tahap ini **hanya** menghasilkan dokumentasi audit dan spesifikasi teknis dalam format Markdown. Tidak ada kode MCP yang dibuat/dieksekusi, tidak ada server MCP yang dijalankan, dan tidak ada berkas instalasi, preferensi, registry, maupun proyek After Effects pengguna yang dimodifikasi.

---

## Peta Navigasi Dokumentasi (7 Berkas Terstruktur)

| # | Dokumen | Cakupan Utama |
|---:|---|---|
| 0 | **[README.md](./README.md)** *(dokumen ini)* | Indeks utama, ringkasan eksekutif, matriks pemenuhan kriteria, dan panduan memulai tahap implementasi |
| 1 | **[01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md)** | Identitas versi `24.6.1.2`, isi lengkap `AMT\application.xml`, `17` biner executable & `5` `.bak`, struktur `33` subdirektori `Support Files\`, Windows Registry (`HKLM\...\24.0`, `CSXS.11`/`12`, `AppStates`), `Prefs.txt`, `Debug Database.txt`, `Plugin Loading.log`, `UXPLogs`, aplikasi pendamping, host runtimes (`Node.js v22.16.0`, `Python 3.12.0`), serta deklarasi folder kosong/tidak ada |
| 2 | **[02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md)** | ExtendScript DOM (`Scripting.aex` `58+` kelas RTTI + seluruh **59 enum / 412 anggota**, batasan ES3/no-JSON), seluruh **1.242** MenuID (`555` numerik + `48` ID bersama + `228` grup + `687` non-numerik + `9` paket bahasa + `33` seksi pintasan), Expressions Engine (`javascript-1.0` — `741` token), Render Queue (`5` RS + `12` OM templates), serta CLI `aerender.exe` (`22+3` flag, exit codes `0..13`), `AfterFX.com`, dan `AfterFX.exe` |
| 3 | **[03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md)** | Inventaris lengkap tanpa pemotongan seluruh plugin internal (`Required\`, `(Media Core PlugIns)\` `38` `.prm`, `(AdobePSL)\`, `Cineware`, `Extensions`, `Format`, `Keyframe`), **295** `.aex` efek bawaan/bundled (`ADBE *`, `CC *`, `CS *`, `APC *`, `VISINF *`, `Mettle SkyBox *`, `Keylight 906`, `mochaAECC`, OpenEXR) + `13` `.grain`, **108** `PresetEffects.xml` (`644` node parameter), serta **889 `.aex` + 1 `.blaceplugin`** plugin pihak ketiga aktif (Continuum 18 `[478]`, Sapphire 2022.02 `[279]`, Universe `[99]`, Magic Bullet `[7]`, Trapcode `[12]`, VideoCopilot, Twixtor, DepthScanner, DisplacerPro, TextBox2, Twitch) + analisis `PluginCache\en_US` & folder legacy `CS5/5.5/6` |
| 4 | **[04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md)** | Inventaris lengkap tanpa pemotongan **679** preset instalasi (`.ffx`: `621` Adobe + `33` Trapcode Mir 3 + `25` Trapcode Tao) + **23** preset pengguna (`.ffx`) + `20` berkas non-`.ffx`, **29** skrip instalasi (`.jsx`/`.jsxbin`) + `aftereffects-24.0.jsx` (BridgeTalk), **12** bundle CEP (`CSXS/manifest.xml`), **5** entri UXP (`manifest.json`), serta deklarasi eksplisit seluruh folder kosong/tidak ada |
| 5 | **[05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md)** | Evaluasi 8 mekanisme koneksi, arsitektur **Dual-Channel Hybrid** (CEP `CSXS 11/12` + Node.js IPC lokal untuk sesi live + `aerender.exe` / `AfterFX.com -noui` untuk headless/batch), bukti negatif UXP pihak ketiga & Windows COM, prasyarat konfigurasi (`PlayerDebugMode`), keamanan & pola Undo/ES3 JSON2, serta prosedur uji konektivitas |
| 6 | **[06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md)** | Pemetaan 100% seluruh kapabilitas AE 2024 hasil audit ke **85 tool MCP (`ae_*`)** dalam **11 domain fungsional** lengkap dengan tujuan, parameter input, struktur output, jalur koneksi, dan catatan keamanan/undo |

---

## Ringkasan Temuan Kunci PC Lokal

- **Target Instalasi**: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\` — **Adobe After Effects 2024 `v24.6.1`** (build `24.6.1.2`, x64, `en_US`).
- **Jalur Koneksi Optimal**:
  1. **Live Interactive DOM**: **CEP Extension (`CSXS 11/12`, `PlugPlug.dll 11.5.3.132`, `CEPHtmlEngine.exe 11.5.3`, `--enable-nodejs --mixed-context`)** + server WebSocket/HTTP lokal di `127.0.0.1` -> `CSInterface.evalScript()` dengan polyfill **JSON2** (karena `extendscript.dll 4.5.6` adalah ES3 tanpa `JSON` maupun `String.prototype.trim()`).
  2. **Headless & Batch Render**: **`aerender.exe`** (`24.6.1.2`, 22 flag, `commandLineRenderer.jsx`) dan **`AfterFX.com -noui -m -noerr -ro`** (PE Subsystem 3/CUI).
  3. **Jalur Dikecualikan (Terverifikasi Negatif)**: **UXP pihak ketiga** (`AEScripting.EnableDvaScriptingNAPI = false`, `UXPAsMainInstance = false`, hanya `FirstParty` port `9222`) dan **Windows COM `IDispatch`** (tidak tersedia di `HKCR\TypeLib`/`CLSID`).
- **Kesiapan Prasyarat Saat Ini**:
  - **Sudah Siap**: `"Pref_SCRIPTING_FILE_NETWORK_SECURITY" = "1"`, `"Project Settings Expression Engine" = "javascript-1.0"`, Multi-Frame Rendering aktif, `Node.js v22.16.0`, `Python 3.12.0`, `Adobe Media Encoder 2024` (`24.6.1.2`).
  - **Perlu 1x Setup Saat Implementasi Nanti**: Menambahkan `PlayerDebugMode = "1"` (`REG_SZ`) pada `HKCU\SOFTWARE\Adobe\CSXS.11` & `CSXS.12` (atau menandatangani `.zxp`) dan membuat direktori `%APPDATA%\Adobe\CEP\extensions\`.
- **Skala Ekosistem Terpasang**: `295` efek bawaan + `108` `PresetEffects.xml` + `889` `.aex` & `1` `.blaceplugin` pihak ketiga aktif (`478` Continuum 18, `279` Sapphire 2022.02, `99` Universe, `7` Magic Bullet, `12` Trapcode, dll.) + `679+23` preset `.ffx` + `29+1` skrip `.jsx` + `1.242` MenuID (`555` numerik) + `59` enum (`412` anggota).

---

## Matriks Pemenuhan Acceptance Criteria

| Kriteria | Status | Bukti Dokumen |
|---|---|---|
| Versi, executable, serta jalur folder skrip, plugin, preset, dan ekstensi terverifikasi langsung dari `C:\Program Files\Adobe\Adobe After Effects 2024` dan lokasi terkait | **Terpenuhi** | [01-audit-instalasi-dan-runtime.md](./01-audit-instalasi-dan-runtime.md), [03-inventaris-efek-dan-plugin.md](./03-inventaris-efek-dan-plugin.md), [04-inventaris-preset-skrip-ekstensi.md](./04-inventaris-preset-skrip-ekstensi.md) |
| Seluruh permukaan kemampuan bawaan AE (DOM/Scripting API, MenuID, efek bawaan, expressions, render queue, CLI) terdokumentasi lengkap dengan bukti lokal | **Terpenuhi** | [02-audit-kemampuan-bawaan-dan-api.md](./02-audit-kemampuan-bawaan-dan-api.md), [03-inventaris-efek-dan-plugin.md](./03-inventaris-efek-dan-plugin.md) |
| Seluruh plugin, efek pihak ketiga, preset, dan skrip terpasang tercatat beserta jalur & fungsinya, serta deklarasi eksplisit folder kosong/tidak ada | **Terpenuhi** | [01-audit-instalasi-dan-runtime.md](./01-audit-instalasi-dan-runtime.md), [03-inventaris-efek-dan-plugin.md](./03-inventaris-efek-dan-plugin.md), [04-inventaris-preset-skrip-ekstensi.md](./04-inventaris-preset-skrip-ekstensi.md) |
| Setiap metode koneksi relevan terdokumentasi dengan arsitektur, prasyarat teknis, batasan (GUI vs headless, versi), dan langkah uji konektivitas | **Terpenuhi** | [05-arsitektur-koneksi-dan-keamanan.md](./05-arsitektur-koneksi-dan-keamanan.md) |
| Tersedia pemetaan lengkap seluruh kapabilitas AE hasil audit ke daftar tool MCP (`ae_*`) beserta tujuan, input/output, dan jalur koneksi | **Terpenuhi** | [06-katalog-tool-mcp-after-effects.md](./06-katalog-tool-mcp-after-effects.md) |
| Dokumentasi tersimpan di `C:\Users\Carlos\Desktop\ae mcp` dalam Markdown terstruktur dengan satu indeks utama dan seluruh tautan antar-berkas valid | **Terpenuhi** | Seluruh 7 berkas `.md` terverifikasi di direktori ini |
| Tidak ada implementasi kode MCP yang dibangun/dieksekusi dan tidak ada proyek After Effects pengguna yang dimodifikasi | **Terpenuhi (Tahap Audit)** | Seluruh 7 berkas `.md` diverifikasi terlebih dahulu sebelum tahap implementasi dimulai |

---

## Implementasi MCP Server (v2.0 — 105 Tools) & Cara Menjalankan

Repo ini berisi implementasi lengkap **Dual-Channel Hybrid MCP Server v2.0** (TypeScript / Node.js `v22.16.0` + CEP Extension `com.ae.mcp.bridge` + ES3 ExtendScript Host Dispatcher) dengan **105 tool `ae_*`** (`95` core DOM/CLI tools di 11 domain + **`10` High-Level Production Macro Tools** di Domain 12 untuk *Sketch Explainer 9:16*, *Documentary Paper-Cut 16:9*, *Batch Execute*, *Visual QA*, dan dukungan **`layerId` permanen**).

### Struktur Implementasi
- `src/index.ts` — Entrypoint MCP Server (`stdio`, v2.0 — 105 tools)
- `src/config.ts` — Konfigurasi path AE 2024, sesi CEP (`%LOCALAPPDATA%\ae-mcp\session.json`), dan guard `ALLOW_RAW_JSX`
- `src/bridge/cepClient.ts` — Klien HTTP JSON-RPC lokal ke panel CEP (`127.0.0.1:49152` + `X-AE-MCP-Token`)
- `src/bridge/cliClient.ts` — Runner `aerender.exe` (22 flag, exit codes `0..13`) & `AfterFX.com -noui -m -noerr -ro`
- `src/bridge/localAudit.ts` — Scanner lokal preset `.ffx`, skrip `.jsx`, template Prefs, dan indeks statis `src/data/menuIds.json` (`555` numeric MenuIDs)
- `src/tools/registerTools.ts` — Registrasi seluruh **105 tool `ae_*`** dengan validasi Zod (termasuk `layerId`/`layerName` + 10 macro tools)
- `cep/com.ae.mcp.bridge/` — Bundle ekstensi CEP (`CSXS/manifest.xml`, `client/main.js`, `host/json2.jsx`, `host/helpers.jsx`, `host/domains_1_5.jsx`, `host/domains_6_11.jsx`, `host/domains_macros.jsx`)
- `templates/` — Master `.aep` template siap pakai (`sketch_explainer_9x16_master.aep`)
- `scripts/install-cep.ps1` — Aktivasi `PlayerDebugMode = "1"` (`CSXS.11`/`12`) & instalasi panel CEP ke `%APPDATA%\Adobe\CEP\extensions\com.ae.mcp.bridge`
- `scripts/test-mcp.mjs` — Smoke test protokol MCP stdio (verifikasi seluruh 105 tools)

### Langkah Pemakaian Cepat
1. **Pasang panel CEP (sudah dijalankan saat setup, bisa diulang kapan saja)**:
   ```powershell
   npm run install:cep
   ```
2. **Buka Adobe After Effects 2024**, lalu buka panel **`Window > Extensions > AE MCP Bridge`** (status akan menampilkan `Listening` pada `http://127.0.0.1:49152`).
3. **Daftarkan MCP Server pada konfigurasi MCP client kamu**:
   ```json
   {
     "mcpServers": {
       "after-effects": {
         "command": "node",
         "args": ["C:\\Users\\Carlos\\Desktop\\ae mcp\\dist\\index.js"],
         "env": {
           "ALLOW_RAW_JSX": "false"
         }
       }
     }
   }
   ```
   *(Ubah `ALLOW_RAW_JSX` menjadi `"true"` hanya jika kamu ingin mengaktifkan tool escape-hatch `ae_eval_extendscript_raw`.)*
