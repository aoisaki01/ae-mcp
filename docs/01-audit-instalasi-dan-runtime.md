# Audit Instalasi, Biner, Direktori, Registry, Preferensi, dan Runtime Adobe After Effects 2024

> **Navigasi Dokumentasi**: [Indeks Utama (`README.md`)](./README.md) | **01 — Audit Instalasi & Runtime** | [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md) | [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md) | [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md) | [05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md) | [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md)

Dokumen ini merangkum hasil audit *read-only* terhadap instalasi lokal **Adobe After Effects 2024** pada PC Windows target (cakupan Fitur **F1** dan **F2**), meliputi identitas versi dan build, seluruh biner executable dan berkas cadangan (`.bak`), struktur direktori `Support Files\`, kunci Windows Registry, preferensi aktif, *debug database*, log pemuatan plugin/UXP, aplikasi pendamping, *host runtimes*, serta deklarasi eksplisit folder yang kosong, tidak aktif, atau tidak ada di disk. Seluruh data di bawah ini diverifikasi secara langsung dari sistem berkas dan Windows Registry tanpa memodifikasi berkas instalasi, preferensi, registry, maupun proyek pengguna.

---

## 1. Identitas Produk, Versi, Build, dan `AMT\application.xml`

### 1.1 Ringkasan Identitas Instalasi

| Atribut | Nilai Terverifikasi | Sumber Bukti Lokal |
|---|---|---|
| Nama Produk | `Adobe After Effects 2024` | `Support Files\AMT\application.xml`, `VersionInfo` pada `AfterFX.exe` |
| Versi Produk | `24.6.1` (build internal `24.6.1.2` / `24.6.1x2`) | `AMT\application.xml` (`ProductVersion`), `AfterFX.exe` (`24.6.1`), `aerender.exe` (`24.6.1.2`), `HKCU\SOFTWARE\Adobe\After Effects\AppStates` (`source.version: "24.6.1.2"`) |
| Arsitektur | `x64` (`AMD64`, PE machine `0x8664`) | Header PE `AfterFX.exe`, `AfterFX.com`, `aerender.exe` |
| Lokasi Instalasi Utama | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\` | `HKLM\SOFTWARE\Adobe\After Effects\24.0\InstallPath` dan inspeksi direktori |
| SAP Code | `AEFT` | `Support Files\AMT\application.xml` (`SAPCode`) |
| Adobe Code (`Payload`) | `{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}` | `Support Files\AMT\application.xml` (`defaultAdobeCode` / `DefaultDriverPayload`) |
| Licensing Code / Driver LEID | `V7{}AfterEffects-240-Win-GM` | `Support Files\AMT\application.xml` (`LicensingCode`, `driverLEID`) |
| Bahasa Terpasang | `en_US` | `Support Files\AMT\application.xml` (`installedLanguages`) |
| BridgeTalk Specifier / AppName | `aftereffects-24.0` (`/adobe/bridgetalk/aftereffects-24.0`) | `Support Files\AMT\application.xml` (`Specifier`, `BridgeTalkCode`) |
| Window Class Name | `aftereffects24` | `Support Files\AMT\application.xml` (`WindowClassName`) |
| Dukungan ExtendScript Toolkit | `SupportsESTK = true` | `Support Files\AMT\application.xml` |
| Kelas Server OLE / Registry | `AEServer Class` | `HKLM\SOFTWARE\Adobe\After Effects\24.0` `(Default)` |
| `AMT\application.json` | **TIDAK ADA** di disk (hanya `AMT\application.xml` yang tersedia) | Pemeriksaan sistem berkas `Support Files\AMT\` |

### 1.2 Pintasan Tingkat Atas (`C:\Program Files\Adobe\Adobe After Effects 2024\`)

| Nama Pintasan (`.lnk`) | Target | Argumen |
|---|---|---|
| `Adobe After Effects 2024.lnk` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AfterFX.exe` | *(kosong)* |
| `Adobe After Effects Render Engine.lnk` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AfterFX.exe` | `-re` |

### 1.3 Isi Lengkap `Support Files\AMT\application.xml` (158 Baris, UTF-8 XML)

Lokasi berkas: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AMT\application.xml`.

