# Arsitektur Koneksi Agen ke Adobe After Effects 2024, Prasyarat, Batasan, dan Keamanan

> **Navigasi Dokumentasi**: [Indeks Utama (`README.md`)](./README.md) | [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md) | [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md) | [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md) | [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md) | **05 — Arsitektur Koneksi & Keamanan** | [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md)

Dokumen ini merancang arsitektur komunikasi end-to-end antara **MCP Server** (yang dipanggil oleh AI Agent) dan instalasi lokal **Adobe After Effects 2024 (`v24.6.1`, build `24.6.1.2`, x64, `en_US`)** di `C:\Program Files\Adobe\Adobe After Effects 2024` (cakupan Fitur **F11**). Seluruh rekomendasi, prasyarat, batasan, bukti negatif (UXP pihak ketiga & COM), serta prosedur uji konektivitas didasarkan 100% pada temuan audit lokal pada [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md), [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md), dan [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md).

> **Kepatuhan Batasan Tahap Ini (R3)**: Dokumen ini adalah spesifikasi arsitektur murni. Tidak ada server MCP yang dijalankan, tidak ada panel CEP yang dipasang, tidak ada kunci Registry (`PlayerDebugMode`) yang diubah, dan tidak ada proyek After Effects pengguna yang dimodifikasi.

---

## 1. Matriks Evaluasi Seluruh Mekanisme Koneksi pada PC Ini

| # | Mekanisme Koneksi | Status di AE `24.6.1.2` | Bukti Verifikasi Lokal | Mode AE | Latensi & Karakteristik | Rekomendasi Peran di MCP |
|---|---|---|---|---|---|---|
| 1 | **CEP Extension (`CSXS 11/12`) + Node.js IPC (`WebSocket`/`HTTP`) + `CSInterface.evalScript()`** | **DIDUKUNG PENUH** | `PlugPlug.dll` (`11.5.3.132`), `CEPHtmlEngine.exe` (`11.5.3`), 12 bundle CEP aktif (`--enable-nodejs --mixed-context`) | GUI (sesi live) | Sangat rendah (~5–30 ms), persisten, bidirectional, tanpa spawn proses baru | **KANAL UTAMA (Live Interactive DOM)** |
| 2 | **CLI `aerender.exe`** | **DIDUKUNG PENUH** | `aerender.exe` (`24.6.1.2`, 22 flag, exit codes `0..13`), `Scripts\Startup\commandLineRenderer.jsx` | Headless / `-reuse` GUI | Menengah–tinggi (batch render), dukungan `-mfr ON`, progress stdout/log | **KANAL UTAMA (Batch & Headless Render)** |
| 3 | **CLI `AfterFX.com` / `AfterFX.exe` (`-noui -r/-ro/-s/-so -m`)** | **DIDUKUNG PENUH** | `AfterFX.com` (PE Subsystem 3/CUI), `AfterFX.exe` (GUI), `Scripting.aex` (`-ro`/`-so`), `AfterFXLib.dll` | Headless (`-noui`) atau GUI | Tinggi saat cold-start; ideal untuk eksekusi skrip tanpa GUI atau otomatisasi CI | **KANAL SEKUNDER (Headless Scripting / Cold-Start)** |
| 4 | **ExtendScript `Socket` + `app.scheduleTask()` / `Startup` Poller** | **DIDUKUNG** | `ScCore.dll`, `Scripting.aex` (`ScObjects::Socket`), `Pref_SCRIPTING_FILE_NETWORK_SECURITY = "1"` | GUI / Headless | Menengah (polling berbasis interval); tanpa TLS; `listen()` memblokir main thread bila tidak hati-hati | **CADANGAN (Zero-CEP Fallback)** |
| 5 | **BridgeTalk (`aftereffects-24.0`)** | **DIDUKUNG** | `Common Files\Adobe\Startup Scripts CC\Adobe After Effects\aftereffects-24.0.jsx`, `AMT\application.xml` | GUI (antar-aplikasi Adobe) | Menengah (asinkron antar-host Adobe CC: Photoshop, Premiere, AME) | **OPSIONAL (Orkestrasi Lintas-Aplikasi Adobe)** |
| 6 | **Adobe Media Encoder Queue (`renderQueue.queueInAME()`)** | **DIDUKUNG** | `C:\Program Files\Adobe\Adobe Media Encoder 2024\Adobe Media Encoder.exe` (`24.6.1.2`) | GUI + AME | Asinkron; offloading encoding H.264/HEVC/ProRes ke AME | **KANAL PENDAMPING (Encoding Offload)** |
| 7 | **UXP Third-Party Plugin** | **TIDAK DIDUKUNG** | `Debug Database.txt`: `AEScripting.EnableDvaScriptingNAPI = false`, `AEScripting.UXPAsMainInstance = false`; `UXPLogs` hanya `FirstParty` (`com.adobe.ccx.start`, port `9222`) | N/A | Hanya internal Adobe (`Home Screen`) | **DIKECUALIKAN** — jangan bangun bridge MCP di atas UXP pada AE `24.6.1` |
| 8 | **Windows COM / OLE Automation (`IDispatch`)** | **TIDAK TERSEDIA** | `HKCR\TypeLib` & `HKCR\CLSID` nihil `AfterEffects.Application`; `AfterEffects.Project.24` / `AEServer Class` hanya asosiasi berkas & `StdFileEditing` | N/A | Tidak ada antarmuka skrip COM | **DIKECUALIKAN** — tidak dapat digunakan |

