# Audit Lengkap Kemampuan Bawaan, ExtendScript DOM, Menu Command IDs, Expressions, Render Queue, dan CLI Adobe After Effects 2024

> **Navigasi Dokumentasi**: [Indeks Utama (`README.md`)](./README.md) | [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md) | **02 — Audit Kemampuan Bawaan & API** | [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md) | [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md) | [05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md) | [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md)

Dokumen ini mengaudit seluruh permukaan kontrol bawaan **Adobe After Effects 2024 (`24.6.1`, build `24.6.1.2`, x64, `en_US`)** secara *read-only* langsung dari biner lokal (`Scripting.aex`, `AfterFXLib.dll`, `extendscript.dll`, `ScCore.dll`, `ae_dvascriptui.dll`, `aerender.exe`, `AfterFX.com`, `AfterFX.exe`), `commandLineRenderer.jsx`, `Dictionaries\`, serta berkas preferensi aktif `%APPDATA%\Adobe\After Effects\24.6\*` (cakupan Fitur **F7**, **F8**, **F9**, dan **F10**).

---

## Ringkasan Permukaan Kontrol Bawaan

| Permukaan Kontrol | Sumber Bukti Lokal Terverifikasi | Cakupan Kuantitatif | Catatan Penting untuk Agen MCP |
|---|---|---|---|
| **ExtendScript DOM** | `Support Files\Plug-ins\Keyframe\Scripting.aex` (`19,194,832` B), `extendscript.dll` (`4.5.6`), `ScCore.dll`, `ae_dvascriptui.dll` | **58+ kelas DOM utama** (`Scripting::*`, `DVAAEScripting::*`, `ScObjects::*`) + **59 enum** (`412` anggota) | Runtime **ECMAScript 3 + E4X**; **tidak memiliki `JSON` bawaan maupun `String.prototype.trim()`** (wajib bundling polyfill JSON2 di sisi host `.jsx`). Tidak ada file `omv.xml` AE di `Scripting Dictionaries CC\` |
| **Menu Command IDs** | `Support Files\AfterFXLib.dll` (`49,967,056` B), `Dictionaries\` (`9` bahasa), `aeks\After Effects Default.txt` (`33` seksi) | **1.242** string `$$$/AE/MenuID/...` pada **228** grup (**555** numerik / `496` ID unik + **687** non-numerik) | Dipanggil via `app.executeCommand(id)` (stabil lintas bahasa) atau `app.findMenuCommandId(label)` (peka bahasa UI `en_US`) |
| **Expressions Engine** | `Prefs.txt` (`["Expression Editor Settings (v9)"]`), `Prefs-indep-general.txt`, `Debug Database.txt` | **741 token** di 16 kategori (`javascript-1.0` aktif, `extendscript` legacy tetap tersedia) | Timeout aktif `20` detik; mendukung ES6+, Vector Math, Text Styling API v2 & beta |
| **Render Queue & Templates** | `Prefs-indep-render.txt`, `Prefs-indep-output.txt`, `Scripting.aex` (`RenderQueue`, `RenderQueueItem`, `OutputModule`) | **5** Render Settings templates + **12** Output Module templates pengguna (+ `6` `_HIDDEN X-Factor`) | Perhatikan **spasi ganda** persis pada `H.264 - Match Render Settings -  5 Mbps` |
| **CLI (`aerender.exe` & `AfterFX.com`/`.exe`)** | `aerender.exe -help`/`-version`, `Scripts\Startup\commandLineRenderer.jsx` (`1.118` baris), tabel string biner `AfterFX.com`/`AfterFX.exe`/`AfterFXLib.dll` | **22** flag terdokumentasi + **3** flag internal `aerender.exe` (exit codes `0..13`); flag `AfterFX.com`/`.exe` (`-r`, `-ro`, `-s`, `-so`, `-noui`, `-m`, `-re`, `-noerr`, `--unified`, dll.) | `AfterFX.com` menggunakan PE Subsystem `3` (CUI/console) untuk eksekusi sinkron di otomasi batch |

---

## 1. Scripting / ExtendScript DOM & Enum (`Scripting.aex`, F7)

### 1.1 Mesin Runtime & Batasan Bahasa (Terverifikasi Lokal)
- **Biner Mesin Scripting**:
  - `Support Files\Plug-ins\Keyframe\Scripting.aex` (`19,194,832` B) — mendaftarkan objek DOM klasik `Scripting::*`, kelas modern `DVAAEScripting::*` (termasuk `ThreeDModelLayer`), dan konektor `ScObjects::*` (`Socket`, `BridgeTalk`, `ExternalObject`). Dimuat baik pada mode GUI (`Plugin Loading.log`) maupun mode headless `-noui` (`HeadlessPlugin Loading.log`).
  - `Support Files\extendscript.dll` (`778,192` B, FileVersion `24.6.1.2`, banner internal `ExtendScript 4.5.6 80.1060872 2016/01/26-16:09:33`).
  - `Support Files\ScCore.dll` (`788,432` B, FileVersion `24.6.1.2`) — menyediakan `File`, `Folder`, `XML`, dan primitif I/O inti.
  - `Support Files\ae_dvascriptui.dll` (`1,601,488` B, FileVersion `24.6.1.2`) — menyediakan `ScriptUI` (`Window`, `Panel`, `Group`, `Button`, `EditText`, `Slider`, `TreeView`, `ListBox`, dll.).
  - `Support Files\dvascripting.dll`, `dvascriptingES.dll`, `dvascriptingNAPI.dll` (`24.6.1.2`) — lapisan abstraksi internal (catatan: `AEScripting.EnableDvaScriptingNAPI = false` di `Debug Database.txt`).
- **Level Bahasa**: **ECMAScript 3 (ES3) + E4X (`XML` / `XMLList`)**. Sebagaimana didokumentasikan secara eksplisit pada `Support Files\Scripts\Startup\commandLineRenderer.jsx` baris `246–261`, ExtendScript **tidak memiliki `JSON` (`JSON.parse`/`JSON.stringify`)** dan **tidak memiliki `String.prototype.trim()`**. Setiap jembatan MCP berbasis ExtendScript wajib menyertakan polyfill `json2.js` di sisi skrip host.
- **Status Kamus OMV XML**: `C:\Program Files (x86)\Common Files\Adobe\Scripting Dictionaries CC\` hanya berisi `photoshop\omv.xml`; **tidak ada** `omv.xml` After Effects di PC ini. Seluruh daftar kelas, metode, properti, dan enum di bawah ini diverifikasi langsung dari RTTI & tabel simbol biner `Scripting.aex`.

### 1.2 Inventaris Kelas RTTI Terverifikasi (`Scripting.aex`)
Ekstraksi langsung tipe RTTI MSVC dari `Scripting.aex` mengonfirmasi kelas-kelas DOM berikut:
- **Namespace `Scripting::*` & `DVAAEScripting::*`**:
  `Application`, `Globals`, `Preferences`, `Settings`, `SystemPlat` (`system`), `Dollar` (`$`), `Project`, `ItemCollection`, `Item`, `AVItem`, `CompItem`, `FootageItem`, `FolderItem`, `ImportOptions`, `CollectFilesOptions`, `FootageSource`, `FileSource`, `SolidSource`, `PlaceholderSource`, `LayerCollection`, `Layer`, `AVLayer`, `TextLayer`, `ShapeLayer`, `CameraLayer`, `LightLayer`, `ThreeDModelLayer` *(AE 2024)*, `PropertyBase`, `PropertyGroup`, `Property`, `MaskPropertyGroup`, `KeyframeEase`, `MarkerValue`, `Shape`, `TextDocument`, `TextDocumentRange`, `CharacterRange`, `ComposedLineRange`, `ParagraphRange`, `Fonts`, `Font`, `RenderQueue`, `RQItemCollection`, `RenderQueueItem`, `OMCollection`, `OutputModule`, `Viewer`, `View`, `ViewOptions`, `PreviewOptions`, `CompProfilingData`, `LayerProfilingData`, `EffectProfilingData`, `ExpressionProfilingData`, `File`, `Folder`.
- **Namespace `ScObjects::*` (`Scripting.aex` / `ScCore.dll`)**:
  `Socket`, `SocketDispatcher`, `BridgeTalk`, `BridgeTalkConnector`, `BridgeTalkLiveObject`, `ExternalObject`, `URLObject`, `ZStringLocalizer`.

### 1.3 Pemetaan Lengkap Permukaan DOM per Domain

| Domain | Kelas Terverifikasi | Properti & Metode Utama Terverifikasi |
|---|---|---|
| **App & Globals** | `Application` (`app`), `Globals`, `Preferences`, `Settings`, `SystemPlat` (`system`), `Dollar` (`$`) | `app.project`, `app.effects` (`_getInstalledEffectsKeys`, `_getInstalledInternalEffectsKeys`, `_getEffectDescriptor`), `app.preferences` (`getPrefAsString`/`Long`/`Float`/`Bool`, `savePrefAs*`, `havePref`, `deletePref`, `saveToDisk`, `reload`), `app.settings` (`getSetting`, `saveSetting`, `haveSetting`), `app.activeViewer`, `app.language`, `app.isoLanguage`, `app.version`, `app.buildName`, `app.buildNumber`, `app.isUISuppressed`, `app.isRenderEngine`, `app.isWatchFolder`, `app.availableGPUAccelTypes`, `app.newProject()`, `app.open()`, `app.openFast()`, `app.openTemplate()`, `app.purge()`, `app.beginUndoGroup()`, `app.endUndoGroup()`, `app.beginSuppressDialogs()`, `app.endSuppressDialogs()`, `app.findMenuCommandId()`, `app.executeCommand()`, `app.watchFolder()`, `app.setMemoryUsageLimits()`, `app.setMultiFrameRenderingConfig()`, `app.setSavePreferencesOnQuit()`, `app.scheduleTask()`, `app.cancelTask()`, `app.parseSwatchFile()`, `app.quit()`, `system.callSystem()`, `system.osName`, `system.osVersion`, `system.userName`, `system.machineName`, `writeLn()`, `clearOutput()`, `$.evalFile()`, `$.gc()`, `$.sleep()` |
| **Project & Items** | `Project`, `ItemCollection`, `Item`, `AVItem`, `CompItem`, `FootageItem`, `FolderItem`, `ImportOptions`, `CollectFilesOptions` | `project.file`, `project.numItems`, `project.item(i)`, `project.itemByID(id)`, `project.layerByID(id)`, `project.selection`, `project.activeItem`, `project.rootFolder`, `project.bitsPerChannel`, `project.workingSpace`, `project.linearBlending`, `project.expressionEngine`, `project.timeDisplayType`, `project.framesCountType`, `project.gpuAccelType`, `project.xmpPacket`, `project.save()`, `project.saveWithDialog()`, `project.close()`, `project.importFile()`, `project.importFileWithDialog()`, `project.importPlaceholder()`, `project.consolidateFootage()`, `project.removeUnusedFootage()`, `project.reduceProject()`, `project.autoFixExpressions()`, `project.showWindow()`, `items.addComp()`, `items.addFolder()`, `comp.width`, `comp.height`, `comp.pixelAspect`, `comp.frameRate`, `comp.frameDuration`, `comp.duration`, `comp.workAreaStart`, `comp.workAreaDuration`, `comp.time`, `comp.bgColor`, `comp.renderer`, `comp.renderers`, `comp.layers`, `comp.selectedLayers`, `comp.selectedProperties`, `comp.markerProperty`, `comp.duplicate()`, `comp.openInViewer()`, `comp.saveFrameToPng()`, `comp.saveDraftFrameToPng()`, `comp.exportAsMotionGraphicsTemplate()`, `comp.openInEssentialGraphics()`, `comp.motionGraphicsTemplateName`, `comp.motionGraphicsTemplateControllerCount`, `comp.addGuide()`, `comp.setGuide()`, `comp.removeGuide()`, `comp.guides`, `footage.replace()`, `footage.replaceWithSequence()`, `footage.replaceWithSolid()`, `footage.replaceWithPlaceholder()`, `footage.reload()` |
| **Footage Sources** | `FootageSource`, `FileSource`, `SolidSource`, `PlaceholderSource` | `file`, `color`, `hasAlpha`, `alphaMode`, `premulColor`, `invertAlpha`, `isStill`, `fieldSeparationType`, `highQualityFieldSeparation`, `removePulldown`, `nativeFrameRate`, `conformFrameRate`, `displayFrameRate`, `loop`, `guessAlphaMode()`, `guessPulldown()`, `missingFootagePath` |
| **Layers** | `LayerCollection`, `Layer`, `AVLayer`, `TextLayer`, `ShapeLayer`, `CameraLayer`, `LightLayer`, `ThreeDModelLayer` *(AE 2024)* | `layers.add()`, `layers.addNull()`, `layers.addSolid()`, `layers.addText()`, `layers.addBoxText()`, `layers.addShape()`, `layers.addCamera()`, `layers.addLight()`, `layers.byName()`, `layers.precompose()`; `Layer`/`AVLayer`: `name`, `index`, `id`, `parent`, `setParentWithJump()`, `inPoint`, `outPoint`, `startTime`, `stretch`, `enabled`, `solo`, `shy`, `locked`, `selected`, `label`, `comment`, `nullLayer`, `adjustmentLayer`, `guideLayer`, `threeDLayer`, `threeDPerChar`, `environmentLayer`, `motionBlur`, `collapseTransformation`, `frameBlendingType`, `quality`, `samplingQuality`, `blendingMode`, `trackMatteType`, `trackMatteLayer`, `setTrackMatte()`, `removeTrackMatte()`, `timeRemapEnabled`, `audioEnabled`, `hasVideo`, `hasAudio`, `effectsActive`, `source`, `replaceSource()`, `applyPreset()`, `savePreset()`, `copyToComp()`, `duplicate()`, `remove()`, `moveToBeginning()`, `moveToEnd()`, `moveBefore()`, `moveAfter()`, `openInViewer()`, `sourceRectAtTime()`, `sourcePointToComp()`, `compPointToSource()`, `calculateTransformFromPoints()`, `addToMotionGraphicsTemplate()`, `addToMotionGraphicsTemplateAs()`, `doSceneEditDetection()`, `LightLayer.lightType`, `ThreeDModelLayer` (layer model 3D glTF/GLB/OBJ/USD di AE 2024) |
| **Properties, Masks & Keyframes** | `PropertyBase`, `PropertyGroup`, `Property`, `MaskPropertyGroup`, `KeyframeEase`, `MarkerValue`, `Shape` | `name`, `matchName`, `propertyIndex`, `propertyDepth`, `propertyType`, `propertyValueType`, `parentProperty`, `numProperties`, `property(nameOrIdx)`, `canAddProperty()`, `addProperty()`, `remove()`, `duplicate()`, `moveTo()`, `selected`, `enabled`, `active`, `elided`, `isModified`, `value`, `valueAtTime()`, `setValue()`, `setValueAtTime()`, `setValuesAtTimes()`, `setValueAtKey()`, `numKeys`, `addKey()`, `removeKey()`, `keyTime()`, `keyValue()`, `keySelected()`, `setSelectedAtKey()`, `nearestKeyIndex()`, `keyInInterpolationType()`, `keyOutInterpolationType()`, `setInterpolationTypeAtKey()`, `keyInSpatialTangent()`, `keyOutSpatialTangent()`, `setSpatialTangentsAtKey()`, `keySpatialAutoBezier()`, `setSpatialAutoBezierAtKey()`, `keySpatialContinuous()`, `setSpatialContinuousAtKey()`, `keyInTemporalEase()`, `keyOutTemporalEase()`, `setTemporalEaseAtKey()`, `keyTemporalAutoBezier()`, `setTemporalAutoBezierAtKey()`, `keyTemporalContinuous()`, `setTemporalContinuousAtKey()`, `keyRoving()`, `setRovingAtKey()`, `dimensionsSeparated`, `separationDimension`, `separationLeader`, `getSeparationFollower()`, `expression`, `canSetExpression`, `expressionEnabled`, `expressionError`, `isDropdownEffect`, `setPropertyParameters()`, `essentialPropertySource`, `canSetAlternateSource`, `setAlternateSource()`, `MaskPropertyGroup` (`maskMode`, `inverted`, `rotoBezier`, `maskMotionBlur`, `maskFeatherFalloff`, `color`), `Shape` (`vertices`, `inTangents`, `outTangents`, `closed`, `featherPoints`), `MarkerValue` (`comment`, `duration`, `chapter`, `cuePointName`, `eventCuePoint`, `url`, `frameTarget`, `protectedRegion`, `getParameters()`, `setParameters()`) |
| **Text & Fonts (24.x)** | `TextDocument`, `TextDocumentRange`, `CharacterRange`, `ComposedLineRange`, `ParagraphRange`, `Fonts`, `Font` | `text`, `font`, `fontObject`, `fontSize`, `fontFamily`, `fontStyle`, `fontLocation`, `fillColor`, `strokeColor`, `applyFill`, `applyStroke`, `strokeWidth`, `strokeOverFill`, `leading`, `autoLeading`, `tracking`, `baselineShift`, `tsume`, `fauxBold`, `fauxItalic`, `allCaps`, `smallCaps`, `superscript`, `subscript`, `justification`, `boxText`, `pointText`, `boxTextSize`, `boxTextPos`, `baselineLocs`, `lineJoinType`, `direction`, `digitSet`, `firstLineIndent`, `spaceBefore`, `spaceAfter`, `characterRange()`, `paragraphRange()`, `composedLineRange()`, `resetCharStyle()`, `resetParagraphStyle()`, `app.fonts` (`allFonts`, `fontsByFamilyNameAndStyleName`, `getFontsByPostScriptName()`, `favoriteFontFamilyList`, `mruFontFamilyList`, `missingOrSubstitutedFonts`), `Font` (`postScriptName`, `familyName`, `styleName`, `location`, `technology`, `type`, `hasDesignAxes`, `designAxesData` [`min`, `max`, `default`, `tag`]) |
| **Render Queue** | `RenderQueue`, `RQItemCollection`, `RenderQueueItem`, `OMCollection`, `OutputModule` | `app.project.renderQueue`: `items`, `numItems`, `rendering`, `canQueueInAME`, `queueInAME()`, `render()`, `pauseRendering()`, `stopRendering()`, `showWindow()`; `RenderQueueItem`: `comp`, `status`, `render`, `duplicate()`, `remove()`, `reorder()`, `timeSpanStart`, `timeSpanDuration`, `skipFrames`, `logType`, `startTime`, `elapsedSeconds`, `templates`, `applyTemplate()`, `saveAsTemplate()`, `getSettings()`, `setSettings()`, `getSetting()`, `setSetting()`, `outputModules`, `numOutputModules`, `outputModule(i)`; `OutputModule`: `name`, `file`, `postRenderAction`, `includeSourceXMP`, `templates`, `applyTemplate()`, `saveAsTemplate()`, `getSettings()`, `setSettings()`, `getSetting()`, `setSetting()`, `remove()` |
| **Viewers & Profiling** | `Viewer`, `View`, `ViewOptions`, `PreviewOptions`, `CompProfilingData`, `LayerProfilingData`, `EffectProfilingData`, `ExpressionProfilingData` | `app.activeViewer`: `type`, `views`, `activeViewIndex`, `maximized`, `setActive()`, `stopPlayback()`; `View.options` (`ViewOptions`): `channels`, `exposure`, `fastPreview`, `guidesLocked`, `guidesSnap`, `guidesVisibility`, `rulers`, `checkerboards`, `useDisplayColorManagement`, `zoom`; profiling data untuk inspeksi waktu render per comp/layer/efek/expression |
| **ExtendScript I/O & UI** | `File`, `Folder`, `Socket`, `BridgeTalk`, `ExternalObject`, `ScriptUI` (`Window`, dkk.) | `Socket` (`open(host:port, encoding)`, `listen(port, encoding)`, `poll()`, `read(n)`, `readln()`, `write(s)`, `writeln(s)`, `close()`, `connected`, `eof`, `timeout`), `File`/`Folder` (`exists`, `open()`, `read()`, `write()`, `close()`, `copy()`, `remove()`, `execute()`, `getFiles()`, `create()`), `BridgeTalk` (`target`, `body`, `send()`, `onResult`, `onError`, `isRunning()`, `launch()`, `bringToFront()`), `ExternalObject` (pemuatan DLL C/C++ native) |

### 1.4 Daftar Lengkap 59 Enum ExtendScript (`Scripting.aex`, 412 Anggota)

Seluruh 59 enum berikut diekstrak langsung dari tabel registrasi biner `Support Files\Plug-ins\Keyframe\Scripting.aex` beserta nilai integer internal ExtendScript-nya:

| # | Nama Enum | Jumlah Anggota | Daftar Anggota (`Nama = Nilai`) |
|---:|---|---:|---|
| 1 | `CloseOptions` | 3 | `DO_NOT_SAVE_CHANGES` (`1212`), `PROMPT_TO_SAVE_CHANGES` (`1213`), `SAVE_CHANGES` (`1214`) |
| 2 | `PurgeTarget` | 5 | `ALL_CACHES` (`1412`), `IMAGE_CACHES` (`1415`), `SNAPSHOT_CACHES` (`1414`), `UNDO_CACHES` (`1413`), `ALL_MEMORY_CACHES` (`1416`) |
| 3 | `Language` | 10 | `CHINESE` (`1619`), `ENGLISH` (`1612`), `FRENCH` (`1615`), `GERMAN` (`1614`), `ITALIAN` (`1616`), `JAPANESE` (`1613`), `KOREAN` (`1618`), `PORTUGUESE` (`1621`), `RUSSIAN` (`1620`), `SPANISH` (`1617`) |
| 4 | `GpuAccelType` | 6 | `CUDA` (`1813`), `DIRECTX` (`1817`), `METAL` (`1814`), `OPENCL` (`1812`), `SOFTWARE` (`1816`), `VULKAN` (`1815`) |
| 5 | `TimeDisplayType` | 2 | `FRAMES` (`2013`), `TIMECODE` (`2012`) |
| 6 | `FootageTimecodeDisplayStartType` | 2 | `FTCS_START_0` (`2213`), `FTCS_USE_SOURCE_MEDIA` (`2212`) |
| 7 | `FeetFramesFilmType` | 2 | `MM16` (`2412`), `MM35` (`2413`) |
| 8 | `FramesCountType` | 3 | `FC_START_0` (`2612`), `FC_START_1` (`2613`), `FC_TIMECODE_CONVERSION` (`2614`) |
| 9 | `ProjectThread` | 3 | `MainThread` (`2812`), `RQThread` (`2813`), `WorkQueueThread` (`2814`) |
| 10 | `RQItemStatus` | 8 | `DONE` (`3019`), `ERR_STOPPED` (`3018`), `NEEDS_OUTPUT` (`3013`), `QUEUED` (`3015`), `RENDERING` (`3016`), `UNQUEUED` (`3014`), `USER_STOPPED` (`3017`), `WILL_CONTINUE` (`3012`) |
| 11 | `LogType` | 3 | `ERRORS_AND_PER_FRAME_INFO` (`3214`), `ERRORS_AND_SETTINGS` (`3213`), `ERRORS_ONLY` (`3212`) |
| 12 | `GetSettingsFormat` | 5 | `NUMBER` (`3413`), `NUMBER_SETTABLE` (`3414`), `SPEC` (`3412`), `STRING` (`3415`), `STRING_SETTABLE` (`3416`) |
| 13 | `PostRenderAction` | 4 | `IMPORT` (`3613`), `IMPORT_AND_REPLACE_USAGE` (`3614`), `NONE` (`3612`), `SET_PROXY` (`3615`) |
| 14 | `ImportAsType` | 4 | `COMP` (`3814`), `COMP_CROPPED_LAYERS` (`3812`), `FOOTAGE` (`3813`), `PROJECT` (`3815`) |
| 15 | `FrameBlendingType` | 3 | `FRAME_MIX` (`4013`), `NO_FRAME_BLEND` (`4012`), `PIXEL_MOTION` (`4014`) |
| 16 | `AutoOrientType` | 4 | `ALONG_PATH` (`4213`), `CAMERA_OR_POINT_OF_INTEREST` (`4214`), `CHARACTERS_TOWARD_CAMERA` (`4215`), `NO_AUTO_ORIENT` (`4212`) |
| 17 | `LightType` | 5 | `AMBIENT` (`4415`), `ENVIRONMENT` (`4416`), `PARALLEL` (`4412`), `POINT` (`4414`), `SPOT` (`4413`) |
| 18 | `LayerQuality` | 3 | `BEST` (`4614`), `DRAFT` (`4613`), `WIREFRAME` (`4612`) |
| 19 | `LayerSamplingQuality` | 2 | `BICUBIC` (`4813`), `BILINEAR` (`4812`) |
| 20 | `TrackMatteType` | 5 | `ALPHA` (`5013`), `ALPHA_INVERTED` (`5014`), `LUMA` (`5015`), `LUMA_INVERTED` (`5016`), `NO_TRACK_MATTE` (`5012`) |
| 21 | `BlendingMode` | 38 | `ADD` (`5220`), `ALPHA_ADD` (`5244`), `CLASSIC_COLOR_BURN` (`5219`), `CLASSIC_COLOR_DODGE` (`5225`), `CLASSIC_DIFFERENCE` (`5234`), `COLOR` (`5238`), `COLOR_BURN` (`5218`), `COLOR_DODGE` (`5224`), `DANCING_DISSOLVE` (`5214`), `DARKEN` (`5215`), `DARKER_COLOR` (`5247`), `DIFFERENCE` (`5233`), `DISSOLVE` (`5213`), `DIVIDE` (`5249`), `EXCLUSION` (`5235`), `HARD_LIGHT` (`5228`), `HARD_MIX` (`5232`), `HUE` (`5236`), `LIGHTEN` (`5221`), `LIGHTER_COLOR` (`5246`), `LINEAR_BURN` (`5217`), `LINEAR_DODGE` (`5223`), `LINEAR_LIGHT` (`5229`), `LUMINESCENT_PREMUL` (`5245`), `LUMINOSITY` (`5239`), `MULTIPLY` (`5216`), `NORMAL` (`5212`), `OVERLAY` (`5226`), `PIN_LIGHT` (`5231`), `SATURATION` (`5237`), `SCREEN` (`5222`), `SILHOUETE_ALPHA` (`5242`), `SILHOUETTE_LUMA` (`5243`), `SOFT_LIGHT` (`5227`), `STENCIL_ALPHA` (`5240`), `STENCIL_LUMA` (`5241`), `SUBTRACT` (`5248`), `VIVID_LIGHT` (`5230`) |
| 22 | `AlphaMode` | 3 | `IGNORE` (`5413`), `PREMULTIPLIED` (`5414`), `STRAIGHT` (`5412`) |
| 23 | `FieldSeparationType` | 3 | `LOWER_FIELD_FIRST` (`5614`), `OFF` (`5613`), `UPPER_FIELD_FIRST` (`5612`) |
| 24 | `PulldownPhase` | 11 | `OFF` (`5813`), `SSWWW` (`5814`), `SWWWS` (`5815`), `SWWWW_24P_ADVANCE` (`5821`), `WSSWW` (`5812`), `WSWWW_24P_ADVANCE` (`5820`), `WWSSW` (`5817`), `WWSWW_24P_ADVANCE` (`5819`), `WWWSS` (`5816`), `WWWSW_24P_ADVANCE` (`5818`), `WWWWS_24P_ADVANCE` (`5822`) |
| 25 | `PulldownMethod` | 2 | `ADVANCE_24P` (`6013`), `PULLDOWN_3_2` (`6012`) |
| 26 | `PropertyType` | 3 | `INDEXED_GROUP` (`6214`), `NAMED_GROUP` (`6213`), `PROPERTY` (`6212`) |
| 27 | `PropertyValueType` | 13 | `COLOR` (`6418`), `CUSTOM_VALUE` (`6419`), `LAYER_INDEX` (`6421`), `MARKER` (`6420`), `MASK_INDEX` (`6422`), `NO_VALUE` (`6412`), `OneD` (`6417`), `SHAPE` (`6423`), `TEXT_DOCUMENT` (`6424`), `ThreeD` (`6414`), `ThreeD_SPATIAL` (`6413`), `TwoD` (`6416`), `TwoD_SPATIAL` (`6415`) |
| 28 | `KeyframeInterpolationType` | 3 | `BEZIER` (`6613`), `HOLD` (`6614`), `LINEAR` (`6612`) |
| 29 | `MaskMode` | 7 | `ADD` (`6813`), `DARKEN` (`6817`), `DIFFERENCE` (`6818`), `INTERSECT` (`6815`), `LIGHTEN` (`6816`), `NONE` (`6812`), `SUBTRACT` (`6814`) |
| 30 | `MaskMotionBlur` | 3 | `OFF` (`7014`), `ON` (`7013`), `SAME_AS_LAYER` (`7012`) |
| 31 | `MaskFeatherFalloff` | 2 | `FFO_LINEAR` (`7213`), `FFO_SMOOTH` (`7212`) |
| 32 | `ParagraphJustification` | 8 | `CENTER_JUSTIFY` (`7415`), `FULL_JUSTIFY_LASTLINE_CENTER` (`7418`), `FULL_JUSTIFY_LASTLINE_FULL` (`7419`), `FULL_JUSTIFY_LASTLINE_LEFT` (`7416`), `FULL_JUSTIFY_LASTLINE_RIGHT` (`7417`), `LEFT_JUSTIFY` (`7413`), `MULTIPLE_JUSTIFICATIONS` (`7412`), `RIGHT_JUSTIFY` (`7414`) |
| 33 | `ViewerType` | 3 | `VIEWER_COMPOSITION` (`7612`), `VIEWER_FOOTAGE` (`7614`), `VIEWER_LAYER` (`7613`) |
| 34 | `ChannelType` | 11 | `CHANNEL_ALPHA` (`7816`), `CHANNEL_ALPHA_BOUNDARY` (`7822`), `CHANNEL_ALPHA_OVERLAY` (`7821`), `CHANNEL_BLUE` (`7815`), `CHANNEL_BLUE_COLORIZE` (`7819`), `CHANNEL_GREEN` (`7814`), `CHANNEL_GREEN_COLORIZE` (`7818`), `CHANNEL_RED` (`7813`), `CHANNEL_RED_COLORIZE` (`7817`), `CHANNEL_RGB` (`7812`), `CHANNEL_RGB_STRAIGHT` (`7820`) |
| 35 | `FastPreviewType` | 5 | `FP_ADAPTIVE_RESOLUTION` (`8013`), `FP_DRAFT` (`8014`), `FP_FAST_DRAFT` (`8015`), `FP_OFF` (`8012`), `FP_WIREFRAME` (`8016`) |
| 36 | `PlayMode` | 2 | `RAM_PREVIEW` (`8213`), `SPACEBAR` (`8212`) |
| 37 | `LoopMode` | 3 | `LOOP` (`8412`), `PING_PONG` (`8414`), `PLAY_ONCE` (`8413`) |
| 38 | `ResolveType` | 3 | `ACCEPT_THEIRS` (`8612`), `ACCEPT_THEIRS_AND_COPY` (`8613`), `ACCEPT_YOURS` (`8614`) |
| 39 | `PREFType` | 10 | `PREF_Type_MACHINE_SPECIFIC` (`8812`), `PREF_Type_MACHINE_INDEPENDENT` (`8813`), `PREF_Type_MACHINE_INDEPENDENT_RENDER` (`8814`), `PREF_Type_MACHINE_INDEPENDENT_OUTPUT` (`8815`), `PREF_Type_MACHINE_INDEPENDENT_COMPOSITION` (`8816`), `PREF_Type_MACHINE_SPECIFIC_TEXT` (`8817`), `PREF_Type_MACHINE_SPECIFIC_PAINT` (`8818`), `PREF_Type_MACHINE_SPECIFIC_EFFECTS` (`8819`), `PREF_Type_MACHINE_SPECIFIC_EXPRESSION_SNIPPETS` (`8820`), `PREF_Type_MACHINE_SPECIFIC_SCRIPT_SNIPPETS` (`8821`) |
| 40 | `ToolType` | 39 | `Tool_Arrow` (`9012`), `Tool_CameraDollyCamera` (`9017`), `Tool_CameraDollyToCursor` (`9048`), `Tool_CameraDollyTowardsCursor` (`9047`), `Tool_CameraMaya` (`9014`), `Tool_CameraOrbit` (`9015`), `Tool_CameraOrbitCamera` (`9015`), `Tool_CameraOrbitCursor` (`9044`), `Tool_CameraOrbitScene` (`9045`), `Tool_CameraPanCamera` (`9016`), `Tool_CameraPanCursor` (`9046`), `Tool_CameraTrackXY` (`9016`), `Tool_CameraTrackZ` (`9017`), `Tool_CloneStamp` (`9019`), `Tool_Eraser` (`9020`), `Tool_Feather` (`9032`), `Tool_Hairbrush` (`9042`), `Tool_Hand` (`9021`), `Tool_Magnify` (`9022`), `Tool_Oval` (`9026`), `Tool_Paintbrush` (`9018`), `Tool_PanBehind` (`9023`), `Tool_Pen` (`9031`), `Tool_PenConvert` (`9035`), `Tool_PenMinus` (`9034`), `Tool_PenPlus` (`9033`), `Tool_Pin` (`9036`), `Tool_PinAdvanced` (`9043`), `Tool_PinBend` (`9038`), `Tool_PinDepth` (`9040`), `Tool_PinStarch` (`9037`), `Tool_Polygon` (`9027`), `Tool_Quickselect` (`9041`), `Tool_Rect` (`9024`), `Tool_Rotate` (`9013`), `Tool_RoundedRect` (`9025`), `Tool_Star` (`9028`), `Tool_TextH` (`9029`), `Tool_TextV` (`9030`) |
| 41 | `FillRangeType` | 2 | `Range_ENTIRE` (`9212`), `Range_WORKAREA` (`9213`) |
| 42 | `FillMethodType` | 3 | `Method_EDGEBLEND` (`9414`), `Method_OBJECT` (`9412`), `Method_SURFACE` (`9413`) |
| 43 | `FillOutputDepthType` | 4 | `OutputDepth_EIGHT` (`9613`), `OutputDepth_FLOAT` (`9615`), `OutputDepth_PROJECT` (`9612`), `OutputDepth_SIXTEEN` (`9614`) |
| 44 | `FillLightingCorrectionType` | 4 | `LightingCorrection_MODERATE` (`9814`), `LightingCorrection_NONE` (`9812`), `LightingCorrection_STRONG` (`9815`), `LightingCorrection_SUBTLE` (`9813`) |
| 45 | `SceneEditDetectionMode` | 4 | `MARKERS` (`10012`), `NONE` (`10015`), `SPLIT` (`10013`), `SPLIT_PRECOMP` (`10014`) |
| 46 | `ParagraphDirection` | 2 | `DIRECTION_LEFT_TO_RIGHT` (`10212`), `DIRECTION_RIGHT_TO_LEFT` (`10213`) |
| 47 | `ComposerEngine` | 2 | `LATIN_CJK_ENGINE` (`10412`), `UNIVERSAL_TYPE_ENGINE` (`10413`) |
| 48 | `PreferredKinsokuOrder` | 3 | `PUSH_IN` (`10612`), `PUSH_OUT_FIRST` (`10613`), `PUSH_OUT_ONLY` (`10614`) |
| 49 | `LeadingType` | 2 | `ROMAN_LEADING_TYPE` (`10812`), `JAPANESE_LEADING_TYPE` (`10813`) |
| 50 | `FontCapsOption` | 4 | `FONT_ALL_CAPS` (`11014`), `FONT_ALL_SMALL_CAPS` (`11015`), `FONT_NORMAL_CAPS` (`11012`), `FONT_SMALL_CAPS` (`11013`) |
| 51 | `FontBaselineOption` | 3 | `FONT_FAUXED_SUBSCRIPT` (`11214`), `FONT_FAUXED_SUPERSCRIPT` (`11213`), `FONT_NORMAL_BASELINE` (`11212`) |
| 52 | `AutoKernType` | 3 | `METRIC_KERN` (`11413`), `NO_AUTO_KERN` (`11412`), `OPTICAL_KERN` (`11414`) |
| 53 | `BaselineDirection` | 3 | `BASELINE_VERTICAL_CROSS_STREAM` (`11614`), `BASELINE_VERTICAL_ROTATED` (`11613`), `BASELINE_WITH_STREAM` (`11612`) |
| 54 | `LineJoinType` | 3 | `LINE_JOIN_BEVEL` (`11814`), `LINE_JOIN_MITER` (`11812`), `LINE_JOIN_ROUND` (`11813`) |
| 55 | `DigitSet` | 5 | `ARABIC_DIGITS` (`12013`), `ARABIC_DIGITS_RTL` (`12016`), `DEFAULT_DIGITS` (`12012`), `FARSI_DIGITS` (`12015`), `HINDI_DIGITS` (`12014`) |
| 56 | `CTScript` | 89 | `CT_ADLAM_SCRIPT` (`12287`), `CT_ARABIC_SCRIPT` (`12216`), `CT_ARMENIAN_SCRIPT` (`12236`), `CT_BALINESE_SCRIPT` (`12253`), `CT_BAMUM_SCRIPT` (`12288`), `CT_BASSAVAH_SCRIPT` (`12289`), `CT_BENGALI_SCRIPT` (`12225`), `CT_BRAHMI_SCRIPT` (`12259`), `CT_BRAVANESE_SCRIPT` (`12258`), `CT_BUGINESE_SCRIPT` (`12252`), `CT_BURMESE_SCRIPT` (`12231`), `CT_CARIAN_SCRIPT` (`12260`), `CT_CHEROKEE_SCRIPT` (`12254`), `CT_COPTIC_SCRIPT` (`12281`), `CT_CYPRIOT_SCRIPT` (`12261`), `CT_CYRILLIC_SCRIPT` (`12219`), `CT_DEVANAGARI_SCRIPT` (`12221`), `CT_DONTKNOW_SCRIPT` (`12300`), `CT_EASTEUROPEANROMAN_SCRIPT` (`12241`), `CT_EGYPTIAN_SCRIPT` (`12262`), `CT_EMOJI_SCRIPT` (`12245`), `CT_EXTENDEDARABIC_SCRIPT` (`12243`), `CT_GEEZ_SCRIPT` (`12240`), `CT_GEORGIAN_SCRIPT` (`12235`), `CT_GLAGOLITIC_SCRIPT` (`12274`), `CT_GOTHIC_SCRIPT` (`12275`), `CT_GREEK_SCRIPT` (`12218`), `CT_GUJARATI_SCRIPT` (`12223`), `CT_GURMUKHI_SCRIPT` (`12222`), `CT_HEBREW_SCRIPT` (`12217`), `CT_IMPERIALARAMAIC_SCRIPT` (`12263`), `CT_JAPANESE_SCRIPT` (`12213`), `CT_JAVANESE_SCRIPT` (`12247`), `CT_KANNADA_SCRIPT` (`12228`), `CT_KAYAHLI_SCRIPT` (`12296`), `CT_KHAROSHTHI_SCRIPT` (`12266`), `CT_KHMER_SCRIPT` (`12232`), `CT_KLINGON_SCRIPT` (`12244`), `CT_KOREAN_SCRIPT` (`12215`), `CT_LAOTIAN_SCRIPT` (`12234`), `CT_LAO_SCRIPT` (`12297`), `CT_LISU_SCRIPT` (`12285`), `CT_LONTARA_SCRIPT` (`12249`), `CT_LYCIAN_SCRIPT` (`12267`), `CT_LYDIAN_SCRIPT` (`12268`), `CT_MALAYALAM_SCRIPT` (`12229`), `CT_MANDAIC_SCRIPT` (`12255`), `CT_MEROITICCURSIVE_SCRIPT` (`12280`), `CT_MONGOLIAN_SCRIPT` (`12239`), `CT_NEWA_SCRIPT` (`12290`), `CT_NEWTAILU_SCRIPT` (`12291`), `CT_NKO_SCRIPT` (`12286`), `CT_OGHAM_SCRIPT` (`12276`), `CT_OLCHIKI_SCRIPT` (`12282`), `CT_OLDHANGUL_SCRIPT` (`12284`), `CT_OLDITALIC_SCRIPT` (`12277`), `CT_ORIYA_SCRIPT` (`12224`), `CT_ORKHON_SCRIPT` (`12278`), `CT_OSAGE_SCRIPT` (`12293`), `CT_PAHLAVI_SCRIPT` (`12264`), `CT_PARTHIAN_SCRIPT` (`12265`), `CT_PERSIAN_SCRIPT` (`12270`), `CT_PHOENICIAN_SCRIPT` (`12269`), `CT_RIGHTLEFT_SCRIPT` (`12220`), `CT_ROHINGYA_SCRIPT` (`12246`), `CT_ROMAN_SCRIPT` (`12212`), `CT_RUNIC_SCRIPT` (`12279`), `CT_SCRIPT` (`12292`), `CT_SHAVIAN_SCRIPT` (`12271`), `CT_SIMPLIFIEDCHINESE_SCRIPT` (`12237`), `CT_SINHALESE_SCRIPT` (`12230`), `CT_SORASOMPENG_SCRIPT` (`12283`), `CT_SUMAKKCUNEIFORM_SCRIPT` (`12272`), `CT_SUNDANESE_SCRIPT` (`12248`), `CT_SYRIAC_SCRIPT` (`12250`), `CT_TAILE_SCRIPT` (`12298`), `CT_TAITHAM_SCRIPT` (`12251`), `CT_TAIVIET_SCRIPT` (`12299`), `CT_TAMIL_SCRIPT` (`12226`), `CT_TELUGU_SCRIPT` (`12227`), `CT_THAANA_SCRIPT` (`12257`), `CT_THAI_SCRIPT` (`12233`), `CT_TIBETAN_SCRIPT` (`12238`), `CT_TIFINAGH_SCRIPT` (`12295`), `CT_TRADITIONALCHINESE_SCRIPT` (`12214`), `CT_UCAS_SCRIPT` (`12294`), `CT_UGARITIC_SCRIPT` (`12273`), `CT_VAI_SCRIPT` (`12256`), `CT_VIETNAMESE_SCRIPT` (`12242`) |
| 57 | `CTFontTechnology` | 8 | `CT_ANYTECHNOLOGY` (`12419`), `CT_ATC_FONT` (`12416`), `CT_BITMAP_FONT` (`12415`), `CT_CID_FONT` (`12414`), `CT_SVG_FONT` (`12418`), `CT_TRUETYPE_FONT` (`12413`), `CT_TYPE1_FONT` (`12412`), `CT_TYPE3_FONT` (`12417`) |
| 58 | `CTFontType` | 11 | `CT_ATC_FONTTYPE` (`12615`), `CT_BITMAP_FONTTYPE` (`12616`), `CT_CID_FONTTYPE` (`12614`), `CT_DONTKNOW_FONTTYPE` (`12622`), `CT_OPENTYPE_CFF_FONTTYPE` (`12617`), `CT_OPENTYPE_CID_FONTTYPE` (`12618`), `CT_OPENTYPE_TT_FONTTYPE` (`12619`), `CT_SVG_FONTTYPE` (`12621`), `CT_TRUETYPE_FONTTYPE` (`12613`), `CT_TYPE1_FONTTYPE` (`12612`), `CT_TYPE3_FONTTYPE` (`12620`) |
| 59 | `LineOrientation` | 3 | `HORIZONTAL` (`13212`), `VERTICAL_RIGHT_TO_LEFT` (`13213`), `VERTICAL_LEFT_TO_RIGHT` (`13214`) |

---

## 2. Menu Commands, Command IDs, Lokalisasi & Pintasan Keyboard (F8)

### 2.1 Seluruh 555 Entri Numerik `$$$/AE/MenuID/..._<ID>` & 48 ID Bersama (`AfterFXLib.dll`)

#### 1. Complete Table of All 555 Numeric `$$$/AE/MenuID/..._<ID>` Entries

| # | Offset | Group | Command ID | Full `$$$/AE/MenuID/...` Key | Raw `en_US` Value | Clean `en_US` Display Label |
|---:|---|---|---:|---|---|---|
| 1 | `0x1996330` | `0001` | `256` | `$$$/AE/MenuID/0001/AboutAfterEffects_256` | About After Effects... | About After Effects... |
| 2 | `0x1996370` | `0003` | `2079` | `$$$/AE/MenuID/0003/Preferences_2079` | Pre&ferences | Preferences |
| 3 | `0x19964d8` | `0002` | `2264` | `$$$/AE/MenuID/0002/New_2264` | &New | New |
| 4 | `0x1996500` | `0002` | `3` | `$$$/AE/MenuID/0002/OpenProject_3` | &Open Project... | Open Project... |
| 5 | `0x1996538` | `0002` | `2284` | `$$$/AE/MenuID/0002/OpenRecentProjects_2284` | Open Recent | Open Recent |
| 6 | `0x1996570` | `0002` | `3689` | `$$$/AE/MenuID/0002/Browse_3689` | Browse in Bridge... | Browse in Bridge... |
| 7 | `0x19965a8` | `0002` | `4` | `$$$/AE/MenuID/0002/Close_4` | &Close | Close |
| 8 | `0x19965d0` | `0002` | `3154` | `$$$/AE/MenuID/0002/CloseProject_3154` | Close Pro&ject | Close Project |
| 9 | `0x1996608` | `0002` | `5` | `$$$/AE/MenuID/0002/Save_5` | &Save | Save |
| 10 | `0x1996628` | `0002` | `3840` | `$$$/AE/MenuID/0002/SaveAs_3840` | &Save As | Save As |
| 11 | `0x1996650` | `0002` | `3088` | `$$$/AE/MenuID/0002/IncrementandSave_3088` | Increment and Save | Increment and Save |
| 12 | `0x1996690` | `0002` | `7` | `$$$/AE/MenuID/0002/Revert_7` | &Revert | Revert |
| 13 | `0x19966b8` | `0002` | `2105` | `$$$/AE/MenuID/0002/Import_2105` | &Import | Import |
| 14 | `0x19966e0` | `0002` | `2283` | `$$$/AE/MenuID/0002/ImportRecentFootage_2283` | Import Recent Footage | Import Recent Footage |
| 15 | `0x1996728` | `0002` | `2494` | `$$$/AE/MenuID/0002/Export_2494` | E&xport | Export |
| 16 | `0x1996750` | `0002` | `4017` | `$$$/AE/MenuID/0002/AddFontsFromAdobe_4017` | Add Fonts from Adobe... | Add Fonts from Adobe... |
| 17 | `0x1996798` | `0002` | `2552` | `$$$/AE/MenuID/0002/AdobeDynamicLink_2552` | Adobe Dynamic Link | Adobe Dynamic Link |
| 18 | `0x19967d8` | `0002` | `2607` | `$$$/AE/MenuID/0002/Find_2607` | Find | Find |
| 19 | `0x1996800` | `0002` | `2005` | `$$$/AE/MenuID/0002/AddFootagetoComp_2005` | Add Footage to Comp | Add Footage to Comp |
| 20 | `0x1996890` | `0002` | `3791` | `$$$/AE/MenuID/0002/UpgradeProjectPARsToCS4_3791` | Upgrade Pixel Aspect Ratios | Upgrade Pixel Aspect Ratios |
| 21 | `0x1996918` | `0002` | `2457` | `$$$/AE/MenuID/0002/WatchFolder_2457` | &Watch Folder... | Watch Folder... |
| 22 | `0x1996950` | `0002` | `2777` | `$$$/AE/MenuID/0002/CreateProxy_2777` | Create Proxy | Create Proxy |
| 23 | `0x1996988` | `0002` | `2106` | `$$$/AE/MenuID/0002/SetProxy_2106` | Set Prox&y | Set Proxy |
| 24 | `0x19969b8` | `0002` | `2102` | `$$$/AE/MenuID/0002/InterpretFootage_2102` | Interpret Foota&ge | Interpret Footage |
| 25 | `0x19969f8` | `0002` | `2237` | `$$$/AE/MenuID/0002/ReplaceFootage_2237` | R&eplace Footage | Replace Footage |
| 26 | `0x1996a30` | `0002` | `2257` | `$$$/AE/MenuID/0002/ReloadFootage_2257` | Re&load Footage | Reload Footage |
| 27 | `0x1996a68` | `0002` | `10420` | `$$$/AE/MenuID/0002/LicenseFootage_10420` | License... | License... |
| 28 | `0x1996b00` | `0002` | `3690` | `$$$/AE/MenuID/0002/RevealinBridge_3690` | Reveal in Bridge | Reveal in Bridge |
| 29 | `0x1996b38` | `0002` | `2611` | `$$$/AE/MenuID/0002/ProjectSettings_2611` | &Project Settings... | Project Settings... |
| 30 | `0x1996b78` | `0002` | `1` | `$$$/AE/MenuID/0002/Quit_1` | &Quit | Quit |
| 31 | `0x1996bc0` | `0003` | `16` | `$$$/AE/MenuID/0003/Undo_16` | &Undo | Undo |
| 32 | `0x1996be8` | `0003` | `2035` | `$$$/AE/MenuID/0003/Redo_2035` | &Redo | Redo |
| 33 | `0x1996c10` | `0003` | `2995` | `$$$/AE/MenuID/0003/History_2995` | History | History |
| 34 | `0x1996c38` | `0003` | `18` | `$$$/AE/MenuID/0003/Cut_18` | Cu&t | Cut |
| 35 | `0x1996c58` | `0003` | `19` | `$$$/AE/MenuID/0003/Copy_19` | &Copy | Copy |
| 36 | `0x1996c80` | `0003` | `10310` | `$$$/AE/MenuID/0003/Copy_10310` | Copy with Property Links | Copy with Property Links |
| 37 | `0x1996cc0` | `0003` | `10313` | `$$$/AE/MenuID/0003/Copy_10313` | Copy with Relative Property Links | Copy with Relative Property Links |
| 38 | `0x1996d00` | `0003` | `53` | `$$$/AE/MenuID/0003/CopyExpressionOnly_53` | Copy Expression Only | Copy Expression Only |
| 39 | `0x1996d40` | `0003` | `20` | `$$$/AE/MenuID/0003/Paste_20` | &Paste | Paste |
| 40 | `0x1996d70` | `0003` | `54` | `$$$/AE/MenuID/0003/PasteReverseKeyframes_54` | &Paste Reversed Keyframes | Paste Reversed Keyframes |
| 41 | `0x1996db8` | `0003` | `21` | `$$$/AE/MenuID/0003/Clear_21` | Cl&ear | Clear |
| 42 | `0x1996de0` | `0003` | `2080` | `$$$/AE/MenuID/0003/Duplicate_2080` | &Duplicate | Duplicate |
| 43 | `0x1996e10` | `0003` | `2158` | `$$$/AE/MenuID/0003/SplitLayer_2158` | &Split Layer | Split Layer |
| 44 | `0x1996e40` | `0003` | `2613` | `$$$/AE/MenuID/0003/LiftWorkArea_2613` | Lift Work Area | Lift Work Area |
| 45 | `0x1996e78` | `0003` | `2614` | `$$$/AE/MenuID/0003/ExtractWorkArea_2614` | Extract Work Area | Extract Work Area |
| 46 | `0x1996eb8` | `0003` | `23` | `$$$/AE/MenuID/0003/SelectAll_23` | Select &All | Select All |
| 47 | `0x1996ee8` | `0003` | `2004` | `$$$/AE/MenuID/0003/DeselectAll_2004` | Deselect All | Deselect All |
| 48 | `0x1996f20` | `0003` | `2358` | `$$$/AE/MenuID/0003/Label_2358` | &Label | Label |
| 49 | `0x1996f50` | `0003` | `4220` | `$$$/AE/MenuID/0003/KeyframeSelectLabelGroup_4220` | Select Keyframe Label Group | Select Keyframe Label Group |
| 50 | `0x1996fa0` | `0003` | `2370` | `$$$/AE/MenuID/0003/Purge_2370` | Purge | Purge |
| 51 | `0x1996fc8` | `0003` | `2142` | `$$$/AE/MenuID/0003/EditOriginal_2142` | Edit Original... | Edit Original... |
| 52 | `0x1997000` | `0003` | `3697` | `$$$/AE/MenuID/0003/EditinAdobeAudition_3697` | Edit in Adobe Audition | Edit in Adobe Audition |
| 53 | `0x1997048` | `0003` | `2265` | `$$$/AE/MenuID/0003/Templates_2265` | Te&mplates | Templates |
| 54 | `0x1997078` | `0003` | `10426` | `$$$/AE/MenuID/0003/KSV_10426` | Keyboard Shortcuts | Keyboard Shortcuts |
| 55 | `0x1997178` | `0005` | `2000` | `$$$/AE/MenuID/0005/NewComposition_2000` | New &Composition... | New Composition... |
| 56 | `0x19971c0` | `0005` | `2007` | `$$$/AE/MenuID/0005/CompositionSettings_2007` | Composi&tion Settings... | Composition Settings... |
| 57 | `0x1997208` | `0005` | `2012` | `$$$/AE/MenuID/0005/SetPosterTime_2012` | S&et Poster Time | Set Poster Time |
| 58 | `0x1997240` | `0005` | `2360` | `$$$/AE/MenuID/0005/TrimComptoWorkArea_2360` | Trim Comp to &Work Area | Trim Comp to Work Area |
| 59 | `0x1997290` | `0005` | `2997` | `$$$/AE/MenuID/0005/CropComptoRegionofInterest_2997` | Crop Comp to Reg&ion of Interest | Crop Comp to Region of Interest |
| 60 | `0x19972f0` | `0005` | `3800` | `$$$/AE/MenuID/0005/AddToAMERenderQueue_3800` | Add to Adobe Media Encoder Queue... | Add to Adobe Media Encoder Queue... |
| 61 | `0x1997340` | `0005` | `2161` | `$$$/AE/MenuID/0005/AddtoRenderQueue_2161` | &Add to Render Queue | Add to Render Queue |
| 62 | `0x1997380` | `0005` | `2154` | `$$$/AE/MenuID/0005/AddOutputModule_2154` | A&dd Output Module | Add Output Module |
| 63 | `0x19973c0` | `0005` | `2131` | `$$$/AE/MenuID/0005/Preview_2131` | &Preview | Preview |
| 64 | `0x19973f0` | `0005` | `2233` | `$$$/AE/MenuID/0005/SaveFrameAs_2233` | &Save Frame As | Save Frame As |
| 65 | `0x1997428` | `0005` | `2780` | `$$$/AE/MenuID/0005/Prerender_2780` | Pre-render... | Pre-render... |
| 66 | `0x1997458` | `0005` | `2125` | `$$$/AE/MenuID/0005/SavePreview_2125` | Sa&ve Current Preview... | Save Current Preview... |
| 67 | `0x19974f0` | `0005` | `4150` | `$$$/AE/MenuID/0005/TaffyTimeHeir_4150` | Responsive Design #{mdash} Time | Responsive Design #{mdash} Time |
| 68 | `0x1997540` | `0005` | `2258` | `$$$/AE/MenuID/0005/CompFlowchartView_2258` | Composition &Flowchart | Composition Flowchart |
| 69 | `0x1997590` | `0005` | `3792` | `$$$/AE/MenuID/0005/OpenMiniFlowPopup_3792` | Composition Mi&ni-Flowchart | Composition Mini-Flowchart |
| 70 | `0x1997600` | `0006` | `2606` | `$$$/AE/MenuID/0006/New_2606` | &New | New |
| 71 | `0x1997628` | `0006` | `2021` | `$$$/AE/MenuID/0006/LayerSettings_2021` | Layer &Settings... | Layer Settings... |
| 72 | `0x1997668` | `0006` | `3784` | `$$$/AE/MenuID/0006/OpenLayer_3784` | &Open Layer | Open Layer |
| 73 | `0x1997698` | `0006` | `2523` | `$$$/AE/MenuID/0006/OpenSourceWindow_2523` | Open Layer So&urce | Open Layer Source |
| 74 | `0x19976d8` | `0006` | `2040` | `$$$/AE/MenuID/0006/Mask_2040` | &Mask | Mask |
| 75 | `0x1997700` | `0006` | `3745` | `$$$/AE/MenuID/0006/MaskandShapePath_3745` | Mask and Shape Path | Mask and Shape Path |
| 76 | `0x1997740` | `0006` | `2041` | `$$$/AE/MenuID/0006/Quality_2041` | &Quality | Quality |
| 77 | `0x1997770` | `0006` | `2053` | `$$$/AE/MenuID/0006/Switches_2053` | S&witches | Switches |
| 78 | `0x19977a0` | `0006` | `2020` | `$$$/AE/MenuID/0006/Transform_2020` | &Transform | Transform |
| 79 | `0x19977d0` | `0006` | `3155` | `$$$/AE/MenuID/0006/Time_3155` | Time | Time |
| 80 | `0x19977f8` | `0006` | `2289` | `$$$/AE/MenuID/0006/FrameBlending_2289` | Frame Blending | Frame Blending |
| 81 | `0x1997830` | `0006` | `2541` | `$$$/AE/MenuID/0006/3DLayer_2541` | 3D Layer | 3D Layer |
| 82 | `0x1997860` | `0006` | `3081` | `$$$/AE/MenuID/0006/GuideLayer_3081` | Guide Layer | Guide Layer |
| 83 | `0x1997890` | `0006` | `3972` | `$$$/AE/MenuID/0006/EnvironLayer_3972` | Environment Layer | Environment Layer |
| 84 | `0x19978f0` | `0006` | `2190` | `$$$/AE/MenuID/0006/PreserveTransparency_2190` | Pr&eserve Transparency | Preserve Transparency |
| 85 | `0x1997938` | `0006` | `2162` | `$$$/AE/MenuID/0006/BlendingMode_2162` | Blen&ding Mode | Blending Mode |
| 86 | `0x1997970` | `0006` | `2781` | `$$$/AE/MenuID/0006/NextBlendingMode_2781` | Next Blending Mode | Next Blending Mode |
| 87 | `0x19979b0` | `0006` | `2782` | `$$$/AE/MenuID/0006/PreviousBlendingMode_2782` | Previous Blending Mode | Previous Blending Mode |
| 88 | `0x19979f8` | `0006` | `2269` | `$$$/AE/MenuID/0006/TrackMatte_2269` | Tr&ack Matte | Track Matte |
| 89 | `0x1997a28` | `0006` | `3739` | `$$$/AE/MenuID/0006/LayerStyles_3739` | Layer Styles | Layer Styles |
| 90 | `0x1997a60` | `0006` | `3798` | `$$$/AE/MenuID/0006/Arrange_3798` | Arrange | Arrange |
| 91 | `0x1997a88` | `0239` | `4043` | `$$$/AE/MenuID/0239/Reveal_4043` | Reveal | Reveal |
| 92 | `0x1997ab0` | `0239` | `4044` | `$$$/AE/MenuID/0239/Create_4044` | Create | Create |
| 93 | `0x1997b20` | `0006` | `3044` | `$$$/AE/MenuID/0006/Autotrace_3044` | Auto-trace... | Auto-trace... |
| 94 | `0x1997b50` | `0006` | `2071` | `$$$/AE/MenuID/0006/Precompose_2071` | &Pre-compose... | Pre-compose... |
| 95 | `0x1997bb0` | `0007` | `2163` | `$$$/AE/MenuID/0007/EffectControls_2163` | &Effect Controls | Effect Controls |
| 96 | `0x1997be8` | `0007` | `2452` | `$$$/AE/MenuID/0007/LastEffect_2452` | &Last Effect | Last Effect |
| 97 | `0x1997c18` | `0007` | `2072` | `$$$/AE/MenuID/0007/RemoveAll_2072` | &Remove All | Remove All |
| 98 | `0x1997c70` | `0008` | `2738` | `$$$/AE/MenuID/0008/Workspace_2738` | Work&space | Workspace |
| 99 | `0x1997ca0` | `0008` | `3707` | `$$$/AE/MenuID/0008/AssignWorkspaceShortcut_3707` | Assign Workspace Shortcut | Assign Workspace Shortcut |
| 100 | `0x1997cf0` | `0008` | `4018` | `$$$/AE/MenuID/0008/FindExtensions_4018` | Find Extensions on Exchange... | Find Extensions on Exchange... |
| 101 | `0x1997d38` | `0008` | `4016` | `$$$/AE/MenuID/0008/Extensions_4016` | Extensions | Extensions |
| 102 | `0x1997d90` | `0009` | `3700` | `$$$/AE/MenuID/0009/NewViewer_3700` | New Viewer | New Viewer |
| 103 | `0x1997dc0` | `0009` | `2092` | `$$$/AE/MenuID/0009/ZoomIn_2092` | Zoom In | Zoom In |
| 104 | `0x1997de8` | `0009` | `2093` | `$$$/AE/MenuID/0009/ZoomOut_2093` | Zoom Out | Zoom Out |
| 105 | `0x1997e18` | `0009` | `2037` | `$$$/AE/MenuID/0009/Resolution_2037` | &Resolution | Resolution |
| 106 | `0x1997e50` | `0009` | `3704` | `$$$/AE/MenuID/0009/UseDisplayColorManagement_3704` | Use Display Color Management | Use Display Color Management |
| 107 | `0x1997ea0` | `0009` | `3703` | `$$$/AE/MenuID/0009/SimulateOutput_3703` | Simulate Output | Simulate Output |
| 108 | `0x1997ed8` | `0009` | `2280` | `$$$/AE/MenuID/0009/ShowRulers_2280` | Show Rulers | Show Rulers |
| 109 | `0x1997f08` | `0009` | `2274` | `$$$/AE/MenuID/0009/ShowGuides_2274` | Show Guides | Show Guides |
| 110 | `0x1997f38` | `0009` | `2286` | `$$$/AE/MenuID/0009/SnaptoGuides_2286` | Snap to Guides | Snap to Guides |
| 111 | `0x1997f70` | `0009` | `2275` | `$$$/AE/MenuID/0009/LockGuides_2275` | Lock Guides | Lock Guides |
| 112 | `0x1997fa0` | `0009` | `2276` | `$$$/AE/MenuID/0009/ClearGuides_2276` | Clear Guides | Clear Guides |
| 113 | `0x1997fd8` | `0009` | `4158` | `$$$/AE/MenuID/0009/ImportGuides_4158` | Import Guides... | Import Guides... |
| 114 | `0x1998010` | `0009` | `4159` | `$$$/AE/MenuID/0009/ExportGuides_4159` | Export Guides... | Export Guides... |
| 115 | `0x1998048` | `0009` | `2277` | `$$$/AE/MenuID/0009/ShowGrid_2277` | Show Grid | Show Grid |
| 116 | `0x1998078` | `0009` | `2278` | `$$$/AE/MenuID/0009/SnaptoGrid_2278` | Snap to Grid | Snap to Grid |
| 117 | `0x19980a8` | `0009` | `2776` | `$$$/AE/MenuID/0009/ViewOptions_2776` | View Options... | View Options... |
| 118 | `0x19980e0` | `0009` | `2435` | `$$$/AE/MenuID/0009/ShowLayerControls_2435` | Show Layer Controls | Show Layer Controls |
| 119 | `0x1998120` | `0009` | `2642` | `$$$/AE/MenuID/0009/Reset3DView_2642` | Reset 3D View | Reset 3D View |
| 120 | `0x1998160` | `0009` | `2645` | `$$$/AE/MenuID/0009/CreateCameraFrom3DView_2645` | Create Camera from 3D View | Create Camera from 3D View |
| 121 | `0x19981b0` | `0009` | `2650` | `$$$/AE/MenuID/0009/SwitchViewLayout_2650` | Switch View Layout | Switch View Layout |
| 122 | `0x19981f0` | `0009` | `2625` | `$$$/AE/MenuID/0009/Switch3DView_2625` | Switch 3D View | Switch 3D View |
| 123 | `0x1998230` | `0009` | `2624` | `$$$/AE/MenuID/0009/Assign3DViewShortcut_2624` | Assign 3D View Shortcut | Assign 3D View Shortcut |
| 124 | `0x1998280` | `0009` | `2703` | `$$$/AE/MenuID/0009/SwitchtoLast3DView_2703` | Switch to Last 3D View | Switch to Last 3D View |
| 125 | `0x19982d0` | `0009` | `2834` | `$$$/AE/MenuID/0009/LookatSelectedLayers_2834` | Look at Selected Layers | Look at Selected Layers |
| 126 | `0x1998318` | `0009` | `2835` | `$$$/AE/MenuID/0009/LookatAllLayers_2835` | Look at All Layers | Look at All Layers |
| 127 | `0x1998358` | `0009` | `2076` | `$$$/AE/MenuID/0009/GotoTime_2076` | &Go to Time... | Go to Time... |
| 128 | `0x19983a8` | `TaffyTime` | `4151` | `$$$/AE/MenuID/TaffyTime/CreateIntro_4151` | Create Intro | Create Intro |
| 129 | `0x19983e0` | `TaffyTime` | `4152` | `$$$/AE/MenuID/TaffyTime/CreateOutro_4152` | Create Outro | Create Outro |
| 130 | `0x1998420` | `TaffyTime` | `4153` | `$$$/AE/MenuID/TaffyTime/CreateProtectedRegion_4153` | Create Protected Region from Work Area | Create Protected Region from Work Area |
| 131 | `0x1998650` | `0018` | `3737` | `$$$/AE/MenuID/0018/EnablePercharacter3D_3737` | Enable Per-character 3D | Enable Per-character 3D |
| 132 | `0x1998698` | `0018` | `3019` | `$$$/AE/MenuID/0018/AnchorPoint_3019` | Anchor Point | Anchor Point |
| 133 | `0x19986d0` | `0018` | `3020` | `$$$/AE/MenuID/0018/Position_3020` | Position | Position |
| 134 | `0x1998700` | `0018` | `3021` | `$$$/AE/MenuID/0018/Scale_3021` | Scale | Scale |
| 135 | `0x1998728` | `0018` | `3022` | `$$$/AE/MenuID/0018/Skew_3022` | Skew | Skew |
| 136 | `0x1998750` | `0018` | `3023` | `$$$/AE/MenuID/0018/Rotation_3023` | Rotation | Rotation |
| 137 | `0x1998780` | `0018` | `3042` | `$$$/AE/MenuID/0018/Opacity_3042` | Opacity | Opacity |
| 138 | `0x19987b0` | `0018` | `3052` | `$$$/AE/MenuID/0018/AllTransformProperties_3052` | All Transform Properties | All Transform Properties |
| 139 | `0x19987f8` | `0018` | `3039` | `$$$/AE/MenuID/0018/FillColor_3039` | Fill Color | Fill Color |
| 140 | `0x1998828` | `0018` | `3040` | `$$$/AE/MenuID/0018/StrokeColor_3040` | Stroke Color | Stroke Color |
| 141 | `0x1998860` | `0018` | `3024` | `$$$/AE/MenuID/0018/StrokeWidth_3024` | Stroke Width | Stroke Width |
| 142 | `0x1998898` | `0018` | `3025` | `$$$/AE/MenuID/0018/Tracking_3025` | Tracking | Tracking |
| 143 | `0x19988c8` | `0018` | `3026` | `$$$/AE/MenuID/0018/LineAnchor_3026` | Line Anchor | Line Anchor |
| 144 | `0x19988f8` | `0018` | `3043` | `$$$/AE/MenuID/0018/LineSpacing_3043` | Line Spacing | Line Spacing |
| 145 | `0x1998930` | `0018` | `3027` | `$$$/AE/MenuID/0018/CharacterOffset_3027` | Character Offset | Character Offset |
| 146 | `0x1998970` | `0018` | `3028` | `$$$/AE/MenuID/0018/CharacterValue_3028` | Character Value | Character Value |
| 147 | `0x19989a8` | `0018` | `3698` | `$$$/AE/MenuID/0018/Blur_3698` | Blur | Blur |
| 148 | `0x19989e8` | `0019` | `3018` | `$$$/AE/MenuID/0019/Range_3018` | Range | Range |
| 149 | `0x1998a10` | `0019` | `3041` | `$$$/AE/MenuID/0019/Wiggly_3041` | Wiggly | Wiggly |
| 150 | `0x1998a38` | `0019` | `3063` | `$$$/AE/MenuID/0019/Expression_3063` | Expression | Expression |
| 151 | `0x1998a98` | `0020` | `3029` | `$$$/AE/MenuID/0020/RGB_3029` | RGB | RGB |
| 152 | `0x1998ab8` | `0020` | `3030` | `$$$/AE/MenuID/0020/Hue_3030` | Hue | Hue |
| 153 | `0x1998ad8` | `0020` | `3031` | `$$$/AE/MenuID/0020/Saturation_3031` | Saturation | Saturation |
| 154 | `0x1998b08` | `0020` | `3032` | `$$$/AE/MenuID/0020/Brightness_3032` | Brightness | Brightness |
| 155 | `0x1998b38` | `0020` | `3033` | `$$$/AE/MenuID/0020/Opacity_3033` | Opacity | Opacity |
| 156 | `0x1998b98` | `0021` | `3034` | `$$$/AE/MenuID/0021/RGB_3034` | RGB | RGB |
| 157 | `0x1998bb8` | `0021` | `3035` | `$$$/AE/MenuID/0021/Hue_3035` | Hue | Hue |
| 158 | `0x1998bd8` | `0021` | `3036` | `$$$/AE/MenuID/0021/Saturation_3036` | Saturation | Saturation |
| 159 | `0x1998c08` | `0021` | `3037` | `$$$/AE/MenuID/0021/Brightness_3037` | Brightness | Brightness |
| 160 | `0x1998c38` | `0021` | `3038` | `$$$/AE/MenuID/0021/Opacity_3038` | Opacity | Opacity |
| 161 | `0x1998c70` | `0030` | `2153` | `$$$/AE/MenuID/0030/EnableTimeRemapping_2153` | Enable Time Remapping | Enable Time Remapping |
| 162 | `0x1998cb8` | `0030` | `2135` | `$$$/AE/MenuID/0030/TimeReverseLayer_2135` | Time-Reverse Layer | Time-Reverse Layer |
| 163 | `0x1998cf8` | `0030` | `2024` | `$$$/AE/MenuID/0030/TimeStretch_2024` | Time Stret&ch... | Time Stretch... |
| 164 | `0x1998d30` | `0030` | `3695` | `$$$/AE/MenuID/0030/FreezeFrame_3695` | Freeze Frame | Freeze Frame |
| 165 | `0x1998d68` | `0030` | `4027` | `$$$/AE/MenuID/0030/FreezeOnLastFrame_4027` | Freeze On Last Frame | Freeze On Last Frame |
| 166 | `0x1998df8` | `0127` | `2154` | `$$$/AE/MenuID/0127/AddOutputModule_2154` | Add Output Module | Add Output Module |
| 167 | `0x1998e50` | `0128` | `2567` | `$$$/AE/MenuID/0128/Settings_2567` | Settings... | Settings... |
| 168 | `0x1998e80` | `Various` | `2539` | `$$$/AE/MenuID/Various/UpdateMarkersFromSource_2539` | Update Markers From Source | Update Markers From Source |
| 169 | `0x1998ed0` | `0128` | `3999` | `$$$/AE/MenuID/0128/GoToMarkerTime_3999` | Go To Marker Time | Go To Marker Time |
| 170 | `0x1998f10` | `0128` | `2537` | `$$$/AE/MenuID/0128/DeleteThisMarker_2537` | Delete This Marker | Delete This Marker |
| 171 | `0x1998f50` | `0128` | `2538` | `$$$/AE/MenuID/0128/DeleteAllMarkers_2538` | Delete All Markers | Delete All Markers |
| 172 | `0x1998f90` | `Various` | `2565` | `$$$/AE/MenuID/Various/LockMarkers_2565` | Lock Markers | Lock Markers |
| 173 | `0x1998fd0` | `TaffyTime` | `4154` | `$$$/AE/MenuID/TaffyTime/EnableProtectedRegion_4154` | Enable Protected Region | Enable Protected Region |
| 174 | `0x1999048` | `0130` | `2367` | `$$$/AE/MenuID/0130/NewMask_2367` | New Mask | New Mask |
| 175 | `0x1999078` | `0130` | `2068` | `$$$/AE/MenuID/0130/MaskShape_2068` | Mask Shape... | Mask Shape... |
| 176 | `0x19990a8` | `0130` | `2069` | `$$$/AE/MenuID/0130/MaskFeather_2069` | Mask Feather... | Mask Feather... |
| 177 | `0x19990e0` | `0130` | `2453` | `$$$/AE/MenuID/0130/MaskOpacity_2453` | Mask Opacity... | Mask Opacity... |
| 178 | `0x1999118` | `0130` | `2736` | `$$$/AE/MenuID/0130/MaskExpansion_2736` | Mask Expansion... | Mask Expansion... |
| 179 | `0x1999150` | `0130` | `2448` | `$$$/AE/MenuID/0130/ResetMask_2448` | Reset Mask | Reset Mask |
| 180 | `0x1999180` | `0130` | `2368` | `$$$/AE/MenuID/0130/RemoveMask_2368` | Remove Mask | Remove Mask |
| 181 | `0x19991b0` | `0130` | `2369` | `$$$/AE/MenuID/0130/RemoveAllMasks_2369` | Remove All Masks | Remove All Masks |
| 182 | `0x19991e8` | `0130` | `2440` | `$$$/AE/MenuID/0130/Mode_2440` | Mode | Mode |
| 183 | `0x1999210` | `0130` | `2052` | `$$$/AE/MenuID/0130/Inverted_2052` | Inverted | Inverted |
| 184 | `0x1999240` | `0130` | `2454` | `$$$/AE/MenuID/0130/Locked_2454` | Locked | Locked |
| 185 | `0x1999268` | `0130` | `2797` | `$$$/AE/MenuID/0130/MotionBlur_2797` | Motion Blur | Motion Blur |
| 186 | `0x1999298` | `0130` | `3987` | `$$$/AE/MenuID/0130/FeatherFalloff_3987` | Feather Falloff | Feather Falloff |
| 187 | `0x19992d0` | `0130` | `2456` | `$$$/AE/MenuID/0130/UnlockAllMasks_2456` | Unlock All Masks | Unlock All Masks |
| 188 | `0x1999308` | `0130` | `2455` | `$$$/AE/MenuID/0130/LockOtherMasks_2455` | Lock Other Masks | Lock Other Masks |
| 189 | `0x1999340` | `0130` | `2524` | `$$$/AE/MenuID/0130/HideLockedMasks_2524` | Hide Locked Masks | Hide Locked Masks |
| 190 | `0x19993c0` | `0168` | `3053` | `$$$/AE/MenuID/0168/RotoBezier_3053` | RotoBezier | RotoBezier |
| 191 | `0x19993f0` | `0168` | `2374` | `$$$/AE/MenuID/0168/Closed_2374` | Closed | Closed |
| 192 | `0x19994c8` | `0168` | `2768` | `$$$/AE/MenuID/0168/SetFirstVertex_2768` | Set First Vertex | Set First Vertex |
| 193 | `0x1999500` | `0168` | `2051` | `$$$/AE/MenuID/0168/FreeTransformPoints_2051` | Free Transform Points | Free Transform Points |
| 194 | `0x1999578` | `0131` | `2045` | `$$$/AE/MenuID/0131/Best_2045` | Best | Best |
| 195 | `0x19995a0` | `0131` | `2044` | `$$$/AE/MenuID/0131/Draft_2044` | Draft | Draft |
| 196 | `0x19995c8` | `0131` | `2042` | `$$$/AE/MenuID/0131/Wireframe_2042` | Wireframe | Wireframe |
| 197 | `0x19995f8` | `0131` | `10207` | `$$$/AE/MenuID/0131/Bilinear_10207` | Bilinear | Bilinear |
| 198 | `0x1999628` | `0131` | `10208` | `$$$/AE/MenuID/0131/Bicubic_10208` | Bicubic | Bicubic |
| 199 | `0x1999688` | `0132` | `2048` | `$$$/AE/MenuID/0132/Full_2048` | Full | Full |
| 200 | `0x19996b0` | `0132` | `2047` | `$$$/AE/MenuID/0132/Half_2047` | Half | Half |
| 201 | `0x19996d8` | `0132` | `2081` | `$$$/AE/MenuID/0132/Third_2081` | Third | Third |
| 202 | `0x1999700` | `0132` | `2046` | `$$$/AE/MenuID/0132/Quarter_2046` | Quarter | Quarter |
| 203 | `0x1999728` | `0132` | `2049` | `$$$/AE/MenuID/0132/Custom_2049` | Custom... | Custom... |
| 204 | `0x19998d8` | `0135` | `2054` | `$$$/AE/MenuID/0135/HideOtherVideo_2054` | Hide Other Video | Hide Other Video |
| 205 | `0x1999910` | `0135` | `2055` | `$$$/AE/MenuID/0135/ShowAllVideo_2055` | Show All Video | Show All Video |
| 206 | `0x1999948` | `0135` | `2244` | `$$$/AE/MenuID/0135/UnlockAllLayers_2244` | Unlock All Layers | Unlock All Layers |
| 207 | `0x1999988` | `0135` | `10450` | `$$$/AE/MenuID/0135/EnableExpressions_10450` | Enable Expressions | Enable Expressions |
| 208 | `0x19999d0` | `0135` | `10451` | `$$$/AE/MenuID/0135/DisableExpressions_10451` | Disable Expressions | Disable Expressions |
| 209 | `0x1999a10` | `0135` | `2113` | `$$$/AE/MenuID/0135/Shy_2113` | Shy | Shy |
| 210 | `0x1999a30` | `0135` | `2114` | `$$$/AE/MenuID/0135/Lock_2114` | Lock | Lock |
| 211 | `0x1999a58` | `0135` | `2056` | `$$$/AE/MenuID/0135/Audio_2056` | Audio | Audio |
| 212 | `0x1999a80` | `0135` | `2059` | `$$$/AE/MenuID/0135/Video_2059` | Video | Video |
| 213 | `0x1999aa8` | `0135` | `2566` | `$$$/AE/MenuID/0135/Solo_2566` | Solo | Solo |
| 214 | `0x1999ad0` | `0135` | `2062` | `$$$/AE/MenuID/0135/Effect_2062` | Effect | Effect |
| 215 | `0x1999af8` | `0135` | `2160` | `$$$/AE/MenuID/0135/Collapse_2160` | Collapse | Collapse |
| 216 | `0x1999b28` | `0135` | `2116` | `$$$/AE/MenuID/0135/MotionBlur_2116` | Motion Blur | Motion Blur |
| 217 | `0x1999b58` | `0135` | `2263` | `$$$/AE/MenuID/0135/AdjustmentLayer_2263` | Adjustment Layer | Adjustment Layer |
| 218 | `0x1999bc8` | `0136` | `2605` | `$$$/AE/MenuID/0136/Reset_2605` | &Reset | Reset |
| 219 | `0x1999bf0` | `0136` | `2101` | `$$$/AE/MenuID/0136/1_2101` | ^1... | ^1... |
| 220 | `0x1999c10` | `0136` | `2065` | `$$$/AE/MenuID/0136/Position_2065` | Position... | Position... |
| 221 | `0x1999c40` | `0136` | `2066` | `$$$/AE/MenuID/0136/Scale_2066` | Scale... | Scale... |
| 222 | `0x1999c68` | `0136` | `2623` | `$$$/AE/MenuID/0136/Orientation_2623` | Orientation... | Orientation... |
| 223 | `0x1999ca0` | `0136` | `2792` | `$$$/AE/MenuID/0136/Rotation_2792` | Rotation... | Rotation... |
| 224 | `0x1999cd0` | `0136` | `2070` | `$$$/AE/MenuID/0136/Opacity_2070` | Opacity... | Opacity... |
| 225 | `0x1999d00` | `0136` | `3766` | `$$$/AE/MenuID/0136/FlipHorizontal_3766` | Flip Horizontal | Flip Horizontal |
| 226 | `0x1999d38` | `0136` | `3767` | `$$$/AE/MenuID/0136/FlipVertical_3767` | Flip Vertical | Flip Vertical |
| 227 | `0x1999d70` | `0136` | `3819` | `$$$/AE/MenuID/0136/CenterInView_3819` | Center In View | Center In View |
| 228 | `0x1999db0` | `0136` | `10312` | `$$$/AE/MenuID/0136/CenterAnchor_10312` | Center Anchor Point in Layer Content | Center Anchor Point in Layer Content |
| 229 | `0x1999e00` | `0136` | `2156` | `$$$/AE/MenuID/0136/FittoComp_2156` | Fit to Comp | Fit to Comp |
| 230 | `0x1999e30` | `0136` | `2732` | `$$$/AE/MenuID/0136/FittoCompWidth_2732` | Fit to Comp Width | Fit to Comp Width |
| 231 | `0x1999e70` | `0136` | `2733` | `$$$/AE/MenuID/0136/FittoCompHeight_2733` | Fit to Comp Height | Fit to Comp Height |
| 232 | `0x1999eb0` | `0136` | `2165` | `$$$/AE/MenuID/0136/AutoOrient_2165` | Auto-Orient... | Auto-Orient... |
| 233 | `0x1999fd8` | `0137` | `2049` | `$$$/AE/MenuID/0137/Custom_2049` | Custom... | Custom... |
| 234 | `0x199a6e0` | `0149` | `2003` | `$$$/AE/MenuID/0149/File_2003` | File... | File... |
| 235 | `0x199a708` | `0149` | `2236` | `$$$/AE/MenuID/0149/MultipleFiles_2236` | Multiple Files... | Multiple Files... |
| 236 | `0x199a740` | `0149` | `4022` | `$$$/AE/MenuID/0149/ImportCCLibraries_4022` | From Libraries... | From Libraries... |
| 237 | `0x199a7b0` | `0150` | `2118` | `$$$/AE/MenuID/0150/File_2118` | File... | File... |
| 238 | `0x199a7d8` | `0150` | `2119` | `$$$/AE/MenuID/0150/None_2119` | None | None |
| 239 | `0x199a838` | `0151` | `2025` | `$$$/AE/MenuID/0151/PICT_2025` | PICT | PICT |
| 240 | `0x199a870` | `0152` | `3566` | `$$$/AE/MenuID/0152/ResetWorkspace_3566` | Reset to Saved Layout | Reset to Saved Layout |
| 241 | `0x199a8b0` | `0152` | `2739` | `$$$/AE/MenuID/0152/SaveWorkspace_2739` | Save Changes to this Workspace | Save Changes to this Workspace |
| 242 | `0x199a8f8` | `0152` | `3565` | `$$$/AE/MenuID/0152/NewWorkspace_3565` | Save as New Workspace... | Save as New Workspace... |
| 243 | `0x199a938` | `0152` | `4023` | `$$$/AE/MenuID/0152/EditWorkspace_4023` | Edit Workspaces... | Edit Workspaces... |
| 244 | `0x199b088` | `0159` | `2077` | `$$$/AE/MenuID/0159/Main_2077` | Main... | Main... |
| 245 | `0x199b0b0` | `0159` | `2103` | `$$$/AE/MenuID/0159/Proxy_2103` | Proxy... | Proxy... |
| 246 | `0x199b0e0` | `0159` | `2254` | `$$$/AE/MenuID/0159/RememberInterpretation_2254` | Remember Interpretation | Remember Interpretation |
| 247 | `0x199b130` | `0159` | `2255` | `$$$/AE/MenuID/0159/ApplyInterpretation_2255` | Apply Interpretation | Apply Interpretation |
| 248 | `0x199b1b0` | `0160` | `2359` | `$$$/AE/MenuID/0160/General_2359` | G&eneral... | General... |
| 249 | `0x199b1e0` | `0160` | `3134` | `$$$/AE/MenuID/0160/StartupAndRepair_3134` | &Startup And Repair... | Startup And Repair... |
| 250 | `0x199b220` | `0160` | `2705` | `$$$/AE/MenuID/0160/Previews_2705` | &Previews... | Previews... |
| 251 | `0x199b250` | `0160` | `2361` | `$$$/AE/MenuID/0160/Display_2361` | &Display... | Display... |
| 252 | `0x199b280` | `0160` | `2362` | `$$$/AE/MenuID/0160/Import_2362` | &Import... | Import... |
| 253 | `0x199b2b0` | `0160` | `2363` | `$$$/AE/MenuID/0160/Output_2363` | &Output... | Output... |
| 254 | `0x199b2e0` | `0160` | `2364` | `$$$/AE/MenuID/0160/GridsGuides_2364` | Grids && Guides... | Grids & Guides... |
| 255 | `0x199b318` | `0160` | `2365` | `$$$/AE/MenuID/0160/Labels_2365` | La&bels... | Labels... |
| 256 | `0x199b348` | `0160` | `2439` | `$$$/AE/MenuID/0160/DiskCaching_2439` | Media && Disk Cache... | Media & Disk Cache... |
| 257 | `0x199b388` | `0160` | `2704` | `$$$/AE/MenuID/0160/VideoPreview_2704` | &Video Preview... | Video Preview... |
| 258 | `0x199b3c0` | `0160` | `3071` | `$$$/AE/MenuID/0160/UserInterfaceColors_3071` | Appearance... | Appearance... |
| 259 | `0x199b400` | `0160` | `3129` | `$$$/AE/MenuID/0160/NewProject_3129` | New Project... | New Project... |
| 260 | `0x199b438` | `0160` | `3122` | `$$$/AE/MenuID/0160/AutoSave_3122` | Auto-Save... | Auto-Save... |
| 261 | `0x199b470` | `0160` | `3124` | `$$$/AE/MenuID/0160/MemoryMultiprocessing_3124` | Memory && Performance... | Memory & Performance... |
| 262 | `0x199b4b8` | `0160` | `3125` | `$$$/AE/MenuID/0160/AudioHardware_3125` | Audio Hardware... | Audio Hardware... |
| 263 | `0x199b4f0` | `0160` | `3126` | `$$$/AE/MenuID/0160/AudioOutputMapping_3126` | Audio Output Mapping... | Audio Output Mapping... |
| 264 | `0x199b538` | `0160` | `3130` | `$$$/AE/MenuID/0160/Type_3130` | Type... | Type... |
| 265 | `0x199b560` | `0160` | `3131` | `$$$/AE/MenuID/0160/ScriptsExpressions_3131` | Scripting && Expressions... | Scripting & Expressions... |
| 266 | `0x199b5a8` | `0160` | `3132` | `$$$/AE/MenuID/0160/Camera3D_3132` | 3D... | 3D... |
| 267 | `0x199b5d0` | `0160` | `3133` | `$$$/AE/MenuID/0160/Notifications_3133` | Notifications... | Notifications... |
| 268 | `0x199b668` | `0162` | `2290` | `$$$/AE/MenuID/0162/Off_2290` | Off | Off |
| 269 | `0x199b688` | `0162` | `2291` | `$$$/AE/MenuID/0162/FrameMix_2291` | Frame Mix | Frame Mix |
| 270 | `0x199b6b8` | `0162` | `2292` | `$$$/AE/MenuID/0162/PixelMotion_2292` | Pixel Motion | Pixel Motion |
| 271 | `0x199b720` | `0163` | `10314` | `$$$/AE/MenuID/0163/PlayPreview_10314` | &Play Current Preview | Play Current Preview |
| 272 | `0x199b760` | `0163` | `10550` | `$$$/AE/MenuID/0163/PlayPreview_10550` | &Cache Frames When Idle | Cache Frames When Idle |
| 273 | `0x199b7a0` | `0163` | `2434` | `$$$/AE/MenuID/0163/Audio_2434` | Audio | Audio |
| 274 | `0x199b7e0` | `0164` | `3700` | `$$$/AE/MenuID/0164/NewViewer_3700` | &Viewer | Viewer |
| 275 | `0x199b810` | `0164` | `2836` | `$$$/AE/MenuID/0164/Text_2836` | &Text | Text |
| 276 | `0x199b838` | `0164` | `2038` | `$$$/AE/MenuID/0164/Solid_2038` | &Solid... | Solid... |
| 277 | `0x199b860` | `0164` | `2563` | `$$$/AE/MenuID/0164/Light_2563` | &Light... | Light... |
| 278 | `0x199b888` | `0164` | `2564` | `$$$/AE/MenuID/0164/Camera_2564` | &Camera... | Camera... |
| 279 | `0x199b8b8` | `0164` | `2767` | `$$$/AE/MenuID/0164/NullObject_2767` | &Null Object | Null Object |
| 280 | `0x199b8e8` | `0164` | `3736` | `$$$/AE/MenuID/0164/ShapeLayer_3736` | Shape Layer | Shape Layer |
| 281 | `0x199b918` | `0164` | `2279` | `$$$/AE/MenuID/0164/AdjustmentLayer_2279` | &Adjustment Layer | Adjustment Layer |
| 282 | `0x199b960` | `0164` | `4049` | `$$$/AE/MenuID/0164/CAFillLayer_4049` | Content-Aware Fill Layer... | Content-Aware Fill Layer... |
| 283 | `0x199b9a0` | `0164` | `3148` | `$$$/AE/MenuID/0164/AdobePhotoshopFile_3148` | Adobe P&hotoshop File... | Adobe Photoshop File... |
| 284 | `0x199b9e8` | `0164` | `4008` | `$$$/AE/MenuID/0164/Cinema4DFile_4008` | Maxon &Cinema 4D File... | Maxon Cinema 4D File... |
| 285 | `0x199ba60` | `0165` | `2778` | `$$$/AE/MenuID/0165/Still_2778` | Still... | Still... |
| 286 | `0x199ba88` | `0165` | `2779` | `$$$/AE/MenuID/0165/Movie_2779` | Movie... | Movie... |
| 287 | `0x199bab0` | `0348` | `2482` | `$$$/AE/MenuID/0348/CollectFiles_2482` | Collect Files... | Collect Files... |
| 288 | `0x199baf0` | `0002` | `2107` | `$$$/AE/MenuID/0002/ConsolidateAllFootage_2107` | Consoli&date All Footage | Consolidate All Footage |
| 289 | `0x199bb40` | `0002` | `2109` | `$$$/AE/MenuID/0002/RemoveUnusedFootage_2109` | Re&move Unused Footage | Remove Unused Footage |
| 290 | `0x199bb88` | `0002` | `2735` | `$$$/AE/MenuID/0002/ReduceProject_2735` | Reduce Project | Reduce Project |
| 291 | `0x199bd08` | `0166` | `2155` | `$$$/AE/MenuID/0166/Custom_2155` | Custom... | Custom... |
| 292 | `0x199be80` | `335` | `2649` | `$$$/AE/MenuID/335/CreateCameraFrom3DView_2649` | Create Camera from 3D View | Create Camera from 3D View |
| 293 | `0x199c098` | `335` | `2647` | `$$$/AE/MenuID/335/Reset3DView_2647` | Reset 3D View | Reset 3D View |
| 294 | `0x199c170` | `0170` | `2078` | `$$$/AE/MenuID/0170/File_2078` | File... | File... |
| 295 | `0x199c198` | `0170` | `3070` | `$$$/AE/MenuID/0170/WithLayeredComp_3070` | With Layered Comp | With Layered Comp |
| 296 | `0x199c2b0` | `0172` | `2310` | `$$$/AE/MenuID/0172/RecentFootageList_2310` | Recent Footage List | Recent Footage List |
| 297 | `0x199c308` | `0173` | `2330` | `$$$/AE/MenuID/0173/RecentProjectList_2330` | Recent Project List | Recent Project List |
| 298 | `0x199c380` | `0174` | `10702` | `$$$/AE/MenuID/0174/AllCache_10702` | All Cache... | All Cache... |
| 299 | `0x199c3b0` | `0174` | `10200` | `$$$/AE/MenuID/0174/AllMemoryDiskCache_10200` | All Memory && Disk Cache... | All Memory & Disk Cache... |
| 300 | `0x199c3f8` | `0174` | `2373` | `$$$/AE/MenuID/0174/All_2373` | All Memory | All Memory |
| 301 | `0x199c420` | `0174` | `10700` | `$$$/AE/MenuID/0174/AllDiskCache_10700` | All Disk Cache... | All Disk Cache... |
| 302 | `0x199c458` | `0174` | `10701` | `$$$/AE/MenuID/0174/All3DCache_10701` | All 3D Cache... | All 3D Cache... |
| 303 | `0x199c490` | `0174` | `2371` | `$$$/AE/MenuID/0174/Undo_2371` | Undo | Undo |
| 304 | `0x199c4b8` | `0174` | `2372` | `$$$/AE/MenuID/0174/ImageCaches_2372` | Image Cache Memory | Image Cache Memory |
| 305 | `0x199c4f0` | `0174` | `2481` | `$$$/AE/MenuID/0174/Snapshot_2481` | Snapshot | Snapshot |
| 306 | `0x199c550` | `0175` | `2441` | `$$$/AE/MenuID/0175/None_2441` | None | None |
| 307 | `0x199c578` | `0175` | `2442` | `$$$/AE/MenuID/0175/Add_2442` | Add | Add |
| 308 | `0x199c598` | `0175` | `2443` | `$$$/AE/MenuID/0175/Subtract_2443` | Subtract | Subtract |
| 309 | `0x199c5c8` | `0175` | `2444` | `$$$/AE/MenuID/0175/Intersect_2444` | Intersect | Intersect |
| 310 | `0x199c5f8` | `0175` | `2445` | `$$$/AE/MenuID/0175/Lighten_2445` | Lighten | Lighten |
| 311 | `0x199c620` | `0175` | `2446` | `$$$/AE/MenuID/0175/Darken_2446` | Darken | Darken |
| 312 | `0x199c648` | `0175` | `2447` | `$$$/AE/MenuID/0175/Difference_2447` | Difference | Difference |
| 313 | `0x199ca80` | `0177` | `2460` | `$$$/AE/MenuID/0177/RecentFavoritesList_2460` | Recent Favorites List | Recent Favorites List |
| 314 | `0x199caf0` | `0178` | `10205` | `$$$/AE/MenuID/0178/AddToAMERenderQueue_10205` | Add to Adobe Media Encoder Queue... | Add to Adobe Media Encoder Queue... |
| 315 | `0x199cb48` | `0178` | `3984` | `$$$/AE/MenuID/0178/AddtoRenderQueue_3984` | &Add to Render Queue | Add to Render Queue |
| 316 | `0x199cba0` | `0179` | `2641` | `$$$/AE/MenuID/0179/EditValue_2641` | Edit Value... | Edit Value... |
| 317 | `0x199cbd0` | `0179` | `2644` | `$$$/AE/MenuID/0179/EditProperties_2644` | Edit Properties... | Edit Properties... |
| 318 | `0x199cc10` | `0179` | `3764` | `$$$/AE/MenuID/0179/SeparateDimensions_3764` | Separate Dimensions | Separate Dimensions |
| 319 | `0x199cc50` | `0179` | `2518` | `$$$/AE/MenuID/0179/AddKeyframe_2518` | Add Keyframe | Add Keyframe |
| 320 | `0x199cc88` | `0179` | `4208` | `$$$/AE/MenuID/0179/NextKeyframe_4208` | Remove All Keyframes | Remove All Keyframes |
| 321 | `0x199ccc8` | `0179` | `2519` | `$$$/AE/MenuID/0179/PreviousKeyframe_2519` | Previous Keyframe | Previous Keyframe |
| 322 | `0x199cd08` | `0179` | `2520` | `$$$/AE/MenuID/0179/NextKeyframe_2520` | Next Keyframe | Next Keyframe |
| 323 | `0x199cd40` | `0179` | `2521` | `$$$/AE/MenuID/0179/Reset_2521` | Reset | Reset |
| 324 | `0x199cd68` | `0179` | `4209` | `$$$/AE/MenuID/0179/EditExpression_4209` | Edit Expression | Edit Expression |
| 325 | `0x199cda0` | `0179` | `2536` | `$$$/AE/MenuID/0179/RevealinTimeline_2536` | Reveal in Timeline | Reveal in Timeline |
| 326 | `0x199ce20` | `0179` | `4042` | `$$$/AE/MenuID/0179/AddPropToCapsules_4042` | Add Property to Essential Graphics | Add Property to Essential Graphics |
| 327 | `0x199ceb8` | `0239` | `2008` | `$$$/AE/MenuID/0239/RenameLayer_2008` | Rename | Rename |
| 328 | `0x199cee8` | `0282` | `18` | `$$$/AE/MenuID/0282/Cut_18` | Cu&t | Cut |
| 329 | `0x199cf08` | `0282` | `19` | `$$$/AE/MenuID/0282/Copy_19` | &Copy | Copy |
| 330 | `0x199cf30` | `0282` | `20` | `$$$/AE/MenuID/0282/Paste_20` | &Paste | Paste |
| 331 | `0x199cf58` | `0333` | `2080` | `$$$/AE/MenuID/0333/Duplicate_2080` | Duplicate | Duplicate |
| 332 | `0x199cf88` | `6000` | `2018` | `$$$/AE/MenuID/6000/MoveUp_2018` | Move Up | Move Up |
| 333 | `0x199cfb0` | `6000` | `2019` | `$$$/AE/MenuID/6000/MoveDown_2019` | Move Down | Move Down |
| 334 | `0x199cfe0` | `6000` | `2016` | `$$$/AE/MenuID/6000/MoveToTop_2016` | Move To Top | Move To Top |
| 335 | `0x199d010` | `6000` | `2017` | `$$$/AE/MenuID/6000/MoveToBottom_2017` | Move To Bottom | Move To Bottom |
| 336 | `0x199d048` | `6000` | `2073` | `$$$/AE/MenuID/6000/About_2073` | About | About |
| 337 | `0x199d088` | `0349` | `10311` | `$$$/AE/MenuID/0349/TrackMask_10311` | Track Mask | Track Mask |
| 338 | `0x199d0f0` | `0180` | `2557` | `$$$/AE/MenuID/0180/Shutter180Phase0_2557` | Shutter 180 Phase 0 | Shutter 180 Phase 0 |
| 339 | `0x199d130` | `0180` | `2558` | `$$$/AE/MenuID/0180/Shutter360Phase0_2558` | Shutter 360 Phase 0 | Shutter 360 Phase 0 |
| 340 | `0x199d170` | `0180` | `2559` | `$$$/AE/MenuID/0180/Shutter90Phase0_2559` | Shutter 90 Phase 0 | Shutter 90 Phase 0 |
| 341 | `0x199d1b0` | `0180` | `2560` | `$$$/AE/MenuID/0180/Shutter180Phase180_2560` | Shutter 180 Phase 180 | Shutter 180 Phase 180 |
| 342 | `0x199d200` | `0180` | `2561` | `$$$/AE/MenuID/0180/Shutter720Phase360_2561` | Shutter720 Phase -360 | Shutter720 Phase -360 |
| 343 | `0x199d288` | `0181` | `2836` | `$$$/AE/MenuID/0181/Text_2836` | &Text | Text |
| 344 | `0x199d2b0` | `0181` | `2038` | `$$$/AE/MenuID/0181/Solid_2038` | &Solid... | Solid... |
| 345 | `0x199d2d8` | `0181` | `2563` | `$$$/AE/MenuID/0181/Light_2563` | &Light... | Light... |
| 346 | `0x199d300` | `0181` | `2564` | `$$$/AE/MenuID/0181/Camera_2564` | &Camera... | Camera... |
| 347 | `0x199d330` | `0181` | `2767` | `$$$/AE/MenuID/0181/NullObject_2767` | &Null Object | Null Object |
| 348 | `0x199d360` | `0181` | `3736` | `$$$/AE/MenuID/0181/ShapeLayer_3736` | Shape Layer | Shape Layer |
| 349 | `0x199d390` | `0181` | `2279` | `$$$/AE/MenuID/0181/AdjustmentLayer_2279` | &Adjustment Layer | Adjustment Layer |
| 350 | `0x199d3d0` | `0181` | `4049` | `$$$/AE/MenuID/0181/CAFillLayer_4049` | Content-Aware Fill Layer... | Content-Aware Fill Layer... |
| 351 | `0x199d410` | `0181` | `3148` | `$$$/AE/MenuID/0181/AdobePhotoshopFile_3148` | Adobe P&hotoshop File... | Adobe Photoshop File... |
| 352 | `0x199d458` | `0181` | `4008` | `$$$/AE/MenuID/0181/Cinema4DFile_4008` | Maxon &Cinema 4D File... | Maxon Cinema 4D File... |
| 353 | `0x199d5c8` | `0183` | `2626` | `$$$/AE/MenuID/0183/A_2626` | A | A |
| 354 | `0x199d5e8` | `0183` | `2627` | `$$$/AE/MenuID/0183/B_2627` | B | B |
| 355 | `0x199d608` | `0183` | `2628` | `$$$/AE/MenuID/0183/C_2628` | C | C |
| 356 | `0x199d628` | `0184` | `2710` | `$$$/AE/MenuID/0184/ActiveCamera_2710` | Active Camera (Default) | Active Camera (Default) |
| 357 | `0x199d668` | `0184` | `10512` | `$$$/AE/MenuID/0184/Default_10512` | Default | Default |
| 358 | `0x199d698` | `0184` | `2711` | `$$$/AE/MenuID/0184/Front_2711` | Front | Front |
| 359 | `0x199d6c0` | `0184` | `2712` | `$$$/AE/MenuID/0184/Left_2712` | Left | Left |
| 360 | `0x199d6e8` | `0184` | `2713` | `$$$/AE/MenuID/0184/Top_2713` | Top | Top |
| 361 | `0x199d708` | `0184` | `2714` | `$$$/AE/MenuID/0184/Back_2714` | Back | Back |
| 362 | `0x199d730` | `0184` | `2715` | `$$$/AE/MenuID/0184/Right_2715` | Right | Right |
| 363 | `0x199d758` | `0184` | `2716` | `$$$/AE/MenuID/0184/Bottom_2716` | Bottom | Bottom |
| 364 | `0x199d780` | `0184` | `2717` | `$$$/AE/MenuID/0184/CustomView1_2717` | Custom View 1 | Custom View 1 |
| 365 | `0x199d7b8` | `0184` | `2718` | `$$$/AE/MenuID/0184/CustomView2_2718` | Custom View 2 | Custom View 2 |
| 366 | `0x199d7f0` | `0184` | `2719` | `$$$/AE/MenuID/0184/CustomView3_2719` | Custom View 3 | Custom View 3 |
| 367 | `0x199d828` | `0184` | `2648` | `$$$/AE/MenuID/0184/Reset3DView_2648` | Reset 3D View | Reset 3D View |
| 368 | `0x199d860` | `0357` | `2691` | `$$$/AE/MenuID/0357/1Up_2691` | 1 View | 1 View |
| 369 | `0x199d888` | `0357` | `2692` | `$$$/AE/MenuID/0357/2Up_2692` | 2 Views | 2 Views |
| 370 | `0x199d8b0` | `0357` | `2693` | `$$$/AE/MenuID/0357/3Up_2693` | 4 Views | 4 Views |
| 371 | `0x199d8d8` | `0357` | `2699` | `$$$/AE/MenuID/0357/ShareViewOptions_2699` | Share View Options | Share View Options |
| 372 | `0x199dbd0` | `0191` | `3705` | `$$$/AE/MenuID/0191/NoOutputSimulation_3705` | No Output Simulation | No Output Simulation |
| 373 | `0x199dc10` | `0191` | `3754` | `$$$/AE/MenuID/0191/HDTVRec709_3754` | HDTV (Rec. 709) | HDTV (Rec. 709) |
| 374 | `0x199dc48` | `0191` | `3755` | `$$$/AE/MenuID/0191/SDTVNTSC_3755` | SDTV NTSC | SDTV NTSC |
| 375 | `0x199dc78` | `0191` | `3756` | `$$$/AE/MenuID/0191/SDTVPAL_3756` | SDTV PAL | SDTV PAL |
| 376 | `0x199dcb0` | `0191` | `3757` | `$$$/AE/MenuID/0191/MacintoshRGB_3757` | Legacy Macintosh RGB (Gamma 1.8) | Legacy Macintosh RGB (Gamma 1.8) |
| 377 | `0x199dd00` | `0191` | `3758` | `$$$/AE/MenuID/0191/WindowsRGB_3758` | Internet Standard RGB (sRGB) | Internet Standard RGB (sRGB) |
| 378 | `0x199dd40` | `0191` | `3706` | `$$$/AE/MenuID/0191/Kodak5218toKodak2383_3706` | Kodak 5218 to Kodak 2383 | Kodak 5218 to Kodak 2383 |
| 379 | `0x199dd90` | `0191` | `3814` | `$$$/AE/MenuID/0191/UCFtoKodak2383_3814` | Universal Camera Film to Kodak 2383 | Universal Camera Film to Kodak 2383 |
| 380 | `0x199dde0` | `0191` | `3759` | `$$$/AE/MenuID/0191/MyCustomRGB_3759` | My Custom RGB | My Custom RGB |
| 381 | `0x199de18` | `0191` | `3760` | `$$$/AE/MenuID/0191/Custom_3760` | Custom... | Custom... |
| 382 | `0x199de60` | `0192` | `2824` | `$$$/AE/MenuID/0192/OneCompView_2824` | One Comp View | One Comp View |
| 383 | `0x199de98` | `0192` | `2825` | `$$$/AE/MenuID/0192/TwoCompViews_2825` | Two Comp Views | Two Comp Views |
| 384 | `0x199ded0` | `0192` | `2826` | `$$$/AE/MenuID/0192/FourCompViews_2826` | Four Comp Views | Four Comp Views |
| 385 | `0x199df20` | `0193` | `3016` | `$$$/AE/MenuID/0193/NewBrush_3016` | New Brush... | New Brush... |
| 386 | `0x199df50` | `0193` | `3017` | `$$$/AE/MenuID/0193/RenameBrush_3017` | Rename Brush... | Rename Brush... |
| 387 | `0x199df88` | `0193` | `3018` | `$$$/AE/MenuID/0193/DeleteBrush_3018` | Delete Brush | Delete Brush |
| 388 | `0x199e000` | `0195` | `3708` | `$$$/AE/MenuID/0195/A_3708` | A | A |
| 389 | `0x199e020` | `0195` | `3709` | `$$$/AE/MenuID/0195/B_3709` | B | B |
| 390 | `0x199e040` | `0195` | `3710` | `$$$/AE/MenuID/0195/C_3710` | C | C |
| 391 | `0x199e0a0` | `0196` | `2553` | `$$$/AE/MenuID/0196/NewPremiereProSequence_2553` | New Premiere Pro Sequence... | New Premiere Pro Sequence... |
| 392 | `0x199e0f0` | `0196` | `2554` | `$$$/AE/MenuID/0196/ImportPremiereProSequence_2554` | Import Premiere Pro Sequence... | Import Premiere Pro Sequence... |
| 393 | `0x199e158` | `0006` | `2016` | `$$$/AE/MenuID/0006/BringtoFront_2016` | Bring to Front | Bring to Front |
| 394 | `0x199e190` | `0006` | `2018` | `$$$/AE/MenuID/0006/BringForward_2018` | Bring Forward | Bring Forward |
| 395 | `0x199e1c8` | `0006` | `2019` | `$$$/AE/MenuID/0006/SendBackward_2019` | Send Backward | Send Backward |
| 396 | `0x199e200` | `0006` | `2017` | `$$$/AE/MenuID/0006/SendtoBack_2017` | Send to Back | Send to Back |
| 397 | `0x199eac0` | `0207` | `2769` | `$$$/AE/MenuID/0207/Custom_2769` | Custom... | Custom... |
| 398 | `0x199f100` | `0212` | `2776` | `$$$/AE/MenuID/0212/ViewOptions_2776` | View Options... | View Options... |
| 399 | `0x199f810` | `0219` | `2798` | `$$$/AE/MenuID/0219/SameAsLayer_2798` | Same As Layer | Same As Layer |
| 400 | `0x199f848` | `0219` | `2799` | `$$$/AE/MenuID/0219/On_2799` | On | On |
| 401 | `0x199f868` | `0219` | `2800` | `$$$/AE/MenuID/0219/Off_2800` | Off | Off |
| 402 | `0x199f930` | `0220` | `2049` | `$$$/AE/MenuID/0220/Custom_2049` | Custom... | Custom... |
| 403 | `0x19a0348` | `0234` | `2104` | `$$$/AE/MenuID/0234/File_2104` | File... | File... |
| 404 | `0x19a0500` | `0243` | `2007` | `$$$/AE/MenuID/0243/CompositionSettings_2007` | Composition Settings... | Composition Settings... |
| 405 | `0x19a0588` | `0238` | `2777` | `$$$/AE/MenuID/0238/CreateProxy_2777` | Create Proxy | Create Proxy |
| 406 | `0x19a0830` | `0239` | `3745` | `$$$/AE/MenuID/0239/MaskandShapePath_3745` | Mask and Shape Path | Mask and Shape Path |
| 407 | `0x19a0a88` | `0239` | `4045` | `$$$/AE/MenuID/0239/TrackAndStabilize_4045` | Track && Stabilize | Track & Stabilize |
| 408 | `0x19a0ac8` | `0239` | `4046` | `$$$/AE/MenuID/0239/Open_4046` | Open | Open |
| 409 | `0x19a0af0` | `0239` | `3842` | `$$$/AE/MenuID/0239/Camera_3842` | Camera | Camera |
| 410 | `0x19a0bf8` | `0006` | `2157` | `$$$/AE/MenuID/0006/AddMarker_2157` | Add Ma&rker | Add Marker |
| 411 | `0x19a0c30` | `0239` | `2517` | `$$$/AE/MenuID/0239/RevealLayerSourceinProject_2517` | Reveal Layer Source in Project | Reveal Layer Source in Project |
| 412 | `0x19a0c90` | `0239` | `2522` | `$$$/AE/MenuID/0239/RevealLayerinProjectFlowchartView_2522` | Reveal Layer in Project Flowchart | Reveal Layer in Project Flowchart |
| 413 | `0x19a0cf0` | `0243` | `3696` | `$$$/AE/MenuID/0243/RevealCompositioninProject_3696` | Reveal Composition in Project | Reveal Composition in Project |
| 414 | `0x19a0d50` | `0239` | `2731` | `$$$/AE/MenuID/0239/RevealExpressionErrors_2731` | Reveal Expression Errors | Reveal Expression Errors |
| 415 | `0x19a0da0` | `0239` | `3799` | `$$$/AE/MenuID/0239/ConvertToEditable_3799` | Convert to Editable Text | Convert to Editable Text |
| 416 | `0x19a0df0` | `Various` | `3781` | `$$$/AE/MenuID/Various/CreateOutlineShape_3781` | Create Shapes from Text | Create Shapes from Text |
| 417 | `0x19a0e40` | `Various` | `2933` | `$$$/AE/MenuID/Various/CreateOutlineMasks_2933` | Create Masks from Text | Create Masks from Text |
| 418 | `0x19a0e90` | `0239` | `3973` | `$$$/AE/MenuID/0239/CreateFootageOutlines_3973` | Create Shapes from Vector Layer | Create Shapes from Vector Layer |
| 419 | `0x19a0ee0` | `0239` | `4036` | `$$$/AE/MenuID/0239/CreateDataFootageLayerKeyframes_4036` | Create Keyframes from Data | Create Keyframes from Data |
| 420 | `0x19a0f50` | `0239` | `3983` | `$$$/AE/MenuID/0239/Track3DCameraMotion_3983` | Track Camera | Track Camera |
| 421 | `0x19a0f90` | `0239` | `3986` | `$$$/AE/MenuID/0239/WarpStabilizer_3986` | Warp Stabilizer VFX | Warp Stabilizer VFX |
| 422 | `0x19a0fd0` | `0239` | `2568` | `$$$/AE/MenuID/0239/Track2DMotion_2568` | Track Motion | Track Motion |
| 423 | `0x19a1008` | `0239` | `10311` | `$$$/AE/MenuID/0239/TrackMask_10311` | Track Mask | Track Mask |
| 424 | `0x19a1040` | `0239` | `3734` | `$$$/AE/MenuID/0239/OpenEffectControls_3734` | Open Effect Controls | Open Effect Controls |
| 425 | `0x19a1080` | `0239` | `3784` | `$$$/AE/MenuID/0239/OpenLayerWindow_3784` | Open Layer | Open Layer |
| 426 | `0x19a10c0` | `0239` | `2523` | `$$$/AE/MenuID/0239/OpenLayerSourceWindow_2523` | Open Layer Source | Open Layer Source |
| 427 | `0x19a1118` | `0240` | `2241` | `$$$/AE/MenuID/0240/KeyframeValue_2241` | Keyframe Value | Keyframe Value |
| 428 | `0x19a1150` | `0240` | `2240` | `$$$/AE/MenuID/0240/EditValue_2240` | Edit Value... | Edit Value... |
| 429 | `0x19a1180` | `0240` | `3999` | `$$$/AE/MenuID/0240/GoToKeyframeTime_3999` | Go To Keyframe Time | Go To Keyframe Time |
| 430 | `0x19a11c0` | `0240` | `2934` | `$$$/AE/MenuID/0240/SelectEqualKeyframes_2934` | Select Equal Keyframes | Select Equal Keyframes |
| 431 | `0x19a1210` | `0240` | `3072` | `$$$/AE/MenuID/0240/SelectPreviousKeyframes_3072` | Select Previous Keyframes | Select Previous Keyframes |
| 432 | `0x19a1260` | `0240` | `3073` | `$$$/AE/MenuID/0240/SelectFollowingKeyframes_3073` | Select Following Keyframes | Select Following Keyframes |
| 433 | `0x19a1338` | `0240` | `3153` | `$$$/AE/MenuID/0240/RoveAcrossTime_3153` | Rove Across Time | Rove Across Time |
| 434 | `0x19a13c8` | `0345` | `3991` | `$$$/AE/MenuID/0345/FeatherHold_3991` | Hold | Hold |
| 435 | `0x19a1560` | `0242` | `2283` | `$$$/AE/MenuID/0242/ImportRecentFootage_2283` | Import Recent Footage | Import Recent Footage |
| 436 | `0x19a15d8` | `0243` | `2131` | `$$$/AE/MenuID/0243/Preview_2131` | &Preview | Preview |
| 437 | `0x19a1880` | `0247` | `2` | `$$$/AE/MenuID/0247/NewProject_2` | New &Project | New Project |
| 438 | `0x19a18b0` | `0247` | `2139` | `$$$/AE/MenuID/0247/NewFolder_2139` | New &Folder | New Folder |
| 439 | `0x19a18e0` | `0247` | `3147` | `$$$/AE/MenuID/0247/AdobePhotoshopFile_3147` | Adobe P&hotoshop File... | Adobe Photoshop File... |
| 440 | `0x19a19a8` | `0248` | `2149` | `$$$/AE/MenuID/0248/RenderSettings_2149` | &Render Settings... | Render Settings... |
| 441 | `0x19a19e8` | `0248` | `2150` | `$$$/AE/MenuID/0248/OutputModule_2150` | Output &Module... | Output Module... |
| 442 | `0x19a1a60` | `0249` | `2167` | `$$$/AE/MenuID/0249/Normal_2167` | Normal | Normal |
| 443 | `0x19a1a88` | `0249` | `2168` | `$$$/AE/MenuID/0249/Dissolve_2168` | Dissolve | Dissolve |
| 444 | `0x19a1ab8` | `0249` | `2169` | `$$$/AE/MenuID/0249/DancingDissolve_2169` | Dancing Dissolve | Dancing Dissolve |
| 445 | `0x19a1af8` | `0249` | `2178` | `$$$/AE/MenuID/0249/Darken_2178` | Darken | Darken |
| 446 | `0x19a1b20` | `0249` | `2171` | `$$$/AE/MenuID/0249/Multiply_2171` | Multiply | Multiply |
| 447 | `0x19a1b50` | `0249` | `2201` | `$$$/AE/MenuID/0249/ColorBurn_2201` | Color Burn | Color Burn |
| 448 | `0x19a1b80` | `0249` | `2177` | `$$$/AE/MenuID/0249/ClassicColorBurn_2177` | Classic Color Burn | Classic Color Burn |
| 449 | `0x19a1bc0` | `0249` | `2203` | `$$$/AE/MenuID/0249/LinearBurn_2203` | Linear Burn | Linear Burn |
| 450 | `0x19a1bf0` | `0249` | `2209` | `$$$/AE/MenuID/0249/DarkerColor_2209` | Darker Color | Darker Color |
| 451 | `0x19a1c28` | `0249` | `2170` | `$$$/AE/MenuID/0249/Add_2170` | Add | Add |
| 452 | `0x19a1c48` | `0249` | `2179` | `$$$/AE/MenuID/0249/Lighten_2179` | Lighten | Lighten |
| 453 | `0x19a1c70` | `0249` | `2172` | `$$$/AE/MenuID/0249/Screen_2172` | Screen | Screen |
| 454 | `0x19a1c98` | `0249` | `2200` | `$$$/AE/MenuID/0249/ColorDodge_2200` | Color Dodge | Color Dodge |
| 455 | `0x19a1cc8` | `0249` | `2176` | `$$$/AE/MenuID/0249/ClassicColorDodge_2176` | Classic Color Dodge | Classic Color Dodge |
| 456 | `0x19a1d08` | `0249` | `2202` | `$$$/AE/MenuID/0249/LinearDodge_2202` | Linear Dodge | Linear Dodge |
| 457 | `0x19a1d40` | `0249` | `2208` | `$$$/AE/MenuID/0249/LighterColor_2208` | Lighter Color | Lighter Color |
| 458 | `0x19a1d78` | `0249` | `2173` | `$$$/AE/MenuID/0249/Overlay_2173` | Overlay | Overlay |
| 459 | `0x19a1da0` | `0249` | `2174` | `$$$/AE/MenuID/0249/SoftLight_2174` | Soft Light | Soft Light |
| 460 | `0x19a1dd0` | `0249` | `2175` | `$$$/AE/MenuID/0249/HardLight_2175` | Hard Light | Hard Light |
| 461 | `0x19a1e00` | `0249` | `2204` | `$$$/AE/MenuID/0249/LinearLight_2204` | Linear Light | Linear Light |
| 462 | `0x19a1e38` | `0249` | `2205` | `$$$/AE/MenuID/0249/VividLight_2205` | Vivid Light | Vivid Light |
| 463 | `0x19a1e68` | `0249` | `2206` | `$$$/AE/MenuID/0249/PinLight_2206` | Pin Light | Pin Light |
| 464 | `0x19a1e98` | `0249` | `2207` | `$$$/AE/MenuID/0249/HardMix_2207` | Hard Mix | Hard Mix |
| 465 | `0x19a1ec8` | `0249` | `2199` | `$$$/AE/MenuID/0249/Difference_2199` | Difference | Difference |
| 466 | `0x19a1ef8` | `0249` | `2180` | `$$$/AE/MenuID/0249/ClassicDifference_2180` | Classic Difference | Classic Difference |
| 467 | `0x19a1f38` | `0249` | `2181` | `$$$/AE/MenuID/0249/Exclusion_2181` | Exclusion | Exclusion |
| 468 | `0x19a1f68` | `0249` | `2210` | `$$$/AE/MenuID/0249/Subtract_2210` | Subtract | Subtract |
| 469 | `0x19a1f98` | `0249` | `2211` | `$$$/AE/MenuID/0249/Divide_2211` | Divide | Divide |
| 470 | `0x19a1fc0` | `0249` | `2182` | `$$$/AE/MenuID/0249/Hue_2182` | Hue | Hue |
| 471 | `0x19a1fe0` | `0249` | `2183` | `$$$/AE/MenuID/0249/Saturation_2183` | Saturation | Saturation |
| 472 | `0x19a2010` | `0249` | `2184` | `$$$/AE/MenuID/0249/Color_2184` | Color | Color |
| 473 | `0x19a2038` | `0249` | `2185` | `$$$/AE/MenuID/0249/Luminosity_2185` | Luminosity | Luminosity |
| 474 | `0x19a2068` | `0249` | `2186` | `$$$/AE/MenuID/0249/StencilAlpha_2186` | Stencil Alpha | Stencil Alpha |
| 475 | `0x19a20a0` | `0249` | `2187` | `$$$/AE/MenuID/0249/StencilLuma_2187` | Stencil Luma | Stencil Luma |
| 476 | `0x19a20d8` | `0249` | `2188` | `$$$/AE/MenuID/0249/SilhouetteAlpha_2188` | Silhouette Alpha | Silhouette Alpha |
| 477 | `0x19a2118` | `0249` | `2189` | `$$$/AE/MenuID/0249/SilhouetteLuma_2189` | Silhouette Luma | Silhouette Luma |
| 478 | `0x19a2150` | `0249` | `2198` | `$$$/AE/MenuID/0249/AlphaAdd_2198` | Alpha Add | Alpha Add |
| 479 | `0x19a2180` | `0249` | `2197` | `$$$/AE/MenuID/0249/LuminescentPremul_2197` | Luminescent Premul | Luminescent Premul |
| 480 | `0x19a21f0` | `0250` | `2191` | `$$$/AE/MenuID/0250/NoTrackMatte_2191` | No Track Matte | No Track Matte |
| 481 | `0x19a2228` | `0250` | `4229` | `$$$/AE/MenuID/0250/SetTypeAlphaMatte_4229` | Alpha Matte | Alpha Matte |
| 482 | `0x19a2260` | `0250` | `4230` | `$$$/AE/MenuID/0250/SetTypeAlphaInvertedMatte_4230` | Alpha Inverted Matte | Alpha Inverted Matte |
| 483 | `0x19a22a8` | `0250` | `4231` | `$$$/AE/MenuID/0250/SetTypeLumaMatte_4231` | Luma Matte | Luma Matte |
| 484 | `0x19a22e0` | `0250` | `4232` | `$$$/AE/MenuID/0250/SetTypeLumaInvertedMatte_4232` | Luma Inverted Matte | Luma Inverted Matte |
| 485 | `0x19a2328` | `0250` | `4233` | `$$$/AE/MenuID/0250/TrackMatteAbove_4233` | Matte with Layer Above | Matte with Layer Above |
| 486 | `0x19a2368` | `0250` | `4234` | `$$$/AE/MenuID/0250/TrackMatteBelow_4234` | Matte with Layer Below | Matte with Layer Below |
| 487 | `0x19a23e0` | `0250` | `2192` | `$$$/AE/MenuID/0250/AlphaMatte_2192` | Alpha Matte | Alpha Matte |
| 488 | `0x19a2410` | `0250` | `2193` | `$$$/AE/MenuID/0250/AlphaInvertedMatte_2193` | Alpha Inverted Matte | Alpha Inverted Matte |
| 489 | `0x19a2450` | `0250` | `2194` | `$$$/AE/MenuID/0250/LumaMatte_2194` | Luma Matte | Luma Matte |
| 490 | `0x19a2480` | `0250` | `2195` | `$$$/AE/MenuID/0250/LumaInvertedMatte_2195` | Luma Inverted Matte | Luma Inverted Matte |
| 491 | `0x19a24f8` | `0250` | `4235` | `$$$/AE/MenuID/0250/AlphaMatteBelow_4235` | Alpha Matte | Alpha Matte |
| 492 | `0x19a2530` | `0250` | `4236` | `$$$/AE/MenuID/0250/AlphaInvertedMatteBelow_4236` | Alpha Inverted Matte | Alpha Inverted Matte |
| 493 | `0x19a2578` | `0250` | `4237` | `$$$/AE/MenuID/0250/LumaMatteBelow_4237` | Luma Matte | Luma Matte |
| 494 | `0x19a25b0` | `0250` | `4238` | `$$$/AE/MenuID/0250/LumaInvertedMatteBelow_4238` | Luma Inverted Matte | Luma Inverted Matte |
| 495 | `0x19a2810` | `0013` | `4015` | `$$$/AE/MenuID/0013/EnableAutoStopwatch_4015` | Enable Auto-keyframe | Enable Auto-keyframe |
| 496 | `0x19a2928` | `0254` | `2436` | `$$$/AE/MenuID/0254/SelectLabelGroup_2436` | Select Label Group | Select Label Group |
| 497 | `0x19a2968` | `0254` | `2350` | `$$$/AE/MenuID/0254/None_2350` | None | None |
| 498 | `0x19a2d88` | `0360` | `4221` | `$$$/AE/MenuID/0360/OnSelectedLayers_4221` | On Selected Layers | On Selected Layers |
| 499 | `0x19a2dc8` | `0360` | `4222` | `$$$/AE/MenuID/0360/OnAllLayers_4222` | On All Layers | On All Layers |
| 500 | `0x19a37a0` | `0282` | `23` | `$$$/AE/MenuID/0282/SelectAll_23` | Select &All | Select All |
| 501 | `0x19a37d0` | `0282` | `21` | `$$$/AE/MenuID/0282/Clear_21` | Cl&ear | Clear |
| 502 | `0x19a37f8` | `0282` | `3016` | `$$$/AE/MenuID/0282/AnimateText_3016` | Animate Text | Animate Text |
| 503 | `0x19a3830` | `0282` | `3017` | `$$$/AE/MenuID/0282/AddTextSelector_3017` | Add Text Selector | Add Text Selector |
| 504 | `0x19a3870` | `0282` | `3058` | `$$$/AE/MenuID/0282/RemoveAllTextAnimators_3058` | Remove All Text Animators | Remove All Text Animators |
| 505 | `0x19a38c0` | `0282` | `2435` | `$$$/AE/MenuID/0282/ShowLayerControls_2435` | Show Layer Controls | Show Layer Controls |
| 506 | `0x19a3900` | `0282` | `3013` | `$$$/AE/MenuID/0282/ShowTextPanels_3013` | Show Text Panels | Show Text Panels |
| 507 | `0x19a4330` | `0296` | `3016` | `$$$/AE/MenuID/0296/AnimateText_3016` | Animate Text | Animate Text |
| 508 | `0x19a4368` | `0296` | `3017` | `$$$/AE/MenuID/0296/AddTextSelector_3017` | Add Text Selector | Add Text Selector |
| 509 | `0x19a43b0` | `0296` | `3058` | `$$$/AE/MenuID/0296/RemoveAllTextAnimators_3058` | Remove All Text Animators | Remove All Text Animators |
| 510 | `0x19a4400` | `0296` | `3064` | `$$$/AE/MenuID/0296/ConvertShape_3064` | Convert Shape | Convert Shape |
| 511 | `0x19a4438` | `0296` | `3065` | `$$$/AE/MenuID/0296/Horizontal_3065` | Horizontal | Horizontal |
| 512 | `0x19a4468` | `0296` | `3066` | `$$$/AE/MenuID/0296/Vertical_3066` | Vertical | Vertical |
| 513 | `0x19a4498` | `0296` | `3013` | `$$$/AE/MenuID/0296/ShowTextPanels_3013` | Show Text Panels | Show Text Panels |
| 514 | `0x19a5700` | `0333` | `2158` | `$$$/AE/MenuID/0333/DuplicatePreserveFile_2158` | Duplicate with File Name | Duplicate with File Name |
| 515 | `0x19a5748` | `0333` | `2154` | `$$$/AE/MenuID/0333/AddOutputModule_2154` | Add Output Module | Add Output Module |
| 516 | `0x19a5790` | `0333` | `3696` | `$$$/AE/MenuID/0333/RevealCompInPW_3696` | Reveal Composition in Project | Reveal Composition in Project |
| 517 | `0x19a5990` | `0702` | `3016` | `$$$/AE/MenuID/0702/Property_3016` | Property | Property |
| 518 | `0x19a59c0` | `0702` | `3017` | `$$$/AE/MenuID/0702/Selector_3017` | Selector | Selector |
| 519 | `0x19a5a20` | `0013` | `3075` | `$$$/AE/MenuID/0013/SaveAnimationPreset_3075` | &Save Animation Preset... | Save Animation Preset... |
| 520 | `0x19a5a70` | `0013` | `2450` | `$$$/AE/MenuID/0013/ApplyAnimationPreset_2450` | &Apply Animation Preset... | Apply Animation Preset... |
| 521 | `0x19a5ac0` | `0013` | `2451` | `$$$/AE/MenuID/0013/RecentAnimationPresets_2451` | R&ecent Animation Presets | Recent Animation Presets |
| 522 | `0x19a5b10` | `0013` | `3691` | `$$$/AE/MenuID/0013/BrowsePresets_3691` | Browse Presets... | Browse Presets... |
| 523 | `0x19a5b48` | `0013` | `2701` | `$$$/AE/MenuID/0013/SetKeyframe_2701` | Set Keyframe | Set Keyframe |
| 524 | `0x19a5b80` | `0013` | `2226` | `$$$/AE/MenuID/0013/ToggleHoldKeyframe_2226` | Toggle Hold Keyframe | Toggle Hold Keyframe |
| 525 | `0x19a5bc0` | `0013` | `2227` | `$$$/AE/MenuID/0013/KeyframeInterpolation_2227` | Keyframe Interpolation... | Keyframe Interpolation... |
| 526 | `0x19a5c08` | `0013` | `2228` | `$$$/AE/MenuID/0013/KeyframeVelocity_2228` | Keyframe Velocity... | Keyframe Velocity... |
| 527 | `0x19a5c48` | `0013` | `2159` | `$$$/AE/MenuID/0013/KeyframeAssistant_2159` | &Keyframe Assistant | Keyframe Assistant |
| 528 | `0x19a5c88` | `0013` | `3016` | `$$$/AE/MenuID/0013/AnimateText_3016` | Animate Text | Animate Text |
| 529 | `0x19a5cc0` | `0013` | `3017` | `$$$/AE/MenuID/0013/AddTextSelector_3017` | Add Text Selector | Add Text Selector |
| 530 | `0x19a5d00` | `0013` | `3058` | `$$$/AE/MenuID/0013/RemoveAllTextAnimators_3058` | Remove All Text Animators | Remove All Text Animators |
| 531 | `0x19a5d50` | `0013` | `2702` | `$$$/AE/MenuID/0013/AddExpression_2702` | Add Expression | Add Expression |
| 532 | `0x19a5d88` | `0013` | `3764` | `$$$/AE/MenuID/0013/SeparateDimensions_3764` | Separate Dimensions | Separate Dimensions |
| 533 | `0x19a5dc8` | `0013` | `3983` | `$$$/AE/MenuID/0013/Track3DCameraMotion_3983` | Track Camera | Track Camera |
| 534 | `0x19a5e08` | `0013` | `3986` | `$$$/AE/MenuID/0013/WarpStabilizer_3986` | Warp Stabilizer VFX | Warp Stabilizer VFX |
| 535 | `0x19a5e48` | `0013` | `2568` | `$$$/AE/MenuID/0013/TrackMotion_2568` | Track Motion | Track Motion |
| 536 | `0x19a5e80` | `0013` | `10311` | `$$$/AE/MenuID/0013/TrackMask_10311` | Track Mask | Track Mask |
| 537 | `0x19a5eb0` | `0013` | `2643` | `$$$/AE/MenuID/0013/TrackthisProperty_2643` | Track this Property | Track this Property |
| 538 | `0x19a5ef0` | `0013` | `2387` | `$$$/AE/MenuID/0013/RevealPropertiesWithKeyframes_2387` | Reveal Properties with Keyframes | Reveal Properties with Keyframes |
| 539 | `0x19a5f50` | `0013` | `4011` | `$$$/AE/MenuID/0013/RevealPropertiesWithAnimation_4011` | Reveal Properties with Animation | Reveal Properties with Animation |
| 540 | `0x19a5fb0` | `0013` | `2771` | `$$$/AE/MenuID/0013/RevealAllModifiedProperties_2771` | Reveal All Modified Properties | Reveal All Modified Properties |
| 541 | `0x19a6768` | `0002` | `6` | `$$$/AE/MenuID/0002/SaveAs_6` | Sa&ve As... | Save As... |
| 542 | `0x19a6790` | `0002` | `2166` | `$$$/AE/MenuID/0002/SaveaCopy_2166` | Save a Cop&y... | Save a Copy... |
| 543 | `0x19a67c8` | `0002` | `3785` | `$$$/AE/MenuID/0002/SaveAsXML_3785` | Save a Copy As XML... | Save a Copy As XML... |
| 544 | `0x19a6840` | `0344` | `3988` | `$$$/AE/MenuID/0344/Smooth_3988` | Smooth | Smooth |
| 545 | `0x19a6868` | `0344` | `3989` | `$$$/AE/MenuID/0344/Linear_3989` | Linear | Linear |
| 546 | `0x19b1430` | `0007` | `4227` | `$$$/AE/MenuID/0007/EffectManager_4227` | Manage Effects... | Manage Effects... |
| 547 | `0x19b2af0` | `0179` | `10504` | `$$$/AE/MenuID/0179/SyncPropertyToAudioBeats_10504` | Synchronize Property to Audio | Synchronize Property to Audio |
| 548 | `0x19b2b40` | `0128` | `10502` | `$$$/AE/MenuID/0128/GenerateLayerMarkersFromAudioBeats_10502` | Add Markers at Audio Beats | Add Markers at Audio Beats |
| 549 | `0x19b2ba0` | `0128` | `10503` | `$$$/AE/MenuID/0128/GenerateLayerMarkersFromAudioEvents_10503` | Add Markers at Audio Events | Add Markers at Audio Events |
| 550 | `0x1a05d90` | `0006` | `3973` | `$$$/AE/MenuID/0006/CreateFootageOutlines_3973` | Create Shapes from Vector Layer | Create Shapes from Vector Layer |
| 551 | `0x1a72b70` | `0002` | `2611` | `$$$/AE/MenuID/0002/NoShortcut/ProjectSettings_2611` | Project Settings... | Project Settings... |
| 552 | `0x1a72bc0` | `0002` | `2611` | `$$$/AE/MenuID/0002/NoShortcut/TeamProjectSettings_2611` | Team Project Settings... | Team Project Settings... |
| 553 | `0x1ab7430` | `0345` | `3992` | `$$$/AE/MenuID/0345/FeatherEditTension_3992` | Edit Tension...  (@0%) | Edit Tension...  (@0%) |
| 554 | `0x1ab7478` | `0345` | `3993` | `$$$/AE/MenuID/0345/FeatherEditExtent_3993` | Edit Radius...  (@0) | Edit Radius...  (@0) |
| 555 | `0x1ab74c0` | `0345` | `3993` | `$$$/AE/MenuID/0345/FeatherEditCornerAngle_3993` | Edit Corner Angle...  (@0%) | Edit Corner Angle...  (@0%) |

#### 2. Shared / Duplicate Numeric Command IDs Across Multiple Menu Paths (48 IDs)

| Command ID | Occurrences | Keys & Labels |
|---:|---:|---|
| `18` | 2 | `$$$/AE/MenuID/0003/Cut_18` = "Cut"; `$$$/AE/MenuID/0282/Cut_18` = "Cut" |
| `19` | 2 | `$$$/AE/MenuID/0003/Copy_19` = "Copy"; `$$$/AE/MenuID/0282/Copy_19` = "Copy" |
| `20` | 2 | `$$$/AE/MenuID/0003/Paste_20` = "Paste"; `$$$/AE/MenuID/0282/Paste_20` = "Paste" |
| `21` | 2 | `$$$/AE/MenuID/0003/Clear_21` = "Clear"; `$$$/AE/MenuID/0282/Clear_21` = "Clear" |
| `23` | 2 | `$$$/AE/MenuID/0003/SelectAll_23` = "Select All"; `$$$/AE/MenuID/0282/SelectAll_23` = "Select All" |
| `2007` | 2 | `$$$/AE/MenuID/0005/CompositionSettings_2007` = "Composition Settings..."; `$$$/AE/MenuID/0243/CompositionSettings_2007` = "Composition Settings..." |
| `2016` | 2 | `$$$/AE/MenuID/6000/MoveToTop_2016` = "Move To Top"; `$$$/AE/MenuID/0006/BringtoFront_2016` = "Bring to Front" |
| `2017` | 2 | `$$$/AE/MenuID/6000/MoveToBottom_2017` = "Move To Bottom"; `$$$/AE/MenuID/0006/SendtoBack_2017` = "Send to Back" |
| `2018` | 2 | `$$$/AE/MenuID/6000/MoveUp_2018` = "Move Up"; `$$$/AE/MenuID/0006/BringForward_2018` = "Bring Forward" |
| `2019` | 2 | `$$$/AE/MenuID/6000/MoveDown_2019` = "Move Down"; `$$$/AE/MenuID/0006/SendBackward_2019` = "Send Backward" |
| `2038` | 2 | `$$$/AE/MenuID/0164/Solid_2038` = "Solid..."; `$$$/AE/MenuID/0181/Solid_2038` = "Solid..." |
| `2049` | 3 | `$$$/AE/MenuID/0132/Custom_2049` = "Custom..."; `$$$/AE/MenuID/0137/Custom_2049` = "Custom..."; `$$$/AE/MenuID/0220/Custom_2049` = "Custom..." |
| `2080` | 2 | `$$$/AE/MenuID/0003/Duplicate_2080` = "Duplicate"; `$$$/AE/MenuID/0333/Duplicate_2080` = "Duplicate" |
| `2131` | 2 | `$$$/AE/MenuID/0005/Preview_2131` = "Preview"; `$$$/AE/MenuID/0243/Preview_2131` = "Preview" |
| `2154` | 3 | `$$$/AE/MenuID/0005/AddOutputModule_2154` = "Add Output Module"; `$$$/AE/MenuID/0127/AddOutputModule_2154` = "Add Output Module"; `$$$/AE/MenuID/0333/AddOutputModule_2154` = "Add Output Module" |
| `2158` | 2 | `$$$/AE/MenuID/0003/SplitLayer_2158` = "Split Layer"; `$$$/AE/MenuID/0333/DuplicatePreserveFile_2158` = "Duplicate with File Name" |
| `2279` | 2 | `$$$/AE/MenuID/0164/AdjustmentLayer_2279` = "Adjustment Layer"; `$$$/AE/MenuID/0181/AdjustmentLayer_2279` = "Adjustment Layer" |
| `2283` | 2 | `$$$/AE/MenuID/0002/ImportRecentFootage_2283` = "Import Recent Footage"; `$$$/AE/MenuID/0242/ImportRecentFootage_2283` = "Import Recent Footage" |
| `2435` | 2 | `$$$/AE/MenuID/0009/ShowLayerControls_2435` = "Show Layer Controls"; `$$$/AE/MenuID/0282/ShowLayerControls_2435` = "Show Layer Controls" |
| `2523` | 2 | `$$$/AE/MenuID/0006/OpenSourceWindow_2523` = "Open Layer Source"; `$$$/AE/MenuID/0239/OpenLayerSourceWindow_2523` = "Open Layer Source" |
| `2563` | 2 | `$$$/AE/MenuID/0164/Light_2563` = "Light..."; `$$$/AE/MenuID/0181/Light_2563` = "Light..." |
| `2564` | 2 | `$$$/AE/MenuID/0164/Camera_2564` = "Camera..."; `$$$/AE/MenuID/0181/Camera_2564` = "Camera..." |
| `2568` | 2 | `$$$/AE/MenuID/0239/Track2DMotion_2568` = "Track Motion"; `$$$/AE/MenuID/0013/TrackMotion_2568` = "Track Motion" |
| `2611` | 3 | `$$$/AE/MenuID/0002/ProjectSettings_2611` = "Project Settings..."; `$$$/AE/MenuID/0002/NoShortcut/ProjectSettings_2611` = "Project Settings..."; `$$$/AE/MenuID/0002/NoShortcut/TeamProjectSettings_2611` = "Team Project Settings..." |
| `2767` | 2 | `$$$/AE/MenuID/0164/NullObject_2767` = "Null Object"; `$$$/AE/MenuID/0181/NullObject_2767` = "Null Object" |
| `2776` | 2 | `$$$/AE/MenuID/0009/ViewOptions_2776` = "View Options..."; `$$$/AE/MenuID/0212/ViewOptions_2776` = "View Options..." |
| `2777` | 2 | `$$$/AE/MenuID/0002/CreateProxy_2777` = "Create Proxy"; `$$$/AE/MenuID/0238/CreateProxy_2777` = "Create Proxy" |
| `2836` | 2 | `$$$/AE/MenuID/0164/Text_2836` = "Text"; `$$$/AE/MenuID/0181/Text_2836` = "Text" |
| `3013` | 2 | `$$$/AE/MenuID/0282/ShowTextPanels_3013` = "Show Text Panels"; `$$$/AE/MenuID/0296/ShowTextPanels_3013` = "Show Text Panels" |
| `3016` | 5 | `$$$/AE/MenuID/0193/NewBrush_3016` = "New Brush..."; `$$$/AE/MenuID/0282/AnimateText_3016` = "Animate Text"; `$$$/AE/MenuID/0296/AnimateText_3016` = "Animate Text"; `$$$/AE/MenuID/0702/Property_3016` = "Property"; `$$$/AE/MenuID/0013/AnimateText_3016` = "Animate Text" |
| `3017` | 5 | `$$$/AE/MenuID/0193/RenameBrush_3017` = "Rename Brush..."; `$$$/AE/MenuID/0282/AddTextSelector_3017` = "Add Text Selector"; `$$$/AE/MenuID/0296/AddTextSelector_3017` = "Add Text Selector"; `$$$/AE/MenuID/0702/Selector_3017` = "Selector"; `$$$/AE/MenuID/0013/AddTextSelector_3017` = "Add Text Selector" |
| `3018` | 2 | `$$$/AE/MenuID/0019/Range_3018` = "Range"; `$$$/AE/MenuID/0193/DeleteBrush_3018` = "Delete Brush" |
| `3058` | 3 | `$$$/AE/MenuID/0282/RemoveAllTextAnimators_3058` = "Remove All Text Animators"; `$$$/AE/MenuID/0296/RemoveAllTextAnimators_3058` = "Remove All Text Animators"; `$$$/AE/MenuID/0013/RemoveAllTextAnimators_3058` = "Remove All Text Animators" |
| `3148` | 2 | `$$$/AE/MenuID/0164/AdobePhotoshopFile_3148` = "Adobe Photoshop File..."; `$$$/AE/MenuID/0181/AdobePhotoshopFile_3148` = "Adobe Photoshop File..." |
| `3696` | 2 | `$$$/AE/MenuID/0243/RevealCompositioninProject_3696` = "Reveal Composition in Project"; `$$$/AE/MenuID/0333/RevealCompInPW_3696` = "Reveal Composition in Project" |
| `3700` | 2 | `$$$/AE/MenuID/0009/NewViewer_3700` = "New Viewer"; `$$$/AE/MenuID/0164/NewViewer_3700` = "Viewer" |
| `3736` | 2 | `$$$/AE/MenuID/0164/ShapeLayer_3736` = "Shape Layer"; `$$$/AE/MenuID/0181/ShapeLayer_3736` = "Shape Layer" |
| `3745` | 2 | `$$$/AE/MenuID/0006/MaskandShapePath_3745` = "Mask and Shape Path"; `$$$/AE/MenuID/0239/MaskandShapePath_3745` = "Mask and Shape Path" |
| `3764` | 2 | `$$$/AE/MenuID/0179/SeparateDimensions_3764` = "Separate Dimensions"; `$$$/AE/MenuID/0013/SeparateDimensions_3764` = "Separate Dimensions" |
| `3784` | 2 | `$$$/AE/MenuID/0006/OpenLayer_3784` = "Open Layer"; `$$$/AE/MenuID/0239/OpenLayerWindow_3784` = "Open Layer" |
| `3973` | 2 | `$$$/AE/MenuID/0239/CreateFootageOutlines_3973` = "Create Shapes from Vector Layer"; `$$$/AE/MenuID/0006/CreateFootageOutlines_3973` = "Create Shapes from Vector Layer" |
| `3983` | 2 | `$$$/AE/MenuID/0239/Track3DCameraMotion_3983` = "Track Camera"; `$$$/AE/MenuID/0013/Track3DCameraMotion_3983` = "Track Camera" |
| `3986` | 2 | `$$$/AE/MenuID/0239/WarpStabilizer_3986` = "Warp Stabilizer VFX"; `$$$/AE/MenuID/0013/WarpStabilizer_3986` = "Warp Stabilizer VFX" |
| `3993` | 2 | `$$$/AE/MenuID/0345/FeatherEditExtent_3993` = "Edit Radius...  (@0)"; `$$$/AE/MenuID/0345/FeatherEditCornerAngle_3993` = "Edit Corner Angle...  (@0%)" |
| `3999` | 2 | `$$$/AE/MenuID/0128/GoToMarkerTime_3999` = "Go To Marker Time"; `$$$/AE/MenuID/0240/GoToKeyframeTime_3999` = "Go To Keyframe Time" |
| `4008` | 2 | `$$$/AE/MenuID/0164/Cinema4DFile_4008` = "Maxon Cinema 4D File..."; `$$$/AE/MenuID/0181/Cinema4DFile_4008` = "Maxon Cinema 4D File..." |
| `4049` | 2 | `$$$/AE/MenuID/0164/CAFillLayer_4049` = "Content-Aware Fill Layer..."; `$$$/AE/MenuID/0181/CAFillLayer_4049` = "Content-Aware Fill Layer..." |
| `10311` | 3 | `$$$/AE/MenuID/0349/TrackMask_10311` = "Track Mask"; `$$$/AE/MenuID/0239/TrackMask_10311` = "Track Mask"; `$$$/AE/MenuID/0013/TrackMask_10311` = "Track Mask" |

### 2.2 Grup Menu (228), Arsitektur Lokalisasi, Pintasan Keyboard & 687 Entri Non-Numerik

#### 1. Inventory of All 228 Menu Groups

| # | Group ID / Name | Title Entry (`Title/...` if present) | Total | Numeric | Non-Numeric |
|---:|---|---|---:|---:|---:|
| 1 | `0001` | — | 1 | 1 | 0 |
| 2 | `0002` | File="File" | 37 | 36 | 1 |
| 3 | `0003` | Edit="Edit" | 26 | 25 | 1 |
| 4 | `0005` | Composition="Composition" | 16 | 15 | 1 |
| 5 | `0006` | Layer="Layer" | 32 | 29 | 3 |
| 6 | `0007` | Effect="Effect" | 5 | 4 | 1 |
| 7 | `0008` | Window="Window" | 5 | 4 | 1 |
| 8 | `0009` | View="View" | 27 | 26 | 1 |
| 9 | `0011` | Help="Help" | 1 | 0 | 1 |
| 10 | `0013` | Animation="Animation" | 25 | 23 | 2 |
| 11 | `0015` | ProjectWing="Project Wing:" | 4 | 0 | 4 |
| 12 | `0016` | — | 1 | 0 | 1 |
| 13 | `0018` | — | 17 | 17 | 0 |
| 14 | `0019` | — | 3 | 3 | 0 |
| 15 | `0020` | FillColor="Fill Color" | 6 | 5 | 1 |
| 16 | `0021` | StrokeColor="Stroke Color" | 6 | 5 | 1 |
| 17 | `0022` | TabPopup="Tab Popup" | 1 | 0 | 1 |
| 18 | `0030` | — | 5 | 5 | 0 |
| 19 | `0033` | Beta="Beta" | 1 | 0 | 1 |
| 20 | `0034` | Beta/EnableFeature="Enable Feature" | 1 | 0 | 1 |
| 21 | `0127` | — | 1 | 1 | 0 |
| 22 | `0128` | — | 6 | 6 | 0 |
| 23 | `0130` | Mask="Mask" | 17 | 16 | 1 |
| 24 | `0131` | Quality="Quality" | 6 | 5 | 1 |
| 25 | `0132` | Resolution="Resolution" | 6 | 5 | 1 |
| 26 | `0133` | Quality="Quality:" | 7 | 0 | 7 |
| 27 | `0134` | Palettes="Palettes" | 1 | 0 | 1 |
| 28 | `0135` | Switches="Switches" | 15 | 14 | 1 |
| 29 | `0136` | Transform="Transform" | 16 | 15 | 1 |
| 30 | `0137` | Resolution="Resolution:" | 7 | 1 | 6 |
| 31 | `0138` | TimeSpan="Time Span:" | 3 | 0 | 3 |
| 32 | `0139` | FieldRender="Field Render:" | 4 | 0 | 4 |
| 33 | `0140` | Effects="Effects:" | 4 | 0 | 4 |
| 34 | `0141` | — | 5 | 0 | 5 |
| 35 | `0142` | — | 4 | 0 | 4 |
| 36 | `0143` | Audio="Audio:" | 4 | 0 | 4 |
| 37 | `0144` | — | 5 | 0 | 5 |
| 38 | `0146` | — | 4 | 0 | 4 |
| 39 | `0147` | SampleSize="Sample Size:" | 3 | 0 | 3 |
| 40 | `0148` | Format="Format:" | 1 | 0 | 1 |
| 41 | `0149` | Import="Import" | 4 | 3 | 1 |
| 42 | `0150` | SetProxy="Set Proxy" | 3 | 2 | 1 |
| 43 | `0151` | SaveFrameAs="Save Frame As" | 2 | 1 | 1 |
| 44 | `0152` | — | 4 | 4 | 0 |
| 45 | `0153` | — | 6 | 0 | 6 |
| 46 | `0154` | ProxyUse="Proxy Use:" | 5 | 0 | 5 |
| 47 | `0155` | MotionBlur="Motion Blur:" | 4 | 0 | 4 |
| 48 | `0156` | FrameBlending="Frame Blending:" | 4 | 0 | 4 |
| 49 | `0157` | — | 3 | 0 | 3 |
| 50 | `0158` | ColorDepth="Color Depth:" | 9 | 0 | 9 |
| 51 | `0159` | InterpretFootage="Interpret Footage" | 5 | 4 | 1 |
| 52 | `0160` | Preferences="Preferences" | 21 | 20 | 1 |
| 53 | `0161` | Select="Select" | 1 | 0 | 1 |
| 54 | `0162` | FrameBlending="Frame Blending" | 4 | 3 | 1 |
| 55 | `0163` | Preview="Preview" | 4 | 3 | 1 |
| 56 | `0164` | — | 11 | 11 | 0 |
| 57 | `0165` | CreateProxy="Create Proxy" | 3 | 2 | 1 |
| 58 | `0166` | TimeSpan="Time Span:" | 4 | 1 | 3 |
| 59 | `0167` | RenderSettings="RenderSettings" | 6 | 0 | 6 |
| 60 | `0168` | MaskShapePath="Mask and Shape Path" | 5 | 4 | 1 |
| 61 | `0170` | ReplaceFootage="Replace Footage" | 3 | 2 | 1 |
| 62 | `0171` | — | 3 | 0 | 3 |
| 63 | `0172` | — | 1 | 1 | 0 |
| 64 | `0173` | — | 1 | 1 | 0 |
| 65 | `0174` | PurgeSubmenu="Purge Submenu" | 9 | 8 | 1 |
| 66 | `0175` | MaskMode2="Mask Mode2" | 8 | 7 | 1 |
| 67 | `0176` | — | 20 | 0 | 20 |
| 68 | `0177` | — | 1 | 1 | 0 |
| 69 | `0178` | Export="Export" | 3 | 2 | 1 |
| 70 | `0179` | — | 12 | 12 | 0 |
| 71 | `0180` | Shuttersubmenu="Shutter submenu" | 6 | 5 | 1 |
| 72 | `0181` | NewLayersubmenu="New Layer submenu" | 17 | 10 | 7 |
| 73 | `0182` | — | 2 | 0 | 2 |
| 74 | `0183` | — | 3 | 3 | 0 |
| 75 | `0184` | — | 12 | 12 | 0 |
| 76 | `0185` | — | 3 | 0 | 3 |
| 77 | `0186` | LightType="Light Type:" | 5 | 0 | 5 |
| 78 | `0188` | — | 3 | 0 | 3 |
| 79 | `0189` | ShowWarning="Show Warning:" | 3 | 0 | 3 |
| 80 | `0191` | — | 10 | 10 | 0 |
| 81 | `0192` | — | 3 | 3 | 0 |
| 82 | `0193` | — | 3 | 3 | 0 |
| 83 | `0195` | RememberWorkspace="Remember Workspace" | 4 | 3 | 1 |
| 84 | `0196` | AdobeDynamicLink="Adobe Dynamic Link" | 3 | 2 | 1 |
| 85 | `0198` | — | 4 | 0 | 4 |
| 86 | `0199` | — | 1 | 0 | 1 |
| 87 | `0200` | KFC="KFC" | 5 | 0 | 5 |
| 88 | `0201` | LeftRightKFC="Left/Right KFC" | 7 | 0 | 7 |
| 89 | `0202` | RenderSettings="RenderSettings" | 6 | 0 | 6 |
| 90 | `0203` | OutputModules="OutputModules" | 6 | 0 | 6 |
| 91 | `0204` | Log="Log:" | 4 | 0 | 4 |
| 92 | `0205` | Channels="Channels:" | 4 | 0 | 4 |
| 93 | `0206` | — | 2 | 0 | 2 |
| 94 | `0207` | — | 12 | 1 | 11 |
| 95 | `0208` | — | 3 | 0 | 3 |
| 96 | `0209` | ResizeQuality="Resize Quality:" | 3 | 0 | 3 |
| 97 | `0210` | Depth="Depth:" | 17 | 0 | 17 |
| 98 | `0211` | Magnification="Magnification" | 11 | 0 | 11 |
| 99 | `0212` | CompControls="Comp Controls" | 13 | 1 | 12 |
| 100 | `0213` | LayerControls="Layer Controls" | 3 | 0 | 3 |
| 101 | `0214` | usedNtimes="(used N times)" | 1 | 0 | 1 |
| 102 | `0215` | TLOptions="TL Options" | 3 | 0 | 3 |
| 103 | `0216` | LayerControls="Layer Controls"; Switches="Switches" | 3 | 0 | 3 |
| 104 | `0217` | Embed="Embed:" | 4 | 0 | 4 |
| 105 | `0218` | TLTrackMattePopup="TL Track Matte Popup" | 2 | 0 | 2 |
| 106 | `0219` | MaskMotionBlur="Mask Motion Blur" | 4 | 3 | 1 |
| 107 | `0220` | — | 5 | 1 | 4 |
| 108 | `0221` | — | 11 | 0 | 11 |
| 109 | `0227` | — | 8 | 0 | 8 |
| 110 | `0228` | — | 2 | 0 | 2 |
| 111 | `0229` | — | 5 | 0 | 5 |
| 112 | `0230` | — | 8 | 0 | 8 |
| 113 | `0231` | TemporalInterpolation="Temporal Interpolation:" | 7 | 0 | 7 |
| 114 | `0232` | SpatialInterpolation="Spatial Interpolation:" | 6 | 0 | 6 |
| 115 | `0233` | Roving="Roving:" | 4 | 0 | 4 |
| 116 | `0234` | SaveFrameAs="Save Frame As" | 2 | 1 | 1 |
| 117 | `0235` | MovieDefault="Movie Default:" | 1 | 0 | 1 |
| 118 | `0236` | FrameDefault="Frame Default:" | 1 | 0 | 1 |
| 119 | `0237` | 32Pulldown="3:2 Pulldown:" | 7 | 0 | 7 |
| 120 | `0238` | 0="0"; SetProxy="Set Proxy"; InterpretFootage="Interpret Footage"; ReplaceFootage="Replace Footage" | 17 | 1 | 16 |
| 121 | `0239` | — | 41 | 20 | 21 |
| 122 | `0240` | — | 11 | 7 | 4 |
| 123 | `0242` | — | 6 | 1 | 5 |
| 124 | `0243` | — | 4 | 3 | 1 |
| 125 | `0244` | — | 3 | 0 | 3 |
| 126 | `0246` | TimePaletteWing="Time Palette Wing" | 4 | 0 | 4 |
| 127 | `0247` | NewSubmenu="New Submenu" | 5 | 3 | 2 |
| 128 | `0248` | TemplateSubmenu="Template Submenu" | 3 | 2 | 1 |
| 129 | `0249` | NewTransferMode="New Transfer Mode" | 39 | 38 | 1 |
| 130 | `0250` | TrackMatte="Track Matte" | 18 | 15 | 3 |
| 131 | `0251` | RAMPreview="RAM Preview:" | 1 | 0 | 1 |
| 132 | `0252` | — | 1 | 0 | 1 |
| 133 | `0253` | — | 10 | 0 | 10 |
| 134 | `0254` | Label="Label" | 3 | 2 | 1 |
| 135 | `0255` | — | 2 | 0 | 2 |
| 136 | `0261` | — | 1 | 0 | 1 |
| 137 | `0262` | — | 1 | 0 | 1 |
| 138 | `0263` | — | 3 | 0 | 3 |
| 139 | `0264` | NTSC=" NTSC:" | 3 | 0 | 3 |
| 140 | `0265` | AudioWing="Audio Wing" | 2 | 0 | 2 |
| 141 | `0266` | — | 8 | 0 | 8 |
| 142 | `0268` | — | 2 | 0 | 2 |
| 143 | `0269` | Stopprojecton="Stop project on:" | 3 | 0 | 3 |
| 144 | `0273` | RenderQueueWing="Render Queue Wing:" | 2 | 0 | 2 |
| 145 | `0274` | Depth="Depth:" | 4 | 0 | 4 |
| 146 | `0275` | — | 1 | 0 | 1 |
| 147 | `0276` | FootageControls="Footage Controls" | 3 | 0 | 3 |
| 148 | `0278` | — | 2 | 0 | 2 |
| 149 | `0279` | LightType="Light Type" | 1 | 0 | 1 |
| 150 | `0280` | OutputDevice="Output Device:" | 2 | 0 | 2 |
| 151 | `0281` | — | 3 | 0 | 3 |
| 152 | `0282` | — | 11 | 10 | 1 |
| 153 | `0283` | — | 8 | 0 | 8 |
| 154 | `0284` | OutputMode="Output Mode:" | 2 | 0 | 2 |
| 155 | `0285` | — | 1 | 0 | 1 |
| 156 | `0286` | — | 1 | 0 | 1 |
| 157 | `0287` | Effects="Effects" | 3 | 0 | 3 |
| 158 | `0288` | InfoPaletteWing="Info Palette Wing" | 9 | 0 | 9 |
| 159 | `0289` | PixelUnits="Pixel Units" | 4 | 0 | 4 |
| 160 | `0290` | Units=" Units:" | 4 | 0 | 4 |
| 161 | `0291` | Preset="Preset:" | 6 | 0 | 6 |
| 162 | `0292` | PostRenderAction="Post-Render Action:"; Import="Import"; SetProxy="Set Proxy" | 5 | 0 | 5 |
| 163 | `0293` | PostRenderAction="Post-Render Action:"; Import="Import"; SetProxy="Set Proxy" | 5 | 0 | 5 |
| 164 | `0294` | — | 3 | 0 | 3 |
| 165 | `0295` | — | 3 | 0 | 3 |
| 166 | `0296` | — | 9 | 7 | 2 |
| 167 | `0297` | Color="Color:" | 3 | 0 | 3 |
| 168 | `0302` | — | 3 | 0 | 3 |
| 169 | `0304` | FootageDimensions="Footage Dimensions:" | 3 | 0 | 3 |
| 170 | `0305` | LayerPipeline="Layer Pipeline:" | 5 | 0 | 5 |
| 171 | `0306` | — | 5 | 0 | 5 |
| 172 | `0307` | Import="Import" | 14 | 0 | 14 |
| 173 | `0308` | — | 1 | 0 | 1 |
| 174 | `0309` | — | 1 | 0 | 1 |
| 175 | `0310` | — | 1 | 0 | 1 |
| 176 | `0311` | — | 1 | 0 | 1 |
| 177 | `0312` | ImportKind="Import Kind:" | 3 | 0 | 3 |
| 178 | `0313` | — | 2 | 0 | 2 |
| 179 | `0314` | DiskCache="Disk Cache:" | 3 | 0 | 3 |
| 180 | `0315` | SoloSwitches="Solo Switches:" | 3 | 0 | 3 |
| 181 | `0316` | GuideLayers="Guide Layers:" | 3 | 0 | 3 |
| 182 | `0317` | — | 1 | 0 | 1 |
| 183 | `0318` | — | 1 | 0 | 1 |
| 184 | `0319` | — | 1 | 0 | 1 |
| 185 | `0320` | — | 1 | 0 | 1 |
| 186 | `0321` | VideoMonitorAspectRatio="Video Monitor Aspect Ratio:" | 5 | 0 | 5 |
| 187 | `0322` | VisibleGridGuides="Visible Grid  Guides:" | 5 | 0 | 5 |
| 188 | `0323` | — | 2 | 0 | 2 |
| 189 | `0324` | ColorDepth="Color Depth:" | 5 | 0 | 5 |
| 190 | `0325` | OutputQuality="Output Quality:" | 3 | 0 | 3 |
| 191 | `0326` | — | 2 | 0 | 2 |
| 192 | `0328` | — | 7 | 0 | 7 |
| 193 | `0332` | — | 1 | 0 | 1 |
| 194 | `0333` | — | 4 | 4 | 0 |
| 195 | `0334` | SaveAs="Save As" | 1 | 0 | 1 |
| 196 | `0344` | MaskMotionBlur="Mask Motion Blur" | 3 | 2 | 1 |
| 197 | `0345` | — | 5 | 4 | 1 |
| 198 | `0348` | Dependencies="Dependencies" | 5 | 1 | 4 |
| 199 | `0349` | — | 1 | 1 | 0 |
| 200 | `0357` | — | 4 | 4 | 0 |
| 201 | `0360` | Label="Select Keyframe Label Group" | 3 | 2 | 1 |
| 202 | `0365` | ParametricMeshType="Mesh Type" | 1 | 0 | 1 |
| 203 | `0700` | CollectSourceFiles="Collect Source Files:" | 6 | 0 | 6 |
| 204 | `0702` | AnimatorTLWMenu="Animator TLW Menu" | 3 | 2 | 1 |
| 205 | `0718` | ImportKind="Import Kind:" | 4 | 0 | 4 |
| 206 | `1280` | Layer="Layer" | 1 | 0 | 1 |
| 207 | `1281` | Language="Language" | 1 | 0 | 1 |
| 208 | `3000` | EffectPop="Effect_Pop" | 1 | 0 | 1 |
| 209 | `335` | — | 9 | 2 | 7 |
| 210 | `4000` | Format="Format" | 1 | 0 | 1 |
| 211 | `4001` | ImportAs="Import As" | 5 | 0 | 5 |
| 212 | `4268` | FileTypes="File Types" | 1 | 0 | 1 |
| 213 | `5000` | — | 4 | 0 | 4 |
| 214 | `5001` | — | 5 | 0 | 5 |
| 215 | `5002` | — | 2 | 0 | 2 |
| 216 | `5003` | Layer="Layer" | 1 | 0 | 1 |
| 217 | `5006` | — | 4 | 0 | 4 |
| 218 | `5007` | — | 3 | 0 | 3 |
| 219 | `5008` | — | 4 | 0 | 4 |
| 220 | `5020` | — | 2 | 0 | 2 |
| 221 | `6000` | — | 5 | 5 | 0 |
| 222 | `MacAppMenu_Hide_AE` | — | 1 | 0 | 1 |
| 223 | `MacAppMenu_Hide_Others` | — | 1 | 0 | 1 |
| 224 | `MacAppMenu_Quit` | — | 1 | 0 | 1 |
| 225 | `MacAppMenu_Services` | — | 1 | 0 | 1 |
| 226 | `MacAppMenu_Show_All` | — | 1 | 0 | 1 |
| 227 | `TaffyTime` | — | 4 | 4 | 0 |
| 228 | `Various` | — | 6 | 4 | 2 |

#### 2. Localization Architecture (`Dictionaries\` vs `AfterFXLib.dll`)

- **`en_US` (Active on this PC)**: Compiled directly into `Support Files\AfterFXLib.dll` (there is **no** `Dictionaries\en_US` folder).

- **Localized `.dat` Packs (`Support Files\Dictionaries\`)**: 9 locale directories, each containing `after_effects_<locale>.dat` with all **1,242** `$$$/AE/MenuID/...` keys (plus shared `mxf_file.bin` `782,924` B and `mxf_file_as11.bin` `806,564` B; `zh_CN` also includes `mimetype` and `META-INF\signatures.xml`).


| Locale | `.dat` Path | Size (bytes) | `$$$/AE/MenuID/` Count | Sample `0005/NewComposition_2000` |
|---|---|---:|---:|---|
| `de_DE` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\de_DE\after_effects_de_DE.dat` | 2,263,548 | 1242 | &Neue Komposition..." |
| `es_ES` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\es_ES\after_effects_es_ES.dat` | 2,294,445 | 1242 | N&ueva composición..." |
| `fr_FR` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\fr_FR\after_effects_fr_FR.dat` | 2,320,628 | 1242 | Nouvelle &composition..." |
| `it_IT` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\it_IT\after_effects_it_IT.dat` | 2,266,552 | 1242 | Nuova &composizione..." |
| `ja_JP` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\ja_JP\after_effects_ja_JP.dat` | 2,484,383 | 1242 | 新規コンポジション(&C)..." |
| `ko_KR` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\ko_KR\after_effects_ko_KR.dat` | 2,282,892 | 1242 | 새 컴포지션(&C)..." |
| `pt_BR` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\pt_BR\after_effects_pt_BR.dat` | 2,274,338 | 1242 | Nova &composição..." |
| `ru_RU` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\ru_RU\after_effects_ru_RU.dat` | 2,986,264 | 1242 | Новая &композиция..." |
| `zh_CN` | `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Dictionaries\zh_CN\after_effects_zh_CN.dat` | 2,042,344 | 1242 | 新建合成(&C)..." |

#### 3. Keyboard Shortcuts (`After Effects Default.txt`) & `Scripting.aex` Command API

- **File**: `C:\Users\Carlos\AppData\Roaming\Adobe\After Effects\24.6\aeks\After Effects Default.txt` (934 lines, `"major_version" = "107"`)

- **Sections**: 33 sections (including `** header **` and 19 command/context sections):


| Section | Entries |
|---|---:|
| `** header **` | 1 |
| `AE_TopLevelWindow` | 5 |
| `CCompCloneCmd` | 5 |
| `CCompCmd` | 21 |
| `CCompCompCmd` | 104 |
| `CCompMarkerCmd` | 20 |
| `CCompPaintCmd` | 24 |
| `CCompTime` | 20 |
| `CDirItemTabPanelTime` | 8 |
| `CDirTabPanel` | 3 |
| `CEggApp` | 17 |
| `CEggAppTool` | 26 |
| `CItem` | 30 |
| `COutline` | 2 |
| `CPanoECOutline` | 16 |
| `CPanoProjFootage` | 6 |
| `CPanoProjItem` | 11 |
| `CPanoProjLayer` | 9 |
| `CPanoProjLayerPano` | 20 |
| `CPanoProjLayerPanoMask` | 3 |
| `CPanoRender` | 1 |
| `CSwitchboard` | 177 |
| `CSwitchboardModal` | 7 |
| `CTopic` | 4 |
| `CameraToolUI` | 2 |
| `FloPano` | 6 |
| `MacSysShortcutsAlt` | 3 |
| `MacSysShortcutsStd` | 3 |
| `POutlinePano` | 13 |
| `RQOutlinePano` | 8 |
| `TLOutlinePano` | 11 |
| `TextLayerUI` | 60 |
| `Tracker` | 18 |

##### `Scripting.aex` Command Resolution & Execution Mechanics

- **`app.findMenuCommandId(str)`** (`Scripting.aex @ 0xb77390`): Resolves a menu label string against the **live localized** menu tree via `CBartenderPlus::FindMenuCommandId` (`AfterFXLib.dll`: `?FindMenuCommandId@CBartenderPlus@@UEAAHAEBV?$basic_string@D...` and `?FindMenuCommandId@CBartenderPlus@@UEAAKAEBV?$basic_string@E...`; helper `ae_menu_utils::GetMenuCommandString`). Because `Dictionaries\<locale>\after_effects_<locale>.dat` replaces all 1,242 `$$$/AE/MenuID/...` labels when running in non-English AE UI locales, **`app.findMenuCommandId("New Composition...")` is locale-dependent** (e.g., `"新規コンポジション..."` in `ja_JP`) and mnemonic `&` characters are stripped in UI display labels.

- **`app.executeCommand(id)`** (`Scripting.aex @ 0xb773b8`): Dispatches directly by **numeric Command ID** using `BEE_DoCommand` (`Scripting.aex @ 0xed81f1` -> `AfterFXLib.dll`: `CEggApp::DoCommand` / `CSwitchboard::DoCommandHilite` / `BEE_DoCommand`). **Numeric Command IDs are locale-independent and stable across UI languages**, making `app.executeCommand(<numeric_id>)` (or `findMenuCommandId` only as an `en_US` fallback) the safe pattern for MCP automation.


#### 4. Related Menu String Prefixes (`$$$/AE/Menu/...` & `$$$/AE/MenuItem/...`)

| Prefix | Key | `en_US` Value |
|---|---|---|
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Front` | Front |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Bevel` | Bevel |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Extrude` | Side |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Back` | Back |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Color` | Color |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Ambient` | Ambient |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Diffuse` | Diffuse |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Specular` | Specular Intensity |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Shininess` | Specular Shininess |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Metal` | Metal |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Reflection` | Reflection Intensity |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Glossiness` | Reflection Sharpness |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Fresnel` | Reflection Rolloff |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Transparency` | Transparency |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/TransparencyRoll` | Transparency Rolloff |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/IOR` | Index of Refraction |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Color/RGB` | RGB |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Color/Hue` | Hue |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Color/Saturation` | Saturation |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Color/Brightness` | Brightness |
| `$$$/AE/Menu` | `$$$/AE/Menu/Animate/Face/Material/Color/Opacity` | Opacity |
| `$$$/AE/MenuItem` | `$$$/AE/MenuItem/EditLabelColors` | Edit Label Colors... |
| `$$$/AE/MenuItem` | `$$$/AE/MenuItem/SceneEditDetection` | Scene Edit Detection... |

#### 5. Complete Table of All 687 Non-Numeric `$$$/AE/MenuID/...` Entries

| # | Offset | Group | Full `$$$/AE/MenuID/...` Key | Raw `en_US` Value |
|---:|---|---|---|---|
| 1 | `0x19963a8` | `MacAppMenu_Services` | `$$$/AE/MenuID/MacAppMenu_Services` | Services |
| 2 | `0x19963d8` | `MacAppMenu_Hide_AE` | `$$$/AE/MenuID/MacAppMenu_Hide_AE` | Hide After Effects |
| 3 | `0x1996410` | `MacAppMenu_Hide_Others` | `$$$/AE/MenuID/MacAppMenu_Hide_Others` | Hide Others |
| 4 | `0x1996448` | `MacAppMenu_Show_All` | `$$$/AE/MenuID/MacAppMenu_Show_All` | Show All |
| 5 | `0x1996478` | `MacAppMenu_Quit` | `$$$/AE/MenuID/MacAppMenu_Quit` | Quit After Effects |
| 6 | `0x19964b0` | `0002` | `$$$/AE/MenuID/0002/Title/File` | &File |
| 7 | `0x19968e0` | `0348` | `$$$/AE/MenuID/0348/Title/Dependencies` | Dependencies |
| 8 | `0x1996aa0` | `Various` | `$$$/AE/MenuID/Various/RevealInFileSystem` | Reveal in Finder{{*MSWindows*}}Reveal in Explorer |
| 9 | `0x1996b98` | `0003` | `$$$/AE/MenuID/0003/Title/Edit` | &Edit |
| 10 | `0x1997100` | `0016` | `$$$/AE/MenuID/0016/EmptyDoNotTranslate` | Empty (Do Not Translate) |
| 11 | `0x1997140` | `0005` | `$$$/AE/MenuID/0005/Title/Composition` | &Composition |
| 12 | `0x19974a0` | `Various` | `$$$/AE/MenuID/Various/OpenCompForCapsuleAuthoring` | Open in Essential Graphics |
| 13 | `0x19975d8` | `0006` | `$$$/AE/MenuID/0006/Title/Layer` | &Layer |
| 14 | `0x19978c8` | `0239` | `$$$/AE/MenuID/0239/LayerMarkers` | Markers |
| 15 | `0x1997ad8` | `0006` | `$$$/AE/MenuID/0006/Camera` | Camera |
| 16 | `0x1997b00` | `0006` | `$$$/AE/MenuID/0006/Light` | Light |
| 17 | `0x1997b88` | `0007` | `$$$/AE/MenuID/0007/Title/Effect` | Effec&t |
| 18 | `0x1997c48` | `0008` | `$$$/AE/MenuID/0008/Title/Window` | Window |
| 19 | `0x1997d68` | `0009` | `$$$/AE/MenuID/0009/Title/View` | &View |
| 20 | `0x1998480` | `0022` | `$$$/AE/MenuID/0022/Title/TabPopup` | Tab Popup |
| 21 | `0x19984b0` | `0011` | `$$$/AE/MenuID/0011/Title/Help` | &Help |
| 22 | `0x19984d8` | `0033` | `$$$/AE/MenuID/0033/Title/Beta` | Beta |
| 23 | `0x1998500` | `0034` | `$$$/AE/MenuID/0034/Title/Beta/EnableFeature` | Enable Feature |
| 24 | `0x1998540` | `0015` | `$$$/AE/MenuID/0015/Title/ProjectWing` | Project Wing: |
| 25 | `0x1998578` | `0015` | `$$$/AE/MenuID/0015/Columns` | Columns |
| 26 | `0x19985a0` | `0015` | `$$$/AE/MenuID/0015/ProjectSettings` | Project Settings... |
| 27 | `0x19985e0` | `0015` | `$$$/AE/MenuID/0015/ThumbnailTransparencyGrid` | Thumbnail Transparency Grid |
| 28 | `0x1998a68` | `0020` | `$$$/AE/MenuID/0020/Title/FillColor` | Fill Color |
| 29 | `0x1998b60` | `0021` | `$$$/AE/MenuID/0021/Title/StrokeColor` | Stroke Color |
| 30 | `0x1998da8` | `0239` | `$$$/AE/MenuID/0239/AlignVideoToData` | Align Video to Data |
| 31 | `0x1999020` | `0130` | `$$$/AE/MenuID/0130/Title/Mask` | Mask |
| 32 | `0x1999380` | `0168` | `$$$/AE/MenuID/0168/Title/MaskShapePath` | Mask and Shape Path |
| 33 | `0x1999548` | `0131` | `$$$/AE/MenuID/0131/Title/Quality` | Quality |
| 34 | `0x1999658` | `0132` | `$$$/AE/MenuID/0132/Title/Resolution` | Resolution |
| 35 | `0x1999758` | `0133` | `$$$/AE/MenuID/0133/Title/Quality` | Quality: |
| 36 | `0x1999788` | `0133` | `$$$/AE/MenuID/0133/CurrentSettings` | Current Settings |
| 37 | `0x19997c0` | `0133` | `$$$/AE/MenuID/0133/Best` | Best |
| 38 | `0x19997e0` | `0133` | `$$$/AE/MenuID/0133/Draft` | Draft |
| 39 | `0x1999800` | `0133` | `$$$/AE/MenuID/0133/Wireframe` | Wireframe |
| 40 | `0x1999828` | `0133` | `$$$/AE/MenuID/0133/Bilinear` | Bilinear |
| 41 | `0x1999850` | `0133` | `$$$/AE/MenuID/0133/Bicubic` | Bicubic |
| 42 | `0x1999878` | `0134` | `$$$/AE/MenuID/0134/Title/Palettes` | Palettes |
| 43 | `0x19998a8` | `0135` | `$$$/AE/MenuID/0135/Title/Switches` | Switches |
| 44 | `0x1999b98` | `0136` | `$$$/AE/MenuID/0136/Title/Transform` | Transform |
| 45 | `0x1999ee8` | `0137` | `$$$/AE/MenuID/0137/Title/Resolution` | Resolution: |
| 46 | `0x1999f18` | `0137` | `$$$/AE/MenuID/0137/CurrentSettings` | Current Settings |
| 47 | `0x1999f50` | `0137` | `$$$/AE/MenuID/0137/Full` | Full |
| 48 | `0x1999f70` | `0137` | `$$$/AE/MenuID/0137/Half` | Half |
| 49 | `0x1999f90` | `0137` | `$$$/AE/MenuID/0137/Third` | Third |
| 50 | `0x1999fb0` | `0137` | `$$$/AE/MenuID/0137/Quarter` | Quarter |
| 51 | `0x199a008` | `0138` | `$$$/AE/MenuID/0138/Title/TimeSpan` | Time Span: |
| 52 | `0x199a038` | `0138` | `$$$/AE/MenuID/0138/EntireComposition` | Entire Composition |
| 53 | `0x199a070` | `0138` | `$$$/AE/MenuID/0138/WorkAreaOnly` | Work Area Only |
| 54 | `0x199a0a0` | `0139` | `$$$/AE/MenuID/0139/Title/FieldRender` | Field Render: |
| 55 | `0x199a0d8` | `0139` | `$$$/AE/MenuID/0139/Off` | Off |
| 56 | `0x199a0f8` | `0139` | `$$$/AE/MenuID/0139/UpperFieldFirst` | Upper Field First |
| 57 | `0x199a130` | `0139` | `$$$/AE/MenuID/0139/LowerFieldFirst` | Lower Field First |
| 58 | `0x199a168` | `0140` | `$$$/AE/MenuID/0140/Title/Effects` | Effects: |
| 59 | `0x199a198` | `0140` | `$$$/AE/MenuID/0140/CurrentSettings` | Current Settings |
| 60 | `0x199a1d0` | `0140` | `$$$/AE/MenuID/0140/AllOn` | All On |
| 61 | `0x199a1f0` | `0140` | `$$$/AE/MenuID/0140/AllOff` | All Off |
| 62 | `0x199a230` | `0141` | `$$$/AE/MenuID/0141/pixels` | pixels |
| 63 | `0x199a258` | `0141` | `$$$/AE/MenuID/0141/inches` | inches |
| 64 | `0x199a280` | `0141` | `$$$/AE/MenuID/0141/millimeters` | millimeters |
| 65 | `0x199a2b0` | `0141` | `$$$/AE/MenuID/0141/ofsource` | % of source |
| 66 | `0x199a2d8` | `0141` | `$$$/AE/MenuID/0141/ofcomposition` | % of composition |
| 67 | `0x199a328` | `0142` | `$$$/AE/MenuID/0142/pixels` | pixels |
| 68 | `0x199a350` | `0142` | `$$$/AE/MenuID/0142/inches` | inches |
| 69 | `0x199a378` | `0142` | `$$$/AE/MenuID/0142/millimeters` | millimeters |
| 70 | `0x199a3a8` | `0142` | `$$$/AE/MenuID/0142/ofsource` | % of source |
| 71 | `0x199a3d0` | `0143` | `$$$/AE/MenuID/0143/Title/Audio` | Audio: |
| 72 | `0x199a3f8` | `0143` | `$$$/AE/MenuID/0143/None` | None |
| 73 | `0x199a418` | `0143` | `$$$/AE/MenuID/0143/Mono` | Mono |
| 74 | `0x199a438` | `0143` | `$$$/AE/MenuID/0143/Stereo` | Stereo |
| 75 | `0x199a478` | `0144` | `$$$/AE/MenuID/0144/22050kHz` | 22.050 kHz |
| 76 | `0x199a4a0` | `0144` | `$$$/AE/MenuID/0144/32000kHz` | 32.000 kHz |
| 77 | `0x199a4c8` | `0144` | `$$$/AE/MenuID/0144/44100kHz` | 44.100 kHz |
| 78 | `0x199a4f0` | `0144` | `$$$/AE/MenuID/0144/48000kHz` | 48.000 kHz |
| 79 | `0x199a518` | `0144` | `$$$/AE/MenuID/0144/96000kHz` | 96.000 kHz |
| 80 | `0x199a560` | `0146` | `$$$/AE/MenuID/0146/pixels` | pixels |
| 81 | `0x199a588` | `0146` | `$$$/AE/MenuID/0146/inches` | inches |
| 82 | `0x199a5b0` | `0146` | `$$$/AE/MenuID/0146/millimeters` | millimeters |
| 83 | `0x199a5e0` | `0146` | `$$$/AE/MenuID/0146/ofcomposition` | % of composition |
| 84 | `0x199a618` | `0147` | `$$$/AE/MenuID/0147/Title/SampleSize` | Sample Size: |
| 85 | `0x199a650` | `0147` | `$$$/AE/MenuID/0147/8bit` | 8 bit |
| 86 | `0x199a670` | `0147` | `$$$/AE/MenuID/0147/16bit` | 16 bit |
| 87 | `0x199a690` | `0148` | `$$$/AE/MenuID/0148/Title/Format` | Format: |
| 88 | `0x199a6b8` | `0149` | `$$$/AE/MenuID/0149/Title/Import` | Import |
| 89 | `0x199a780` | `0150` | `$$$/AE/MenuID/0150/Title/SetProxy` | Set Proxy |
| 90 | `0x199a800` | `0151` | `$$$/AE/MenuID/0151/Title/SaveFrameAs` | Save Frame As |
| 91 | `0x199a998` | `0153` | `$$$/AE/MenuID/0153/AskUser` | Ask User |
| 92 | `0x199a9c0` | `0153` | `$$$/AE/MenuID/0153/Guess` | Guess |
| 93 | `0x199a9e0` | `0153` | `$$$/AE/MenuID/0153/IgnoreAlpha` | Ignore Alpha |
| 94 | `0x199aa10` | `0153` | `$$$/AE/MenuID/0153/StraightUnmatted` | Straight (Unmatted) |
| 95 | `0x199aa50` | `0153` | `$$$/AE/MenuID/0153/PremultipliedMattedWithBlack` | Premultiplied (Matted With Black) |
| 96 | `0x199aab0` | `0153` | `$$$/AE/MenuID/0153/PremultipliedMattedWithWhite` | Premultiplied (Matted With White) |
| 97 | `0x199ab08` | `0154` | `$$$/AE/MenuID/0154/Title/ProxyUse` | Proxy Use: |
| 98 | `0x199ab38` | `0154` | `$$$/AE/MenuID/0154/CurrentSettings` | Current Settings |
| 99 | `0x199ab70` | `0154` | `$$$/AE/MenuID/0154/UseAllProxies` | Use All Proxies |
| 100 | `0x199aba8` | `0154` | `$$$/AE/MenuID/0154/UseCompProxiesOnly` | Use Comp Proxies Only |
| 101 | `0x199abe8` | `0154` | `$$$/AE/MenuID/0154/UseNoProxies` | Use No Proxies |
| 102 | `0x199ac18` | `0155` | `$$$/AE/MenuID/0155/Title/MotionBlur` | Motion Blur: |
| 103 | `0x199ac50` | `0155` | `$$$/AE/MenuID/0155/CurrentSettings` | Current Settings |
| 104 | `0x199ac88` | `0155` | `$$$/AE/MenuID/0155/OnForCheckedLayers` | On For Checked Layers |
| 105 | `0x199acc8` | `0155` | `$$$/AE/MenuID/0155/OffForAllLayers` | Off For All Layers |
| 106 | `0x199ad00` | `0156` | `$$$/AE/MenuID/0156/Title/FrameBlending` | Frame Blending: |
| 107 | `0x199ad38` | `0156` | `$$$/AE/MenuID/0156/CurrentSettings` | Current Settings |
| 108 | `0x199ad70` | `0156` | `$$$/AE/MenuID/0156/OnForCheckedLayers` | On For Checked Layers |
| 109 | `0x199adb0` | `0156` | `$$$/AE/MenuID/0156/OffForAllLayers` | Off For All Layers |
| 110 | `0x199adf8` | `0157` | `$$$/AE/MenuID/0157/Off` | Off |
| 111 | `0x199ae18` | `0157` | `$$$/AE/MenuID/0157/UpperFieldFirst` | Upper Field First |
| 112 | `0x199ae50` | `0157` | `$$$/AE/MenuID/0157/LowerFieldFirst` | Lower Field First |
| 113 | `0x199ae88` | `0158` | `$$$/AE/MenuID/0158/Title/ColorDepth` | Color Depth: |
| 114 | `0x199aec0` | `0158` | `$$$/AE/MenuID/0158/BlackWhite` | Black & White |
| 115 | `0x199aef0` | `0158` | `$$$/AE/MenuID/0158/4Colors` | 4 Colors |
| 116 | `0x199af18` | `0158` | `$$$/AE/MenuID/0158/16Colors` | 16 Colors |
| 117 | `0x199af40` | `0158` | `$$$/AE/MenuID/0158/256Colors` | 256 Colors |
| 118 | `0x199af68` | `0158` | `$$$/AE/MenuID/0158/256Grays` | 256 Grays |
| 119 | `0x199af90` | `0158` | `$$$/AE/MenuID/0158/ThousandsofColors` | Thousands of Colors |
| 120 | `0x199afd0` | `0158` | `$$$/AE/MenuID/0158/MillionsofColors` | Millions of Colors |
| 121 | `0x199b008` | `0158` | `$$$/AE/MenuID/0158/MillionsofColorsPlus` | Millions of Colors+ |
| 122 | `0x199b048` | `0159` | `$$$/AE/MenuID/0159/Title/InterpretFootage` | Interpret Footage |
| 123 | `0x199b178` | `0160` | `$$$/AE/MenuID/0160/Title/Preferences` | &Preferences |
| 124 | `0x199b608` | `0161` | `$$$/AE/MenuID/0161/Title/Select` | &Select |
| 125 | `0x199b630` | `0162` | `$$$/AE/MenuID/0162/Title/FrameBlending` | Frame Blending |
| 126 | `0x199b6f0` | `0163` | `$$$/AE/MenuID/0163/Title/Preview` | Preview |
| 127 | `0x199ba28` | `0165` | `$$$/AE/MenuID/0165/Title/CreateProxy` | Create Proxy |
| 128 | `0x199bbc0` | `0348` | `$$$/AE/MenuID/0348/FindMissingEffects` | Find Missing Effects |
| 129 | `0x199bc00` | `0348` | `$$$/AE/MenuID/0348/FindMissingFonts` | Find Missing Fonts |
| 130 | `0x199bc38` | `0348` | `$$$/AE/MenuID/0348/FindMissingFootage` | Find Missing Footage |
| 131 | `0x199bc78` | `0166` | `$$$/AE/MenuID/0166/Title/TimeSpan` | Time Span: |
| 132 | `0x199bca8` | `0166` | `$$$/AE/MenuID/0166/LengthofComp` | Length of Comp |
| 133 | `0x199bcd8` | `0166` | `$$$/AE/MenuID/0166/WorkAreaOnly` | Work Area Only |
| 134 | `0x199bd38` | `0167` | `$$$/AE/MenuID/0167/Title/RenderSettings` | RenderSettings |
| 135 | `0x199bd70` | `0167` | `$$$/AE/MenuID/0167/DefaultSettings` | Default Settings |
| 136 | `0x199bda8` | `0167` | `$$$/AE/MenuID/0167/Settings1` | Settings 1 |
| 137 | `0x199bdd0` | `0167` | `$$$/AE/MenuID/0167/Settings2` | Settings 2 |
| 138 | `0x199bdf8` | `0167` | `$$$/AE/MenuID/0167/Settings3` | Settings 3 |
| 139 | `0x199be20` | `0167` | `$$$/AE/MenuID/0167/Custom` | Custom... |
| 140 | `0x199be60` | `335` | `$$$/AE/MenuID/335/Camera` | Camera |
| 141 | `0x199bed0` | `335` | `$$$/AE/MenuID/335/CreateStereo3DRig` | Create Stereo 3D Rig |
| 142 | `0x199bf10` | `335` | `$$$/AE/MenuID/335/CreateOrbitNode` | Create Orbit Null |
| 143 | `0x199bf50` | `335` | `$$$/AE/MenuID/335/CreateCamerasFrom3DModel` | Create Cameras from 3D Model |
| 144 | `0x199bfa0` | `335` | `$$$/AE/MenuID/335/LinkFocusDistanceToPointofInterest` | Link Focus Distance to Point of Interest |
| 145 | `0x199c000` | `335` | `$$$/AE/MenuID/335/LinkFocusDistanceToLayer` | Link Focus Distance to Layer |
| 146 | `0x199c050` | `335` | `$$$/AE/MenuID/335/SetFocusDistanceToLayer` | Set Focus Distance to Layer |
| 147 | `0x199c0d0` | `5020` | `$$$/AE/MenuID/5020/Light` | Light |
| 148 | `0x199c0f0` | `5020` | `$$$/AE/MenuID/5020/CreateLightsFrom3DModel` | Create Lights from 3D Model |
| 149 | `0x199c138` | `0170` | `$$$/AE/MenuID/0170/Title/ReplaceFootage` | Replace Footage |
| 150 | `0x199c1f0` | `0171` | `$$$/AE/MenuID/0171/LiftWorkArea` | Lift Work Area |
| 151 | `0x199c220` | `0171` | `$$$/AE/MenuID/0171/ExtractWorkArea` | Extract Work Area |
| 152 | `0x199c258` | `0171` | `$$$/AE/MenuID/0171/TrimComptoWorkArea` | Trim Comp to Work Area |
| 153 | `0x199c348` | `0174` | `$$$/AE/MenuID/0174/Title/PurgeSubmenu` | Purge Submenu |
| 154 | `0x199c520` | `0175` | `$$$/AE/MenuID/0175/Title/MaskMode2` | Mask Mode2 |
| 155 | `0x199c690` | `0176` | `$$$/AE/MenuID/0176/NewMask` | New Mask |
| 156 | `0x199c6b8` | `0176` | `$$$/AE/MenuID/0176/MaskShape` | Mask Shape... |
| 157 | `0x199c6e8` | `0176` | `$$$/AE/MenuID/0176/MaskFeather` | Mask Feather... |
| 158 | `0x199c718` | `0176` | `$$$/AE/MenuID/0176/MaskOpacity` | Mask Opacity... |
| 159 | `0x199c748` | `0176` | `$$$/AE/MenuID/0176/MaskExpansion` | Mask Expansion... |
| 160 | `0x199c780` | `0176` | `$$$/AE/MenuID/0176/ResetMask` | Reset Mask |
| 161 | `0x199c7a8` | `0176` | `$$$/AE/MenuID/0176/RemoveMask` | Remove Mask |
| 162 | `0x199c7d8` | `0176` | `$$$/AE/MenuID/0176/RemoveAllMasks` | Remove All Masks |
| 163 | `0x199c810` | `0176` | `$$$/AE/MenuID/0176/Mode` | Mode |
| 164 | `0x199c830` | `0176` | `$$$/AE/MenuID/0176/RotoBezier` | RotoBezier |
| 165 | `0x199c860` | `0176` | `$$$/AE/MenuID/0176/Inverted` | Inverted |
| 166 | `0x199c888` | `0176` | `$$$/AE/MenuID/0176/Closed` | Closed |
| 167 | `0x199c8b0` | `0176` | `$$$/AE/MenuID/0176/SetFirstVertex` | Set First Vertex |
| 168 | `0x199c8e8` | `0176` | `$$$/AE/MenuID/0176/Locked` | Locked |
| 169 | `0x199c910` | `0176` | `$$$/AE/MenuID/0176/MotionBlur` | Motion Blur |
| 170 | `0x199c940` | `0176` | `$$$/AE/MenuID/0176/FeatherFalloff` | Feather Falloff |
| 171 | `0x199c978` | `0176` | `$$$/AE/MenuID/0176/UnlockAllMasks` | Unlock All Masks |
| 172 | `0x199c9b0` | `0176` | `$$$/AE/MenuID/0176/LockOtherMasks` | Lock Other Masks |
| 173 | `0x199c9e8` | `0176` | `$$$/AE/MenuID/0176/HideLockedMasks` | Hide Locked Masks |
| 174 | `0x199ca20` | `0176` | `$$$/AE/MenuID/0176/FreeTransformPoints` | Free Transform Points |
| 175 | `0x199cac8` | `0178` | `$$$/AE/MenuID/0178/Title/Export` | Export |
| 176 | `0x199cde0` | `0240` | `$$$/AE/MenuID/0240/KeyframeAssistant` | Keyframe Assistant |
| 177 | `0x199d0b8` | `0180` | `$$$/AE/MenuID/0180/Title/Shuttersubmenu` | Shutter submenu |
| 178 | `0x199d248` | `0181` | `$$$/AE/MenuID/0181/Title/NewLayersubmenu` | New Layer submenu |
| 179 | `0x199d498` | `0181` | `$$$/AE/MenuID/0181/Cube` | Cube |
| 180 | `0x199d4b8` | `0181` | `$$$/AE/MenuID/0181/Sphere` | Sphere |
| 181 | `0x199d4e0` | `0181` | `$$$/AE/MenuID/0181/Plane` | Plane |
| 182 | `0x199d500` | `0181` | `$$$/AE/MenuID/0181/Torus` | Torus |
| 183 | `0x199d520` | `0181` | `$$$/AE/MenuID/0181/Cone` | Cone |
| 184 | `0x199d540` | `0181` | `$$$/AE/MenuID/0181/Cylinder` | Cylinder |
| 185 | `0x199d580` | `0182` | `$$$/AE/MenuID/0182/Footage` | Footage |
| 186 | `0x199d5a8` | `0182` | `$$$/AE/MenuID/0182/Comp` | Comp |
| 187 | `0x199d928` | `0185` | `$$$/AE/MenuID/0185/pixels` | pixels |
| 188 | `0x199d950` | `0185` | `$$$/AE/MenuID/0185/inches` | inches |
| 189 | `0x199d978` | `0185` | `$$$/AE/MenuID/0185/millimeters` | millimeters |
| 190 | `0x199d9a8` | `0186` | `$$$/AE/MenuID/0186/Title/LightType` | Light Type: |
| 191 | `0x199d9d8` | `0186` | `$$$/AE/MenuID/0186/Parallel` | Parallel |
| 192 | `0x199da00` | `0186` | `$$$/AE/MenuID/0186/Spot` | Spot |
| 193 | `0x199da20` | `0186` | `$$$/AE/MenuID/0186/Point` | Point |
| 194 | `0x199da40` | `0186` | `$$$/AE/MenuID/0186/Ambient` | Ambient |
| 195 | `0x199da78` | `0188` | `$$$/AE/MenuID/0188/Horizontally` | Horizontally |
| 196 | `0x199daa8` | `0188` | `$$$/AE/MenuID/0188/Vertically` | Vertically |
| 197 | `0x199dad8` | `0188` | `$$$/AE/MenuID/0188/Diagonally` | Diagonally |
| 198 | `0x199db08` | `0189` | `$$$/AE/MenuID/0189/Title/ShowWarning` | Show Warning: |
| 199 | `0x199db40` | `0189` | `$$$/AE/MenuID/0189/OncePerSession` | Once Per Session |
| 200 | `0x199db78` | `0189` | `$$$/AE/MenuID/0189/NeverAgain` | Never Again |
| 201 | `0x199dfc0` | `0195` | `$$$/AE/MenuID/0195/Title/RememberWorkspace` | Remember Workspace |
| 202 | `0x199e060` | `0196` | `$$$/AE/MenuID/0196/Title/AdobeDynamicLink` | Adobe Dynamic Link |
| 203 | `0x199e248` | `0198` | `$$$/AE/MenuID/0198/Stabilize` | Stabilize |
| 204 | `0x199e270` | `0198` | `$$$/AE/MenuID/0198/Track` | Track |
| 205 | `0x199e290` | `0198` | `$$$/AE/MenuID/0198/AffineCornerPin` | Affine Corner Pin |
| 206 | `0x199e2c8` | `0198` | `$$$/AE/MenuID/0198/PerspectiveCornerPin` | Perspective Corner Pin |
| 207 | `0x199e320` | `0199` | `$$$/AE/MenuID/0199/Track1` | Track 1 |
| 208 | `0x199e348` | `0200` | `$$$/AE/MenuID/0200/Title/KFC` | KFC |
| 209 | `0x199e370` | `0200` | `$$$/AE/MenuID/0200/Constant` | Constant |
| 210 | `0x199e398` | `0200` | `$$$/AE/MenuID/0200/Linear` | Linear |
| 211 | `0x199e3c0` | `0200` | `$$$/AE/MenuID/0200/Bezier` | Bezier |
| 212 | `0x199e3e8` | `0200` | `$$$/AE/MenuID/0200/Hold` | Hold |
| 213 | `0x199e408` | `0201` | `$$$/AE/MenuID/0201/Title/LeftRightKFC` | Left/Right KFC |
| 214 | `0x199e440` | `0201` | `$$$/AE/MenuID/0201/InLinear` | In Linear |
| 215 | `0x199e468` | `0201` | `$$$/AE/MenuID/0201/InBezier` | In Bezier |
| 216 | `0x199e490` | `0201` | `$$$/AE/MenuID/0201/InHold` | In Hold |
| 217 | `0x199e4b8` | `0201` | `$$$/AE/MenuID/0201/OutLinear` | Out Linear |
| 218 | `0x199e4e0` | `0201` | `$$$/AE/MenuID/0201/OutBezier` | Out Bezier |
| 219 | `0x199e508` | `0201` | `$$$/AE/MenuID/0201/OutHold` | Out Hold |
| 220 | `0x199e530` | `0202` | `$$$/AE/MenuID/0202/Title/RenderSettings` | RenderSettings |
| 221 | `0x199e568` | `0202` | `$$$/AE/MenuID/0202/DefaultSettings` | Default Settings |
| 222 | `0x199e5a0` | `0202` | `$$$/AE/MenuID/0202/Settings1` | Settings 1 |
| 223 | `0x199e5c8` | `0202` | `$$$/AE/MenuID/0202/Settings2` | Settings 2 |
| 224 | `0x199e5f0` | `0202` | `$$$/AE/MenuID/0202/Settings3` | Settings 3 |
| 225 | `0x199e618` | `0202` | `$$$/AE/MenuID/0202/Custom` | Custom... |
| 226 | `0x199e640` | `0203` | `$$$/AE/MenuID/0203/Title/OutputModules` | OutputModules |
| 227 | `0x199e678` | `0203` | `$$$/AE/MenuID/0203/DefaultModule` | Default Module |
| 228 | `0x199e6a8` | `0203` | `$$$/AE/MenuID/0203/Module1` | Module 1 |
| 229 | `0x199e6d0` | `0203` | `$$$/AE/MenuID/0203/Module2` | Module 2 |
| 230 | `0x199e6f8` | `0203` | `$$$/AE/MenuID/0203/Module3` | Module 3 |
| 231 | `0x199e720` | `0203` | `$$$/AE/MenuID/0203/Custom` | Custom... |
| 232 | `0x199e748` | `0204` | `$$$/AE/MenuID/0204/Title/Log` | Log: |
| 233 | `0x199e770` | `0204` | `$$$/AE/MenuID/0204/ErrorsOnly` | Errors Only |
| 234 | `0x199e7a0` | `0204` | `$$$/AE/MenuID/0204/PlusSettings` | Plus Settings |
| 235 | `0x199e7d0` | `0204` | `$$$/AE/MenuID/0204/PlusPerFrameInfo` | Plus Per Frame Info |
| 236 | `0x199e808` | `0205` | `$$$/AE/MenuID/0205/Title/Channels` | Channels: |
| 237 | `0x199e838` | `0205` | `$$$/AE/MenuID/0205/RGB` | RGB |
| 238 | `0x199e858` | `0205` | `$$$/AE/MenuID/0205/Alpha` | Alpha |
| 239 | `0x199e878` | `0205` | `$$$/AE/MenuID/0205/RGBAlpha` | RGB + Alpha |
| 240 | `0x199e8b0` | `0206` | `$$$/AE/MenuID/0206/Mono` | Mono |
| 241 | `0x199e8d0` | `0206` | `$$$/AE/MenuID/0206/Stereo` | Stereo |
| 242 | `0x199e908` | `0207` | `$$$/AE/MenuID/0207/8000kHz` | 8.000 kHz |
| 243 | `0x199e930` | `0207` | `$$$/AE/MenuID/0207/11025kHz` | 11.025 kHz |
| 244 | `0x199e958` | `0207` | `$$$/AE/MenuID/0207/22050kHz` | 22.050 kHz |
| 245 | `0x199e980` | `0207` | `$$$/AE/MenuID/0207/32000kHz` | 32.000 kHz |
| 246 | `0x199e9a8` | `0207` | `$$$/AE/MenuID/0207/44056kHz` | 44.056 kHz |
| 247 | `0x199e9d0` | `0207` | `$$$/AE/MenuID/0207/44100kHz` | 44.100 kHz |
| 248 | `0x199e9f8` | `0207` | `$$$/AE/MenuID/0207/44144kHz` | 44.144 kHz |
| 249 | `0x199ea20` | `0207` | `$$$/AE/MenuID/0207/47952kHz` | 47.952 kHz |
| 250 | `0x199ea48` | `0207` | `$$$/AE/MenuID/0207/48000kHz` | 48.000 kHz |
| 251 | `0x199ea70` | `0207` | `$$$/AE/MenuID/0207/48048kHz` | 48.048 kHz |
| 252 | `0x199ea98` | `0207` | `$$$/AE/MenuID/0207/96000kHz` | 96.000 kHz |
| 253 | `0x199eb00` | `0208` | `$$$/AE/MenuID/0208/8Bit` | 8 Bit |
| 254 | `0x199eb20` | `0208` | `$$$/AE/MenuID/0208/16Bit` | 16 Bit |
| 255 | `0x199eb40` | `0208` | `$$$/AE/MenuID/0208/32Bit` | 32 Bit |
| 256 | `0x199eb60` | `0209` | `$$$/AE/MenuID/0209/Title/ResizeQuality` | Resize Quality: |
| 257 | `0x199eb98` | `0209` | `$$$/AE/MenuID/0209/Low` | Low |
| 258 | `0x199ebb8` | `0209` | `$$$/AE/MenuID/0209/High` | High |
| 259 | `0x199ebd8` | `0210` | `$$$/AE/MenuID/0210/Title/Depth` | Depth: |
| 260 | `0x199ec00` | `0210` | `$$$/AE/MenuID/0210/BlackWhite` | Black & White |
| 261 | `0x199ec30` | `0210` | `$$$/AE/MenuID/0210/4Colors` | 4 Colors |
| 262 | `0x199ec58` | `0210` | `$$$/AE/MenuID/0210/16Colors` | 16 Colors |
| 263 | `0x199ec80` | `0210` | `$$$/AE/MenuID/0210/256Colors` | 256 Colors |
| 264 | `0x199eca8` | `0210` | `$$$/AE/MenuID/0210/ThousandsofColors` | Thousands of Colors |
| 265 | `0x199ece8` | `0210` | `$$$/AE/MenuID/0210/MillionsofColors` | Millions of Colors |
| 266 | `0x199ed20` | `0210` | `$$$/AE/MenuID/0210/MillionsofColorsPlus` | Millions of Colors+ |
| 267 | `0x199ed60` | `0210` | `$$$/AE/MenuID/0210/TrillionsofColors` | Trillions of Colors |
| 268 | `0x199eda0` | `0210` | `$$$/AE/MenuID/0210/TrillionsofColorsPlus` | Trillions of Colors+ |
| 269 | `0x199ede0` | `0210` | `$$$/AE/MenuID/0210/FloatingPoint` | Floating Point |
| 270 | `0x199ee10` | `0210` | `$$$/AE/MenuID/0210/FloatingPointPlus` | Floating Point+ |
| 271 | `0x199ee48` | `0210` | `$$$/AE/MenuID/0210/4Grays` | 4 Grays |
| 272 | `0x199ee70` | `0210` | `$$$/AE/MenuID/0210/16Grays` | 16 Grays |
| 273 | `0x199ee98` | `0210` | `$$$/AE/MenuID/0210/256Grays` | 256 Grays |
| 274 | `0x199eec0` | `0210` | `$$$/AE/MenuID/0210/ThousandsofGrays` | Thousands of Grays |
| 275 | `0x199eef8` | `0210` | `$$$/AE/MenuID/0210/FloatingPointGray` | Floating Point Gray |
| 276 | `0x199ef38` | `0211` | `$$$/AE/MenuID/0211/Title/Magnification` | Magnification |
| 277 | `0x199ef80` | `0211` | `$$$/AE/MenuID/0211/625` | 6.25% |
| 278 | `0x199efa8` | `0211` | `$$$/AE/MenuID/0211/25` | 25% |
| 279 | `0x199efc8` | `0211` | `$$$/AE/MenuID/0211/50` | 50% |
| 280 | `0x199efe8` | `0211` | `$$$/AE/MenuID/0211/100` | 100% |
| 281 | `0x199f008` | `0211` | `$$$/AE/MenuID/0211/200` | 200% |
| 282 | `0x199f028` | `0211` | `$$$/AE/MenuID/0211/400` | 400% |
| 283 | `0x199f048` | `0211` | `$$$/AE/MenuID/0211/800` | 800% |
| 284 | `0x199f068` | `0211` | `$$$/AE/MenuID/0211/1600` | 1600% |
| 285 | `0x199f088` | `0211` | `$$$/AE/MenuID/0211/3200` | 3200% |
| 286 | `0x199f0a8` | `0211` | `$$$/AE/MenuID/0211/6400` | 6400% |
| 287 | `0x199f0c8` | `0212` | `$$$/AE/MenuID/0212/Title/CompControls` | Comp Controls |
| 288 | `0x199f138` | `0212` | `$$$/AE/MenuID/0212/CompositionSettings` | Composition Settings... |
| 289 | `0x199f178` | `0212` | `$$$/AE/MenuID/0212/ShowCompFlowPath` | Show Composition Navigator |
| 290 | `0x199f1b8` | `0212` | `$$$/AE/MenuID/0212/RightToLeft` | Flow Right to Left |
| 291 | `0x199f1f0` | `0212` | `$$$/AE/MenuID/0212/LeftToRight` | Flow Left to Right |
| 292 | `0x199f228` | `0212` | `$$$/AE/MenuID/0212/EnableFrameBlending` | Enable Frame Blending |
| 293 | `0x199f268` | `0212` | `$$$/AE/MenuID/0212/EnableMotionBlur` | Enable Motion Blur |
| 294 | `0x199f2a0` | `0212` | `$$$/AE/MenuID/0212/Show3DViewLabels` | Show 3D View Labels |
| 295 | `0x199f2d8` | `0212` | `$$$/AE/MenuID/0212/TransparencyGrid` | Transparency Grid |
| 296 | `0x199f3b0` | `0212` | `$$$/AE/MenuID/0212/AlwaysPreviewThisView` | Always Preview This View |
| 297 | `0x199f3f8` | `0212` | `$$$/AE/MenuID/0212/PrimaryViewer` | Primary Viewer |
| 298 | `0x199f430` | `0212` | `$$$/AE/MenuID/0212/PixelAspectRatio` | Pixel Aspect Ratio Correction |
| 299 | `0x199f478` | `0213` | `$$$/AE/MenuID/0213/Title/LayerControls` | Layer Controls |
| 300 | `0x199f4b0` | `0213` | `$$$/AE/MenuID/0213/TransparencyGrid` | Transparency Grid |
| 301 | `0x199f4f0` | `0213` | `$$$/AE/MenuID/0213/PixelAspectCorrection` | Pixel Aspect Correction |
| 302 | `0x199f538` | `0214` | `$$$/AE/MenuID/0214/Title/usedNtimes` | (used N times) |
| 303 | `0x199f570` | `0215` | `$$$/AE/MenuID/0215/Title/TLOptions` | TL Options |
| 304 | `0x199f5a0` | `0215` | `$$$/AE/MenuID/0215/KeyframeIcons` | Keyframe Icons |
| 305 | `0x199f5d0` | `0215` | `$$$/AE/MenuID/0215/KeyframeIndices` | Keyframe Indices |
| 306 | `0x199f608` | `0216` | `$$$/AE/MenuID/0216/Title/LayerControls` | Layer Controls |
| 307 | `0x199f640` | `0216` | `$$$/AE/MenuID/0216/Title/Switches` | Switches |
| 308 | `0x199f670` | `0216` | `$$$/AE/MenuID/0216/TransferControls` | Transfer Controls |
| 309 | `0x199f6a8` | `0217` | `$$$/AE/MenuID/0217/Title/Embed` | Embed: |
| 310 | `0x199f6d0` | `0217` | `$$$/AE/MenuID/0217/None` | None |
| 311 | `0x199f6f0` | `0217` | `$$$/AE/MenuID/0217/ProjectLink` | Project Link |
| 312 | `0x199f720` | `0217` | `$$$/AE/MenuID/0217/ProjectLinkandCopy` | Project Link and Copy |
| 313 | `0x199f760` | `0218` | `$$$/AE/MenuID/0218/Title/TLTrackMattePopup` | TL Track Matte Popup |
| 314 | `0x199f7a0` | `0218` | `$$$/AE/MenuID/0218/NoTrackMatte` | No Track Matte |
| 315 | `0x199f7d0` | `0219` | `$$$/AE/MenuID/0219/Title/MaskMotionBlur` | Mask Motion Blur |
| 316 | `0x199f8a8` | `0220` | `$$$/AE/MenuID/0220/Full` | Full |
| 317 | `0x199f8c8` | `0220` | `$$$/AE/MenuID/0220/Half` | Half |
| 318 | `0x199f8e8` | `0220` | `$$$/AE/MenuID/0220/Third` | Third |
| 319 | `0x199f908` | `0220` | `$$$/AE/MenuID/0220/Quarter` | Quarter |
| 320 | `0x199f970` | `0221` | `$$$/AE/MenuID/0221/Off` | Off |
| 321 | `0x199f990` | `0221` | `$$$/AE/MenuID/0221/WSSWW` | WSSWW |
| 322 | `0x199f9b0` | `0221` | `$$$/AE/MenuID/0221/SSWWW` | SSWWW |
| 323 | `0x199f9d0` | `0221` | `$$$/AE/MenuID/0221/SWWWS` | SWWWS |
| 324 | `0x199f9f0` | `0221` | `$$$/AE/MenuID/0221/WWWSS` | WWWSS |
| 325 | `0x199fa10` | `0221` | `$$$/AE/MenuID/0221/WWSSW` | WWSSW |
| 326 | `0x199fa30` | `0221` | `$$$/AE/MenuID/0221/WWWSW24PAdvance` | WWWSW (24P Advance) |
| 327 | `0x199fa68` | `0221` | `$$$/AE/MenuID/0221/WWSWW24PAdvance` | WWSWW (24P Advance) |
| 328 | `0x199faa0` | `0221` | `$$$/AE/MenuID/0221/WSWWW24PAdvance` | WSWWW (24P Advance) |
| 329 | `0x199fad8` | `0221` | `$$$/AE/MenuID/0221/SWWWW24PAdvance` | SWWWW (24P Advance) |
| 330 | `0x199fb10` | `0221` | `$$$/AE/MenuID/0221/WWWWS24PAdvance` | WWWWS (24P Advance) |
| 331 | `0x199fb60` | `0227` | `$$$/AE/MenuID/0227/Auto` | Auto |
| 332 | `0x199fb80` | `0227` | `$$$/AE/MenuID/0227/24fps` | 24 fps |
| 333 | `0x199fba0` | `0227` | `$$$/AE/MenuID/0227/25fps` | 25 fps |
| 334 | `0x199fbc0` | `0227` | `$$$/AE/MenuID/0227/30fps` | 30 fps |
| 335 | `0x199fbe0` | `0227` | `$$$/AE/MenuID/0227/48fps` | 48 fps |
| 336 | `0x199fc00` | `0227` | `$$$/AE/MenuID/0227/50fps` | 50 fps |
| 337 | `0x199fc20` | `0227` | `$$$/AE/MenuID/0227/60fps` | 60 fps |
| 338 | `0x199fc40` | `0227` | `$$$/AE/MenuID/0227/100fps` | 100 fps |
| 339 | `0x199fc80` | `0228` | `$$$/AE/MenuID/0228/16mm` | 16mm |
| 340 | `0x199fca0` | `0228` | `$$$/AE/MenuID/0228/35mm` | 35mm |
| 341 | `0x199fce0` | `0229` | `$$$/AE/MenuID/0229/Full` | Full |
| 342 | `0x199fd00` | `0229` | `$$$/AE/MenuID/0229/Half` | Half |
| 343 | `0x199fd20` | `0229` | `$$$/AE/MenuID/0229/Third` | Third |
| 344 | `0x199fd40` | `0229` | `$$$/AE/MenuID/0229/Quarter` | Quarter |
| 345 | `0x199fd68` | `0229` | `$$$/AE/MenuID/0229/Custom` | Custom... |
| 346 | `0x199fda8` | `0230` | `$$$/AE/MenuID/0230/SquarePixels11` | Square Pixels@1/1 |
| 347 | `0x199fde0` | `0230` | `$$$/AE/MenuID/0230/D1DVNTSC1011` | D1/DV NTSC@10/11 |
| 348 | `0x199fe20` | `0230` | `$$$/AE/MenuID/0230/D1DVNTSCWidescreen4033` | D1/DV NTSC Widescreen@40/33 |
| 349 | `0x199fe68` | `0230` | `$$$/AE/MenuID/0230/D1DVPAL768702` | D1/DV PAL@768/702 |
| 350 | `0x199fea0` | `0230` | `$$$/AE/MenuID/0230/D1DVPALWidescreen1024702` | D1/DV PAL Widescreen@1024/702 |
| 351 | `0x199fef0` | `0230` | `$$$/AE/MenuID/0230/HDV1080DVCPROHD72043` | HDV 1080/DVCPRO HD 720@4/3 |
| 352 | `0x199ff38` | `0230` | `$$$/AE/MenuID/0230/DVCPROHD108032` | DVCPRO HD 1080@3/2 |
| 353 | `0x199ff70` | `0230` | `$$$/AE/MenuID/0230/Anamorphic2121` | Anamorphic 2:1@2/1 |
| 354 | `0x199ffb0` | `0231` | `$$$/AE/MenuID/0231/Title/TemporalInterpolation` | Temporal Interpolation: |
| 355 | `0x199fff8` | `0231` | `$$$/AE/MenuID/0231/CurrentSettings` | Current Settings |
| 356 | `0x19a0030` | `0231` | `$$$/AE/MenuID/0231/Linear` | Linear |
| 357 | `0x19a0058` | `0231` | `$$$/AE/MenuID/0231/Bezier` | Bezier |
| 358 | `0x19a0080` | `0231` | `$$$/AE/MenuID/0231/ContinuousBezier` | Continuous Bezier |
| 359 | `0x19a00b8` | `0231` | `$$$/AE/MenuID/0231/AutoBezier` | Auto Bezier |
| 360 | `0x19a00e8` | `0231` | `$$$/AE/MenuID/0231/Hold` | Hold |
| 361 | `0x19a0110` | `0232` | `$$$/AE/MenuID/0232/Title/SpatialInterpolation` | Spatial Interpolation: |
| 362 | `0x19a0158` | `0232` | `$$$/AE/MenuID/0232/CurrentSettings` | Current Settings |
| 363 | `0x19a0190` | `0232` | `$$$/AE/MenuID/0232/Linear` | Linear |
| 364 | `0x19a01b8` | `0232` | `$$$/AE/MenuID/0232/Bezier` | Bezier |
| 365 | `0x19a01e0` | `0232` | `$$$/AE/MenuID/0232/ContinuousBezier` | Continuous Bezier |
| 366 | `0x19a0218` | `0232` | `$$$/AE/MenuID/0232/AutoBezier` | Auto Bezier |
| 367 | `0x19a0248` | `0233` | `$$$/AE/MenuID/0233/Title/Roving` | Roving: |
| 368 | `0x19a0270` | `0233` | `$$$/AE/MenuID/0233/CurrentSettings` | Current Settings |
| 369 | `0x19a02a8` | `0233` | `$$$/AE/MenuID/0233/RoveAcrossTime` | Rove Across Time |
| 370 | `0x19a02e0` | `0233` | `$$$/AE/MenuID/0233/LockToTime` | Lock To Time |
| 371 | `0x19a0310` | `0234` | `$$$/AE/MenuID/0234/Title/SaveFrameAs` | Save Frame As |
| 372 | `0x19a0370` | `0235` | `$$$/AE/MenuID/0235/Title/MovieDefault` | Movie Default: |
| 373 | `0x19a03a8` | `0236` | `$$$/AE/MenuID/0236/Title/FrameDefault` | Frame Default: |
| 374 | `0x19a03e0` | `0237` | `$$$/AE/MenuID/0237/Title/32Pulldown` | 3:2 Pulldown: |
| 375 | `0x19a0418` | `0237` | `$$$/AE/MenuID/0237/Off` | Off |
| 376 | `0x19a0438` | `0237` | `$$$/AE/MenuID/0237/WSSWW` | WSSWW |
| 377 | `0x19a0458` | `0237` | `$$$/AE/MenuID/0237/SSWWW` | SSWWW |
| 378 | `0x19a0478` | `0237` | `$$$/AE/MenuID/0237/SWWWS` | SWWWS |
| 379 | `0x19a0498` | `0237` | `$$$/AE/MenuID/0237/WWWSS` | WWWSS |
| 380 | `0x19a04b8` | `0237` | `$$$/AE/MenuID/0237/WWSSW` | WWSSW |
| 381 | `0x19a04d8` | `0238` | `$$$/AE/MenuID/0238/Title/0` | 0 |
| 382 | `0x19a0548` | `0238` | `$$$/AE/MenuID/0238/ReplaceWithPrecomp` | Replace with Precomp |
| 383 | `0x19a05c0` | `0238` | `$$$/AE/MenuID/0238/Title/SetProxy` | Set Proxy |
| 384 | `0x19a05f0` | `0238` | `$$$/AE/MenuID/0238/Title/InterpretFootage` | Interpret Footage |
| 385 | `0x19a0630` | `0238` | `$$$/AE/MenuID/0238/Title/ReplaceFootage` | Replace Footage |
| 386 | `0x19a0668` | `0238` | `$$$/AE/MenuID/0238/ReloadFootage` | Reload Footage |
| 387 | `0x19a0698` | `0238` | `$$$/AE/MenuID/0238/LicenseFootage` | License... |
| 388 | `0x19a06c8` | `0238` | `$$$/AE/MenuID/0238/RevealinBridge` | Reveal in Bridge |
| 389 | `0x19a0700` | `0238` | `$$$/AE/MenuID/0238/RevealinComposition` | Reveal in Composition |
| 390 | `0x19a0740` | `0238` | `$$$/AE/MenuID/0238/SolidsFolder` | Solids Folder |
| 391 | `0x19a0770` | `0238` | `$$$/AE/MenuID/0238/RenameItem` | Rename |
| 392 | `0x19a0798` | `0238` | `$$$/AE/MenuID/0238/Import` | &Import |
| 393 | `0x19a07c0` | `0238` | `$$$/AE/MenuID/0238/ImportRecentFootage` | Import Recent Footage |
| 394 | `0x19a0810` | `0239` | `$$$/AE/MenuID/0239/Mask` | Mask |
| 395 | `0x19a0870` | `0239` | `$$$/AE/MenuID/0239/Quality` | Quality |
| 396 | `0x19a0898` | `0239` | `$$$/AE/MenuID/0239/Switches` | Switches |
| 397 | `0x19a08c0` | `0239` | `$$$/AE/MenuID/0239/Transform` | Transform |
| 398 | `0x19a08e8` | `0239` | `$$$/AE/MenuID/0239/Time` | Time |
| 399 | `0x19a0908` | `0239` | `$$$/AE/MenuID/0239/FrameBlending` | Frame Blending |
| 400 | `0x19a0938` | `0239` | `$$$/AE/MenuID/0239/3DLayer` | 3D Layer |
| 401 | `0x19a0960` | `0239` | `$$$/AE/MenuID/0239/GuideLayer` | Guide Layer |
| 402 | `0x19a0990` | `0239` | `$$$/AE/MenuID/0239/EnvironLayer` | Environment Layer |
| 403 | `0x19a09c8` | `0239` | `$$$/AE/MenuID/0239/BlendingMode` | Blending Mode |
| 404 | `0x19a09f8` | `0239` | `$$$/AE/MenuID/0239/LayerStyles` | Layer Styles |
| 405 | `0x19a0a28` | `0239` | `$$$/AE/MenuID/0239/Effect` | Effect |
| 406 | `0x19a0a50` | `0239` | `$$$/AE/MenuID/0239/KeyframeAssistant` | Keyframe Assistant |
| 407 | `0x19a0b18` | `0239` | `$$$/AE/MenuID/0239/PreCompose` | Pre-compose... |
| 408 | `0x19a0b48` | `0239` | `$$$/AE/MenuID/0239/InvertSelection` | Invert Selection |
| 409 | `0x19a0b80` | `0239` | `$$$/AE/MenuID/0239/SelectChildren` | Select Children |
| 410 | `0x19a0bb8` | `0239` | `$$$/AE/MenuID/0239/AddToEGP` | Add to Essential Graphics |
| 411 | `0x19a12b0` | `0240` | `$$$/AE/MenuID/0240/ToggleHoldKeyframe` | Toggle Hold Keyframe |
| 412 | `0x19a12f0` | `0240` | `$$$/AE/MenuID/0240/KeyframeInterpolation` | Keyframe Interpolation... |
| 413 | `0x19a1370` | `0240` | `$$$/AE/MenuID/0240/KeyframeVelocity` | Keyframe Velocity... |
| 414 | `0x19a1448` | `0242` | `$$$/AE/MenuID/0242/NewComposition` | New Composition... |
| 415 | `0x19a1480` | `0242` | `$$$/AE/MenuID/0242/NewFolder` | New Folder |
| 416 | `0x19a14b0` | `0242` | `$$$/AE/MenuID/0242/NewAdobePhotoshopFile` | New Adobe Photoshop File... |
| 417 | `0x19a14f8` | `0242` | `$$$/AE/MenuID/0242/Cinema4DFile` | New Maxon Cinema 4D File... |
| 418 | `0x19a1538` | `0242` | `$$$/AE/MenuID/0242/Import` | Import |
| 419 | `0x19a15b8` | `0243` | `$$$/AE/MenuID/0243/New` | New |
| 420 | `0x19a1620` | `0244` | `$$$/AE/MenuID/0244/HideThis` | Hide This |
| 421 | `0x19a1648` | `0244` | `$$$/AE/MenuID/0244/RenameThis` | Rename This... |
| 422 | `0x19a1678` | `0244` | `$$$/AE/MenuID/0244/Columns` | Columns |
| 423 | `0x19a16c0` | `0246` | `$$$/AE/MenuID/0246/Title/TimePaletteWing` | Time Palette Wing |
| 424 | `0x19a1700` | `0246` | `$$$/AE/MenuID/0246/ShowRAMPreviewOptionsDoNotTranslate` | Show RAM Preview Options (Do Not Translate) |
| 425 | `0x19a1770` | `0246` | `$$$/AE/MenuID/0246/ShowShiftRAMPreviewOptionsDoNotTranslate` | Show Shift+RAM Preview Options (Do Not Translate) |
| 426 | `0x19a17e0` | `0246` | `$$$/AE/MenuID/0246/PreviewsFavorActiveCameraDoNotTranslate` | Previews Favor Active Camera (Do Not Translate) |
| 427 | `0x19a1850` | `0247` | `$$$/AE/MenuID/0247/Title/NewSubmenu` | New Submenu |
| 428 | `0x19a1928` | `0247` | `$$$/AE/MenuID/0247/Cinema4DFile` | Maxon &Cinema 4D File... |
| 429 | `0x19a1968` | `0248` | `$$$/AE/MenuID/0248/Title/TemplateSubmenu` | Template Submenu |
| 430 | `0x19a1a20` | `0249` | `$$$/AE/MenuID/0249/Title/NewTransferMode` | New Transfer Mode |
| 431 | `0x19a21c0` | `0250` | `$$$/AE/MenuID/0250/Title/TrackMatte` | Track Matte |
| 432 | `0x19a23a8` | `0250` | `$$$/AE/MenuID/0250/TrackMatteAbove` | Matte Layer Above |
| 433 | `0x19a24c0` | `0250` | `$$$/AE/MenuID/0250/TrackMatteBelow` | Matte Layer Below |
| 434 | `0x19a25f8` | `0251` | `$$$/AE/MenuID/0251/Title/RAMPreview` | RAM Preview: |
| 435 | `0x19a2630` | `0252` | `$$$/AE/MenuID/0252/MaskMode` | Mask Mode |
| 436 | `0x19a2668` | `0253` | `$$$/AE/MenuID/0253/CompositionSettings` | Composition Settings... |
| 437 | `0x19a26a8` | `0253` | `$$$/AE/MenuID/0253/Columns` | Columns |
| 438 | `0x19a26d0` | `0253` | `$$$/AE/MenuID/0253/ShowCacheIndicators` | Show Cache Indicators |
| 439 | `0x19a2710` | `0253` | `$$$/AE/MenuID/0253/RectifiedAudioWaveforms` | Rectified Audio Waveforms |
| 440 | `0x19a2758` | `0253` | `$$$/AE/MenuID/0253/HideShyLayers` | Hide Shy Layers |
| 441 | `0x19a2790` | `0253` | `$$$/AE/MenuID/0253/EnableFrameBlending` | Enable Frame Blending |
| 442 | `0x19a27d0` | `0253` | `$$$/AE/MenuID/0253/EnableMotionBlur` | Enable Motion Blur |
| 443 | `0x19a2858` | `0253` | `$$$/AE/MenuID/0253/LiveUpdate` | Live Update |
| 444 | `0x19a2888` | `0253` | `$$$/AE/MenuID/0253/UseKeyframeIcons` | Use Keyframe Icons |
| 445 | `0x19a28c0` | `0253` | `$$$/AE/MenuID/0253/UseKeyframeIndices` | Use Keyframe Indices |
| 446 | `0x19a2900` | `0254` | `$$$/AE/MenuID/0254/Title/Label` | Label |
| 447 | `0x19a2d48` | `0360` | `$$$/AE/MenuID/0360/Title/Label` | Select Keyframe Label Group |
| 448 | `0x19a2ee0` | `0255` | `$$$/AE/MenuID/0255/Lines` | Lines |
| 449 | `0x19a2f00` | `0255` | `$$$/AE/MenuID/0255/DashedLines` | Dashed Lines |
| 450 | `0x19a2f88` | `0261` | `$$$/AE/MenuID/0261/None` | None |
| 451 | `0x19a2fa8` | `0262` | `$$$/AE/MenuID/0262/None` | None |
| 452 | `0x19a2fd8` | `0263` | `$$$/AE/MenuID/0263/Lines` | Lines |
| 453 | `0x19a2ff8` | `0263` | `$$$/AE/MenuID/0263/DashedLines` | Dashed Lines |
| 454 | `0x19a3028` | `0263` | `$$$/AE/MenuID/0263/Dots` | Dots |
| 455 | `0x19a3048` | `0264` | `$$$/AE/MenuID/0264/Title/NTSC` |  NTSC: |
| 456 | `0x19a3070` | `0264` | `$$$/AE/MenuID/0264/DropFrame` | Drop Frame |
| 457 | `0x19a3098` | `0264` | `$$$/AE/MenuID/0264/NonDropFrame` | Non-Drop Frame |
| 458 | `0x19a30c8` | `0265` | `$$$/AE/MenuID/0265/Title/AudioWing` | Audio Wing |
| 459 | `0x19a30f8` | `0265` | `$$$/AE/MenuID/0265/Options` | Options... |
| 460 | `0x19a3140` | `0266` | `$$$/AE/MenuID/0266/12dB` |  -12 dB |
| 461 | `0x19a3160` | `0266` | `$$$/AE/MenuID/0266/24dB` |  -24 dB |
| 462 | `0x19a3180` | `0266` | `$$$/AE/MenuID/0266/36dB` |  -36 dB |
| 463 | `0x19a31a0` | `0266` | `$$$/AE/MenuID/0266/48dB` |  -48 dB |
| 464 | `0x19a31c0` | `0266` | `$$$/AE/MenuID/0266/60dB` |  -60 dB |
| 465 | `0x19a31e0` | `0266` | `$$$/AE/MenuID/0266/72dB` |  -72 dB |
| 466 | `0x19a3200` | `0266` | `$$$/AE/MenuID/0266/84dB` |  -84 dB |
| 467 | `0x19a3220` | `0266` | `$$$/AE/MenuID/0266/96dB` |  -96 dB |
| 468 | `0x19a3260` | `0268` | `$$$/AE/MenuID/0268/FavorSpeed` | Favor Speed |
| 469 | `0x19a3290` | `0268` | `$$$/AE/MenuID/0268/FavorMemory` | Favor Memory |
| 470 | `0x19a32c0` | `0269` | `$$$/AE/MenuID/0269/Title/Stopprojecton` | Stop project on: |
| 471 | `0x19a32f8` | `0269` | `$$$/AE/MenuID/0269/thismachine` | this machine |
| 472 | `0x19a3328` | `0269` | `$$$/AE/MenuID/0269/allmachines` | all machines |
| 473 | `0x19a3358` | `0273` | `$$$/AE/MenuID/0273/Title/RenderQueueWing` | Render Queue Wing: |
| 474 | `0x19a3398` | `0273` | `$$$/AE/MenuID/0273/Columns` | Columns |
| 475 | `0x19a33c0` | `0274` | `$$$/AE/MenuID/0274/Title/Depth` | Depth: |
| 476 | `0x19a33e8` | `0274` | `$$$/AE/MenuID/0274/8bitsperchannel` | 8 bits per channel |
| 477 | `0x19a3420` | `0274` | `$$$/AE/MenuID/0274/16bitsperchannel` | 16 bits per channel |
| 478 | `0x19a3460` | `0274` | `$$$/AE/MenuID/0274/32bitsperchannelfloat` | 32 bits per channel (float) |
| 479 | `0x19a34c0` | `0275` | `$$$/AE/MenuID/0275/Durer` | Durer |
| 480 | `0x19a34e0` | `0276` | `$$$/AE/MenuID/0276/Title/FootageControls` | Footage Controls |
| 481 | `0x19a3520` | `0276` | `$$$/AE/MenuID/0276/TransparencyGrid` | Transparency Grid |
| 482 | `0x19a3560` | `0276` | `$$$/AE/MenuID/0276/PixelAspectCorrection` | Pixel Aspect Correction |
| 483 | `0x19a35e8` | `0278` | `$$$/AE/MenuID/0278/Up` | Up |
| 484 | `0x19a3608` | `0278` | `$$$/AE/MenuID/0278/Down` | Down |
| 485 | `0x19a3628` | `0279` | `$$$/AE/MenuID/0279/Title/LightType` | Light Type |
| 486 | `0x19a3658` | `0280` | `$$$/AE/MenuID/0280/Title/OutputDevice` | Output Device: |
| 487 | `0x19a3690` | `0280` | `$$$/AE/MenuID/0280/DesktopOnly` | Desktop Only |
| 488 | `0x19a36d0` | `0281` | `$$$/AE/MenuID/0281/None` | None |
| 489 | `0x19a36f0` | `0281` | `$$$/AE/MenuID/0281/CurrentAspectRatioxy` | Current Aspect Ratio (xy) |
| 490 | `0x19a3740` | `0281` | `$$$/AE/MenuID/0281/CurrentAspectRatioxyz` | Current Aspect Ratio (xyz) |
| 491 | `0x19a3940` | `0282` | `$$$/AE/MenuID/0282/RevealSourceTextInTimeline` | Reveal Source Text In Timeline |
| 492 | `0x19a39a8` | `0283` | `$$$/AE/MenuID/0283/Auto` | Auto |
| 493 | `0x19a39c8` | `0283` | `$$$/AE/MenuID/0283/15` | 15 |
| 494 | `0x19a39e8` | `0283` | `$$$/AE/MenuID/0283/24` | 24 |
| 495 | `0x19a3a08` | `0283` | `$$$/AE/MenuID/0283/25` | 25 |
| 496 | `0x19a3a28` | `0283` | `$$$/AE/MenuID/0283/2997` | 29.97 |
| 497 | `0x19a3a48` | `0283` | `$$$/AE/MenuID/0283/30` | 30 |
| 498 | `0x19a3a68` | `0283` | `$$$/AE/MenuID/0283/5994` | 59.94 |
| 499 | `0x19a3a88` | `0283` | `$$$/AE/MenuID/0283/60` | 60 |
| 500 | `0x19a3aa8` | `0284` | `$$$/AE/MenuID/0284/Title/OutputMode` | Output Mode: |
| 501 | `0x19a3ae0` | `0284` | `$$$/AE/MenuID/0284/None` | None |
| 502 | `0x19a3b00` | `0285` | `$$$/AE/MenuID/0285/None` | None |
| 503 | `0x19a3b20` | `0286` | `$$$/AE/MenuID/0286/None` | None |
| 504 | `0x19a3b40` | `0287` | `$$$/AE/MenuID/0287/Title/Effects` | Effects |
| 505 | `0x19a3b70` | `0287` | `$$$/AE/MenuID/0287/AutoResize` | Auto Resize |
| 506 | `0x19a3ba0` | `0287` | `$$$/AE/MenuID/0287/ShowAnimationPresets` | Show Animation Presets |
| 507 | `0x19a3be0` | `0288` | `$$$/AE/MenuID/0288/Title/InfoPaletteWing` | Info Palette Wing |
| 508 | `0x19a3c20` | `0288` | `$$$/AE/MenuID/0288/AutoColorDisplay` | Auto Color Display |
| 509 | `0x19a3c58` | `0288` | `$$$/AE/MenuID/0288/Percent0100` | Percent (0-100) |
| 510 | `0x19a3c88` | `0288` | `$$$/AE/MenuID/0288/Web00FF` | Web (00-FF) |
| 511 | `0x19a3cb0` | `0288` | `$$$/AE/MenuID/0288/HSB` | HSB |
| 512 | `0x19a3cd0` | `0288` | `$$$/AE/MenuID/0288/8bpc0255` | 8-bpc (0-255) |
| 513 | `0x19a3d00` | `0288` | `$$$/AE/MenuID/0288/10bpc01023` | 10-bpc (0-1023) |
| 514 | `0x19a3d30` | `0288` | `$$$/AE/MenuID/0288/16bpc032768` | 16-bpc (0-32768) |
| 515 | `0x19a3d60` | `0288` | `$$$/AE/MenuID/0288/Decimal0010` | Decimal (0.0-1.0) |
| 516 | `0x19a3d98` | `0289` | `$$$/AE/MenuID/0289/Title/PixelUnits` | Pixel Units |
| 517 | `0x19a3dc8` | `0289` | `$$$/AE/MenuID/0289/8bpc0255` | 8-bpc (0-255) |
| 518 | `0x19a3df8` | `0289` | `$$$/AE/MenuID/0289/16bpc032768` | 16-bpc (0-32768) |
| 519 | `0x19a3e28` | `0289` | `$$$/AE/MenuID/0289/Decimal010` | Decimal (0-1.0) |
| 520 | `0x19a3e58` | `0290` | `$$$/AE/MenuID/0290/Title/Units` |  Units: |
| 521 | `0x19a3e80` | `0290` | `$$$/AE/MenuID/0290/8bpc0255` | 8-bpc (0-255) |
| 522 | `0x19a3eb0` | `0290` | `$$$/AE/MenuID/0290/16bpc032768` | 16-bpc (0-32768) |
| 523 | `0x19a3ee0` | `0290` | `$$$/AE/MenuID/0290/Decimal0010` | Decimal (0.0-1.0) |
| 524 | `0x19a3f18` | `0291` | `$$$/AE/MenuID/0291/Title/Preset` | Preset: |
| 525 | `0x19a3f40` | `0291` | `$$$/AE/MenuID/0291/Custom` | Custom |
| 526 | `0x19a3f68` | `0291` | `$$$/AE/MenuID/0291/Standard` | Standard |
| 527 | `0x19a3f90` | `0291` | `$$$/AE/MenuID/0291/Video` | Video |
| 528 | `0x19a3fb0` | `0291` | `$$$/AE/MenuID/0291/FullRange` | Full Range |
| 529 | `0x19a3fd8` | `0291` | `$$$/AE/MenuID/0291/OverRange` | Over Range |
| 530 | `0x19a4000` | `0292` | `$$$/AE/MenuID/0292/Title/PostRenderAction` | Post-Render Action: |
| 531 | `0x19a4040` | `0292` | `$$$/AE/MenuID/0292/None` | None |
| 532 | `0x19a4060` | `0292` | `$$$/AE/MenuID/0292/Title/Import` | Import |
| 533 | `0x19a4088` | `0292` | `$$$/AE/MenuID/0292/ImportReplaceUsage` | Import && Replace Usage |
| 534 | `0x19a40c8` | `0292` | `$$$/AE/MenuID/0292/Title/SetProxy` | Set Proxy |
| 535 | `0x19a40f8` | `0293` | `$$$/AE/MenuID/0293/Title/PostRenderAction` | Post-Render Action: |
| 536 | `0x19a4138` | `0293` | `$$$/AE/MenuID/0293/None` | None |
| 537 | `0x19a4158` | `0293` | `$$$/AE/MenuID/0293/Title/Import` | Import |
| 538 | `0x19a4180` | `0293` | `$$$/AE/MenuID/0293/ImportReplaceUsage` | Import && Replace Usage |
| 539 | `0x19a41c0` | `0293` | `$$$/AE/MenuID/0293/Title/SetProxy` | Set Proxy |
| 540 | `0x19a4208` | `0294` | `$$$/AE/MenuID/0294/WhenSelected` | When Selected |
| 541 | `0x19a4238` | `0294` | `$$$/AE/MenuID/0294/On` | On |
| 542 | `0x19a4258` | `0294` | `$$$/AE/MenuID/0294/Off` | Off |
| 543 | `0x19a4290` | `0295` | `$$$/AE/MenuID/0295/WhenSelected` | When Selected |
| 544 | `0x19a42c0` | `0295` | `$$$/AE/MenuID/0295/On` | On |
| 545 | `0x19a42e0` | `0295` | `$$$/AE/MenuID/0295/Off` | Off |
| 546 | `0x19a4300` | `0296` | `$$$/AE/MenuID/0296/EditText` | Edit Text... |
| 547 | `0x19a44d0` | `0296` | `$$$/AE/MenuID/0296/RevealSourceTextInTimeline` | Reveal Source Text In Timeline |
| 548 | `0x19a4520` | `0297` | `$$$/AE/MenuID/0297/Title/Color` | Color: |
| 549 | `0x19a4548` | `0297` | `$$$/AE/MenuID/0297/StraightUnmatted` | Straight (Unmatted) |
| 550 | `0x19a4580` | `0297` | `$$$/AE/MenuID/0297/PremultipliedMatted` | Premultiplied (Matted) |
| 551 | `0x19a4630` | `0302` | `$$$/AE/MenuID/0302/Off` | Off |
| 552 | `0x19a4650` | `0302` | `$$$/AE/MenuID/0302/DissolveFrontLayer` | Dissolve Front Layer |
| 553 | `0x19a4690` | `0302` | `$$$/AE/MenuID/0302/CrossDissolveFrontandBackLayers` | Cross Dissolve Front and Back Layers |
| 554 | `0x19a46e8` | `0304` | `$$$/AE/MenuID/0304/Title/FootageDimensions` | Footage Dimensions: |
| 555 | `0x19a4728` | `0304` | `$$$/AE/MenuID/0304/LayerSize` | Layer Size |
| 556 | `0x19a4750` | `0304` | `$$$/AE/MenuID/0304/DocumentSize` | Document Size |
| 557 | `0x19a4780` | `0305` | `$$$/AE/MenuID/0305/Title/LayerPipeline` | Layer Pipeline: |
| 558 | `0x19a47b8` | `0305` | `$$$/AE/MenuID/0305/None` | None |
| 559 | `0x19a47d8` | `0305` | `$$$/AE/MenuID/0305/MotionTrackerPoints` | Motion Tracker Points |
| 560 | `0x19a4818` | `0305` | `$$$/AE/MenuID/0305/Masks` | Masks |
| 561 | `0x19a4838` | `0305` | `$$$/AE/MenuID/0305/AnchorPointPath` | Anchor Point Path |
| 562 | `0x19a4888` | `0306` | `$$$/AE/MenuID/0306/Alpha` | Alpha |
| 563 | `0x19a48a8` | `0306` | `$$$/AE/MenuID/0306/Red` | Red |
| 564 | `0x19a48c8` | `0306` | `$$$/AE/MenuID/0306/Green` | Green |
| 565 | `0x19a48e8` | `0306` | `$$$/AE/MenuID/0306/Blue` | Blue |
| 566 | `0x19a4908` | `0306` | `$$$/AE/MenuID/0306/Luminance` | Luminance |
| 567 | `0x19a4950` | `0307` | `$$$/AE/MenuID/0307/General` | General |
| 568 | `0x19a4978` | `0307` | `$$$/AE/MenuID/0307/Previews` | Previews |
| 569 | `0x19a49a0` | `0307` | `$$$/AE/MenuID/0307/Display` | Display |
| 570 | `0x19a49c8` | `0307` | `$$$/AE/MenuID/0307/Title/Import` | Import |
| 571 | `0x19a49f0` | `0307` | `$$$/AE/MenuID/0307/Output` | Output |
| 572 | `0x19a4a18` | `0307` | `$$$/AE/MenuID/0307/GridsGuides` | Grids & Guides |
| 573 | `0x19a4a48` | `0307` | `$$$/AE/MenuID/0307/Labels` | Labels |
| 574 | `0x19a4a70` | `0307` | `$$$/AE/MenuID/0307/MemoryCache` | Memory & Cache |
| 575 | `0x19a4aa0` | `0307` | `$$$/AE/MenuID/0307/VideoPreview` | Video Preview |
| 576 | `0x19a4ad0` | `0307` | `$$$/AE/MenuID/0307/UserInterfaceColors` | User Interface Colors |
| 577 | `0x19a4b10` | `0307` | `$$$/AE/MenuID/0307/AutoSave` | Auto-Save |
| 578 | `0x19a4b38` | `0307` | `$$$/AE/MenuID/0307/Multiprocessing` | Multiprocessing |
| 579 | `0x19a4b70` | `0307` | `$$$/AE/MenuID/0307/AudioHardware` | Audio Hardware |
| 580 | `0x19a4ba0` | `0307` | `$$$/AE/MenuID/0307/AudioOutputMapping` | Audio Output Mapping |
| 581 | `0x19a4be0` | `0308` | `$$$/AE/MenuID/0308/None` | None |
| 582 | `0x19a4c00` | `0309` | `$$$/AE/MenuID/0309/None` | None |
| 583 | `0x19a4c20` | `0310` | `$$$/AE/MenuID/0310/None` | None |
| 584 | `0x19a4c40` | `0311` | `$$$/AE/MenuID/0311/None` | None |
| 585 | `0x19a4c60` | `0312` | `$$$/AE/MenuID/0312/Title/ImportKind` | Import Kind: |
| 586 | `0x19a4c98` | `0312` | `$$$/AE/MenuID/0312/Footage` | Footage |
| 587 | `0x19a4cc0` | `0312` | `$$$/AE/MenuID/0312/Composition` | Composition |
| 588 | `0x19a4cf0` | `0718` | `$$$/AE/MenuID/0718/Title/ImportKind` | Import Kind: |
| 589 | `0x19a4d28` | `0718` | `$$$/AE/MenuID/0718/Footage` | Footage |
| 590 | `0x19a4d50` | `0718` | `$$$/AE/MenuID/0718/Composition` | Composition |
| 591 | `0x19a4d80` | `0718` | `$$$/AE/MenuID/0718/CompositionRetainLayerSizes` | Composition - Retain Layer Sizes |
| 592 | `0x19a4de0` | `0313` | `$$$/AE/MenuID/0313/Faster` | Faster |
| 593 | `0x19a4e08` | `0313` | `$$$/AE/MenuID/0313/MoreAccurate` | More Accurate |
| 594 | `0x19a4e38` | `0314` | `$$$/AE/MenuID/0314/Title/DiskCache` | Disk Cache: |
| 595 | `0x19a4e68` | `0314` | `$$$/AE/MenuID/0314/CurrentSettings` | Current Settings |
| 596 | `0x19a4ea0` | `0314` | `$$$/AE/MenuID/0314/ReadOnly` | Read Only |
| 597 | `0x19a4ec8` | `0315` | `$$$/AE/MenuID/0315/Title/SoloSwitches` | Solo Switches: |
| 598 | `0x19a4f00` | `0315` | `$$$/AE/MenuID/0315/CurrentSettings` | Current Settings |
| 599 | `0x19a4f38` | `0315` | `$$$/AE/MenuID/0315/AllOff` | All Off |
| 600 | `0x19a4f60` | `0316` | `$$$/AE/MenuID/0316/Title/GuideLayers` | Guide Layers: |
| 601 | `0x19a4f98` | `0316` | `$$$/AE/MenuID/0316/CurrentSettings` | Current Settings |
| 602 | `0x19a4fd0` | `0316` | `$$$/AE/MenuID/0316/AllOff` | All Off |
| 603 | `0x19a5010` | `0317` | `$$$/AE/MenuID/0317/None` | None |
| 604 | `0x19a5030` | `0318` | `$$$/AE/MenuID/0318/None` | None |
| 605 | `0x19a5050` | `0319` | `$$$/AE/MenuID/0319/None` | None |
| 606 | `0x19a5070` | `0320` | `$$$/AE/MenuID/0320/None` | None |
| 607 | `0x19a5090` | `0321` | `$$$/AE/MenuID/0321/Title/VideoMonitorAspectRatio` | Video Monitor Aspect Ratio: |
| 608 | `0x19a50e0` | `0321` | `$$$/AE/MenuID/0321/Standard43` | Standard (4:3) |
| 609 | `0x19a5110` | `0321` | `$$$/AE/MenuID/0321/Widescreen169` | Widescreen (16:9) |
| 610 | `0x19a5148` | `0321` | `$$$/AE/MenuID/0321/DCDM18961` | DCDM (1.896:1) |
| 611 | `0x19a5178` | `0321` | `$$$/AE/MenuID/0321/Film13161` | Film (1.316:1) |
| 612 | `0x19a51b0` | `0322` | `$$$/AE/MenuID/0322/Title/VisibleGridGuides` | Visible Grid & Guides: |
| 613 | `0x19a51f8` | `0322` | `$$$/AE/MenuID/0322/ActionTitleSafe` | Action/Title Safe |
| 614 | `0x19a5230` | `0322` | `$$$/AE/MenuID/0322/ProportionalGrid` | Proportional Grid |
| 615 | `0x19a5268` | `0322` | `$$$/AE/MenuID/0322/Grid` | Grid |
| 616 | `0x19a5288` | `0322` | `$$$/AE/MenuID/0322/3DReferenceAxis` | 3D Reference Axis |
| 617 | `0x19a52e0` | `0323` | `$$$/AE/MenuID/0323/AdaptiveResolution` | Adaptive Resolution |
| 618 | `0x19a5320` | `0323` | `$$$/AE/MenuID/0323/OpenGLwhenpossible` | OpenGL (when possible) |
| 619 | `0x19a5360` | `0324` | `$$$/AE/MenuID/0324/Title/ColorDepth` | Color Depth: |
| 620 | `0x19a5398` | `0324` | `$$$/AE/MenuID/0324/CurrentSettings` | Current Settings |
| 621 | `0x19a53d0` | `0324` | `$$$/AE/MenuID/0324/8bitsperchannel` | 8 bits per channel |
| 622 | `0x19a5408` | `0324` | `$$$/AE/MenuID/0324/16bitsperchannel` | 16 bits per channel |
| 623 | `0x19a5440` | `0324` | `$$$/AE/MenuID/0324/32bitsperchannel` | 32 bits per channel |
| 624 | `0x19a5478` | `0325` | `$$$/AE/MenuID/0325/Title/OutputQuality` | Output Quality: |
| 625 | `0x19a54b0` | `0325` | `$$$/AE/MenuID/0325/Faster` | Faster |
| 626 | `0x19a54d8` | `0325` | `$$$/AE/MenuID/0325/MoreAccurate` | More Accurate |
| 627 | `0x19a5528` | `0326` | `$$$/AE/MenuID/0326/Manual` | Manual |
| 628 | `0x19a5550` | `0326` | `$$$/AE/MenuID/0326/Kodak5218ICCProfile` | Kodak 5218 ICC Profile |
| 629 | `0x19a55b0` | `0328` | `$$$/AE/MenuID/0328/64` | 64 |
| 630 | `0x19a55d0` | `0328` | `$$$/AE/MenuID/0328/128` | 128 |
| 631 | `0x19a55f0` | `0328` | `$$$/AE/MenuID/0328/256` | 256 |
| 632 | `0x19a5610` | `0328` | `$$$/AE/MenuID/0328/512` | 512 |
| 633 | `0x19a5630` | `0328` | `$$$/AE/MenuID/0328/1024` | 1024 |
| 634 | `0x19a5650` | `0328` | `$$$/AE/MenuID/0328/2048` | 2048 |
| 635 | `0x19a5670` | `0328` | `$$$/AE/MenuID/0328/4096` | 4096 |
| 636 | `0x19a56c8` | `0332` | `$$$/AE/MenuID/0332/None` | None |
| 637 | `0x19a57d8` | `0365` | `$$$/AE/MenuID/0365/Title/ParametricMeshType` | Mesh Type |
| 638 | `0x19a5810` | `0700` | `$$$/AE/MenuID/0700/Title/CollectSourceFiles` | Collect Source Files: |
| 639 | `0x19a5858` | `0700` | `$$$/AE/MenuID/0700/All` | All |
| 640 | `0x19a5878` | `0700` | `$$$/AE/MenuID/0700/ForAllComps` | For All Comps |
| 641 | `0x19a58a8` | `0700` | `$$$/AE/MenuID/0700/ForSelectedComps` | For Selected Comps |
| 642 | `0x19a58e0` | `0700` | `$$$/AE/MenuID/0700/ForQueuedComps` | For Queued Comps |
| 643 | `0x19a5918` | `0700` | `$$$/AE/MenuID/0700/NoneProjectonly` | None (Project only) |
| 644 | `0x19a5950` | `0702` | `$$$/AE/MenuID/0702/Title/AnimatorTLWMenu` | Animator TLW Menu |
| 645 | `0x19a59f0` | `0013` | `$$$/AE/MenuID/0013/Title/Animation` | &Animation |
| 646 | `0x19a6008` | `1280` | `$$$/AE/MenuID/1280/Title/Layer` | Layer |
| 647 | `0x19a6030` | `1281` | `$$$/AE/MenuID/1281/Title/Language` | Language |
| 648 | `0x19a6060` | `3000` | `$$$/AE/MenuID/3000/Title/EffectPop` | Effect_Pop |
| 649 | `0x19a6090` | `4000` | `$$$/AE/MenuID/4000/Title/Format` | Format |
| 650 | `0x19a60b8` | `4001` | `$$$/AE/MenuID/4001/Title/ImportAs` | Import As |
| 651 | `0x19a60e8` | `4001` | `$$$/AE/MenuID/4001/Footage` | Footage |
| 652 | `0x19a6110` | `4001` | `$$$/AE/MenuID/4001/Composition` | Composition |
| 653 | `0x19a6140` | `4001` | `$$$/AE/MenuID/4001/CompositionRetainLayerSizes` | Composition - Retain Layer Sizes |
| 654 | `0x19a6190` | `4001` | `$$$/AE/MenuID/4001/Project` | Project |
| 655 | `0x19a61b8` | `4268` | `$$$/AE/MenuID/4268/Title/FileTypes` | File Types |
| 656 | `0x19a61e8` | `5000` | `$$$/AE/MenuID/5000/Stabilize` | Stabilize |
| 657 | `0x19a6210` | `5000` | `$$$/AE/MenuID/5000/StabilizePosition` | Stabilize Position |
| 658 | `0x19a6248` | `5000` | `$$$/AE/MenuID/5000/StabilizeRotation` | Stabilize Rotation |
| 659 | `0x19a6280` | `5000` | `$$$/AE/MenuID/5000/StabilizePositionRotation` | Stabilize Position & Rotation |
| 660 | `0x19a62e0` | `5001` | `$$$/AE/MenuID/5001/TrackPosition` | Track Position |
| 661 | `0x19a6310` | `5001` | `$$$/AE/MenuID/5001/TrackRotation` | Track Rotation |
| 662 | `0x19a6340` | `5001` | `$$$/AE/MenuID/5001/TrackPositionRotation` | Track Position & Rotation |
| 663 | `0x19a6388` | `5001` | `$$$/AE/MenuID/5001/AffineCornerPin` | Affine Corner Pin |
| 664 | `0x19a63c0` | `5001` | `$$$/AE/MenuID/5001/PerspectiveCornerPin` | Perspective Corner Pin |
| 665 | `0x19a6428` | `5002` | `$$$/AE/MenuID/5002/1128` | 1/128 |
| 666 | `0x19a6448` | `5002` | `$$$/AE/MenuID/5002/1256` | 1/256 |
| 667 | `0x19a6468` | `5003` | `$$$/AE/MenuID/5003/Title/Layer` | Layer |
| 668 | `0x19a64d0` | `5006` | `$$$/AE/MenuID/5006/ContinueTracking` | Continue Tracking |
| 669 | `0x19a6508` | `5006` | `$$$/AE/MenuID/5006/StopTracking` | Stop Tracking |
| 670 | `0x19a6538` | `5006` | `$$$/AE/MenuID/5006/ExtrapolateMotion` | Extrapolate Motion |
| 671 | `0x19a6570` | `5006` | `$$$/AE/MenuID/5006/AdaptFeature` | Adapt Feature |
| 672 | `0x19a65c8` | `5007` | `$$$/AE/MenuID/5007/XandY` | X and Y |
| 673 | `0x19a65f0` | `5007` | `$$$/AE/MenuID/5007/XOnly` | X Only |
| 674 | `0x19a6610` | `5007` | `$$$/AE/MenuID/5007/YOnly` | Y Only |
| 675 | `0x19a6630` | `5008` | `$$$/AE/MenuID/5008/ContinueTracking` | Continue Tracking |
| 676 | `0x19a6668` | `5008` | `$$$/AE/MenuID/5008/StopTracking` | Stop Tracking |
| 677 | `0x19a6698` | `5008` | `$$$/AE/MenuID/5008/ExtrapolateMotion` | Extrapolate Motion |
| 678 | `0x19a66d0` | `5008` | `$$$/AE/MenuID/5008/AdaptFeature` | Adapt Feature |
| 679 | `0x19a6740` | `0334` | `$$$/AE/MenuID/0334/Title/SaveAs` | Save As |
| 680 | `0x19a6800` | `0344` | `$$$/AE/MenuID/0344/Title/MaskMotionBlur` | Mask Motion Blur |
| 681 | `0x19b2a70` | `0239` | `$$$/AE/MenuID/0239/CreateDataFootageLayerKeyframes` | Create Keyframes from Data |
| 682 | `0x19b2ac0` | `0239` | `$$$/AE/MenuID/0239/CreateSet` | Create Layer Set |
| 683 | `0x19e70f8` | `0013` | `$$$/AE/MenuID/0013/TrackInMocha` | Track in Mocha AE |
| 684 | `0x1ab7550` | `0238` | `$$$/AE/MenuID/0238/ReplaceWithPrecompUsedOnce` | Replace with Precomp (used 1 time) |
| 685 | `0x1ab75b0` | `0238` | `$$$/AE/MenuID/0238/ReplaceWithPrecompUsedMany` | Replace with Precomp (used @0 times) |
| 686 | `0x1ab7610` | `0238` | `$$$/AE/MenuID/0238/ReplaceWithManyPrecomps` | Replace with @0 Precomps |
| 687 | `0x1ab76e8` | `0345` | `$$$/AE/MenuID/0345/GuideEditPosition` | Edit Position...  (@0) |

---

## 3. Expressions Engine (`javascript-1.0`) & Template Render Queue / Output Module (F9)

- **Mesin Aktif Terverifikasi**: `javascript-1.0` (`"Project Settings Expression Engine" = "javascript-1.0"` di `Prefs.txt` baris 2839 dan `<ExEn><string>javascript-1.0</string></ExEn>` di `Prefs-indep-general.txt` baris 18). Mesin legacy `extendscript` tetap tersedia per proyek via `app.project.expressionEngine`.
- **Keamanan & Performa**: `"Expression Timeout Time (seconds)" = "20"`, `AE.RecycleExpressionEnginesR = true`, `Expressions.CacheSubProperties = true`, `Expressions.PopulateSubProperties = true`, `CacheTimeInvariantExpressionValues = true`.

### 1. `["Expression Editor Settings (v9)"]` — Complete Key/Value & Identifier Dump

**Total Keys**: 39

#### 1.1 Editor Configuration Keys (Non-Identifier Settings)

| Key | Type | Value |
|---|---|---|
| `Auto Complete - Auto Hide When No Matches` | `hex` | `00` |
| `Auto Complete - Delay To Show Seconds (0-1)` | `str` | `0.050000` |
| `Auto Complete - Enabled` | `hex` | `01` |
| `Auto Complete - Is Case Sensitive` | `hex` | `00` |
| `Auto Complete - Maximum Character Box Width` | `str` | `40` |
| `Auto Complete - Minimum Characters Required For Match Against Expression` | `str` | `3` |
| `Bracing - Enable Auto Indent` | `hex` | `01` |
| `Bracing - Enable Brace Insert` | `hex` | `01` |
| `Bracing - Enable Brace Matching` | `hex` | `01` |
| `Current Expression Theme` | `str` | `After Effects Classic Dark` |
| `Expression Theme List` | `0x1F`-delimited list (28) | `Custom`, `A Merestone`, `After Effects Classic Dark`, `After Effects Classic Light`, `After Effects Green Cache`, `After Effects High Contrast`, `After Effects Pastel`, `Basic Dark`, `Basic Light`, `Classic`, `Cloak-O-Nut`, `Down N' Away`, `Grayscale Dark`, `Grayscale Light`, `Hauf Dark`, `Hauf Light`, `Labels`, `Low Light`, `Monakai`, `Neon`, `Playground`, `Raven`, `Slate`, `Solarized Dark`, `Solarized Light`, `Terminal`, `Yellow Alert`, `Zakai` |
| `Folding - Enable` | `hex` | `01` |
| `Folding - Preset Option (0: Arrow, 1: Plus Minus, 2: Circle Tree, 3: Square Tree"")` | `str` | `3` |
| `Folding - Show Margin` | `hex` | `01` |
| `Font Size` | `str` | `12.000000` |
| `Indent - Enable Backspace Unindents` | `hex` | `01` |
| `Indent Guides - Enabled` | `hex` | `00` |
| `Inline Errors - Enabled` | `hex` | `01` |
| `Show Line Numbers` | `hex` | `01` |
| `Syntax Highlighting - Enabled` | `hex` | `01` |
| `Tabs - Enable Use Tabs` | `hex` | `01` |
| `Tabs - Tab Width` | `str` | `4` |
| `Word Wrap - Word Wrap Mode (0: None, 1: Word, 3: Character)` | `str` | `1` |

#### 1.2 Expression Language Identifiers, Keywords & Parameters (Verbatim, Complete)

##### `Identifiers - AE Cinema4D` (72 tokens)

```text
backAmbient backBrightness backColor backDiffuse backHue backIndexOfRefraction backMetal backMetal backOpacity backReflectionRolloff backReflectionSharpness backSaturation backSpecularIntensity backSpecularShininess backTransparency backTransparencyRolloff bevelAmbient bevelBrightness bevelColor bevelDepth bevelDiffuse bevelHue bevelIndexOfRefraction bevelMetal bevelMetal bevelOpacity bevelReflectionRolloff bevelReflectionSharpness bevelSaturation bevelSpecularIntensity bevelSpecularShininess bevelStyle bevelTransparency bevelTransparencyRolloff extrusionDepth frontAmbient frontBrightness frontColor frontDiffuse frontHue frontIndexOfRefraction frontMetal frontMetal frontOpacity frontReflectionRolloff frontReflectionSharpness frontSaturation frontSpecularIntensity frontSpecularShininess frontTransparency frontTransparencyRolloff geometryOption holeBevelDepth reflectionIntensity reflectionRolloff reflectionSharpness sideAmbient sideBrightness sideColor sideDiffuse sideHue sideIndexOfRefraction sideMetal sideMetal sideOpacity sideReflectionRolloff sideReflectionSharpness sideSaturation sideSpecularIntensity sideSpecularShininess sideTransparency sideTransparencyRolloff
```

Tokens: `backAmbient`, `backBrightness`, `backColor`, `backDiffuse`, `backHue`, `backIndexOfRefraction`, `backMetal`, `backMetal`, `backOpacity`, `backReflectionRolloff`, `backReflectionSharpness`, `backSaturation`, `backSpecularIntensity`, `backSpecularShininess`, `backTransparency`, `backTransparencyRolloff`, `bevelAmbient`, `bevelBrightness`, `bevelColor`, `bevelDepth`, `bevelDiffuse`, `bevelHue`, `bevelIndexOfRefraction`, `bevelMetal`, `bevelMetal`, `bevelOpacity`, `bevelReflectionRolloff`, `bevelReflectionSharpness`, `bevelSaturation`, `bevelSpecularIntensity`, `bevelSpecularShininess`, `bevelStyle`, `bevelTransparency`, `bevelTransparencyRolloff`, `extrusionDepth`, `frontAmbient`, `frontBrightness`, `frontColor`, `frontDiffuse`, `frontHue`, `frontIndexOfRefraction`, `frontMetal`, `frontMetal`, `frontOpacity`, `frontReflectionRolloff`, `frontReflectionSharpness`, `frontSaturation`, `frontSpecularIntensity`, `frontSpecularShininess`, `frontTransparency`, `frontTransparencyRolloff`, `geometryOption`, `holeBevelDepth`, `reflectionIntensity`, `reflectionRolloff`, `reflectionSharpness`, `sideAmbient`, `sideBrightness`, `sideColor`, `sideDiffuse`, `sideHue`, `sideIndexOfRefraction`, `sideMetal`, `sideMetal`, `sideOpacity`, `sideReflectionRolloff`, `sideReflectionSharpness`, `sideSaturation`, `sideSpecularIntensity`, `sideSpecularShininess`, `sideTransparency`, `sideTransparencyRolloff`

##### `Identifiers - AE Functions v2` (64 tokens)

```text
comp() createPath() dataKeyCount() dataKeyTimes() dataKeyValues() dataValue() degreesToRadians() ease() easeIn() easeOut() effect() footage() framesToTime() fromComp() fromCompToSurface() fromCompVec() fromWorld() fromWorldVec() gaussRandom() hexToRgb() hslToRgb() inTangents() isClosed() key() layer() layerByComment() linear() loopIn() loopInDuration() loopOut() loopOutDuration() mask() nearestKey() noise() normalOnPath() outTangents() param() pointOnPath() points() posterizeTime() propertyGroup() radiansToDegrees() random() rgbToHsl() sampleImage() seedRandom() smooth() sourceRectAtTime() sourceTime() speedAtTime() tangentOnPath() temporalWiggle() timeToCurrentFormat() timeToFeetAndFrames() timeToFrames() timeToNTSCTimecode() timeToTimecode() toComp() toCompVec() toWorld() toWorldVec() valueAtTime() velocityAtTime() wiggle()
```

Tokens: `comp()`, `createPath()`, `dataKeyCount()`, `dataKeyTimes()`, `dataKeyValues()`, `dataValue()`, `degreesToRadians()`, `ease()`, `easeIn()`, `easeOut()`, `effect()`, `footage()`, `framesToTime()`, `fromComp()`, `fromCompToSurface()`, `fromCompVec()`, `fromWorld()`, `fromWorldVec()`, `gaussRandom()`, `hexToRgb()`, `hslToRgb()`, `inTangents()`, `isClosed()`, `key()`, `layer()`, `layerByComment()`, `linear()`, `loopIn()`, `loopInDuration()`, `loopOut()`, `loopOutDuration()`, `mask()`, `nearestKey()`, `noise()`, `normalOnPath()`, `outTangents()`, `param()`, `pointOnPath()`, `points()`, `posterizeTime()`, `propertyGroup()`, `radiansToDegrees()`, `random()`, `rgbToHsl()`, `sampleImage()`, `seedRandom()`, `smooth()`, `sourceRectAtTime()`, `sourceTime()`, `speedAtTime()`, `tangentOnPath()`, `temporalWiggle()`, `timeToCurrentFormat()`, `timeToFeetAndFrames()`, `timeToFrames()`, `timeToNTSCTimecode()`, `timeToTimecode()`, `toComp()`, `toCompVec()`, `toWorld()`, `toWorldVec()`, `valueAtTime()`, `velocityAtTime()`, `wiggle()`

##### `Identifiers - AE Math Vectors` (10 tokens)

```text
add() clamp() cross() div() dot() length() lookAt() mul() normalize() sub()
```

Tokens: `add()`, `clamp()`, `cross()`, `div()`, `dot()`, `length()`, `lookAt()`, `mul()`, `normalize()`, `sub()`

##### `Identifiers - AE Properties` (146 tokens)

```text
acceptsLights acceptsShadows active activeCamera ambient anchorPoint aperture appearsInReflections audioActive audioLevels bgColor bitsPerChannel blurLevel cameraOption castsShadows chapter color colorDepth comment composite compositingOption coneAngle coneFeather content continue copies correlation cuePointName dash depthOfField detail diffuse displayStartTime duration effectOpacity enabled endOpacity endPoint eventCuePoint expansion falloff falloffDistance feather fillRule focusDistance frameDuration frameTarget fullPath gap hasAudio hasParent hasVideo height highlightGain highlightSaturation highlightThreshold index innerRadius innerRoundness inPoint intensity invert irisAspectRatio irisDiffractionFringe irisRotation irisRoundness irisShape lightOption lightTransmission linearBlending lineCap lineJoin marker maskExpansion maskFeather maskOpacity materialOption metal miterLimit name ntscDropFrame numKeys numLayers offset offset opacity orientation outerRadius outerRoundness outPoint parameters parent path pixelAspect pointOfInterest position property propertyIndex protectedRegion radius randomSeed ridgesPerSegment rotation roundness scale shadowDarkness shadowDiffusion shininess shutterAngle shutterPhase size skew skewAxis source sourceData spatialPhase specular specularIntensity specularShininess speed startOpacity startPoint startTime strokeWidth temporalPhase thisComp thisLayer thisProject thisProperty time timeRemap transform trimMultipleShapes type url value velocity width wigglesSecond xPosition xRotation yPosition yRotation zoom zPosition zRotation
```

Tokens: `acceptsLights`, `acceptsShadows`, `active`, `activeCamera`, `ambient`, `anchorPoint`, `aperture`, `appearsInReflections`, `audioActive`, `audioLevels`, `bgColor`, `bitsPerChannel`, `blurLevel`, `cameraOption`, `castsShadows`, `chapter`, `color`, `colorDepth`, `comment`, `composite`, `compositingOption`, `coneAngle`, `coneFeather`, `content`, `continue`, `copies`, `correlation`, `cuePointName`, `dash`, `depthOfField`, `detail`, `diffuse`, `displayStartTime`, `duration`, `effectOpacity`, `enabled`, `endOpacity`, `endPoint`, `eventCuePoint`, `expansion`, `falloff`, `falloffDistance`, `feather`, `fillRule`, `focusDistance`, `frameDuration`, `frameTarget`, `fullPath`, `gap`, `hasAudio`, `hasParent`, `hasVideo`, `height`, `highlightGain`, `highlightSaturation`, `highlightThreshold`, `index`, `innerRadius`, `innerRoundness`, `inPoint`, `intensity`, `invert`, `irisAspectRatio`, `irisDiffractionFringe`, `irisRotation`, `irisRoundness`, `irisShape`, `lightOption`, `lightTransmission`, `linearBlending`, `lineCap`, `lineJoin`, `marker`, `maskExpansion`, `maskFeather`, `maskOpacity`, `materialOption`, `metal`, `miterLimit`, `name`, `ntscDropFrame`, `numKeys`, `numLayers`, `offset`, `offset`, `opacity`, `orientation`, `outerRadius`, `outerRoundness`, `outPoint`, `parameters`, `parent`, `path`, `pixelAspect`, `pointOfInterest`, `position`, `property`, `propertyIndex`, `protectedRegion`, `radius`, `randomSeed`, `ridgesPerSegment`, `rotation`, `roundness`, `scale`, `shadowDarkness`, `shadowDiffusion`, `shininess`, `shutterAngle`, `shutterPhase`, `size`, `skew`, `skewAxis`, `source`, `sourceData`, `spatialPhase`, `specular`, `specularIntensity`, `specularShininess`, `speed`, `startOpacity`, `startPoint`, `startTime`, `strokeWidth`, `temporalPhase`, `thisComp`, `thisLayer`, `thisProject`, `thisProperty`, `time`, `timeRemap`, `transform`, `trimMultipleShapes`, `type`, `url`, `value`, `velocity`, `width`, `wigglesSecond`, `xPosition`, `xRotation`, `yPosition`, `yRotation`, `zoom`, `zPosition`, `zRotation`

##### `Identifiers - AE Text v2` (65 tokens)

```text
advanced amount anchorPointGrouping animator basedOn blur characterAlignment characterOffset characterRange characterValue easeHigh easeLow end fillAndStroke groupingAlignment interCharacterBlending lineAnchor lineSpacing mode moreOption pathOption randomizeOrder selector shape smoothness sourceText start text trackingAmount trackingType units createStyle() style getStyleAt() fontSize setFontSize() font setFont() setText() isFauxBold setFauxBold() isFauxItalic setFauxItalic() isAllCaps setAllCaps() isSmallCaps setSmallCaps() tracking setTracking() leading setLeading() autoLeading setAutoLeading() baselineShift setBaselineShift() applyFill setApplyFill() fillColor setFillColor() applyStroke setApplyStroke() strokeColor setStrokeColor() strokeWidth setStrokeWidth()
```

Tokens: `advanced`, `amount`, `anchorPointGrouping`, `animator`, `basedOn`, `blur`, `characterAlignment`, `characterOffset`, `characterRange`, `characterValue`, `easeHigh`, `easeLow`, `end`, `fillAndStroke`, `groupingAlignment`, `interCharacterBlending`, `lineAnchor`, `lineSpacing`, `mode`, `moreOption`, `pathOption`, `randomizeOrder`, `selector`, `shape`, `smoothness`, `sourceText`, `start`, `text`, `trackingAmount`, `trackingType`, `units`, `createStyle()`, `style`, `getStyleAt()`, `fontSize`, `setFontSize()`, `font`, `setFont()`, `setText()`, `isFauxBold`, `setFauxBold()`, `isFauxItalic`, `setFauxItalic()`, `isAllCaps`, `setAllCaps()`, `isSmallCaps`, `setSmallCaps()`, `tracking`, `setTracking()`, `leading`, `setLeading()`, `autoLeading`, `setAutoLeading()`, `baselineShift`, `setBaselineShift()`, `applyFill`, `setApplyFill()`, `fillColor`, `setFillColor()`, `applyStroke`, `setApplyStroke()`, `strokeColor`, `setStrokeColor()`, `strokeWidth`, `setStrokeWidth()`

##### `Identifiers - AE Text v2 beta` (90 tokens)

```text
advanced amount anchorPointGrouping animator basedOn blur characterAlignment characterOffset characterRange characterValue easeHigh easeLow end fillAndStroke groupingAlignment interCharacterBlending lineAnchor lineSpacing mode moreOption pathOption randomizeOrder selector shape smoothness sourceText start text trackingAmount trackingType units createStyle() style getStyleAt() fontSize setFontSize() font setFont() setText() isFauxBold setFauxBold() isFauxItalic setFauxItalic() isAllCaps setAllCaps() isSmallCaps setSmallCaps() tracking setTracking() leading setLeading() autoLeading setAutoLeading() baselineShift setBaselineShift() applyFill setApplyFill() fillColor setFillColor() applyStroke setApplyStroke() strokeColor setStrokeColor() strokeWidth setStrokeWidth() tsume setTsume() verticalScaling setVerticalScaling() horizontalScaling setHorizontalScaling() lineJoin setLineJoin() baselineOption setBaselineOption() digitSet setDigitSet() isLigature setLigature() baselineDirection setBaselineDirection() kerningType setKerningType() kerning setKerning() replaceText() isVerticalText isHorizontalText isPointText isParagraphText
```

Tokens: `advanced`, `amount`, `anchorPointGrouping`, `animator`, `basedOn`, `blur`, `characterAlignment`, `characterOffset`, `characterRange`, `characterValue`, `easeHigh`, `easeLow`, `end`, `fillAndStroke`, `groupingAlignment`, `interCharacterBlending`, `lineAnchor`, `lineSpacing`, `mode`, `moreOption`, `pathOption`, `randomizeOrder`, `selector`, `shape`, `smoothness`, `sourceText`, `start`, `text`, `trackingAmount`, `trackingType`, `units`, `createStyle()`, `style`, `getStyleAt()`, `fontSize`, `setFontSize()`, `font`, `setFont()`, `setText()`, `isFauxBold`, `setFauxBold()`, `isFauxItalic`, `setFauxItalic()`, `isAllCaps`, `setAllCaps()`, `isSmallCaps`, `setSmallCaps()`, `tracking`, `setTracking()`, `leading`, `setLeading()`, `autoLeading`, `setAutoLeading()`, `baselineShift`, `setBaselineShift()`, `applyFill`, `setApplyFill()`, `fillColor`, `setFillColor()`, `applyStroke`, `setApplyStroke()`, `strokeColor`, `setStrokeColor()`, `strokeWidth`, `setStrokeWidth()`, `tsume`, `setTsume()`, `verticalScaling`, `setVerticalScaling()`, `horizontalScaling`, `setHorizontalScaling()`, `lineJoin`, `setLineJoin()`, `baselineOption`, `setBaselineOption()`, `digitSet`, `setDigitSet()`, `isLigature`, `setLigature()`, `baselineDirection`, `setBaselineDirection()`, `kerningType`, `setKerningType()`, `kerning`, `setKerning()`, `replaceText()`, `isVerticalText`, `isHorizontalText`, `isPointText`, `isParagraphText`

##### `Keywords - JS Arrays` (36 tokens)

```text
concat() copyWithin() entries() every() fill() filter() find() findIndex() flat() flatMap() forEach() from() includes() indexOf() isArray() isView() join() keys() lastIndexOf() length map() of() pop() push() reduce() reduceRight() reverse() shift() slice() some() sort() splice() toLocaleString() toString() unshift() values()
```

Tokens: `concat()`, `copyWithin()`, `entries()`, `every()`, `fill()`, `filter()`, `find()`, `findIndex()`, `flat()`, `flatMap()`, `forEach()`, `from()`, `includes()`, `indexOf()`, `isArray()`, `isView()`, `join()`, `keys()`, `lastIndexOf()`, `length`, `map()`, `of()`, `pop()`, `push()`, `reduce()`, `reduceRight()`, `reverse()`, `shift()`, `slice()`, `some()`, `sort()`, `splice()`, `toLocaleString()`, `toString()`, `unshift()`, `values()`

##### `Keywords - JS Date Constants` (44 tokens)

```text
getDate() getDay() getFullYear() getHours() getMilliseconds() getMinutes() getMonth() getSeconds() getTime() getTimezoneOffset() getUTCDate() getUTCDay() getUTCFullYear() getUTCHours() getUTCMilliseconds() getUTCMinutes() getUTCMonth() getUTCSeconds() now() parse() setDate() setFullYear() setHours() setMilliseconds() setMinutes() setMonth() setSeconds() setTime() setUTCDate() setUTCFullYear() setUTCHours() setUTCMilliseconds() setUTCMinutes() setUTCMonth() setUTCSeconds() toDateString() toISOString() toJSON() toLocaleDateString() toLocaleString() toLocaleTimeString() toTimeString() toUTCString() UTC()
```

Tokens: `getDate()`, `getDay()`, `getFullYear()`, `getHours()`, `getMilliseconds()`, `getMinutes()`, `getMonth()`, `getSeconds()`, `getTime()`, `getTimezoneOffset()`, `getUTCDate()`, `getUTCDay()`, `getUTCFullYear()`, `getUTCHours()`, `getUTCMilliseconds()`, `getUTCMinutes()`, `getUTCMonth()`, `getUTCSeconds()`, `now()`, `parse()`, `setDate()`, `setFullYear()`, `setHours()`, `setMilliseconds()`, `setMinutes()`, `setMonth()`, `setSeconds()`, `setTime()`, `setUTCDate()`, `setUTCFullYear()`, `setUTCHours()`, `setUTCMilliseconds()`, `setUTCMinutes()`, `setUTCMonth()`, `setUTCSeconds()`, `toDateString()`, `toISOString()`, `toJSON()`, `toLocaleDateString()`, `toLocaleString()`, `toLocaleTimeString()`, `toTimeString()`, `toUTCString()`, `UTC()`

##### `Keywords - JS Math` (35 tokens)

```text
abs() acos() acosh() asin() asinh() atan() atan2() atanh() cbrt() ceil() clz32() cos() cosh() exp() expm1() floor() fround() hypot() imul() log() log1p() log2() log10() max() min() pow() random() round() sign() sin() sinh() sqrt() tan() tanh() trunc()
```

Tokens: `abs()`, `acos()`, `acosh()`, `asin()`, `asinh()`, `atan()`, `atan2()`, `atanh()`, `cbrt()`, `ceil()`, `clz32()`, `cos()`, `cosh()`, `exp()`, `expm1()`, `floor()`, `fround()`, `hypot()`, `imul()`, `log()`, `log1p()`, `log2()`, `log10()`, `max()`, `min()`, `pow()`, `random()`, `round()`, `sign()`, `sin()`, `sinh()`, `sqrt()`, `tan()`, `tanh()`, `trunc()`

##### `Keywords - JS Math Constants` (9 tokens)

```text
E LN10 LN2 LOG10E LOG2E Math PI SQRT1_2 SQRT2
```

Tokens: `E`, `LN10`, `LN2`, `LOG10E`, `LOG2E`, `Math`, `PI`, `SQRT1_2`, `SQRT2`

##### `Keywords - JS Number Constants` (18 tokens)

```text
EPSILON isFinite() isInteger() isNaN() isSafeInteger() MAX_SAFE_INTEGER MAX_VALUE MIN_SAFE_INTEGER MIN_VALUE NaN NEGATIVE_INFINITY parseFloat() parseInt() POSITIVE_INFINITY toExponential() toFixed() toLocaleString() toPrecision()
```

Tokens: `EPSILON`, `isFinite()`, `isInteger()`, `isNaN()`, `isSafeInteger()`, `MAX_SAFE_INTEGER`, `MAX_VALUE`, `MIN_SAFE_INTEGER`, `MIN_VALUE`, `NaN`, `NEGATIVE_INFINITY`, `parseFloat()`, `parseInt()`, `POSITIVE_INFINITY`, `toExponential()`, `toFixed()`, `toLocaleString()`, `toPrecision()`

##### `Keywords - JS Object Constants` (27 tokens)

```text
assign() create() defineProperties() defineProperty() entries() freeze() fromEntries() getOwnPropertyDescriptor() getOwnPropertyDescriptors() getOwnPropertyNames() getOwnPropertySymbols() getPrototypeOf() hasOwnProperty() is() isExtensible() isFrozen() isPrototypeOf() isSealed() keys() preventExtensions() propertyIsEnumerable() seal() setPrototypeOf() toLocaleString() toString() valueOf() values()
```

Tokens: `assign()`, `create()`, `defineProperties()`, `defineProperty()`, `entries()`, `freeze()`, `fromEntries()`, `getOwnPropertyDescriptor()`, `getOwnPropertyDescriptors()`, `getOwnPropertyNames()`, `getOwnPropertySymbols()`, `getPrototypeOf()`, `hasOwnProperty()`, `is()`, `isExtensible()`, `isFrozen()`, `isPrototypeOf()`, `isSealed()`, `keys()`, `preventExtensions()`, `propertyIsEnumerable()`, `seal()`, `setPrototypeOf()`, `toLocaleString()`, `toString()`, `valueOf()`, `values()`

##### `Keywords - JS Primitives` (9 tokens)

```text
Array Number Object String Symbol false null true undefined
```

Tokens: `Array`, `Number`, `Object`, `String`, `Symbol`, `false`, `null`, `true`, `undefined`

##### `Keywords - JS Reserved` (79 tokens)

```text
abstract all() apply() arguments bind() boolean break byte call() case catch char class clear() const constructor continue debugger decodeURI() decodeURIComponent() default delete delete() do double else encodeURI() encodeURIComponent() eval() export extends final finally finally() float for function get() goto has() if implements import in instanceof int interface let long native new package private protected prototype public race() reject() resolve() return set() short static stringify() super switch synchronized then() this throw throws transient try typeof var void volatile while yield
```

Tokens: `abstract`, `all()`, `apply()`, `arguments`, `bind()`, `boolean`, `break`, `byte`, `call()`, `case`, `catch`, `char`, `class`, `clear()`, `const`, `constructor`, `continue`, `debugger`, `decodeURI()`, `decodeURIComponent()`, `default`, `delete`, `delete()`, `do`, `double`, `else`, `encodeURI()`, `encodeURIComponent()`, `eval()`, `export`, `extends`, `final`, `finally`, `finally()`, `float`, `for`, `function`, `get()`, `goto`, `has()`, `if`, `implements`, `import`, `in`, `instanceof`, `int`, `interface`, `let`, `long`, `native`, `new`, `package`, `private`, `protected`, `prototype`, `public`, `race()`, `reject()`, `resolve()`, `return`, `set()`, `short`, `static`, `stringify()`, `super`, `switch`, `synchronized`, `then()`, `this`, `throw`, `throws`, `transient`, `try`, `typeof`, `var`, `void`, `volatile`, `while`, `yield`

##### `Keywords - JS Strings` (33 tokens)

```text
charAt() charCodeAt() codePointAt() concat() endsWith() fromCharCode() fromCodePoint() includes() indexOf() lastIndexOf() localeCompare() match() normalize() padEnd() padStart() raw() repeat() replace() search() slice() split() startsWith() substr() substring() toLocaleLowerCase() toLocaleUpperCase() toLowerCase() toString() toUpperCase() trim() trimEnd() trimStart() valueOf()
```

Tokens: `charAt()`, `charCodeAt()`, `codePointAt()`, `concat()`, `endsWith()`, `fromCharCode()`, `fromCodePoint()`, `includes()`, `indexOf()`, `lastIndexOf()`, `localeCompare()`, `match()`, `normalize()`, `padEnd()`, `padStart()`, `raw()`, `repeat()`, `replace()`, `search()`, `slice()`, `split()`, `startsWith()`, `substr()`, `substring()`, `toLocaleLowerCase()`, `toLocaleUpperCase()`, `toLowerCase()`, `toString()`, `toUpperCase()`, `trim()`, `trimEnd()`, `trimStart()`, `valueOf()`

##### `Parameters - AE Loop` (4 tokens)

```text
cycle continue pingpong offset
```

Tokens: `cycle`, `continue`, `pingpong`, `offset`

**Total Expression Editor identifier/keyword/parameter tokens across 16 groups**: **741**

### 2. Render Settings Templates (`Adobe After Effects 24.6 Prefs-indep-render.txt`)

**Section**: `["Render Settings Preference Section v70 "]` (note trailing space in section header)

#### 2.1 Default Index Bindings

| Preference Key | Index | Resolved Template Name |
|---|---:|---|
| `Default RS Index` | `0` | `Best Settings` |
| `Pre-render RS Index` | `0` | `Best Settings` |
| `Proxy Movie RS Index` | `3` | `Draft Settings` |
| `Proxy Still RS Index` | `0` | `Best Settings` |
| `Still Frame RS Index` | `1` | `Current Settings` |

#### 2.2 Complete Render Settings Template List

| Index | Exact Template Name | Notes |
|---:|---|---|
| `0` | `Best Settings` | User-visible built-in template |
| `1` | `Current Settings` | User-visible built-in template |
| `2` | `DV Settings` | User-visible built-in template |
| `3` | `Draft Settings` | User-visible built-in template |
| `4` | `Multi-Machine Settings` | User-visible built-in template |
| `5` | `_HIDDEN X-Factor` | Hidden internal template |

### 3. Output Module Templates (`Adobe After Effects 24.6 Prefs-indep-output.txt`)

#### 3.1 Preference & Index Bindings (`["Output Module Preference Section v28"]`)

| Preference Key | Value | Resolved Template Name |
|---|---|---|
| `Default OM Index` | `3` | `H.264 - Match Render Settings - 15 Mbps` |
| `Pre-render OM Index` | `7` | `Lossless` |
| `Proxy Movie OM Index` | `7` | `Lossless` |
| `Save Current Preview OM Index` | `3` | `H.264 - Match Render Settings - 15 Mbps` |
| `Still Frame OM Index` | `10` | `Photoshop` |
| `H264 Templates Created` | `01` | Flag |
| `High Quality Templates Created` | `01` | Flag |

#### 3.2 Complete Output Module Template List (Indices `0`–`17`)

| Index | Exact Template Name (watch whitespace!) | File Info Tokens | Format / Codec Signature |
|---:|---|---|---|
| `0` | `AIFF 48kHz` | `FXTCFXTC, AIFF, FIEL` | `AIFF` |
| `1` | `Alpha Only` | `FXTCFXTC, .AVI, FIEL` | `AVIV???? BID` |
| `2` | `H.264 - Match Render Settings -  5 Mbps` | `FXTCFXTC, H264, FIEL` | `H264NICKavc1` |
| `3` | `H.264 - Match Render Settings - 15 Mbps` | `FXTCFXTC, H264, FIEL` | `H264NICKavc1` |
| `4` | `H.264 - Match Render Settings - 40 Mbps` | `FXTCFXTC, H264, FIEL` | `H264NICKavc1` |
| `5` | `High Quality` | `FXTCFXTC, MooV, FIEL` | `MooV????apcn` |
| `6` | `High Quality with Alpha` | `FXTCFXTC, MooV, FIEL` | `MooV????ap4h` |
| `7` | `Lossless` | `FXTCFXTC, .AVI, FIEL` | `AVIV???? BID` |
| `8` | `Lossless with Alpha` | `FXTCFXTC, .AVI, FIEL` | `AVIV???? BID` |
| `9` | `Multi-Machine Sequence` | `FXTCFXTC, 8BPS, FIEL` | `8BPS` |
| `10` | `Photoshop` | `FXTCFXTC, 8BPS, FIEL` | `8BPS` |
| `11` | `TIFF Sequence with Alpha` | `FXTCFXTC, TIF , FIEL` | `TIF ` |
| `12` | `_HIDDEN X-Factor 16` | `FXTCFXTC, png!, FIEL` | `png!` |
| `13` | `_HIDDEN X-Factor 16 Premul` | `FXTCFXTC, png!, FIEL` | `png!` |
| `14` | `_HIDDEN X-Factor 32` | `FXTCFXTC, 8BPS, FIEL` | `8BPS` |
| `15` | `_HIDDEN X-Factor 32 Premul` | `FXTCFXTC, 8BPS, FIEL` | `8BPS` |
| `16` | `_HIDDEN X-Factor 8` | `FXTCFXTC, png!, FIEL` | `png!` |
| `17` | `_HIDDEN X-Factor 8 Premul` | `FXTCFXTC, png!, FIEL` | `png!` |

---

## 4. Antarmuka CLI (`aerender.exe`, `AfterFX.com`, `AfterFX.exe`, `commandLineRenderer.jsx`, F10)

### 1. Installed CLI & Host Binaries (PE Subsystem & PDB Verification)

| Binary | Size (bytes) | PE Magic | PE Subsystem | PDB Path (Exact Binary String + Offset) | Role |
|---|---:|---|---|---|---|
| `aerender.exe` | 54,736 | `0x20b` (PE32+ x64) | `3` (`IMAGE_SUBSYSTEM_WINDOWS_CUI`, Console) | `0x8138`: `D:\releases\dva\build\mb\msvs_win32_x64\Release\x64\build\dva_mp\aerender\aerender\aerender.pdb` | Console render controller; spawns or reuses `AfterFX` (`-noui`), opens TCP socket (`-port`), invokes `gAECommandLineRenderer.Render(...)` via `DoScript` |
| `AfterFX.com` | 44,496 | `0x20b` (PE32+ x64) | `3` (`IMAGE_SUBSYSTEM_WINDOWS_CUI`, Console) | `0x5b30`: `D:\releases\dva\build\mb\msvs_win32_x64\Release\x64\build\dva_mp\afterfx-console\afterfx-console\AfterFX-console.pdb` | Console-subsystem wrapper; imports `?AEWinMain@@YAHPEBG_N11111110000@Z` (`0x6b88`) from `AfterFXLib.dll` (`0x6bac`), allowing synchronous console wait, stdio attachment, and exit code propagation |
| `AfterFX.exe` | 1,282,000 | `0x20b` (PE32+ x64) | `2` (`IMAGE_SUBSYSTEM_WINDOWS_GUI`, GUI) | `0x7858`: `D:\releases\dva\build\mb\msvs_win32_x64\Release\x64\build\dva_mp\AfterEffects\AfterEffects\AfterFX.pdb` | Windows GUI-subsystem launcher; imports `?AEWinMain@@YAHPEBG_N11111110000@Z` (`0x90c6`) from `AfterFXLib.dll` (`0x90ea`); returns immediately when invoked from console unless waited on |
| `AfterFXLib.dll` | 49,967,056 | `0x20b` (PE32+ x64) | `2` (`IMAGE_SUBSYSTEM_WINDOWS_GUI`, DLL) | `0x1c078b0`: `D:\releases\dva\build\mb\msvs_win32_x64\Release\x64\build\dva_mp\AfterFXLib\AfterFXLib\AfterFXLib.pdb` | Core engine (`CEggApp`, `AEWinMain`, `MainMain`, `boost::program_options` unified parser, legacy UTF-16LE flag parser, MenuIDs, WatchFolder) |

---

### 2. `aerender.exe` Verbatim Outputs

#### 2.1 `aerender.exe -version`
- **Command**: `"C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\aerender.exe" -version`
- **Observed Exit Code**: `15`
- **Verbatim Output**:
```text
aerender version 24.6.1x2
```

#### 2.2 `aerender.exe -help`
- **Command**: `"C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\aerender.exe" -help`
- **Observed Exit Code**: `2` (`EXIT_SHOW_USAGE`)
- **Verbatim Output**:
```text
aerender version 24.6.1x2
USAGE:
   1] aerender renders After Effects comps. The render may be performed either
      by an already running instance of AE or by a newly invoked instance. By
      default, aerender will invoke a new instance of AE, even if one is
      already running. To change this, see the "-reuse" flag below.
   2] aerender takes a series of optional arguments.
      Some are single flags, like "-reuse". Some come in flag-argument
      pairs, like "-project project_path". And one comes in a triplet,
      -mem_usage image_cache_percent max_mem_percent.
   3] aerender with 0 arguments, or with any argument equaling "-help" 
      or "-h", prints this usage message.
   4] The arguments are:
      "-h"                    print this usage message
      "-help"                 print this usage message
      "-reuse"                use this flag if you want to try and reuse
                              an already running instance of AE to perform the
                              render.  By default, aerender will launch a new
                              instance of After Effects, even if one is already
                              running.  But, if AE is already running, and the
                              "-reuse" flag is provided, then aerender will
                              ask the already running instance of AE to perform
                              the render. Whenever aerender launches a new
                              instance of AE, it will tell AE to quit when
                              rendering is completed; otherwise, it will not
                              quit AE. Also, the preferences will be written
                              to file upon quit when the "-reuse" flag is
                              specified; otherwise it will not be written.
      "-project project_path" where project_path is a file path or URI
                              specifying a project file to open. 
                              If none is provided, aerender will work with the
                              currently open project.
                              If no project is open and no project is provided,
                              an error will result.
      "-teamproject project_name"	where project_name is a name of a
                              team project to open.
      "-comp comp_name"       where comp_name specifies a comp to be rendered.
                              If the comp is in the render queue already, and
                              in a queueable state, then (only) the first
                              queueable instance of that comp on the render
                              queue will be rendered. If the comp is in the
                              project but not in the render queue, then it will
                              be added to the render queue and rendered.
                              If no -comp argument is provided, aerender will
                              render the entire render queue as is. In this
                              case (no -comp), the only other arguments used
                              will be -project, -log, -v, -mem_usage, and
                              -close; the -RStemplate, -OMtemplate, -output,
                              -s, -e,  and -i arguments will be ignored.
      "-rqindex index_in_render_queue"       where index_in_render_queue specifies a
                              render queue item to be rendered. Options that make
                              sense when rendering a single render queue item
                              are available like with the -comp flag.
      "-RStemplate render_settings_template"  where render_settings_template
                              is the name of a template to apply to the render
                              queue item.If the template does not exist it is
                              an error.
                              Default is to use the render template already
                              defined for the item.
      "-renderSettings render_settings"  where render_settings is a formatted
                              list of individual render settings to
                              override in the render queue item, after any 
                              RS templates have been applied. If no render
                              queue item is specified it is an error. Settings
                              are in the form "key1: value1; key2: value2" 
                              Keys and values are defined by the After Effects
                              Guide for Render Settings. See EXAMPLES below.
      "-OMtemplate output_module_template"  where output_module_template
                              is the name of a template to apply to the
                              output module. If the template does not exist
                              it is an error.
                              Default is to use the template already defined
                              for the output module.
      "-outputSettings output_settings"  where output_setting is a formatted
                              list of individual output module settings to
                              override in the render queue item, after any 
                              OM templates have been applied. If no render
                              queue item is specified it is an error. Settings
                              are in the form "key1: value1; key2: value2" 
                              Keys and values are defined by the After Effects
                              Guide for Output Module Settings. See EXAMPLES below.
      "-output output_path"  where output_path is a file path or URI
                              specifying the destination render file.
                              Default is the path already in the project file.
      "-log logfile_path"     where logfile_path is a file path or URI
                              specifying the location of the log file.
                              Default is stdout.
      "-s start_frame"        where start_frame is the first frame to render.
                              Default is the start frame in the file.
      "-e end_frame"          where end_frame is the last frame to render.
                              Note, this is "inclusive;" the final frame
                              will be rendered.
                              Default is the end frame in the file.
      "-i increment"          where increment is the number of frames to
                              advance before rendering a new frame. A value
                              of 1 (the default) results in a normal rendering
                              of all frames. Higher increments will repeat the
                              same (frame increment-1) times and then render a
                              new one, starting the cycle again. Higher values
                              result in faster renders but choppier motion.
                              Default is 1.
      "-mem_usage image_cache_percent max_mem_percent"
                              where image_cache_percent specifies the maximum
                              percent of memory used to cache already rendered
                              images/footage, and max_mem_percent specifies
                              the total percent of memory that can be 
                              used by After Effects.
      "-mfr mfr_flag max_cpu_percent"
                              where mfr_flag ("ON"|"OFF") specifies if
                              Multi-Frame Rendering should be used, and
                              max_cpu_percent (1-100) specifies the desired maximum
                              CPU percentage power to use during rendering.
                              Because Multi-Frame Rendering has the ability
                              to use 100 percent of your CPU's capability, you may
                              choose to limit the CPU power so other
                              applications can be used.
                              max_cpu_percent will be ignored when the mfr_flag
                              is set to "OFF".
      "-v verbose_flag"       where verbose_flag specifies the type of
                              messages reported.  Possible values are ERRORS
                              (prints only fatal and problem errors) or 
                              ERRORS_AND_PROGRESS (prints progress of rendering
                              as well).
                              Default value is ERRORS_AND_PROGRESS.
      "-close close_flag"     where close_flag specifies whether or not to
                              close the project when done rendering, and
                              whether or not to save changes. If close_flag is
                              DO_NOT_SAVE_CHANGES, project will be closed
                              without saving changes. If close_flag is
                              SAVE_CHANGES, project will be closed and changes
                              will be saved. If close_flag is DO_NOT_CLOSE the
                              project will be left open; but the project is
                              left open only if using an already-running
                              instance of AE, since new invocations of AE must
                              always close and quit when done.
                              Default value is DO_NOT_SAVE_CHANGES.
      "-sound sound_flag"     where sound_flag specifies whether or not to play
                              a sound when rendering is complete. Possible
                              values are "ON" or "OFF".
                              Default value is "OFF".
      "-version"              displays the version number of aerender to the
                              console. Does not render.
      "-continueOnMissingFootage"  
                              Do not stop rendering on missing footage. Log and
                              render with placeholder color bars.
   5] EXAMPLES:
      To render just Comp 1 to a specified file:
          aerender -project c:\projects\proj1.aep -comp "Comp 1"
                   -output c:\output\proj1\proj1.avi
      To render everything in the render queue as is in the project file:
          aerender -project c:\projects\proj1.aep
      To render frames 1-10 using multi-machine render:
          aerender -project c:\projects\proj1.aep -comp "Comp 1" -s 1 -e 10
                   -RStemplate "Multi-Machine Settings"
                   -OMtemplate "Multi-Machine Sequence"
                   -output c:\output\proj1\frames[####].psd
      To render Comp 1 at Draft quality, Half resolution with top 4 lines cropped:
          aerender -project c:\projects\proj1.aep -comp "Comp 1"
                   -renderSettings "Resolution: Half; Quality: Draft"
                   -outputSettings "Crop: true; Crop Top: 4"
```

---

### 3. Complete `aerender.exe` Flag Matrix (22 Documented + 3 Internal/Deprecated)

#### 3.1 The 22 Documented Flags (`aerender.exe -help`)

| # | Flag | Arity & Arguments | Default | Parsing & Runtime Behavior (`aerender.exe` + `commandLineRenderer.jsx`) |
|---:|---|---|---|---|
| 1 | `-h` | 0 args | — | Handled by `aerender.exe` directly (prints usage and exits with code `2`) |
| 2 | `-help` | 0 args | — | Handled by `aerender.exe` (exit `2`); also checked in `commandLineRenderer.jsx:418` (`EXIT_SHOW_USAGE = 2`) |
| 3 | `-reuse` | 0 args | Launch new AE | Handled by `aerender.exe @ 0x7764`. Without `-reuse`, launches a new `AfterFX` with `-noui` and quits AE on finish; WITH `-reuse`, targets an existing AE instance and passes `-doSavePrefsOnQuit` (`0x7770`) so prefs are written on quit |
| 4 | `-project` | 1 arg: `<project_path>` | Currently open project | `commandLineRenderer.jsx:295,691-703`: Closes `app.project` (`DO_NOT_SAVE_CHANGES`) if non-null, opens via `app.openFast(new File(path))`. Errors (`EXIT_AERENDER_RUNTIME = 7/8`) if `!app.project` |
| 5 | `-teamproject` | 1 arg: `<project_name>` | None | `commandLineRenderer.jsx:299,707-718`: Closes `app.project` (`DO_NOT_SAVE_CHANGES`) if non-null, calls `app.openTeamProject(name)` |
| 6 | `-comp` | 1 arg: `<comp_name>` | Entire RQ as-is | `commandLineRenderer.jsx:303,722-742`: Calls `GetFirstQueuedRQItemWithName` (matches `QUEUED` or `NEEDS_OUTPUT`, skips `WILL_CONTINUE` & `UNQUEUED`); if none, searches `app.project.item(i)` for `CompItem` and calls `renderQueue.items.add(comp)`. Sets all other queueable items `render = false` (`EstablishAsOnlyQueuedItem`). If omitted (and no `-rqindex`), renders entire RQ as-is and ignores `-RStemplate`, `-OMtemplate`, `-output`, `-s`, `-e`, `-i` (and errors on `-renderSettings`/`-outputSettings`) |
| 7 | `-rqindex` | 1 arg: `<1-based index>` | None | `commandLineRenderer.jsx:307,724-731`: Parsed via `parseInt(...)`; selects `app.project.renderQueue.item(index)` (`1..numItems`), isolates it via `EstablishAsOnlyQueuedItem`, and unlocks single-item flags (`-RStemplate`, `-OMtemplate`, `-output`, `-s`, `-e`, `-i`, `-renderSettings`, `-outputSettings`). Ignored if `-comp` is also given (`if/else if`) |
| 8 | `-RStemplate` | 1 arg: `<template_name>` | Existing item template | `commandLineRenderer.jsx:311,745-756`: Validates against `rqi.templates` (`EXIT_AERENDER_RUNTIME` if missing), calls `rqi.applyTemplate(name)`. Warns and ignores if no `rqi` |
| 9 | `-renderSettings` | 1 arg: `"k1: v1; k2: v2"` | None | `commandLineRenderer.jsx:319,255-273,766-774`: Parsed by `my_settingsStringToObject()` and applied via `rqi.setSetting(k, v)` **after** `-RStemplate`. Errors (`EXIT_AERENDER_RUNTIME`) if no `rqi` |
| 10 | `-OMtemplate` | 1 arg: `<template_name>` | Existing OM(1) template | `commandLineRenderer.jsx:315,776-788`: Validates against `rqi.outputModule(1).templates`, calls `rqi.outputModule(1).applyTemplate(name)`. Warns and ignores if no `rqi` |
| 11 | `-outputSettings` | 1 arg: `"k1: v1; k2: v2"` | None | `commandLineRenderer.jsx:323,255-273,789-797`: Applied via `rqi.outputModule(1).setSetting(k, v)` **after** `-OMtemplate`. Errors (`EXIT_AERENDER_RUNTIME`) if no `rqi` |
| 12 | `-output` | 1 arg: `<output_path>` | Project's existing OM path | `commandLineRenderer.jsx:327,806-821`: Sets `rqi.outputModule(1).file = new File(path)`. If `rqi.status == RQItemStatus.NEEDS_OUTPUT` and no `-output`, throws `EXIT_AERENDER_RUNTIME` |
| 13 | `-log` | 1 arg: `<logfile_path>` | stdout (TCP `-port`) | `commandLineRenderer.jsx:331,601-633`: Opens `new File(path)` in `"w"` mode, closes `-port` socket, sets `this.has_user_log_file = true` (which shifts exit codes `3->4`, `5->6`, `7->8`, `9->10`). Note: closing socket disables `checkParentDied()`! |
| 14 | `-s` | 1 arg: `<start_frame>` | File start frame | `commandLineRenderer.jsx:335,824-855`: Computes `start_time = -rqi.comp.displayStartTime + ((parseInt(s,10) - app.project.displayStartFrame) * rqi.comp.frameDuration)`, preserves `end_time` if `-e` omitted, sets `rqi.timeSpanStart` and `rqi.timeSpanDuration` |
| 15 | `-e` | 1 arg: `<end_frame>` | File end frame | `commandLineRenderer.jsx:339,842-855`: Inclusive end frame — adds `+ 1.0`: `end_frame_plus_one = parseInt(e,10) + 1.0 - app.project.displayStartFrame` |
| 16 | `-i` | 1 arg: `<increment>` | `1` (`skipFrames = 0`) | `commandLineRenderer.jsx:343,858-875`: Validated `1 <= increment <= 100` (`EXIT_SYNTAX_ERROR = 3/4` otherwise); sets `rqi.skipFrames = increment - 1` |
| 17 | `-mem_usage` | 2 args: `<cache_%> <max_%>` | Existing prefs | `commandLineRenderer.jsx:347,661-663`: Calls `app.setMemoryUsageLimits(image_cache_percent, max_mem_percent)` |
| 18 | `-mfr` | 2 args: `<ON\|OFF> <max_cpu_%>` | Existing prefs | `commandLineRenderer.jsx:352,667-687`: Accepts `"ON"`/`"on"`/`"OFF"`/`"off"` (`EXIT_SYNTAX_ERROR` otherwise), calls `app.setMultiFrameRenderingConfig(bool, max_cpu_percent)`. Note: requires 2 args even when `"OFF"` |
| 19 | `-v` | 1 arg: `<ERRORS\|ERRORS_AND_PROGRESS>` | `ERRORS_AND_PROGRESS` | `commandLineRenderer.jsx:357,635-643,879-881`: `ERRORS` sets `is_verbose_mode = false`; `ERRORS_AND_PROGRESS` sets `is_verbose_mode = true` and sets `cur_item.logType = LogType.ERRORS_AND_PER_FRAME_INFO` on queued items |
| 20 | `-close` | 1 arg: `<DO_NOT_SAVE_CHANGES\|SAVE_CHANGES\|DO_NOT_CLOSE>` | `DO_NOT_SAVE_CHANGES` | `commandLineRenderer.jsx:361,644-650,1044-1058`: Calls `app.project.close(...)` in `finally`. `DO_NOT_CLOSE` only leaves project open when `-reuse` is used on an already-running AE (new AE instances quit on finish) |
| 21 | `-sound` | 1 arg: `<ON\|OFF>` | `"OFF"` | `commandLineRenderer.jsx:365,651-658,1060-1092`: Saves `"Misc Section" / "Play sound when render finishes"` (`PREF_Type_MACHINE_INDEPENDENT`), sets `1` (`ON`/`on`) or `0` (`OFF`/`off`), restores in `finally` |
| 22 | `-continueOnMissingFootage` | 0 args | `false` (stop on missing) | `commandLineRenderer.jsx:375,41,580,587`: Sets `in_stop_on_missing_frame = false` -> `app.reportErrorOnMissingFrame = false` (resets to `false` in outer `finally`) |

#### 3.2 Internal / Deprecated Flags Parsed by `commandLineRenderer.jsx` & `aerender.exe`

| Flag | Source Evidence | Behavior |
|---|---|---|
| `-port <port>` | `aerender.exe @ 0x7838`; `commandLineRenderer.jsx:287-294,469-511` | Passed automatically by `aerender.exe` (`localhost:<port>` or `<port>`). `SetupDefaultLog()` opens an ExtendScript `new Socket()` with `"UTF-8"` encoding (`EXIT_CANNOT_OPEN_SOCKET = 11` on failure) to stream logs back to `aerender.exe`, which converts UTF-8 to Windows OEM codepage (`commandLineRenderer.jsx:492-499`) |
| `-doSavePrefsOnQuit` | `aerender.exe @ 0x7770`; `commandLineRenderer.jsx:369-374,434-437,576` | Checked in `finally` via `app.setSavePreferencesOnQuit(this.IsSavePrefsArgGiven(my_Render.arguments))`; passed by `aerender.exe` when `-reuse` is specified |
| `-mp` | `commandLineRenderer.jsx:380-382` | Deprecated 1-arg no-op (`num_args_parsed = 1; // no op, deprecated.`) retained for backwards compatibility with legacy Render Multiple Frames simultaneously flag |

---

### 4. `commandLineRenderer.jsx` Internal Mechanics, Exit Codes & Verified Quirks

**File**: `C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\Scripts\Startup\commandLineRenderer.jsx` (1,118 lines)

#### 4.1 Bootstrap & `DoScript` Invocation (`aerender.exe` -> `AfterFX`)
- `aerender.exe` launches `AfterFX` with `-noui` (`0x7a7c`) (or targets an existing instance with `-reuse` `0x7764`), binds a local TCP listener (`0x7958`..`0x7a48`: `Unable to create socket` / `Unable to bind` / `Unable to listen` / `Unable to accept`), and sends a `DoScript` payload (`0x77cb`, `0x7810`, `0x7848`):
  ```text
  DoScript "if (typeof gAECommandLineRenderer == 'undefined' ) { app.exitCode = 13;} else { gAECommandLineRenderer.Render(...); }"
  ```
- If `commandLineRenderer.jsx` failed to load at startup, `app.exitCode` becomes `13` and `aerender.exe` prints (`0x757b`):  
  `aerender ERROR: the script commandLineRenderer.jsx was not properly loaded.`

#### 4.2 TCP Socket Heartbeat (`checkParentDied()`, lines 130–140)
- `checkParentDied()` checks `if (gAECommandLineRenderer.log_file instanceof Socket) { if (!gAECommandLineRenderer.log_file.connected) { app.project.renderQueue.stopRendering(); result = true; } }`.
- Invoked at:
  1. Start of `my_Render()` (line 533)
  2. Before `this.ReallyRender()` (line 560)
  3. Before `app.project.renderQueue.render(true)` (line 889)
  4. Every `app.onError` callback (`my_onError`, line 151)
- **Caveat**: When `-log <logfile_path>` is used, `SetupDefaultLog` opens the socket first (so errors opening `-log` can still be reported), then **closes the socket** and reassigns `this.log_file = user_log_file` (lines 628–631). Once reassigned to a `File`, `log_file instanceof Socket` is `false`, so parent-death detection no longer stops an in-progress render.

#### 4.3 Complete Exit Code Table (`commandLineRenderer.jsx:47-77` + `aerender.exe`)

| Code | Constant / Source | Prefix | Meaning |
|---:|---|---|---|
| `0` | `EXIT_OK` (line 47) | `""` | Render/execution succeeded (`app.exitCode = 0` at line 541) |
| `1` | `EXIT_FAILURE_CODE_FROM_APP` (line 48) | `"ERROR: "` | Failure code from After Effects application |
| `2` | `EXIT_SHOW_USAGE` (line 49) | `"USAGE: "` | Usage printed (`-h`, `-help`, or 0 args; verified `EXIT:2` from `aerender.exe -help`) |
| `3` | `EXIT_SYNTAX_ERROR` (line 50) | `"SYNTAX ERROR: "` | CLI flag syntax/validation error (e.g., missing flag value, illegal flag, bad `-v`/`-close`/`-sound`/`-mfr`/`-i`) — **stdout/socket log** |
| `4` | `EXIT_SYNTAX_ERROR_USER_LOG` (line 51) | `"SYNTAX ERROR: "` | Same as `3`, when `-log` user log file is active (`has_user_log_file == true`) |
| `5` | `EXIT_OTHER_SCRIPTING_ERROR` (line 52) | `"ERROR: "` | Other scripting error — **stdout/socket log** |
| `6` | `EXIT_OTHER_SCRIPTING_ERROR_USER_LOG` (line 53) | `"ERROR: "` | Same as `5`, when `-log` user log file is active |
| `7` | `EXIT_AERENDER_RUNTIME` (line 54) | `"ERROR: "` | `aerender` runtime logic error (no project, comp not found, rqindex out of range, missing template, `NEEDS_OUTPUT` without `-output`, `-renderSettings`/`-outputSettings` without `rqi`) — **stdout/socket log** |
| `8` | `EXIT_AERENDER_RUNTIME_USER_LOG` (line 55) | `"ERROR: "` | Same as `7`, when `-log` user log file is active |
| `9` | `EXIT_AE_RUNTIME` (line 56) | `"ERROR: "` | After Effects runtime error (`PROBLEM` / `FATAL` in `my_onError`, bad `-log` path, or uncaught `catch(error)`) — **stdout/socket log** |
| `10` | `EXIT_AE_RUNTIME_USER_LOG` (line 57) | `"ERROR: "` | Same as `9`, when `-log` user log file is active |
| `11` | `EXIT_CANNOT_OPEN_SOCKET` (line 58) | `"ERROR: "` | ExtendScript `Socket.open(in_port_address, "UTF-8")` failed |
| `12` | `EXIT_CODE_NO_LONGER_IN_USE` (line 59) | `""` | Deprecated / unused |
| `13` | `aerender.exe @ 0x77cb, 0x7810` | — | `typeof gAECommandLineRenderer == 'undefined'` (`commandLineRenderer.jsx` missing or not loaded) |
| `15` | `aerender.exe -version` (observed) | — | Returned by `aerender.exe -version` after printing `aerender version 24.6.1x2` |

#### 4.4 Verified Quirks & Edge Cases in `commandLineRenderer.jsx`
1. **`-renderSettings` / `-outputSettings` parser (`my_settingsStringToObject`, lines 255–273)**: Splits on `";"` then `":"`, using custom regex `trim(s)` (explicitly noting ExtendScript lacks `JSON` and `String.prototype.trim()`). **Quirk**: A trailing `";"` produces an empty element where `kv_array[1]` is `undefined` (throws in `trim(kv_array[1])`), and any value containing `":"` (e.g., Windows drive path or timecode) is truncated at the first colon (`kv_array[1]`).
2. **`-rqindex` null-dereference risk (`line 725`)**: `this.log_file.writeln("rqindex " + ...)` is called unconditionally without checking `if (this.log_file != null)`, unlike lines 736/747/778/817/826/863. (Safe only when `-port` or `-log` succeeded.)
3. **`-sound` restore falsy-zero bug (`line 1087`)**: `if (this.saved_sound_setting)` skips restoring `"Play sound when render finishes"` back to `0` if the user's pre-existing preference was `0` (Off), because `0` is falsy in JS.
4. **Inclusive `-e` frame math (`lines 840–853`)**: Adds `+ 1.0` to `parseInt(this.in_end_frame, 10)` because `RenderQueueItem.timeSpanDuration` is exclusive of the end frame.
5. **Dual `-project` + `-teamproject` (`lines 691–718`)**: If both are passed, `-project` opens first and `-teamproject` immediately closes it (`DO_NOT_SAVE_CHANGES`) and opens the team project.
6. **First-error-wins (`lines 211–214`)**: `my_SetExitCode` only sets `app.exitCode` if it is still `EXIT_OK` (`0`).

---

### 5. `AfterFX.com`, `AfterFX.exe`, `AfterFXLib.dll` & `Scripting.aex` CLI Flags

#### 5.1 Binary Evidence Summary

1. **Launcher Early-Scan UTF-16LE Table** (identical in both `AfterFX.com @ 0x5330..0x53f8` and `AfterFX.exe @ 0x6e10..0x6ed8`, mapped into `AEWinMain(wchar_t const*, ...)`):
   `-re`, `-noerr`, `-noui`, `-debug`, `-livelink`, `-selflink`, `-headlessonly`, `-rquiet`, `-rq`, `-mp`, `-nohomeonlaunch`, `--run_test=`.
2. **`AfterFXLib.dll` Legacy UTF-16LE Parser Table** (`0x19b7e20..0x19b7e74`, plus ASCII flags at `0x19b7ec8..0x19b7ee0` & `0x19683c0..0x19683e0`):
   UTF-16LE: `wf` (`0x19b7e20`), `ep` (`0x19b7e28`), `rquiet` (`0x19b7e30`), `rq` (`0x19b7e40`), `r` (`0x19b7e48`), `ro` (`0x19b7e4c`), `rk` (`0x19b7e54`), `s` (`0x19b7e5c`), `sq` (`0x19b7e60`), `so` (`0x19b7e68`), `l` (`0x19b7e70`), `m` (`0x19b7e74`).  
   ASCII: `-t ` (`0x19683c0`), `-m ` (`0x19683c4`), `-M ` (`0x19683c8`), `-nostartupscreen` (`0x19b7ec8`), `-specifier` (`0x19b7ee0`).
3. **`AfterFXLib.dll` `boost::program_options` Unified Options** (`0x1a49b38..0x1a49c58`):
   - Header: `"After effects command line options"` (`0x1a49b38`)
   - `unified` (`0x1a49b98`): `"Tell AE to use the unified options described below"` (`0x1a49b60`)
   - `help,h` (`0x1a49bb8`): `"Print help, and exit"` (`0x1a49ba0`)
   - `version,v` (`0x1a49be0`): `"Print AE version, and exit"` (`0x1a49bc0`) -> `"AfterEffects version 24.6.1x2"` (`0x1a49c48..0x1a49c58`)
   - `noerr,N` (`0x1a49c00`): `"Quiet errors"` (`0x1a49bf0`)
   - `noui,U` (`0x1a49c1c`): `"Hide user interface"` (`0x1a49c08`)
   - `execute,e` (`0x1a49c38`): `"Execute script"` (`0x1a49c28`)
4. **`Scripting.aex` Script Guard Strings**:
   - `0xbfc770` (`-ro` at `0xbfc811`, `-so` at `0xbfc818`): `$$$/AE/Scripting/LStr/0049=Attempt was made to run a second script while another script was already running. Second script was not run. Try launching AE with the -ro or -so flag to override this behavior.`
   - `0xbfc840`: `$$$/AE/Scripting/LStr/0050=... Try using #{lsquo}DoScript #{quot}your_script_here#{quot} with override#{rsquo} to change this behavior.`
   - `0xbfa3c7`: `DoScriptUTF8`

#### 5.2 Complete CLI Flag Inventory Table (`AfterFX.com` / `AfterFX.exe`)

| Flag | Binary / Offset Evidence | Documented / Observed Purpose |
|---|---|---|
| `-r <script.jsx>` | `AfterFXLib.dll @ 0x19b7e48` (`r` UTF-16LE) | Run ExtendScript `.jsx`/`.jsxbin` file (blocked if another script is already running unless `-ro`) |
| `-ro <script.jsx>` | `AfterFXLib.dll @ 0x19b7e4c` (`ro` UTF-16LE); `Scripting.aex @ 0xbfc811` | Run ExtendScript file, overriding the concurrent-script guard |
| `-s "<code_or_expr>"` | `AfterFXLib.dll @ 0x19b7e5c` (`s` UTF-16LE) | Execute inline ExtendScript string (used by `aerender.exe` via `DoScript` / `WM_COPYDATA`) |
| `-so "<code>"` | `AfterFXLib.dll @ 0x19b7e68` (`so` UTF-16LE); `Scripting.aex @ 0xbfc818` | Execute inline ExtendScript string, overriding the concurrent-script guard |
| `-rk` / `-sq` / `-ep` | `AfterFXLib.dll @ 0x19b7e54` (`rk`), `0x19b7e60` (`sq`), `0x19b7e28` (`ep`) | Internal/legacy script & entry-point flags in `AfterFXLib.dll` UTF-16LE parser table |
| `-noui` / `-U` / `--noui` | `AfterFX.com @ 0x5348`, `AfterFX.exe @ 0x6e28`, `AfterFXLib.dll @ 0x1a49c1c` (`noui,U`), `aerender.exe @ 0x7a7c` | Suppress/hide UI (`app.isUISuppressed == true`); loads `HeadlessPlugin Loading.log` instead of `Plugin Loading.log` |
| `-headlessonly` | `AfterFX.com @ 0x5398`, `AfterFX.exe @ 0x6e78`, `AfterFXLib.dll @ 0x1f4b6a7` (`i_headless_onlyB`) | Strict headless mode (no GUI initialization) |
| `-noerr` / `-N` | `AfterFX.com @ 0x5338`, `AfterFX.exe @ 0x6e18`, `AfterFXLib.dll @ 0x1a49c00` (`noerr,N`) | Quiet error dialogs |
| `-m` / `-M` | `AfterFX.com @ 0x53d0` (`-mp`), `AfterFX.exe @ 0x6eb0` (`-mp`), `AfterFXLib.dll @ 0x19b7e74` (`m`), `0x19683c4..0x19683e0` (`-m `, `-M `) | Allow launching multiple/new After Effects instance(s) |
| `-re` | `AfterFX.com @ 0x5330`, `AfterFX.exe @ 0x6e10` | Launch in Render Engine mode (`app.isRenderEngine == true`) |
| `-rquiet` / `-rq` | `AfterFX.com @ 0x53b8, 0x53c8`, `AfterFX.exe @ 0x6e98, 0x6ea8`, `AfterFXLib.dll @ 0x19b7e30, 0x19b7e40` | Quiet render / render-queue mode flags |
| `-wf` (`WatchFolder`) | `AfterFXLib.dll @ 0x19b7e20` (`wf` UTF-16LE), `0x19892c0` (`WatchFolder`), `0x199692b` (`WatchFolder_2457`); `Scripting.aex @ 0xb771c0, 0xed45a2` (`WF_WatchFolder`) | Watch Folder CLI flag (`-wf`) + Menu Command ID `2457` (`Watch Folder...`) + Scripting `app.watchFolder(folder)` |
| `-l` | `AfterFXLib.dll @ 0x19b7e70` (`l` UTF-16LE) | Legacy flag in `AfterFXLib.dll` UTF-16LE table (paired with `-m`) |
| `--unified` | `AfterFXLib.dll @ 0x1a49b98` | Enables `boost::program_options` unified option parsing (`-h`/`--help`, `-v`/`--version`, `-N`/`--noerr`, `-U`/`--noui`, `-e`/`--execute`) |
| `-h` / `-help` | `AfterFXLib.dll @ 0x1a49bb8` (`help,h`) | Print unified CLI help and exit |
| `-v` / `-version` | `AfterFXLib.dll @ 0x1a49be0` (`version,v`) | Print `"AfterEffects version 24.6.1x2"` and exit |
| `-e` / `-execute` | `AfterFXLib.dll @ 0x1a49c38` (`execute,e`) | Execute script (unified options) |
| `-nohomeonlaunch` | `AfterFX.com @ 0x53d8`, `AfterFX.exe @ 0x6eb8` | Suppress Home/Start screen on launch |
| `-nostartupscreen` | `AfterFXLib.dll @ 0x19b7ec8` | Suppress splash/startup screen |
| `-livelink` / `-selflink` | `AfterFX.com @ 0x5368, 0x5380`, `AfterFX.exe @ 0x6e48, 0x6e60`, `AfterFXLib.dll @ 0x1f4b677, 0x199491b` | Premiere Dynamic Link (`i_headless_livelinkB`) / self-link (`aeselflink`) IPC mode |
| `-debug` / `-t ` / `-specifier` / `--run_test=` | `AfterFX.com @ 0x5358, 0x53f8`, `AfterFX.exe @ 0x6e38, 0x6ed8`, `AfterFXLib.dll @ 0x19683c0, 0x19b7ee0` | Internal debug/test-runner/specifier flags (note `AfterFX.com`/`AfterFX.exe` also embed `(function() { app.quit(); })();` at `0x54d0`/`0x6fb0`) |

> **Console vs. GUI Subsystem Behavior**: `AfterFX.com` (`PE Subsystem = 3`, `AfterFX-console.pdb`) attaches to the caller's console so batch/automation scripts wait synchronously for completion and receive stdout/exit codes, whereas `AfterFX.exe` (`PE Subsystem = 2`, `AfterFX.pdb`) detaches immediately when invoked from a shell unless explicitly waited upon. Both binaries forward arguments to `AfterFXLib.dll!AEWinMain`.

---

## 5. Referensi Silang

- Versi biner, direktori instalasi, preferensi aktif, dan `Debug Database.txt`: lihat [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md).
- Daftar 295 efek bawaan, 108 `PresetEffects.xml`, dan 889+1 plugin pihak ketiga yang dipanggil via `addProperty(matchName)` / `app.effects`: lihat [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md).
- Daftar 679+23 preset `.ffx`, 29+1 skrip `.jsx`, 12 CEP, dan 5 UXP: lihat [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md).
- Cara menghubungkan agen ke ExtendScript DOM, CEP, CLI `aerender.exe`, dan `AfterFX.com`: lihat [05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md).
- Pemetaan 100% seluruh API, MenuID, Expressions, Render Queue, dan CLI di atas ke katalog tool MCP (`ae_*`): lihat [06 — Katalog Tool MCP After Effects](./06-katalog-tool-mcp-after-effects.md).