| Bagian (`adobeCode`) | Kunci (`Key`) | Nilai Persis |
|---|---|---|
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `AMTConfigPath` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AMT\application.xml` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `APPLICATION_CUSTOMIZATION_DATA` | `SuppressSerialWF` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `BridgeTalkCode` | `/adobe/bridgetalk/aftereffects-24.0` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `DefaultDriverPayload` | `{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `InstallDate` | `1739986218` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `LicensingCode` | `V7{}AfterEffects-240-Win-GM` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `ProductVersion` | `24.6.1` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `SAPCode` | `AEFT` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `defaultAdobeCode` | `{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `driverAMTConfigPath` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AMT\application.xml` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `driverLEID` | `V7{}AfterEffects-240-Win-GM` |
| `<Payload adobeCode="{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}">` | `installedLanguages` | `en_US` |
| `<Other adobeCode="V7{}AfterEffects-240-Win-GM">` | `EPIC_APP` | `Adobe After Effects 2024` |
| `<Other adobeCode="V7{}AfterEffects-240-Win-GM">` | `EPIC_APP_23` | `Adobe After Effects 2024` |
| `<Other adobeCode="V7{}AfterEffects-240-Win-GM">` | `ExpirationDate` | *(kosong)* |
| `<Other adobeCode="V7{}AfterEffects-240-Win-GM">` | `NTL_WO_SN` | *(kosong)* |
| `<Other adobeCode="V7{}AfterEffects-240-Win-GM">` | `PayloadCode` | `{AEFT-24.6.1-64-ADBEADBEADBEADBEADBEA}` |
| `<Other adobeCode="V7{}AfterEffects-240-Win-GM">` | `TrialSerialNumber` | `912497086182652108988642` |
| `<Other adobeCode="/adobe/bridgetalk/aftereffects-24.0">` | `Specifier` | `aftereffects-24.0` |
| `<Other adobeCode="/adobe/bridgetalk/aftereffects-24.0">` | `ExecutableBasename` | `AfterFX` |
| `<Other adobeCode="/adobe/bridgetalk/aftereffects-24.0">` | `WindowClassName` | `aftereffects24` |
| `<Other adobeCode="/adobe/bridgetalk/aftereffects-24.0">` | `DisplayName` | `Adobe After Effects 2024` |
| `<Other adobeCode="/adobe/bridgetalk/aftereffects-24.0">` | `SupportsESTK` | `true` |
| `<Other adobeCode="/adobe/bridgetalk/groups">` | `Group001` hingga `Group139` (139 entri, baris 18–156) | Pengenal grup BridgeTalk historis (CS3, CS4, CS5, CS5.5, CS6, CS7, TS, EL) untuk resolusi aplikasi Adobe lintas generasi |

---

## 2. Daftar Lengkap Executable (`.exe` / `.com`) dan Berkas `.bak`

Di luar folder `node_modules` pada ekstensi CEP internal, terdapat tepat **17 berkas executable** (`16` `.exe` dan `1` `.com`) di dalam `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\`. Enam belas di antaranya berarsitektur **x64**, sedangkan satu pembantu pihak ketiga (`Automatic Duck.exe`) berarsitektur **x86**.

### 2.1 Seluruh 17 Executable (`.exe` / `.com`)

| # | Path Relatif terhadap `Support Files\` | Arsitektur | Ukuran (Byte) | FileVersion | ProductVersion | Company | Peran / Deskripsi |
|---:|---|---|---:|---|---|---|---|
| 1 | `AfterFX.exe` | x64 | 1,282,000 | `24.6.1` | `24.6.1` | Adobe Systems Incorporated | Biner utama GUI dan *headless* After Effects (mendukung flag `-re`, `-r`, `-ro`, `-s`, `-so`, `-noui`, `-m`, `-noerr`) |
| 2 | `AfterFX.com` | x64 | 44,496 | `24.6.1` | `24.6.1` | Adobe Systems Incorporated | Pembungkus subsistem konsol (`AfterFX-console.pdb`) untuk `AfterFX.exe` / `AfterFXLib.dll` agar proses CLI sinkron dan mengembalikan *exit code* |
| 3 | `aerender.exe` | x64 | 54,736 | `24.6.1.2` | `24.6.1` | Adobe | Biner CLI render batch (mengendalikan `Scripts\Startup\commandLineRenderer.jsx` melalui protokol TCP `-port` dan `-noui`) |
| 4 | `Adobe Analysis Server.exe` | x64 | 614,352 | `1.2.0.2` | `1.2.0` | Adobe | Server analisis latar belakang untuk *3D Camera Tracker* dan *Warp Stabilizer* |
| 5 | `Advanced3DModelConverter.exe` | x64 | 60,368 | *(kosong)* | *(kosong)* | *(kosong)* | Biner pembantu konversi model 3D lanjutan (glTF, GLB, OBJ, USD) |
| 6 | `crashpad_handler.exe` | x64 | 843,216 | *(kosong)* | *(kosong)* | *(kosong)* | Penangan *crash* di luar proses (*Crashpad out-of-process handler*) untuk After Effects |
| 7 | `CRWindowsClientService.exe` | x64 | 362,448 | `4.7.0.0` | `4.7.0.0` | Adobe Inc. | Layanan pelaporan *crash* Adobe (*Adobe Crash Reporter Service*) |
| 8 | `dvaapprelauncher.exe` | x64 | 48,080 | `24.6.1.2` | `24.6.1` | Adobe | Pembantu peluncuran ulang aplikasi DVA |
| 9 | `dynamiclinkmanager.exe` | x64 | 637,392 | `24.6.1.2` | `24.6.1` | Adobe | Manajer IPC Adobe Dynamic Link (komunikasi AE dengan Premiere Pro dan Adobe Media Encoder) |
| 10 | `GPUSniffer.exe` | x64 | 107,472 | `24.6.1.2` | `24.6.1` | Adobe | Penguji kapabilitas GPU (CUDA, OpenCL, DirectX, Vulkan) |
| 11 | `ImporterREDServer.exe` | x64 | 143,312 | `24.6.1.2` | `24.6.1` | Adobe | Dekoder *out-of-process* untuk berkas mentah kamera RED (`.r3d`) |
| 12 | `TeamProjectsLocalHub.exe` | x64 | 7,987,152 | `24.6.1.2` | `24.6.1` | Adobe | Hub sinkronisasi lokal dan kolaborasi untuk *Team Projects* |
| 13 | `CEPHtmlEngine\CEPHtmlEngine.exe` | x64 | 3,793,360 | `11.5.3` | `11.5.3` | Adobe Inc | Runtime Chromium Embedded Framework (CEF) untuk panel ekstensi CEP 11.5.3 (termasuk Node.js tersemat) |
| 14 | `com.adobe.frameio\bin\FrameioHelper.exe` | x64 | 8,760,272 | *(kosong)* | *(kosong)* | *(kosong)* | Daemon pembantu untuk panel CEP bawaan Frame.io |
| 15 | `Plug-ins\Effects\mochaAE\MochaAE.bundle\Contents\Win64\mochaui\bin\mocha4ae_adobe.exe` | x64 | 120,272 | `10.0.6.22` | `10.0.6.22` | Boris FX | Peluncur GUI pelacak planar Boris FX Mocha AE |
| 16 | `Plug-ins\Effects\mochaAE\MochaAE.bundle\Contents\Win64\mochaui\bin\crashpad_handler.exe` | x64 | 674,256 | *(kosong)* | *(kosong)* | *(kosong)* | Penangan *crash* Crashpad khusus komponen Mocha AE |
| 17 | `Plug-ins\Format\ProImport\Supporting Files\Automatic Duck.exe` | **x86** | 5,376,976 | `8.00.01` | `8.00.01` | Automatic Duck, Inc. | Biner pembantu Pro Import AE (impor AAF, OMF, dan FCP XML) |

### 2.2 Seluruh 5 Berkas Cadangan (`.bak`) dan Ringkasan Berkas Root `Support Files\`

Di tingkat teratas `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\` terdapat **422 berkas tingkat atas**, dengan komposisi:
- **402** berkas `.dll` (termasuk `AfterFXLib.dll` 49,967,056 B, `ExtendScript.dll`, `ScCore.dll`, `PlugPlug.dll` `11.5.3.132`, `dynamic-torqnative.dll` `uxp-7.4.1-local`, `libdynamic-napi.dll`, `dvauxphost.dll`, `dvascripting.dll`, `dvascriptingES.dll`, `dvascriptingNAPI.dll`, `ae_dvascriptui.dll`)
- **11** berkas `.exe` (nomor 1 dan 3–12 pada tabel 2.1)
- **1** berkas `.com` (`AfterFX.com`)
- **5** berkas `.bak` (tercantum lengkap di tabel bawah)
- **1** berkas `.dat` (`icudtl.dat`, `10,215,904` byte)
- **1** berkas `.xml` (`PresetEffects.xml`, `88,478` byte, `1,116` baris)
- **1** berkas `.cfg` (`cr_win_client_config.cfg`, `199` byte)

Daftar persis seluruh **5 berkas `.bak`** di `Support Files\`:

| # | Path Lengkap | Ukuran (Byte) | Keterangan |
|---:|---|---:|---|
| 1 | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AdobeCrashReport.exe.bak` | 482,768 | Berkas cadangan biner pelapor crash (`AdobeCrashReport.exe`) |
| 2 | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AfterFXLib.dll.bak` | 49,967,056 | Berkas cadangan pustaka inti mesin After Effects (`AfterFXLib.dll`) |
| 3 | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\CRLogTransport.exe.bak` | 770,000 | Berkas cadangan pengirim log crash (`CRLogTransport.exe`) |
| 4 | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\dvaappsupport.dll.bak` | 3,105,744 | Berkas cadangan pustaka dukungan aplikasi DVA (`dvaappsupport.dll`) |
| 5 | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\SweetPeaSupport.dll.bak` | 893,392 | Berkas cadangan pustaka dukungan plugin SweetPea (`SweetPeaSupport.dll`) |

---

## 3. Struktur Direktori `Support Files\` (33 Subdirektori Tingkat Atas) dan Locale

Verifikasi sistem berkas langsung membuktikan adanya tepat **33 subdirektori tingkat atas** di dalam `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\` (mengoreksi hitungan survei awal yang sempat mencatat 31 folder; perbedaan berasal dari dimasukkannya direktori `sdm_dictionaries` dan struktur lengkap lainnya), **19 subdirektori locale** pada `zstring\`, dan **9 subdirektori locale** pada `Dictionaries\`.

### 3.1 Seluruh 33 Subdirektori Tingkat Atas `Support Files\`

| # | Nama Subdirektori | Path Lengkap | Peran / Isi Terverifikasi |
|---:|---|---|---|
| 1 | `(Media Core PlugIns)` | `...\Support Files\(Media Core PlugIns)\` | 2 `.prm` di root (`ImporterIllustratorAE.prm`, `ImporterPhotoshopAE.prm`) + `Common\` (36 `.prm`, `TransmitScopes.irf`, `SMDK-VC140-x64-4_24_0.dll`) = 38 `.prm` total (40 berkas); subfolder `en_US\` **TIDAK ADA** di disk |
| 2 | `AMT` | `...\Support Files\AMT\` | Konfigurasi lisensi dan identitas (`application.xml`, subdirektori `LMResources\`); `application.json` **TIDAK ADA** |
| 3 | `arriimagesdk_plugins` | `...\Support Files\arriimagesdk_plugins\` | Plugin dekoder ARRI Image SDK untuk footage kamera ARRI |
| 4 | `CEPHtmlEngine` | `...\Support Files\CEPHtmlEngine\` | Runtime CEF 11.5.3 (`CEPHtmlEngine.exe`, `locales\`, `swiftshader\`) |
| 5 | `com.adobe.frameio` | `...\Support Files\com.adobe.frameio\` | Ekstensi CEP bawaan Frame.io (`bin\FrameioHelper.exe`, `css`, `CSXS`, `fonts`, `img`, `js`, `jsx`, `META-INF`, `node_modules`, `other`, `presets`) |
| 6 | `com.adobe.LABOR.LearningPanel` | `...\Support Files\com.adobe.LABOR.LearningPanel\` | Ekstensi CEP bawaan Learning Panel (`CSXS`, `jsx`, `lib`, `locale`, `META-INF`, `node_modules`, `panel`) |
| 7 | `com.adobe.susi-dva.extension` | `...\Support Files\com.adobe.susi-dva.extension\` | Ekstensi CEP bawaan Adobe SUSI Login (`CSXS`, `js`, `META-INF`) |
| 8 | `cursors` | `...\Support Files\cursors\` | Aset ikon kursor UI After Effects |
| 9 | `Dictionaries` | `...\Support Files\Dictionaries\` | 9 paket kamus lokalisasi UI `.dat` (`de_DE`, `es_ES`, `fr_FR`, `it_IT`, `ja_JP`, `ko_KR`, `pt_BR`, `ru_RU`, `zh_CN`); string `en_US` dikompilasi langsung ke `AfterFXLib.dll` |
| 10 | `EngineAssets` | `...\Support Files\EngineAssets\` | Aset internal mesin render dan grafis |
| 11 | `EveScripts` | `...\Support Files\EveScripts\` | Skrip tata letak dialog UI EVE Adobe |
| 12 | `FaceTracker` | `...\Support Files\FaceTracker\` | Model pelacakan wajah (`model\`) |
| 13 | `ksvlayout` | `...\Support Files\ksvlayout\` | Definisi tata letak *Keyboard Shortcuts Visual* (`xml\`) |
| 14 | `Libraries` | `...\Support Files\Libraries\` | Ekstensi CEP bawaan CC Libraries / DesignLibrary (`applications`, `css`, `CSXS`, `extensions`, `images`, `jsx`, `locale`, `META-INF`, `resources`) |
| 15 | `Lumetri` | `...\Support Files\Lumetri\` | LUT & preset Lumetri (`Base`, `Blur and Sharpen`, `Color Match`, `Curves`, `Film`, `Looks`, `LUTs`, `Misc`, `Premiere Color`, `Stylize`, `Video`) |
| 16 | `MLModels` | `...\Support Files\MLModels\` | Model *Machine Learning* bawaan (`FastMask`, `ShotCutDetection`) |
| 17 | `ngl` | `...\Support Files\ngl\` | Komponen *Next Gen Licensing* (`resources\`) |
| 18 | `OpenColorIO-Configs` | `...\Support Files\OpenColorIO-Configs\` | Konfigurasi manajemen warna OCIO (`ACES 1.2`, `ACES 1.3 CG v1.0`, `ACES 1.3 Studio v1.0`) |
| 19 | `pdfl` | `...\Support Files\pdfl\` | Adobe PDF Library (`CMaps`, `Fonts`) |
| 20 | `Plug-ins` | `...\Support Files\Plug-ins\` | Seluruh plugin internal dan sebagian pihak ketiga: `(AdobePSL)\`, `Cineware by Maxon\`, `Effects\`, `Extensions\`, `Format\`, `Keyframe\`, `Trapcode\`, `VideoCopilot\`, plus 3 `.aex` & 1 `.key` di root (`DisplacerPro.aex`, `TextBox2.aex`, `twitch.aex`, `twitch_ae.key`) |
| 21 | `PNG` | `...\Support Files\PNG\` | Aset grafis UI PNG internal |
| 22 | `Presets` | `...\Support Files\Presets\` | 679 berkas `.ffx` (621 bawaan Adobe + 33 `Trapcode Mir 3` + 25 `Trapcode Tao`; 0 berkas di root) |
| 23 | `PTX` | `...\Support Files\PTX\` | Shader GPU terkompilasi (`CL`, `CUDA`, `HLSL`) |
| 24 | `Required` | `...\Support Files\Required\` | 24 `.aex` inti mesin/panel AEGP + `secret.aep` + `XMPFiles\REDHandler.xpi` |
| 25 | `RuntimeInstallers` | `...\Support Files\RuntimeInstallers\` | Data dekoder/enkoder HEVC (`4.0.9\mc_dec_hevc.dat`, `mc_enc_hevc.dat`) |
| 26 | `Scripts` | `...\Support Files\Scripts\` | 29 `.jsx` + 4 `.txt` + folder kosong `New folder\` (`(instructional)\`, `(support)\`, `ScriptUI Panels\`, `Shutdown\`, `Startup\`, `New folder\`) |
| 27 | `sdm_dictionaries` | `...\Support Files\sdm_dictionaries\` | Kamus internal SDM |
| 28 | `sounds` | `...\Support Files\sounds\` | Aset audio notifikasi UI/render (mis. render complete chime) |
| 29 | `SystemCompatibilityReport` | `...\Support Files\SystemCompatibilityReport\` | Data aturan pemeriksaan kompatibilitas driver GPU/sistem |
| 30 | `typesupport` | `...\Support Files\typesupport\` | Dukungan tipografi dan CMap (`cmaps`, `unicode`) |
| 31 | `usd_plugins` | `...\Support Files\usd_plugins\` | Plugin Universal Scene Description (`ar`, `ndr`, `sdf`, `usd`, `usdFbx`, `usdGeom`, `usdGltf`, `usdHydra`, `usdLux`, `usdMedia`, `usdObj`, `usdRender`, `usdShade`, `usdSkel`, `usdVol`) |
| 32 | `UXP` | `...\Support Files\UXP\` | Plugin UXP FirstParty (`plugins\com.adobe.ccx.start` Home Screen v10.7.0.9) |
| 33 | `zstring` | `...\Support Files\zstring\` | 19 folder locale lokalisasi string antarmuka |

### 3.2 Seluruh 19 Locale `zstring\` dan 9 Locale `Dictionaries\`

- **`Support Files\zstring\` (19 folder locale terverifikasi)**:
  1. `cs_CZ`
  2. `de_DE`
  3. `en_US`
  4. `es_ES`
  5. `fr_FR`
  6. `id_ID`
  7. `it_IT`
  8. `ja_JP`
  9. `ko_KR`
  10. `nb_NO`
  11. `nl_NL`
  12. `pl_PL`
  13. `pt_BR`
  14. `ru_RU`
  15. `sv_SE`
  16. `tr_TR`
  17. `uk_UA`
  18. `zh_CN`
  19. `zh_TW`
  *(Koreksi atas survei awal yang menyebut 20: jumlah aktual pada disk adalah tepat **19** folder locale.)*

- **`Support Files\Dictionaries\` (9 folder locale terverifikasi)**:
  1. `de_DE`
  2. `es_ES`
  3. `fr_FR`
  4. `it_IT`
  5. `ja_JP`
  6. `ko_KR`
  7. `pt_BR`
  8. `ru_RU`
  9. `zh_CN`

---

## 4. Audit Windows Registry & Status Ekstensi / COM

Seluruh kunci registry di bawah ini diperiksa secara *read-only*:

### 4.1 `HKLM\SOFTWARE\Adobe\After Effects\24.0`
Memiliki **5 nilai `REG_SZ`** dan **0 subkey**:

| Nama Nilai | Tipe | Data Persis |
|---|---|---|
| `(Default)` | `REG_SZ` | `AEServer Class` |
| `InstallPath` | `REG_SZ` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\` |
| `PluginInstallPath` | `REG_SZ` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\` |
| `CommonPluginInstallPath` | `REG_SZ` | `C:\Program Files\Adobe\Common\Plug-ins\7.0\MediaCore\` |
| `FFXInstallPath` | `REG_SZ` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Presets\` |

### 4.2 `HKCU\SOFTWARE\Adobe\CSXS.11` & `HKCU\SOFTWARE\Adobe\CSXS.12`

| Kunci Registry | Nilai Terverifikasi | Status `PlayerDebugMode` | Implikasi Teknis |
|---|---|---|---|
| `HKCU\SOFTWARE\Adobe\CSXS.11` | `LogLevel` = `"1"` (`REG_SZ`, 0 subkey) | **TIDAK ADA** | Panel CEP belum ditandatangani (*unsigned dev extension*) akan ditolak oleh AE sampai `PlayerDebugMode` = `"1"` (`REG_SZ`) ditambahkan |
| `HKCU\SOFTWARE\Adobe\CSXS.12` | `LogLevel` = `"1"` (`REG_SZ`, 0 subkey) | **TIDAK ADA** | Sama dengan CSXS.11; harus diset `"1"` bila mengembangkan/memasang panel CEP lokal tanpa sertifikat ZXPSignCmd |

### 4.3 `HKCU\SOFTWARE\Adobe\After Effects\AppStates`
*(Catatan struktur: berada di bawah `HKCU\SOFTWARE\Adobe\After Effects\`, bukan `Adobe After Effects`; kunci `HKCU\SOFTWARE\Adobe\Adobe After Effects` tidak ada.)*

| Subkey UUID | `AppState` | `ProcessID` | `SessionDuration` | `OriginalMetadata` |
|---|---:|---:|---:|---|
| `216a55cd-9a5e-463b-8969-0c1f7e8aaca8` | `3` | `2988` | `16` | `{"event.build":"release","event.dts_start":"2026-10-22T18:02:41.312+0700","source.version":"24.6.1.2"}` |
| `40f1a7ea-cf94-4faa-8c7e-18740e6ef5a0` | `1000` | `20360` | `64` | `{"event.build":"release","event.dts_start":"2026-10-22T18:03:28.069+0700","source.version":"24.6.1.2"}` |

### 4.4 `HKCU\SOFTWARE\Adobe\After Effects\24.6\PluginCache\en_US` & `HeadlessPluginCache\en_US`
- **`PluginCache\en_US`**:
  - Nilai tingkat atas: `Version = 53` (`REG_DWORD`), `RegistrationFlags Guid = 3ef805c3-a1d6-a89b-d58e-f29a00000020` (`REG_SZ`).
  - Subkey tingkat atas: **1,211** (`1,210` entri plugin `<namafile>_<root_guid>` pada **29** GUID folder + `1` kontainer `AELibraryPlugins` berisi **371** subkey).
  - Rincian flag & deskriptor efek ter-cache: `Ignore = 1` sebanyak **633** (plugin AE-native/AEGP yang dilewati oleh pemindai MediaCore/Premiere `GPUVideoFilter`, tetap dimuat AE secara langsung), `Ignore = 0` sebanyak **368**, tanpa DWORD `Ignore` sebanyak **209** (mis. 190 subkey placeholder kosong `Effects\*.aex` dan 19 entri `Common\*.prm`), serta **439** deskriptor efek ter-cache (**359** `GPUVideoFilter.0` + **80** `AfterEffects Legacy Video Filter.0` di `AELibraryPlugins\`).
  - Entri MediaCore non-efek ter-cache: **25** `Importer`, **2** `Exporter 0`, **1** `Player`, **3** `Transmit`.
- **`HeadlessPluginCache\en_US`**:
  - Terverifikasi **1,101** subkey dan `2` nilai tingkat atas (`Version`, `RegistrationFlags Guid`).

### 4.5 Kunci Registry Tambahan & Verifikasi Negatif COM / OMV
- **BorisFX Sapphire (`HKLM\SOFTWARE\BorisFX\Sapphire AE` vs `HKCU\SOFTWARE\BorisFX\Sapphire AE`)**: `HKLM` hanya memiliki subkey `2022.02` (`MachineName = DESKTOP-GETVLN0`), sedangkan `HKCU` memiliki `2022.02` dan `2025`. Karena stub `.aex` di `7.0\MediaCore\BorisFX\Sapphire Plug-ins\` bertanggal `2022-02-03` dan memuat `%s/lib64/sapphire_ae.dll` berdasarkan `2022.02`, AE 2024 aktif memuat runtime **Sapphire 2022.02** (`66,766,336` B `sapphire_ae.dll`), bukan folder parsial `Sapphire 2025 Adobe`.
- **Ketidaksediaan Windows COM Automation (`IDispatch`)**: `HKCR\TypeLib` dan `HKCR\CLSID` memiliki **0** TypeLib maupun ProgID Automation `AfterEffects.Application`. Entri `AfterEffects.Project.24` / `AEServer Class` hanya untuk asosiasi berkas dan OLE `StdFileEditing` / kait internal, sehingga AE 2024 tidak dapat dikendalikan lewat `win32com` atau PowerShell `New-Object -ComObject`.
- **Ketidaksediaan OMV XML Lokal AE**: `C:\Program Files (x86)\Common Files\Adobe\Scripting Dictionaries CC\` hanya berisi `photoshop\omv.xml` (tidak ada `omv.xml` untuk After Effects).

---

## 5. Preferensi Aktif, Keamanan Skrip, Debug Database, dan Log Runtime

Direktori profil aktif pengguna berada di `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\` (terverifikasi **28 berkas/folder tingkat atas**).

### 5.1 `Adobe After Effects 24.6 Prefs.txt` (3,094 Baris)

| Bagian (`Section`) | Baris | Kunci Preferensi | Nilai Aktif | Makna / Dampak bagi Agen |
|---|---:|---|---|---|
| `["Main Pref Section v2"]` | 1715 | `"Pref_SCRIPTING_FILE_NETWORK_SECURITY"` | `"1"` | **AKTIF** — *Allow Scripts to Write Files and Access Network* sudah menyala (`File`/`Folder` tulis, `Socket`, dan `system.callSystem()` diizinkan) |
| `["Main Pref Section v2"]` | 1723 | `"Pref_WARN_WHEN_RUNNING_SCRIPTS"` | `01` | Peringatan UI saat skrip dijalankan manual; tidak memblokir panel CEP, `Startup\`, maupun CLI `-r`/`-s` |
| `["Main Pref Section v2"]` | 1679 | `"Disable ScriptUI"` | `"0"` | ScriptUI aktif |
| `["Main Pref Section v2"]` | 1695 | `"Pref_DISABLE_SCRIPTS_PROGRESS_DIALOG"` | `00` | Dialog progres skrip tidak dinonaktifkan |
| `["Extendscript"]` | 1561 | `"EnableExpressionsDebuggingAtYourOwnRisk"` | `"0"` | Debugging ekspresi via ExtendScript dinonaktifkan |
| `["Extendscript"]` | 1563 | `"UsePIDInBridetalkID"` | `"0"` | Specifier BridgeTalk tidak menyertakan PID |
| `["Project Pref Section"]` | 2839 | `"Project Settings Expression Engine"` | `"javascript-1.0"` | Mesin ekspresi modern berbasis JavaScript aktif secara default |
| `["Concurrent Frame Rendering"]` | 161–164 | `"Enable Concurrent Frame Renders"` / `"Number of Concurrent Frame Renders"` / `"Reserved CPU Power"` | `01` / `"-1"` / `"10"` | *Multi-Frame Rendering* (MFR) aktif, jumlah worker otomatis (`-1`), reservasi CPU `10%` |
| `["Disk Cache Controls"]` | 177–180 | `"Enabled 2"` / `"Folder 7"` / `"Max Size 3"` | `"1"` / `"C:\Users\Carlos\AppData\Local\Temp"` / `"756"` | Disk cache aktif dengan kuota maksimal `756` GB |
| `["Additional Disk Cache Controls"]` | 40–43 | `"Minimum Volume Free Space (Gigabytes)"` | `"10"` | Batas minimal ruang kosong disk `10` GB |
| `["Memory Heap Preferences"]` | 1749–1755 | MOoV / MPEG / XCEX Constant & Factor | `6` MB / `4.0` | Konfigurasi heap dekoder MediaCore |
| `["PREM"]` | 2655–2658 | `"Allow After Effects to track MediaCore Reserved Memory Usage"` / `"Close MediaCore Files In Batches Of"` / `"Minimum MediaCore Open Files"` | `"1"` / `"5"` / `"15"` | Pelacakan memori MediaCore aktif |
| `["PSD Import"]` | 2660–2663 | `"Images In Cache"` / `"Max MemUsage Percent v2"` | `"10"` / `"55"` | Batas cache impor PSD |
| `["Renderer Preference Section"]` | 2882–2884 | `"Ignore Seq Render Frame Errors"` / `"New Composition Default"` | `00` / `"ADBE Escher"` | Kesalahan frame sekuens tidak diabaikan; renderer default komposisi baru `ADBE Escher` (Classic 3D) |
| `["Plug-in renderers"]` | 2671 | `"Allow Standard 3D and OpenGL Hardware renderers to load from old projects"` | `"0"` | Renderer 3D lama dari proyek lama tidak dimuat otomatis |
| `["XML Project Format"]` | 3089 | `"Mercury GPU Accelerator GUID"` | `"f33089e2-1ede-47c1-8a9e-b232bb1cc1a4"` | GUID akselerator GPU Mercury aktif |
| *(MRU Scripts)* | 1949–1976 | Daftar skrip terakhir dibuka | `textevo2.jsx` (2025-12-23), `Motion 2.jsx` (2025-12-23), `EZInertia.jsx` (2025-12-16), `AnimatorDinamis.jsx` (2025-10-14), `textpsfx.jsx` (2025-06-28), `applygui.jsx` (2025-06-28 — tidak ada di disk), `Create Nulls From Paths.jsx` (2025-03-06) | Riwayat pemakaian skrip lokal (catatan: `applygui.jsx` sudah tidak ada di disk) |

### 5.2 `Adobe After Effects 24.6 Prefs-indep-general.txt` (264 Baris) & Berkas Prefs Lainnya

- **`Adobe After Effects 24.6 Prefs-indep-general.txt`**:
  - `["After Effects Sticky Prefs"]` (baris 5–19): `<ExEn><string>javascript-1.0</string></ExEn>`, `<gpuG><string>f33089e2-1ede-47c1-8a9e-b232bb1cc1a4</string></gpuG>`, `<sfnm><string>Solids</string></sfnm>`.
  - `["Auto Save"]` (baris 55–61): `"Auto Save Folder" = "C:\Users\Carlos\Documents\Adobe\After Effects"`, `"Auto Save Interval" = "20"`, `"Auto Save Max Project Vers" = "5"`, `"Enable Auto Save RQ2" = "1"`, `"Enable Auto Save3" = "1"`.
  - `["Caches"]` (baris 66–68): `"post expression cache max size" = "100000"`, `"reject names cache max" = "100000"`.
  - `["General Section"]`: `"Expression Timeout Time (seconds)" = "20"` (baris 74), `"Levels of Undo v2" = "99"` (baris 76).
  - `["Main Pref Section v2"]`: `"Clear Disk Caches Across Versions" = 01` (baris 180), `"Pref_JAVASCRIPT_DEBUGGER" = "1"` (baris 193).
  - `["Pref_SUI_PANEL_USES_LEGACY_SKIN"]` (baris 229–236): Mencatat 7 panel ScriptUI (`textpsfx.jsx` = `01`, lainnya `00`).
- **`Adobe After Effects 24.6 Prefs-indep-render.txt` & `Prefs-indep-output.txt`**: Menyimpan **5** template Render Settings (`Best Settings`, `Current Settings`, `DV Settings`, `Draft Settings`, `Multi-Machine Settings` + `_HIDDEN X-Factor`) dan **12** template Output Module (`AIFF 48kHz`, `Alpha Only`, `H.264 - Match Render Settings -  5 Mbps`, `H.264 - Match Render Settings - 15 Mbps`, `H.264 - Match Render Settings - 40 Mbps`, `High Quality`, `High Quality with Alpha`, `Lossless`, `Lossless with Alpha`, `Multi-Machine Sequence`, `Photoshop`, `TIFF Sequence with Alpha` + 6 `_HIDDEN X-Factor`). Detail lengkap ada pada [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md).
- **`Adobe After Effects 24.6 Prefs-effects.txt`** (`32` baris): Mencatat riwayat stabilitas dan flag MFR per efek (`ADBE WRPMESH 201526784`, `S_FilmDamage`, `S_Flicker`, `S_Gradient`, `S_Shake`, `S_TimeWarpRGB`).
- **`Adobe After Effects 24.6 MC Prefs`** (`20` baris XML): Mengaktifkan akselerasi perangkat keras H.264 decode/encode (`Enableh264Acceleration=true`, `EnablehHWAcceleratedEncode=true`, `TransmitEnabledKey=false`).
- **`aeks\After Effects Default.txt`**: Definisi pintasan keyboard aktif (`major_version = 107`).

### 5.3 `Debug Database.txt` (382 Baris)

Pengaturan relevan pada `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Debug Database.txt`:
- **Scripting & UXP**:
  - `AEScripting.EnableDvaScripitngES = false` (baris 70)
  - `AEScripting.EnableDvaScriptingNAPI = false` (baris 71)
  - `AEScripting.UXPAsMainInstance = false` (baris 72)
  - `dvascripting.Debugger = false` (baris 362)
  - `dvauxphost.DisablePluginGroups = false` (baris 373)
  - `dvauxphost.UseDvascriptingContext = true` (baris 374)
- **MFR, Rendering & Expressions**:
  - `AE.EnableMultithreadedRendering = true` (baris 21)
  - `AE.InitialMFRPreviewConcurrency = 2` (baris 32)
  - `AE.RecycleExpressionEnginesR = true` (baris 53)
  - `CacheTimeInvariantExpressionValues = true` (baris 115)
  - `Expressions.CacheSubProperties = true` (baris 183)
  - `Expressions.PopulateSubProperties = true` (baris 184)
- **Plugin Cache & Memori**:
  - `ML.CreateKnownPluginsJSON = false` (baris 275)
  - `ML.UseKnownPluginsCache = true` (baris 280)
  - `MaxMemoryBeforePurgePercentage = 70` (baris 288)
  - `MaxMemoryUsePercentage = 140` (baris 289)
  - `GPUKernels.GPUMemoryReserve = 500` (baris 437)

### 5.4 `Plugin Loading.log`, `HeadlessPlugin Loading.log`, dan `UXPLogs`

1. **`Plugin Loading.log`** (`498,346` byte, `12,719` baris, `1` sesi log GUI):
   Memindai **4 jalur root**:
   - `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\(Media Core PlugIns)\en_US\` *(dicoba dipindai secara konvensi, namun tidak ada di disk)*
   - `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\(Media Core PlugIns)\Common\`
   - `C:\Program Files\Adobe\Common\Plug-ins\7.0\MediaCore`
   - `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\Effects` *(beserta `Plug-ins\` & `Required\` oleh loader AE)*
   - Ringkasan entri: `1,207` `AddFilePath` -> `29` dimuat dari JSON, `357` dimuat dari registry, `7` dimuat dari disk, `629` ditandai `Ignore` oleh pemindai MediaCore `GPUVideoFilter`.
2. **`HeadlessPlugin Loading.log`** (`1,249,162` byte, `2` sesi identik terlampir):
   Memindai **6 jalur root** per sesi (secara eksplisit mencantumkan `Support Files\Plug-ins` dan `Support Files\Required` selain 4 jalur di atas). Total 2 sesi: `2,922` `AddFilePath` (`1,461` per sesi) -> `38` JSON ok, `676` registry ok, `10` dimuat dari disk, `1,386` ditandai `Ignore`.
3. **`UXPLogs`** (lokasi aktual: `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\Logs\UXPLogs_*.log`; folder `24.6\logs\` kosong):
   - Log terbaru `UXPLogs_2026-10-22_18-02-24_490130.log` (44 baris):
     - Baris 1: Runtime WebView2 di `C:\Program Files\Common Files\Adobe\Microsoft\EdgeWebView`
     - Baris 9: `Debugger enabled for runtime group FirstParty on port: 9222 breakOnStart: no`
     - Baris 24–32: `CCX Start v7.7.0.9`, `HostData`: `Product="aftereffects"`, `Product ID="AEFT"`, `BuildNumber="2"`, `Version="24.6.1"`, `Platform="Windows"`.
   - Bukti log ini bersama nilai `Debug Database.txt` mengonfirmasi bahwa UXP pada AE 2024 di PC ini terbatas pada grup `FirstParty` (`com.adobe.ccx.start` Home Screen) dan **tidak** mendukung ekstensi UXP pihak ketiga.

---

## 6. Aplikasi Pendamping & Host Runtimes pada PC

### 6.1 Aplikasi Pendamping Adobe dan Ekosistem Pihak Ketiga

| Komponen | Lokasi / Jalur | Versi / Status Terverifikasi | Relevansi ke AE 2024 |
|---|---|---|---|
| **Adobe Media Encoder 2024** | `C:\Program Files\Adobe\Adobe Media Encoder 2024\Adobe Media Encoder.exe` | `FileVersion=24.6.1.2`, `ProductVersion=24.6.1` | Rilis 24.6.1 sepadan; integrasi Dynamic Link dan `Add to Adobe Media Encoder Queue` (`ame_webservice_console.exe`, `AMEWebService.exe`, `dynamiclinkmanager.exe`) |
| **Adobe Premiere Pro 2024** | `C:\Program Files\Adobe\Adobe Premiere Pro 2024\Adobe Premiere Pro.exe` | `FileVersion=24.6.1.2`, `ProductVersion=24.6.1` | Dynamic Link, MOGRT (`EssentialGraphics.aex`), impor proyek (`PremiereProImport.aex`) |
| **Adobe Premiere Pro 2025** | `C:\Program Files\Adobe\Adobe Premiere Pro 2025\Adobe Premiere Pro.exe` | `FileVersion=25.5.0.13`, `ProductVersion=25.5.0` | Terpasang berdampingan; memakai plugin bersama di `7.0\MediaCore\` |
| **Adobe Photoshop 2024** | `C:\Program Files\Adobe\Adobe Photoshop 2024\Photoshop.exe` | `FileVersion=25.11 (20240716.r.706 b326a7d)`, `ProductVersion=25.11` | Impor/ekspor layer PSD dan akselerator `(AdobePSL)` v24.4 |
| **Adobe Creative Cloud** | `C:\Program Files\Adobe\Adobe Creative Cloud\` | Terpasang | Host desktop CC, CC Libraries, Cloud Docs, Adobe Fonts |
| **Maxon Cinema 4D 2024** | `C:\Program Files\Maxon Cinema 4D 2024\Cinema 4D.exe` (+ `Commandline.exe`) | `FileVersion=2024.4.0.0` (`2024.4.0`) | Aplikasi 3D pendamping untuk bridge `Cineware by Maxon` |
| **BorisFX Continuum AE 18** | `C:\Program Files\BorisFX\ContinuumAE\18\` & `C:\ProgramData\BorisFX\` | `18.0.0` (`2024-10-29`) | Pustaka runtime (`BCCPlus.dll` 27.26 MB, `mocha4bcc.dll` 11.5.2.37, CUDA/OpenCL), preset, dan emitter Particle Illusion |
| **BorisFX Sapphire 2022 & 2025** | `C:\Program Files\BorisFX\Sapphire 2022 Adobe\` & `C:\Program Files\BorisFX\Sapphire 2025 Adobe\` | `15.020` (`2022.02`) & `2025` | Keduanya ada di `Program Files\BorisFX\`, tetapi stub `.aex` di `7.0\MediaCore\` (`2022-02-03`) + `HKLM` memuat **Sapphire 2022.02** (`sapphire_ae.dll` 66,766,336 B); folder 2025 hanya berisi `lib64\sapphire_ae.dll` (64,832,000 B), `preset-browser`, `pylib` tanpa `.aex` |
| **Red Giant / Maxon Suites** | `C:\Program Files\Red Giant\`, `C:\Program Files (x86)\Red Giant\`, `C:\ProgramData\Red Giant\` | Universe `2024.4.0`/`5.1`, Magic Bullet Suite `13.0.11`, Trapcode Suite, Red Giant Link `1.9.13.0` | Pustaka bersama, preset, dan lisensi Red Giant Link |
| **RE:Vision Effects Twixtor** | `C:\Program Files\REVisionEffects\` | `6.2.7` | Dokumentasi dan uninstaller pendukung `Twixtor_64.aex` / `TwixtorPro_64.aex` |
| **VideoCopilot** | `C:\ProgramData\VideoCopilot\` *(tidak ada di `Program Files\VideoCopilot`)* | Terpasang | Data lisensi dan aset Optical Flares / Twitch |
| **Adobe Bridge 2024** | `C:\Program Files\Adobe\Adobe Bridge 2024` | **TIDAK DITEMUKAN** | Tidak terpasang di PC ini meskipun skrip BridgeTalk `aftereffects-24.0.jsx` ada |
| **Adobe After Effects CC 2019** | `C:\Program Files\Adobe\Adobe After Effects CC 2019\` | **Sisa folder kosong** | Hanya berisi pohon folder kosong (`Support Files\Plug-ins` dan `Support Files\Presets`, 0 berkas, tanpa `AfterFX.exe`) |

### 6.2 Host Runtimes Tersedia untuk Implementasi MCP di Masa Depan

| Runtime | Versi Terverifikasi | Catatan |
|---|---|---|
| **Node.js** | `v22.16.0` (`npm 11.5.2`) | Siap menjalankan server MCP berbasis Node.js/TypeScript dan selaras dengan Node.js tersemat pada CEP 11.5.3 |
| **Python** | `3.12.0` (`py` launcher mendukung default `3.14`, `3.12`, `3.10`) | Siap menjalankan server MCP berbasis Python / FastMCP atau skrip utilitas |
| **PowerShell** | `5.1.19041.6456` | Tersedia untuk orkestrasi CLI Windows (`aerender.exe` / `AfterFX.com`) dan inspeksi sistem |

---

## 7. Status Eksplisit Direktori Kosong, Tidak Aktif, dan Tidak Ada di Disk

Sesuai kriteria audit (termasuk koreksi terverifikasi atas temuan survei awal), berikut adalah daftar lengkap seluruh jalur terkait After Effects yang **kosong (0 berkas)**, **hanya berisi berkas dokumentasi**, **tidak aktif/tidak dipindai AE 2024**, atau **tidak ada di disk**:

| Jalur Lengkap | Status Terverifikasi | Jumlah Item | Keterangan / Koreksi |
|---|---|---:|---|
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\(Media Core PlugIns)\en_US` | **TIDAK ADA** di disk | — | Koreksi atas survei awal: folder ini tidak ada di disk, meskipun `Plugin Loading.log` masih mencatat pemindaiannya secara konvensi sebagai root ke-1 |
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AMT\application.json` | **TIDAK ADA** di disk | — | Hanya `AMT\application.xml` yang ada |
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Plug-ins\Effects\Synthetic Aperture` | **TIDAK ADA** di disk | — | Color Finesse dihapus pada AE 2024 |
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\New folder` | **ADA — KOSONG** | 0 | Folder kosong buatan pengguna di dalam `Scripts\` |
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\Shutdown` | **ADA — TANPA SKRIP** | 1 (`.txt`) | Hanya berisi `About the Shutdown folder.txt` (0 `.jsx`) |
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Required\CEP` | **TIDAK ADA** di disk | — | Ekstensi CEP bawaan berada di root `Support Files\` dan `Common Files\Adobe\CEP\extensions\` |
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Required\UXP` | **TIDAK ADA** di disk | — | Plugin UXP FirstParty berada di `Support Files\UXP\plugins\` |
| `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\CEP` | **TIDAK ADA** di disk | — | — |
| `C:\Program Files\Adobe\Common\Plug-ins\CS5\MediaCore` | **ADA — TIDAK AKTIF** | 283 `.aex` | Berisi 279 Sapphire + 4 Twixtor6AE warisan; **tidak dimuat** oleh AE 2024 |
| `C:\Program Files\Adobe\Common\Plug-ins\CS5.5\MediaCore` | **ADA — TIDAK AKTIF** | 283 `.aex` | Berisi 279 Sapphire + 4 Twixtor6AE warisan; **tidak dimuat** oleh AE 2024 |
| `C:\Program Files\Adobe\Common\Plug-ins\CS6\MediaCore` | **ADA — TIDAK AKTIF** | 283 `.aex` | Berisi 279 Sapphire + 4 Twixtor6AE warisan; **tidak dimuat** oleh AE 2024 |
| `C:\Program Files (x86)\Adobe\Common\Plug-ins` | **TIDAK ADA** di disk | — | — |
| `C:\ProgramData\Adobe\After Effects\24.0\Plug-ins` | **TIDAK ADA** di disk | — | — |
| `C:\ProgramData\Adobe\After Effects\24.0\User Presets` | **TIDAK ADA** di disk | — | — |
| `C:\ProgramData\Adobe\After Effects\24.0\User Pres Presets` | **ADA — KOSONG** | 0 | Terdapat kesalahan ketik nama folder (`User Pres Presets`) di sistem dan isinya kosong |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Plug-ins` | **TIDAK ADA** di disk | — | — |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Presets` | **ADA — KOSONG** | 0 | Preset pengguna berada di `Documents\Adobe\After Effects 2024\User Presets\` |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\Startup` | **ADA — KOSONG** | 0 | Tidak ada skrip startup pengguna |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\Shutdown` | **ADA — KOSONG** | 0 | Tidak ada skrip shutdown pengguna |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Scripts\ScriptUI Panels` | **TIDAK ADA** di disk | — | Seluruh ScriptUI Panels ditempatkan di `Support Files\Scripts\ScriptUI Panels\` |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\logs` | **ADA — KOSONG** | 0 | Log UXP tersimpan satu tingkat di atasnya (`%APPDATA%\Adobe\After Effects\Logs\`) |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Headless` | **ADA — KOSONG** | 0 | — |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\Cache` | **ADA — KOSONG** | 0 | — |
| `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\UXP\PluginsStorage\Internal` | **ADA — TIDAK KOSONG** | 1 | Koreksi atas survei awal: berisi `com.adobe.ccx.start\LocalStorage\` (7 berkas LevelDB) dan `PluginData\` yang kosong |
| `C:\Users\Carlos\AppData\Roaming\Adobe\CEP\extensions` | **TIDAK ADA** di disk | — | Belum ada ekstensi CEP level pengguna |
| `C:\Users\Carlos\Documents\Adobe\After Effects 2024\Scripts` | **TIDAK ADA** di disk | — | — |
| `C:\Users\Carlos\Documents\Adobe\After Effects 2024\User Libraries` | **ADA — KOSONG** | 0 | — |
| `C:\Users\Carlos\Documents\Adobe\After Effects 2024\Video Libraries` | **ADA — KOSONG** | 0 | — |
| `C:\Users\Carlos\OneDrive\Documents\Adobe\After Effects CC 2017\User Presets` | **ADA — WARISAN CC 2017** | 1 (`.lnk`) | Hanya berisi pintasan `(Adobe).lnk` (0 berkas `.ffx`) |
| `C:\Program Files\Adobe\Adobe Bridge 2024` | **TIDAK ADA** di disk | — | Bridge 2024 tidak terpasang |
| `C:\Program Files\Adobe\Adobe After Effects CC 2019` | **ADA — SISA KOSONG** | 1 folder induk | Hanya pohon folder kosong `Support Files\Plug-ins` dan `Support Files\Presets` (0 berkas) |

---

> **Dokumen Terkait**: Lanjutkan ke [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md) untuk daftar lengkap 295 efek bawaan, 108 definisi `PresetEffects.xml`, serta 889 `.aex` + 1 `.blaceplugin` plugin pihak ketiga, atau [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md) untuk daftar 679+23 preset `.ffx`, 29+1 skrip `.jsx`, 12 bundle CEP, dan 5 entri UXP.