---

## 2. Arsitektur End-to-End yang Direkomendasikan (Dual-Channel Hybrid)

Agar agen AI dapat mengendalikan **100% kemampuan After Effects 2024** baik dalam sesi interaktif (membuat komposisi, layer, keyframe, efek, expression, pratinjau PNG, dan perintah menu) maupun eksekusi headless/batch render, arsitektur terbaik menggunakan pola **Dual-Channel Hybrid**:

```mermaid
flowchart LR
    Agent["AI Agent / MCP Host (IDE / CLI)"] <-->|"MCP Protocol (stdio / Streamable HTTP)"| MCPServer["After Effects MCP Server (Node.js v22.16.0 / TypeScript)"]

    subgraph LivePath["Kanal 1: Live Interactive Bridge (CEP + Node.js)"]
        MCPServer <-->|"WebSocket / HTTP JSON-RPC (127.0.0.1:PORT + Token)"| CEPNode["CEP Panel (CEPHtmlEngine 11.5.3, --enable-nodejs)"]
        CEPNode <-->|"CSInterface.evalScript() + JSON2 Polyfill"| JSXHost["ExtendScript Host (Scripting.aex, ES3 4.5.6)"]
        JSXHost <-->|"DOM + MenuID + app.effects + Expressions"| AEGUI["Adobe After Effects 2024 (GUI Main Thread)"]
    end

    subgraph HeadlessPath["Kanal 2: Headless & Batch CLI"]
        MCPServer -->|"spawn + stdout/exitCode"| AERender["aerender.exe (24.6.1.2)"]
        MCPServer -->|"spawn -noui -ro + temp JSON IPC"| AFXCom["AfterFX.com (CUI Subsystem 3)"]
        AERender -->|"TCP -port + commandLineRenderer.jsx"| AEHeadless["AfterFX Headless / -reuse"]
        AFXCom -->|"DoScript"| AEHeadless
    end
```

### Mengapa Node.js (`v22.16.0`) / TypeScript Ideal untuk MCP Server pada PC Ini
1. **Runtime Terverifikasi Siap Pakai**: PC ini sudah memiliki `Node.js v22.16.0` (`npm 11.5.2`) serta `Python 3.12.0` (`py` launcher `3.14`).
2. **Kesatuan Bahasa**: Server MCP (`@modelcontextprotocol/sdk`) dan proses Node.js di dalam CEP (`CEPHtmlEngine.exe` dengan `--enable-nodejs --mixed-context`) sama-sama memakai JavaScript/TypeScript sehingga skema JSON-RPC, tipe parameter, dan utilitas validasi dapat dibagi dalam satu monorepo.

---

## 3. Detail Teknis Setiap Kanal Koneksi

### 3.1 Kanal Utama: CEP Extension (`CSXS 11/12`) + Node.js Local IPC

#### Cara Kerja Komunikasi
1. Panel CEP khusus (mis. ID `com.ae.mcp.bridge`) dipasang di direktori per-user `C:\Users\Carlos\AppData\Roaming\Adobe\CEP\extensions\com.ae.mcp.bridge\`.
2. `CSXS/manifest.xml` menargetkan host `<Host Name="AEFT" Version="[24.0,99.9]" />` dengan `<RequiredRuntime Name="CSXS" Version="11.0" />` dan parameter CEF:
   - `--enable-nodejs`
   - `--mixed-context`
   - `--allow-file-access`
   - `--allow-file-access-from-files`
3. Saat panel dibuka di After Effects (`Window > Extensions > ...` atau otomatis via `<AutoVisible>true</AutoVisible>`), proses `CEPHtmlEngine.exe` (`11.5.3`) menjalankan server lokal (WebSocket atau HTTP JSON-RPC) yang hanya mendengarkan `127.0.0.1:<port>` (default usulan mis. `127.0.0.1:49152` dengan *handshake* token sesi).
4. Ketika MCP Server menerima pemanggilan tool `ae_*`, server mengirim paket JSON `{ id, command, args }` ke CEP panel.
5. CEP panel memanggil `csInterface.evalScript("AEMCP.dispatch(" + JSON.stringify(payload) + ")", callback)`.
6. Di sisi host ExtendScript (`.jsx`), pustaka `AEMCP` (yang telah membundel polyfill **JSON2** + `String.prototype.trim`) mengeksekusi operasi DOM di dalam `app.beginUndoGroup(...)` / `try { ... } finally { app.endUndoGroup(); }`, lalu mengembalikan string JSON `{ ok: true, data: ... }` atau `{ ok: false, error: { name, message, line } }` ke `callback`.

#### Prasyarat Konfigurasi pada PC Ini
| Prasyarat | Status Saat Ini (Terverifikasi) | Tindakan Saat Implementasi Nanti |
|---|---|---|
| `Pref_SCRIPTING_FILE_NETWORK_SECURITY` | **SUDAH AKTIF (`"1"`)** di `Prefs.txt` baris 1715 | Tidak perlu diubah |
| `Project Settings Expression Engine` | **SUDAH AKTIF (`"javascript-1.0"`)** | Tidak perlu diubah |
| `HKCU\SOFTWARE\Adobe\CSXS.11\PlayerDebugMode` | **BELUM DISET** (hanya `LogLevel = "1"`) | Set `REG_SZ "1"` (atau tanda tangani bundle `.zxp`) agar CEP *unsigned* dimuat |
| `HKCU\SOFTWARE\Adobe\CSXS.12\PlayerDebugMode` | **BELUM DISET** (hanya `LogLevel = "1"`) | Set `REG_SZ "1"` (direkomendasikan set di keduanya `11` dan `12`) |
| Direktori `%APPDATA%\Adobe\CEP\extensions\` | **BELUM ADA** di disk | Buat direktori dan letakkan/symlink folder ekstensi CEP MCP |
| `Pref_WARN_WHEN_RUNNING_SCRIPTS` | Bernilai `01` di `Prefs.txt` baris 1723 | Tidak memblokir `evalScript()` dari CEP maupun startup/CLI; hanya muncul pada eksekusi manual menu File > Scripts |

#### Batasan Teknis Kanal CEP
- **Membutuhkan AE GUI Aktif & Panel Terbuka**: CEP tidak berjalan pada mode `-noui` headless. Bila panel ditutup pengguna, koneksi WebSocket terputus sampai panel dibuka kembali (MCP Server harus mendeteksi putus koneksi dan melaporkan pesan jelas atau *fallback* ke CLI bila relevan).
- **Eksekusi Single-Threaded pada Main Thread AE**: Setiap `evalScript()` memblokir UI thread AE hingga selesai. Operasi panjang (mis. render penuh `renderQueue.render()`) sebaiknya dijalankan lewat `aerender.exe` atau `queueInAME()` agar tidak membekukan jembatan CEP.
- **Keterbatasan ES3 (`extendscript.dll 4.5.6`)**: Tidak mendukung `let`/`const`, arrow function, template literal, `Promise`, `JSON`, atau `Array.prototype.map/forEach` secara bawaan. Seluruh skrip host `.jsx` harus murni ES3 + polyfill `json2.js`.
- **Modal Dialog Blocking**: Jika pengguna membuka dialog modal di AE (mis. Composition Settings) atau skrip memicu alert, `evalScript()` tertahan hingga dialog ditutup. Selalu bungkus operasi dengan `app.beginSuppressDialogs()` / `app.endSuppressDialogs(false)`.

---

### 3.2 Kanal Batch & Headless Render: `aerender.exe`

#### Cara Kerja & Keunggulan
- Lokasi biner: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\aerender.exe` (`24.6.1.2`, PE Subsystem 3/CUI).
- `aerender.exe` otomatis meluncurkan instance `AfterFX` dengan `-noui` (atau memakai ulang sesi aktif dengan `-reuse`), membuka TCP `Socket` ke `-port`, memanggil `gAECommandLineRenderer.Render(...)` pada `Support Files\Scripts\Startup\commandLineRenderer.jsx`, dan mengalirkan progres render ke `stdout` (atau berkas `-log`).
- Mendukung penuh Multi-Frame Rendering (`-mfr ON <1..100>`), override Render Settings (`-RStemplate`, `-renderSettings`), override Output Module (`-OMtemplate`, `-outputSettings`), rentang frame (`-s`, `-e`, `-i`), serta `exitCode` terstruktur `0..13` (lihat [02 — Audit Kemampuan Bawaan & API §4](./02-audit-kemampuan-bawaan-dan-api.md)).

#### Catatan Khusus Terverifikasi pada PC Ini
- **Spasi Ganda pada Nama Template H.264 5 Mbps**: Pada `Prefs-indep-output.txt`, nama persis template adalah `"H.264 - Match Render Settings -  5 Mbps"` (**dua spasi** sebelum `5`). MCP Server wajib membaca daftar template aktual secara dinamis atau mencocokkan persis string tersebut agar tidak memicu *exit code* error `aerender`.
- **Perilaku `-close DO_NOT_CLOSE`**: Hanya berlaku jika dikombinasikan dengan `-reuse`.
- **Perilaku `-log`**: Menutup *heartbeat socket* `checkParentDied()` di `commandLineRenderer.jsx`; pastikan proses anak dimonitor via PID bila `-log` dipakai.

---

### 3.3 Kanal Headless Scripting & Cold-Start: `AfterFX.com` / `AfterFX.exe`

#### Cara Kerja Komunikasi
- Lokasi biner: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AfterFX.com` (`44,496` B, CUI Subsystem 3 — **direkomendasikan** untuk otomasi karena proses menunggu secara sinkron sampai selesai) dan `AfterFX.exe` (`1,282,000` B, GUI Subsystem 2).
- Pola pemanggilan headless:
  ```powershell
  & "C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AfterFX.com" -noui -m -noerr -ro "C:\path\to\job_wrapper.jsx"
  ```
- **Mekanisme Return Data**: Karena `-r`/`-ro`/`-s`/`-so` tidak mencetak nilai balik ExtendScript ke `stdout`, MCP Server menulis payload request ke berkas sementara `%TEMP%\ae_mcp_req_<uuid>.json`, menjalankan skrip wrapper dengan `-ro` (override guard bila ada skrip lain berjalan), lalu skrip wrapper menulis hasil JSON ke `%TEMP%\ae_mcp_res_<uuid>.json` (atau mengirim balik lewat TCP `Socket` lokal ke MCP Server) sebelum memanggil `app.quit()`.
- **Batasan**:
  - Cold-start membutuhkan waktu booting AE + pemuatan plugin (`889` `.aex` pihak ketiga di `7.0\MediaCore` & `Plug-ins\` -> dapat memakan 10–30 detik per peluncuran).
  - Operasi yang bergantung pada UI/Viewer/Panel tertentu (mis. beberapa `app.executeCommand(id)` berbasis fokus panel) tidak tersedia pada mode `-noui` (`app.isUISuppressed == true`).

---

### 3.4 Kanal Cadangan: ExtendScript `Socket` + `app.scheduleTask()` / `Startup`

- Dapat digunakan bila lingkungan melarang pemasangan CEP (tanpa `PlayerDebugMode`).
- Skrip di `%APPDATA%\Adobe\After Effects\24.6\Scripts\Startup\` mendaftarkan timer `app.scheduleTask("AEMCP_Poll()", 250, true)` yang melakukan polling HTTP/TCP ringan menggunakan `ScObjects::Socket` ke MCP Server lokal.
- **Batasan**: Tidak secepat WebSocket CEP (latensi minimum mengikuti interval polling), tidak mendukung TLS (hanya `127.0.0.1`), dan panggilan `Socket.read()` sinkron dapat membuat UI tersendat bila timeout tidak diset kecil.

---

### 3.5 Kanal Pendamping: BridgeTalk (`aftereffects-24.0`) & AME Queue

- **BridgeTalk**: Terverifikasi melalui `C:\Program Files\Common Files\Adobe\Startup Scripts CC\Adobe After Effects\aftereffects-24.0.jsx` dengan specifier `aftereffects-24.0`. Berguna bila agen mengorkestrasi pertukaran aset lintas aplikasi Adobe yang terpasang di PC ini (**Photoshop 2024 `25.11`**, **Premiere Pro 2024 `24.6.1.2` / 2025 `25.5.0.13`**, **Media Encoder 2024 `24.6.1.2`**). Tidak cocok sebagai transport primer dari proses MCP eksternal (Node/Python).
- **AME Queue**: Melalui `app.project.renderQueue.queueInAME(renderImmediately)`, agen dapat mendelegasikan encoding berat ke `Adobe Media Encoder 2024` tanpa membekukan AE GUI.

---

### 3.6 Jalur yang Secara Eksplisit Dikecualikan (Bukti Negatif Lokal)

1. **UXP Third-Party Plugin**:
   - `Debug Database.txt` baris 70–72: `AEScripting.EnableDvaScripitngES = false`, `AEScripting.EnableDvaScriptingNAPI = false`, `AEScripting.UXPAsMainInstance = false`.
   - `UXPLogs_2026-10-22_18-02-24_490130.log` baris 9: hanya mengaktifkan grup runtime `FirstParty` (port `9222`) untuk `com.adobe.ccx.start` (`Home Screen`).
   - Tidak ada folder `Support Files\Required\UXP` maupun API UXP 3rd-party aktif untuk AE `24.6.1`.
2. **Windows COM / OLE Automation (`IDispatch`)**:
   - `HKCR\TypeLib` dan `HKCR\CLSID` tidak memiliki TypeLib/ProgID `AfterEffects.Application`.
   - Entri `HKLM\SOFTWARE\Adobe\After Effects\24.0` (`(Default) = "AEServer Class"`) dan `AfterEffects.Project.24` hanya melayani asosiasi berkas `.aep` dan OLE `StdFileEditing`.

---

## 4. Keamanan, Stabilitas, dan Tata Kelola Eksekusi Agen

| Aspek | Desain Pengamanan Wajib pada Implementasi MCP |
|---|---|
| **Isolasi Jaringan** | Server IPC CEP wajib bind hanya ke `127.0.0.1` (bukan `0.0.0.0`) dengan header/handshake `X-AE-MCP-Token` acak per sesi yang disimpan di berkas hak akses user-only (`%TEMP%` atau `%LOCALAPPDATA%`). |
| **Keamanan Data Proyek & Undo** | Setiap tool mutasi DOM wajib membungkus perubahan di dalam `app.beginUndoGroup("MCP: <tool_name>")` ... `try { ... } finally { app.endUndoGroup(); }` agar pengguna dapat menekan `Ctrl+Z` satu kali untuk membatalkan aksi agen secara atomik. |
| **Perlindungan Overwrite Proyek** | Tool `ae_project_save` / `ae_project_close` wajib memiliki opsi default aman (mis. `CloseOptions.PROMPT_TO_SAVE_CHANGES` atau simpan salinan / *Increment and Save* sebelum operasi destruktif). |
| **Pembatasan Escape Hatch** | Tool berisiko tinggi (`ae_eval_extendscript_raw`, `ae_script_run_file`, atau pemanggilan `system.callSystem()`) harus dilindungi flag opt-in konfigurasi server (`ALLOW_RAW_JSX=true/false`) dan audit log setiap eksekusi. |
| **Timeout & Watchdog** | Setiap request CEP memiliki timeout terkonfigurasi (mis. 30 dtk untuk mutasi DOM, 5 dtk untuk ping/healthcheck) agar agen tidak hang bila modal dialog AE terbuka. |
| **Kompatibilitas ES3** | Seluruh payload `.jsx` host dikompilasi/ditulis dalam ES3 murni + polyfill `json2.js` + helper `safeTrim()`, dan seluruh error ExtendScript ditangkap dengan `try/catch (e)` lengkap dengan `e.name`, `e.message`, `e.line`, dan `e.fileName`. |

---

## 5. Prosedur Uji Konektivitas (Untuk Tahap Implementasi Nanti)

Berikut checklist verifikasi berurutan yang dijalankan **hanya setelah** tahap implementasi MCP dimulai:

1. **Uji Prasyarat Lingkungan (Read-Only)**:
   - Pastikan `node -v` (`v22.16.0`), `aerender.exe -version` (`24.6.1x2`, exit code `15`), dan `"Pref_SCRIPTING_FILE_NETWORK_SECURITY" = "1"` aktif.
2. **Uji Aktivasi Debug Mode CEP**:
   - Verifikasi `PlayerDebugMode = "1"` (`REG_SZ`) pada `HKCU\SOFTWARE\Adobe\CSXS.11` dan `HKCU\SOFTWARE\Adobe\CSXS.12`.
3. **Uji Handshake Live CEP -> ExtendScript**:
   - Buka AE 2024 dan buka panel `Window > Extensions > AE MCP Bridge`.
   - Kirim request `ping` / `ae_get_app_info` ke `127.0.0.1:<port>` dan verifikasi respons JSON memuat `version: "24.6.1"`, `isoLanguage: "en_US"`, `isUISuppressed: false`, dan `effectsCount > 300`.
4. **Uji Round-Trip Undo & ES3 JSON**:
   - Jalankan `ae_comp_create` (comp uji sementara), verifikasi objek `CompItem` kembali dalam JSON valid, lalu uji `Ctrl+Z` (atau `ae_project_delete_item`) untuk memastikan Undo Group bekerja atomik.
5. **Uji Headless CLI (`aerender.exe` & `AfterFX.com`)**:
   - Jalankan `AfterFX.com -noui -m -noerr -ro <probe.jsx>` untuk memverifikasi `app.isUISuppressed === true` dan file JSON output ditulis dengan bersih tanpa memunculkan jendela GUI.
   - Jalankan `aerender.exe -project <sample.aep> -comp <comp> -RStemplate "Best Settings" -OMtemplate "High Quality" -s 0 -e 1 -output <out.mov>` dan verifikasi exit code `0`.

---

## 6. Referensi Silang

- Status registry `CSXS.11`/`12`, `Prefs.txt`, `Debug Database.txt`, dan `UXPLogs` saat ini: lihat [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md).
- Daftar lengkap API DOM, 59 enum, 555 MenuID, Expressions, dan CLI flags yang dilewatkan melalui kanal di atas: lihat [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md).
- Pemetaan detail setiap tool MCP (`ae_*`) beserta kanal koneksi yang dipakainya: lihat [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md).
