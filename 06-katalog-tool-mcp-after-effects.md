# Katalog Lengkap Pemetaan Tool MCP Adobe After Effects 2024 (`ae_*`)

> **Navigasi Dokumentasi**: [Indeks Utama (`README.md`)](./README.md) | [01 — Audit Instalasi & Runtime](./01-audit-instalasi-dan-runtime.md) | [02 — Audit Kemampuan Bawaan & API](./02-audit-kemampuan-bawaan-dan-api.md) | [03 — Inventaris Efek & Plugin](./03-inventaris-efek-dan-plugin.md) | [04 — Inventaris Preset, Skrip & Ekstensi](./04-inventaris-preset-skrip-ekstensi.md) | [05 — Arsitektur Koneksi & Keamanan](./05-arsitektur-koneksi-dan-keamanan.md) | **06 — Katalog Tool MCP After Effects**

Dokumen ini memetakan **100% seluruh kemampuan Adobe After Effects 2024 (`v24.6.1.2`)** yang telah diaudit pada dokumen [01](./01-audit-instalasi-dan-runtime.md) s.d. [05](./05-arsitektur-koneksi-dan-keamanan.md) ke dalam katalog rancangan **85 tool MCP (`ae_*`)** yang terstruktur dalam **11 domain fungsional** (cakupan Fitur **F12**). Setiap tool dilengkapi nama standar, tujuan, parameter input utama, struktur output utama, jalur koneksi (`CEP Live`, `CLI aerender`, `CLI AfterFX.com`, `BridgeTalk`, atau `Local FS`), serta catatan keamanan/undo.

> **Konvensi Standar Output JSON**: Seluruh tool mengembalikan amplop seragam `{ "ok": boolean, "data": { ... }, "warnings"?: string[], "error"?: { "code": string, "message": string, "line"?: number } }`.

---

## Ringkasan Cakupan Katalog Tool (11 Domain — 85 Tools)

| # | Domain Fungsional | Jumlah Tool | Permukaan AE 2024 yang Dicakup | Jalur Koneksi Utama |
|---:|---|---:|---|---|
| 1 | Sistem, Diagnostik & Penemuan Aset | 12 | `Application`, `Preferences`, `Settings`, `app.effects`, `app.fonts`, `Viewer`, `*ProfilingData`, katalog preset/skrip/template | CEP Live (+ Local FS read-only) |
| 2 | Proyek & Manajemen Footage | 15 | `Project`, `ItemCollection`, `FolderItem`, `FootageItem`, `ImportOptions`, `FootageSource`, XMP, Collect Files | CEP Live / CLI `AfterFX.com` |
| 3 | Komposisi & Timeline | 11 | `CompItem`, `workArea`, `guides`, `markerProperty`, `saveFrameToPng`, MOGRT, 3D Renderer (`ADBE Escher` / C4D / Advanced 3D) | CEP Live / CLI `AfterFX.com` |
| 4 | Pembuatan & Manipulasi Layer | 15 | `LayerCollection`, `AVLayer`, `TextLayer`, `ShapeLayer`, `CameraLayer`, `LightLayer`, `ThreeDModelLayer`, Track Matte, Precompose, Scene Edit Detection | CEP Live |
| 5 | Properti, Keyframe & Animasi | 10 | `PropertyBase`, `PropertyGroup`, `Property`, `KeyframeEase`, interpolation, spatial tangents, roving, separate dimensions, Essential Graphics | CEP Live |
| 6 | Shape Layer, Mask & Path | 5 | `Shape`, `MaskPropertyGroup`, vektor grup/fill/stroke/repeater/trim paths | CEP Live |
| 7 | Teks & Tipografi (AE 24.x) | 4 | `TextDocument`, `CharacterRange`, `ParagraphRange`, `ComposedLineRange`, Variable Font Axes, Text Animators | CEP Live |
| 8 | Efek Bawaan, `PresetEffects` & Plugin Pihak Ketiga | 6 | `295` efek bawaan + `108` `PresetEffects.xml` + `889` `.aex` & `1` `.blaceplugin` pihak ketiga + `679+23` preset `.ffx` | CEP Live |
| 9 | Expressions Engine (`javascript-1.0` / `extendscript`) | 4 | `expression`, `expressionEnabled`, `expressionError`, `autoFixExpressions()`, validasi error | CEP Live |
| 10 | Render Queue, Output Module, AME & Headless CLI | 8 | `RenderQueue`, `RenderQueueItem`, `OutputModule`, `queueInAME()`, `aerender.exe`, `AfterFX.com -noui` | CEP Live + CLI `aerender.exe` / `AfterFX.com` |
| 11 | Menu Commands, Skrip, BridgeTalk & Escape Hatch | 5 | `555+` Menu Command IDs, `29+1` skrip `.jsx`, `BridgeTalk`, raw ExtendScript escape hatch | CEP Live / CLI / BridgeTalk |
| | **Total** | **85** | **100% cakupan permukaan kontrol AE 2024** | **Dual-Channel Hybrid** |

---

## Domain 1 — Sistem, Diagnostik & Penemuan Aset (12 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_get_app_info` | Memeriksa koneksi hidup, versi AE, bahasa UI, mode headless/GUI, GPU, dan status proyek aktif | `{}` | `{ version, buildName, buildNumber, isoLanguage, isUISuppressed, isRenderEngine, availableGPUAccelTypes[], activeProjectPath, memUsage }` | CEP Live / CLI | Read-only (healthcheck utama) |
| `ae_get_preferences` | Membaca nilai preferensi AE (`app.preferences` / `app.settings`) | `{ section: string, key: string, prefType?: PREFType, valueType?: "string"\|"long"\|"float"\|"bool" }` | `{ exists: boolean, value: any }` | CEP Live | Read-only |
| `ae_set_preference` | Mengubah preferensi runtime atau pengaturan MFR / batas memori (`app.setMemoryUsageLimits`, `app.setMultiFrameRenderingConfig`) | `{ section?: string, key?: string, value?: any, mfr?: { enabled, maxCpuPercent }, memory?: { imageCachePct, maxMemPct }, saveToDisk?: boolean }` | `{ updated: boolean }` | CEP Live | Mutasi config; hindari ubah tanpa konfirmasi bila `saveToDisk: true` |
| `ae_purge_cache` | Membersihkan cache memori/disk/undo/snapshot (`app.purge(PurgeTarget)`) | `{ target: "ALL_CACHES"\|"IMAGE_CACHES"\|"SNAPSHOT_CACHES"\|"UNDO_CACHES"\|"ALL_MEMORY_CACHES" }` | `{ purged: true, target }` | CEP Live | `UNDO_CACHES` menghapus riwayat Undo |
| `ae_list_installed_effects` | Mengambil daftar otoritatif seluruh efek bawaan & pihak ketiga aktif via `app.effects` (filter kategori/nama/matchName) | `{ query?: string, category?: string, limit?: number, offset?: number }` | `{ total, effects: [{ displayName, category, matchName, version }] }` | CEP Live | Read-only; mencakup seluruh `295` bawaan + `889+1` 3rd-party aktif |
| `ae_list_fonts` | Mencari font terpasang & sumbu *variable font* melalui `app.fonts` (`Fonts`/`Font`) | `{ query?: string, family?: string, includeDesignAxes?: boolean, missingOnly?: boolean }` | `{ total, fonts: [{ postScriptName, familyName, styleName, location, technology, hasDesignAxes, designAxesData? }] }` | CEP Live | Read-only |
| `ae_list_presets` | Mencari daftar preset `.ffx` dari instalasi (`679`) dan User Presets (`23`) | `{ scope?: "all"\|"installation"\|"user", category?: string, query?: string }` | `{ total, presets: [{ name, category, scope, path, sizeBytes }] }` | Local FS / CEP Live | Read-only |
| `ae_list_scripts` | Mencari daftar skrip `.jsx`/`.jsxbin` di `Support Files\Scripts\` dan folder skrip pengguna | `{ scope?: "all"\|"root"\|"panels"\|"startup"\|"user", query?: string }` | `{ total, scripts: [{ name, scope, path, isJsxbin }] }` | Local FS / CEP Live | Read-only |
| `ae_list_render_templates` | Mengambil daftar aktual Render Settings templates (`5`) dan Output Module templates (`12`) | `{ includeHidden?: boolean }` | `{ renderSettingsTemplates: string[], outputModuleTemplates: string[] }` | CEP Live / Local Prefs | Read-only; menjaga string persis (termasuk spasi ganda `5 Mbps`) |
| `ae_get_profiling_data` | Membaca metrik performa render (`CompProfilingData`, `LayerProfilingData`, `EffectProfilingData`, `ExpressionProfilingData`) | `{ compId?: number }` | `{ compName, layers: [{ name, renderMs, effects[], expressions[] }] }` | CEP Live | Read-only |
| `ae_get_active_viewer` | Menginspeksi viewer aktif (`Viewer`, `View`, `ViewOptions`) | `{}` | `{ type, activeViewIndex, maximized, options: { channels, exposure, fastPreview, zoom, guidesVisibility, rulers, checkerboards } }` | CEP Live | Read-only |
| `ae_set_viewer_options` | Mengatur opsi viewer (zoom, saluran RGB/Alpha, fastPreview, guides, stopPlayback) | `{ channels?, exposure?, fastPreview?, zoom?, guidesVisibility?, guidesSnap?, guidesLocked?, rulers?, checkerboards?, stopPlayback?: boolean }` | `{ updated: true, options }` | CEP Live | Non-destruktif terhadap proyek |

---

## Domain 2 — Proyek & Manajemen Footage (15 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_project_new` | Membuat proyek kosong baru (`app.newProject()`) | `{ closeCurrentMode?: CloseOptions }` | `{ created: true }` | CEP Live | Default `closeCurrentMode: "PROMPT_TO_SAVE_CHANGES"` agar tidak kehilangan data |
| `ae_project_open` | Membuka berkas `.aep` atau template `.aet` (`app.open` / `app.openFast` / `app.openTemplate`) | `{ filePath: string, fast?: boolean, asTemplate?: boolean }` | `{ opened: true, filePath, numItems }` | CEP Live / CLI | Cek `File(filePath).exists` terlebih dahulu |
| `ae_project_save` | Menyimpan proyek (`project.save(file?)` atau *Increment and Save* via Command ID `3088`) | `{ filePath?: string, incrementAndSave?: boolean }` | `{ saved: true, filePath }` | CEP Live / CLI | Disarankan `incrementAndSave` sebelum perubahan besar |
| `ae_project_close` | Menutup proyek aktif (`project.close(CloseOptions)`) | `{ closeOptions: "DO_NOT_SAVE_CHANGES"\|"PROMPT_TO_SAVE_CHANGES"\|"SAVE_CHANGES" }` | `{ closed: true }` | CEP Live | Berisiko bila `DO_NOT_SAVE_CHANGES` |
| `ae_project_get_info` | Membaca metadata global proyek (`bitsPerChannel`, `workingSpace`, `expressionEngine`, `gpuAccelType`, `timeDisplayType`, `selection`) | `{}` | `{ filePath, numItems, bitsPerChannel, workingSpace, linearBlending, expressionEngine, gpuAccelType, timeDisplayType, framesCountType, activeItemId }` | CEP Live | Read-only |
| `ae_project_set_settings` | Mengubah pengaturan warna, bit depth (`8`/`16`/`32`), `expressionEngine`, `gpuAccelType`, dan tampilan waktu | `{ bitsPerChannel?: 8\|16\|32, workingSpace?: string, linearBlending?: boolean, expressionEngine?: "javascript-1.0"\|"extendscript", timeDisplayType?: TimeDisplayType, framesCountType?: FramesCountType, gpuAccelType?: GpuAccelType }` | `{ updated: true, settings }` | CEP Live | Dibungkus Undo Group |
| `ae_project_list_items` | Mencantumkan seluruh item di Project Panel (`CompItem`, `FootageItem`, `FolderItem`) secara hierarkis atau datar | `{ parentFolderId?: number, typeFilter?: "all"\|"comp"\|"footage"\|"folder", query?: string, missingOnly?: boolean }` | `{ total, items: [{ id, name, typeName, parentFolderId, width?, height?, duration?, frameRate?, filePath?, footageMissing? }] }` | CEP Live / CLI | Read-only |
| `ae_project_create_folder` | Membuat folder baru di Project Panel (`items.addFolder(name)`) | `{ name: string, parentFolderId?: number }` | `{ id, name, parentFolderId }` | CEP Live | Undo Group |
| `ae_project_import_file` | Mengimpor media/footage, sequence, PSD/AI layered, atau `.aep` lain (`ImportOptions` + `project.importFile()`) | `{ filePath: string, importAs?: ImportAsType, sequence?: boolean, forceAlphabetical?: boolean, parentFolderId?: number }` | `{ id, name, typeName, width, height, duration, frameRate }` | CEP Live / CLI | Undo Group; validasi `canImportAs()` |
| `ae_project_import_placeholder` | Membuat footage placeholder (`project.importPlaceholder()`) | `{ name: string, width: number, height: number, frameRate: number, duration: number, parentFolderId?: number }` | `{ id, name }` | CEP Live | Undo Group |
| `ae_project_replace_footage` | Mengganti sumber `FootageItem` (`replace`, `replaceWithSequence`, `replaceWithSolid`, `replaceWithPlaceholder`) | `{ itemId: number, mode: "file"\|"sequence"\|"solid"\|"placeholder", filePath?: string, color?: [r,g,b], width?: number, height?: number, duration?: number, frameRate?: number, alphabetical?: boolean }` | `{ itemId, replaced: true }` | CEP Live | Undo Group |
| `ae_project_reload_footage` | Memuat ulang footage dari disk (`footage.reload()`) | `{ itemId: number }` | `{ itemId, reloaded: true }` | CEP Live | Non-destruktif |
| `ae_project_set_footage_interpretation` | Mengatur `FootageSource` (`alphaMode`, `premulColor`, `invertAlpha`, `conformFrameRate`, `fieldSeparationType`, `loop`, `pixelAspect`) | `{ itemId: number, alphaMode?: AlphaMode, premulColor?: [r,g,b], invertAlpha?: boolean, conformFrameRate?: number, fieldSeparationType?: FieldSeparationType, loop?: number, pixelAspect?: number }` | `{ itemId, updated: true }` | CEP Live | Undo Group |
| `ae_project_cleanup` | Menjalankan pembersihan proyek (`consolidateFootage`, `removeUnusedFootage`, `reduceProject`) | `{ action: "consolidate"\|"remove_unused"\|"reduce_to_items", keepItemIds?: number[] }` | `{ action, removedCount }` | CEP Live | Undo Group; `reduce_to_items` bersifat destruktif bagi item tak dipilih |
| `ae_project_delete_or_xmp` | Menghapus item (`item.remove()`) atau membaca/menulis metadata XMP (`project.xmpPacket`) | `{ action: "delete_item"\|"get_xmp"\|"set_xmp", itemId?: number, xmpPacket?: string }` | `{ ok: true, xmpPacket? }` | CEP Live | Undo Group |

---

## Domain 3 — Komposisi & Timeline (11 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_comp_create` | Membuat `CompItem` baru (`items.addComp()`) | `{ name: string, width: number, height: number, pixelAspect?: number, duration: number, frameRate: number, bgColor?: [r,g,b], parentFolderId?: number, openInViewer?: boolean }` | `{ id, name, width, height, duration, frameRate }` | CEP Live / CLI | Undo Group |
| `ae_comp_get_details` | Membaca properti lengkap komposisi, guides, markers, renderer, work area, dan ringkasan layer | `{ compId?: number, compName?: string, includeLayers?: boolean }` | `{ id, name, width, height, pixelAspect, duration, frameRate, time, workAreaStart, workAreaDuration, bgColor, renderer, renderers[], guides[], markers[], numLayers, layers?[] }` | CEP Live / CLI | Read-only |
| `ae_comp_update_settings` | Mengubah resolusi, durasi, fps, `bgColor`, `motionBlur`, `shutterAngle`, `shutterPhase`, `hideShyLayers`, `frameBlending`, `preserveNestedFrameRate` | `{ compId: number, name?, width?, height?, pixelAspect?, duration?, frameRate?, bgColor?, motionBlur?, shutterAngle?, shutterPhase?, hideShyLayers?, frameBlending? }` | `{ id, updated: true }` | CEP Live | Undo Group |
| `ae_comp_duplicate` | Menduplikasi komposisi (`comp.duplicate()`) | `{ compId: number, newName?: string }` | `{ id, name }` | CEP Live | Undo Group |
| `ae_comp_open_in_viewer` | Membuka komposisi pada Composition Viewer (`comp.openInViewer()`) | `{ compId: number }` | `{ opened: true, compId }` | CEP Live | Memerlukan GUI |
| `ae_comp_set_time` | Memindahkan playhead komposisi (`comp.time` berdasarkan detik atau nomor frame) | `{ compId: number, timeSeconds?: number, frame?: number }` | `{ compId, timeSeconds, frame }` | CEP Live | Non-destruktif |
| `ae_comp_set_work_area` | Mengatur `workAreaStart` dan `workAreaDuration` | `{ compId: number, startSeconds: number, durationSeconds: number }` | `{ compId, workAreaStart, workAreaDuration }` | CEP Live | Undo Group |
| `ae_comp_manage_guides` | Menambah, mengubah, atau menghapus guides (`addGuide`, `setGuide`, `removeGuide`) | `{ compId: number, action: "list"\|"add"\|"set"\|"remove", orientationType?: 0\|1, position?: number, guideIndex?: number }` | `{ guides: [{ orientationType, position }] }` | CEP Live | Undo Group |
| `ae_comp_manage_markers` | Membaca, menambah, mengubah, atau menghapus marker komposisi (`comp.markerProperty`, `MarkerValue`) | `{ compId: number, action: "list"\|"add"\|"remove", timeSeconds?: number, comment?: string, duration?: number, chapter?: string, cuePointName?: string, protectedRegion?: boolean, parameters?: Record<string,string>, markerIndex?: number }` | `{ markers: [...] }` | CEP Live | Undo Group |
| `ae_comp_save_frame_png` | Merender 1 frame ke PNG untuk inspeksi visual oleh AI Agent (`comp.saveFrameToPng()` / `saveDraftFrameToPng()`) | `{ compId: number, timeSeconds: number, outputPath: string, draft?: boolean }` | `{ outputPath, width, height, timeSeconds }` | CEP Live | Sangat krusial untuk *visual verification loop* agen |
| `ae_comp_renderer_and_mogrt` | Mengganti 3D renderer (`comp.renderer`: `ADBE Escher`, `ADBE Ernst` / C4D, `ADBE Advanced 3D`) atau ekspor Motion Graphics Template (`exportAsMotionGraphicsTemplate`) | `{ compId: number, action: "set_renderer"\|"export_mogrt"\|"open_essential_graphics", renderer?: string, mogrtPath?: string, overwrite?: boolean, templateName?: string }` | `{ ok: true, renderer?, mogrtPath? }` | CEP Live | Undo Group |

---

## Domain 4 — Pembuatan & Manipulasi Layer (15 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_layer_list` | Mengambil daftar seluruh layer dalam komposisi beserta status switch, timing, parent, track matte, dan efek | `{ compId: number, selectedOnly?: boolean }` | `{ compId, layers: [{ index, id, name, type, enabled, solo, shy, locked, inPoint, outPoint, startTime, parentIndex, threeDLayer, blendingMode, trackMatteType, numEffects }] }` | CEP Live / CLI | Read-only |
| `ae_layer_add_av` | Menambahkan item footage/comp ke komposisi (`layers.add(avItem, duration?)`) | `{ compId: number, itemId: number, duration?: number, startTime?: number }` | `{ index, id, name }` | CEP Live | Undo Group |
| `ae_layer_add_solid` | Menambahkan Solid layer (`layers.addSolid()`) | `{ compId: number, name: string, color: [r,g,b], width?: number, height?: number, pixelAspect?: number, duration?: number, adjustmentLayer?: boolean }` | `{ index, id, name }` | CEP Live | Undo Group |
| `ae_layer_add_null` | Menambahkan Null object (`layers.addNull(duration?)`) | `{ compId: number, name?: string, duration?: number, threeDLayer?: boolean }` | `{ index, id, name }` | CEP Live | Undo Group |
| `ae_layer_add_text` | Menambahkan Point Text atau Box Text layer (`layers.addText()` / `layers.addBoxText()`) | `{ compId: number, text: string, boxSize?: [w,h], name?: string, fontSize?: number, font?: string, fillColor?: [r,g,b] }` | `{ index, id, name }` | CEP Live | Undo Group |
| `ae_layer_add_shape` | Menambahkan Shape layer baru (`layers.addShape()`) | `{ compId: number, name?: string }` | `{ index, id, name }` | CEP Live | Undo Group |
| `ae_layer_add_camera` | Menambahkan Camera layer (`layers.addCamera(name, centerPoint)`) | `{ compId: number, name?: string, centerPoint?: [x,y], twoNode?: boolean, zoom?: number }` | `{ index, id, name }` | CEP Live | Undo Group |
| `ae_layer_add_light` | Menambahkan Light layer (`layers.addLight(name, centerPoint)`, `LightType`: `AMBIENT`, `ENVIRONMENT`, `PARALLEL`, `POINT`, `SPOT`) | `{ compId: number, name?: string, centerPoint?: [x,y], lightType?: LightType, intensity?: number, color?: [r,g,b] }` | `{ index, id, name }` | CEP Live | Undo Group |
| `ae_layer_add_3d_model` | Menambahkan `ThreeDModelLayer` (glTF/GLB/OBJ/USD via `3DModelImporter.aex` di AE 2024) | `{ compId: number, modelItemId: number, name?: string }` | `{ index, id, name, isThreeDModelLayer: true }` | CEP Live | Undo Group (AE 2024+) |
| `ae_layer_update_switches` | Mengubah metadata & switch layer (`name`, `inPoint`, `outPoint`, `startTime`, `stretch`, `enabled`, `solo`, `shy`, `locked`, `label`, `comment`, `threeDLayer`, `adjustmentLayer`, `guideLayer`, `environmentLayer`, `motionBlur`, `collapseTransformation`, `blendingMode`, `quality`, `samplingQuality`, `frameBlendingType`, `audioEnabled`, `timeRemapEnabled`, `autoOrient`) | `{ compId: number, layerIndex: number, patch: { ... } }` | `{ index, id, updatedFields[] }` | CEP Live | Undo Group |
| `ae_layer_set_transform` | Mengatur cepat grup Transform (`Anchor Point`, `Position`, `Scale`, `Rotation`/`Orientation`, `X/Y/Z Rotation`, `Opacity`) pada waktu opsional | `{ compId: number, layerIndex: number, timeSeconds?: number, anchorPoint?, position?, scale?, rotation?, orientation?, xRotation?, yRotation?, zRotation?, opacity? }` | `{ index, transform }` | CEP Live | Undo Group |
| `ae_layer_set_parent_and_matte` | Mengatur Parenting (`parent` / `setParentWithJump()`) dan Track Matte (`setTrackMatte(matteLayer, TrackMatteType)` / `removeTrackMatte()`) | `{ compId: number, layerIndex: number, parentLayerIndex?: number\|null, withJump?: boolean, trackMatteLayerIndex?: number\|null, trackMatteType?: TrackMatteType }` | `{ index, parentIndex, trackMatteType }` | CEP Live | Undo Group |
| `ae_layer_reorder_duplicate_copy` | Mengurutkan (`moveToBeginning`, `moveToEnd`, `moveBefore`, `moveAfter`), duplikasi, copy ke comp lain (`copyToComp`), ganti sumber (`replaceSource`), atau hapus (`remove`) | `{ compId: number, layerIndex: number, action: "move_top"\|"move_bottom"\|"move_before"\|"move_after"\|"duplicate"\|"copy_to_comp"\|"replace_source"\|"delete", targetLayerIndex?: number, targetCompId?: number, replacementItemId?: number, fixExpressions?: boolean }` | `{ ok: true, newIndex? }` | CEP Live | Undo Group |
| `ae_layer_precompose` | Menggabungkan beberapa layer menjadi pre-composition (`layers.precompose(layerIndices, name, moveAllAttributes)`) | `{ compId: number, layerIndices: number[], name: string, moveAllAttributes?: boolean }` | `{ precompId, precompName, layerIndex }` | CEP Live | Undo Group |
| `ae_layer_geometry_and_scene` | Menghitung `sourceRectAtTime()`, konversi koordinat (`sourcePointToComp`, `compPointToSource`), `doSceneEditDetection()`, serta marker layer | `{ compId: number, layerIndex: number, action: "source_rect"\|"source_to_comp"\|"comp_to_source"\|"scene_edit_detection"\|"markers", timeSeconds?: number, extents?: boolean, point?: [x,y,z?], detectionMode?: SceneEditDetectionMode, markerOp?: object }` | `{ result }` | CEP Live | Read-only untuk geometri; Undo Group untuk scene edit/markers |

---

## Domain 5 — Properti, Keyframe & Animasi (10 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_property_inspect_tree` | Menelusuri pohon `PropertyGroup` / `Property` pada layer (dengan `matchName`, `propertyValueType`, nilai saat ini, jumlah keyframe, expression) | `{ compId: number, layerIndex: number, propertyPath?: (string\|number)[], maxDepth?: number }` | `{ tree: { name, matchName, propertyType, propertyValueType?, value?, numKeys?, expression?, children?[] } }` | CEP Live | Read-only; gunakan `maxDepth` (default 4) untuk cegah payload terlalu besar |
| `ae_property_get_value` | Membaca nilai properti pada waktu tertentu (`value` / `valueAtTime(t, preExpression)`) serta daftar seluruh keyframe-nya | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], timeSeconds?: number, preExpression?: boolean, includeKeyframes?: boolean }` | `{ value, propertyValueType, numKeys, keyframes?: [{ index, time, value, inType, outType, inEase, outEase }] }` | CEP Live | Read-only |
| `ae_property_set_value` | Menetapkan nilai statis (`setValue`) atau nilai pada waktu tertentu (`setValueAtTime`) | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], value: any, timeSeconds?: number }` | `{ set: true, numKeys }` | CEP Live | Undo Group |
| `ae_property_set_keyframes_batch` | Menambah atau memperbarui banyak keyframe sekaligus (`setValuesAtTimes(times, values)`) | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], times: number[], values: any[] }` | `{ numKeys }` | CEP Live | Undo Group; jauh lebih cepat daripada panggilan tunggal berulang |
| `ae_property_remove_keyframes` | Menghapus keyframe tertentu (berdasarkan indeks/waktu) atau seluruh keyframe pada properti | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], keyIndices?: number[], removeAll?: boolean }` | `{ removedCount, remainingKeys }` | CEP Live | Undo Group |
| `ae_property_set_interpolation` | Mengatur tipe interpolasi (`LINEAR`, `BEZIER`, `HOLD`) pada keyframe (`setInterpolationTypeAtKey`) | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], keyIndex: number, inType: KeyframeInterpolationType, outType?: KeyframeInterpolationType }` | `{ updated: true }` | CEP Live | Undo Group |
| `ae_property_set_temporal_ease` | Mengatur kurva kecepatan/pengaruh (`KeyframeEase(speed, influence)`) dan opsi `continuous`/`autoBezier` | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], keyIndex: number, inEase: [{ speed, influence }], outEase?: [{ speed, influence }], continuous?: boolean, autoBezier?: boolean }` | `{ updated: true }` | CEP Live | Undo Group |
| `ae_property_set_spatial_tangents` | Mengatur tangent spasial 2D/3D (`setSpatialTangentsAtKey`, `setSpatialAutoBezierAtKey`, `setSpatialContinuousAtKey`, `setRovingAtKey`) | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], keyIndex: number, inTangent?: number[], outTangent?: number[], autoBezier?: boolean, continuous?: boolean, roving?: boolean }` | `{ updated: true }` | CEP Live | Undo Group |
| `ae_property_separate_dimensions` | Memisahkan atau menggabungkan dimensi properti (mis. `Position` -> `X`, `Y`, `Z` via `dimensionsSeparated`) | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], separated: boolean }` | `{ dimensionsSeparated: boolean, followerMatchNames: string[] }` | CEP Live | Undo Group |
| `ae_property_add_to_essential_graphics` | Mengekspos properti ke Essential Graphics Panel (`addToMotionGraphicsTemplateAs(comp, name)`) | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], controllerName: string }` | `{ added: true, controllerCount }` | CEP Live | Undo Group |

---

## Domain 6 — Shape Layer, Mask & Path (5 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_shape_add_element` | Menambahkan grup/primitif/operator ke `ADBE Root Vectors Group` (`ADBE Vector Group`, `ADBE Vector Shape - Rect`/`Ellipse`/`Star`/`Group`, `ADBE Vector Graphic - Fill`/`Stroke`/`G-Fill`/`G-Stroke`, `ADBE Vector Filter - Trim`/`Repeater`/`Offset`/`RC`/`Wiggler`/`Merge`) | `{ compId: number, layerIndex: number, parentGroupPath?: (string\|number)[], elementMatchName: string, name?: string, properties?: Record<string, any> }` | `{ added: true, matchName, propertyIndex }` | CEP Live | Undo Group |
| `ae_shape_set_path` | Menetapkan objek vektor `Shape` (`vertices`, `inTangents`, `outTangents`, `closed`) pada Shape Path atau Mask Path | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], vertices: [number,number][], inTangents?: [number,number][], outTangents?: [number,number][], closed?: boolean, timeSeconds?: number }` | `{ updated: true, vertexCount }` | CEP Live | Undo Group |
| `ae_mask_add` | Menambahkan mask baru ke `ADBE Mask Parade` lengkap dengan `Shape`, `MaskMode`, `inverted`, `feather`, `opacity`, `expansion` | `{ compId: number, layerIndex: number, name?: string, vertices: [number,number][], inTangents?: [number,number][], outTangents?: [number,number][], closed?: boolean, maskMode?: MaskMode, inverted?: boolean, feather?: [number,number], opacity?: number, expansion?: number }` | `{ maskIndex, name }` | CEP Live | Undo Group |
| `ae_mask_update` | Memperbarui properti `MaskPropertyGroup` (`maskMode`, `inverted`, `rotoBezier`, `maskMotionBlur`, `maskFeatherFalloff`, `color`, `feather`, `opacity`, `expansion`) | `{ compId: number, layerIndex: number, maskIndex: number, patch: { ... } }` | `{ maskIndex, updated: true }` | CEP Live | Undo Group |
| `ae_mask_remove` | Menghapus mask dari layer | `{ compId: number, layerIndex: number, maskIndex: number }` | `{ removed: true }` | CEP Live | Undo Group |

---

## Domain 7 — Teks & Tipografi AE 24.x (4 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_text_get_document` | Membaca properti lengkap `TextDocument` pada layer teks (`text`, `font`, `fontSize`, `fillColor`, `strokeColor`, `justification`, `tracking`, `leading`, `boxTextSize`, `baselineLocs`) | `{ compId: number, layerIndex: number, timeSeconds?: number }` | `{ text, font, fontFamily, fontStyle, fontSize, applyFill, fillColor, applyStroke, strokeColor, strokeWidth, leading, tracking, justification, boxText, boxTextSize?, baselineLocs[] }` | CEP Live | Read-only |
| `ae_text_set_document` | Memperbarui isi & gaya global `TextDocument` (termasuk reset gaya karakter/paragraf) | `{ compId: number, layerIndex: number, timeSeconds?: number, text?, font?, fontSize?, applyFill?, fillColor?, applyStroke?, strokeColor?, strokeWidth?, strokeOverFill?, leading?, autoLeading?, tracking?, baselineShift?, fauxBold?, fauxItalic?, allCaps?, smallCaps?, justification?, boxTextSize?, lineJoinType?, direction?, digitSet? }` | `{ updated: true }` | CEP Live | Undo Group |
| `ae_text_set_range_style` | Menerapkan gaya per-rentang karakter/paragraf melalui `TextDocument.characterRange(start, end)` / `paragraphRange()` (AE 24.x) | `{ compId: number, layerIndex: number, start: number, end: number, style: { font?, fontSize?, fillColor?, strokeColor?, tracking?, fauxBold?, fauxItalic?, baselineShift? } }` | `{ updated: true, start, end }` | CEP Live | Undo Group |
| `ae_text_add_animator` | Menambahkan Text Animator (`ADBE Text Animator`), Range/Wiggly/Expression Selector, dan properti animasi teks | `{ compId: number, layerIndex: number, animatorName?: string, selectorType?: "range"\|"wiggly"\|"expression", animatedProperties: Record<string, any> }` | `{ animatorIndex, name }` | CEP Live | Undo Group |

---

## Domain 8 — Efek Bawaan, `PresetEffects.xml` & Plugin Pihak Ketiga (6 Tools)

Mencakup **295** `.aex` efek bawaan/bundled (`ADBE *`, `CC *`, `CS *`, `APC *`, `VISINF *`, `Mettle SkyBox *`, `Keylight 906`, `mochaAECC`, `Cryptomatte`/`EXtractoR`/`IDentifier`), **108** *pseudo-effect* `PresetEffects.xml`, **889** `.aex` + **1** `.blaceplugin` pihak ketiga (BorisFX Continuum 18, Sapphire 2022.02, Red Giant Universe, Magic Bullet, Trapcode, VideoCopilot Optical Flares, Twixtor, DepthScanner, DisplacerPro, TextBox2, Twitch), serta **679+23** preset `.ffx`:

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_effect_add` | Menerapkan efek apa pun (bawaan, `PresetEffects.xml`, atau 3rd-party) ke `ADBE Effect Parade` via `matchName` persis | `{ compId: number, layerIndex: number, matchName: string, displayName?: string, parameters?: Record<string, any> }` | `{ effectIndex, name, matchName, parametersSummary[] }` | CEP Live | Undo Group; validasi `canAddProperty(matchName)` terlebih dahulu |
| `ae_effect_list_on_layer` | Menginspeksi seluruh efek yang terpasang pada layer beserta daftar parameter dan nilainya | `{ compId: number, layerIndex: number, includeParameters?: boolean }` | `{ effects: [{ index, name, matchName, enabled, parameters?[] }] }` | CEP Live | Read-only |
| `ae_effect_set_parameters` | Mengatur satu atau banyak parameter efek (nilai statis atau keyframe) berdasarkan nama atau `matchName` parameter | `{ compId: number, layerIndex: number, effectIndex: number, parameters: Record<string, { value: any, timeSeconds?: number }> }` | `{ effectIndex, updatedParams[] }` | CEP Live | Undo Group |
| `ae_effect_set_dropdown_items` | Mengatur daftar opsi pada *Dropdown Menu Control* (`ADBE Dropdown Control` via `setPropertyParameters(items)`) | `{ compId: number, layerIndex: number, effectIndex: number, items: string[] }` | `{ updated: true, itemCount }` | CEP Live | Undo Group |
| `ae_effect_manage` | Mengaktifkan/menonaktifkan (`enabled`), memindahkan urutan (`moveTo`), menduplikasi, atau menghapus efek | `{ compId: number, layerIndex: number, effectIndex: number, action: "toggle"\|"move"\|"duplicate"\|"remove", enabled?: boolean, targetIndex?: number }` | `{ ok: true }` | CEP Live | Undo Group |
| `ae_preset_apply_or_save` | Menerapkan berkas preset `.ffx` ke layer (`layer.applyPreset(File(path))`) atau menyimpan preset (`layer.savePreset(File(path))`) | `{ compId: number, layerIndex: number, action: "apply"\|"save", presetPath: string }` | `{ ok: true, presetPath }` | CEP Live | Undo Group; mendukung seluruh 679 preset instalasi & 23 User Presets |

---

## Domain 9 — Expressions Engine (`javascript-1.0` & `extendscript`, 4 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_expression_set` | Menulis atau mengganti expression pada properti (`prop.expression`, `prop.expressionEnabled`) | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[], expression: string, enabled?: boolean }` | `{ set: true, expressionEnabled, expressionError }` | CEP Live | Undo Group; cek `canSetExpression` terlebih dahulu |
| `ae_expression_get` | Membaca kode expression, status aktif, dan pesan `expressionError` saat ini | `{ compId: number, layerIndex: number, propertyPath: (string\|number)[] }` | `{ canSetExpression, expression, expressionEnabled, expressionError }` | CEP Live | Read-only |
| `ae_expression_scan_errors` | Memindai seluruh komposisi (atau proyek) untuk menemukan semua properti dengan `expressionError` tidak kosong | `{ compId?: number }` | `{ totalErrors, errors: [{ compId, layerIndex, layerName, propertyPath, expressionError }] }` | CEP Live | Read-only; membantu agen melakukan *self-healing* expression |
| `ae_expression_auto_fix` | Menjalankan perbaikan referensi nama otomatis (`project.autoFixExpressions(oldText, newText)`) | `{ oldText: string, newText: string }` | `{ executed: true }` | CEP Live | Undo Group |

---

## Domain 10 — Render Queue, Output Modules, AME & Headless CLI (8 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_rq_list_items` | Menginspeksi seluruh antrean render (`RenderQueueItem` + `OutputModule` + status `RQItemStatus`) | `{}` | `{ rendering: boolean, canQueueInAME: boolean, items: [{ index, compName, status, render, timeSpanStart, timeSpanDuration, elapsedSeconds, outputModules: [{ index, file, postRenderAction }] }] }` | CEP Live | Read-only |
| `ae_rq_add_comp` | Menambahkan komposisi ke Render Queue (`renderQueue.items.add(comp)`) | `{ compId: number, rsTemplate?: string, omTemplate?: string, outputPath?: string }` | `{ rqIndex, compName, status }` | CEP Live | Undo Group |
| `ae_rq_configure_item` | Mengatur `RenderQueueItem` (`applyTemplate`, `setSettings`, `timeSpanStart`, `timeSpanDuration`, `skipFrames`, `logType`, `render`, `reorder`, `remove`) | `{ rqIndex: number, rsTemplate?: string, settings?: Record<string, any>, timeSpanStart?: number, timeSpanDuration?: number, skipFrames?: number, logType?: LogType, enabled?: boolean, remove?: boolean }` | `{ rqIndex, updated: true }` | CEP Live | Undo Group |
| `ae_rq_configure_output_module` | Mengatur `OutputModule` (`applyTemplate`, `setSettings`, `file`, `postRenderAction`, `includeSourceXMP`, `saveAsTemplate`) | `{ rqIndex: number, omIndex?: number, omTemplate?: string, outputPath?: string, settings?: Record<string, any>, postRenderAction?: PostRenderAction, includeSourceXMP?: boolean }` | `{ rqIndex, omIndex, file }` | CEP Live | Undo Group; perhatikan spasi ganda template `5 Mbps` |
| `ae_rq_render_live` | Memulai, menjeda, atau menghentikan render pada sesi GUI (`render()`, `pauseRendering()`, `stopRendering()`) | `{ action: "start"\|"pause"\|"resume"\|"stop" }` | `{ action, rendering }` | CEP Live | Catatan: `render()` memblokir main thread; untuk job panjang prioritaskan `ae_cli_aerender` atau `ae_rq_queue_in_ame` |
| `ae_rq_queue_in_ame` | Mengirim antrean ke Adobe Media Encoder 2024 (`renderQueue.queueInAME(renderImmediately)`) | `{ renderImmediately?: boolean }` | `{ queued: true }` | CEP Live -> AME | Non-blocking terhadap AE GUI |
| `ae_cli_aerender` | Menjalankan render headless/batch via `aerender.exe` dengan dukungan penuh seluruh **22 flag** (`-project`, `-teamproject`, `-comp`, `-rqindex`, `-RStemplate`, `-renderSettings`, `-OMtemplate`, `-outputSettings`, `-output`, `-log`, `-s`, `-e`, `-i`, `-mem_usage`, `-mfr`, `-v`, `-close`, `-reuse`, `-sound`, `-continueOnMissingFootage`) | `{ projectPath?: string, teamProject?: string, compName?: string, rqIndex?: number, rsTemplate?: string, renderSettings?: string, omTemplate?: string, outputSettings?: string, outputPath?: string, logPath?: string, startFrame?: number, endFrame?: number, increment?: number, memUsage?: [number,number], mfr?: { enabled: boolean, maxCpuPct: number }, verbosity?: "ERRORS"\|"ERRORS_AND_PROGRESS", close?: "DO_NOT_SAVE_CHANGES"\|"SAVE_CHANGES"\|"DO_NOT_CLOSE", reuse?: boolean, sound?: boolean, continueOnMissingFootage?: boolean }` | `{ exitCode, exitMeaning, stdout, stderr, outputPath, durationMs }` | CLI `aerender.exe` | Memetakan exit code `0..13` dari `commandLineRenderer.jsx` |
| `ae_cli_run_headless_jsx` | Menjalankan skrip ExtendScript secara headless melalui `AfterFX.com -noui -m -noerr -ro` dengan pertukaran hasil JSON file/socket | `{ scriptPath?: string, jsxCode?: string, inputPayload?: any, timeoutMs?: number }` | `{ exitCode, resultJson, stderr }` | CLI `AfterFX.com` | Terlindungi flag keamanan; ideal untuk batch tanpa GUI |

---

## Domain 11 — Menu Commands, Skrip, BridgeTalk & Escape Hatch (5 Tools)

| Nama Tool MCP | Tujuan | Parameter Input Utama | Struktur Output Utama | Jalur Koneksi | Catatan Keamanan / Undo |
|---|---|---|---|---|---|
| `ae_menu_find_command_id` | Mencari numeric Command ID dari label menu `en_US` (`app.findMenuCommandId(label)` atau lookup tabel statis 555 ID dari `AfterFXLib.dll`) | `{ label: string, useStaticIndex?: boolean }` | `{ commandId: number, matchedEntries?: [{ id, key, label }] }` | CEP Live / Static Index | Read-only |
| `ae_menu_execute_command` | Menjalankan perintah menu apa pun yang belum memiliki metode DOM langsung (`app.executeCommand(commandId)`, mis. `Create Shapes from Vector Layer` `3973`, `Auto-trace...` `3044`, `Convert to Editable Text` `3799`, `Reveal Expression Errors` `2731`) | `{ commandId: number, suppressDialogs?: boolean }` | `{ executed: true, commandId }` | CEP Live | Memerlukan konteks panel/seleksi aktif; hindari perintah pembuka dialog modal tanpa perhatian |
| `ae_script_run_file` | Menjalankan berkas skrip `.jsx`/`.jsxbin` lokal via `$.evalFile(File(path))` | `{ scriptPath: string }` | `{ executed: true, returnValue? }` | CEP Live / CLI | Dibatasi ke allowlist folder skrip atau opt-in `ALLOW_RAW_JSX` |
| `ae_eval_extendscript_raw` | *Escape hatch* untuk mengeksekusi potongan ExtendScript ES3 kustom bila agen perlu mengakses fitur edge-case DOM | `{ code: string, wrapUndoGroup?: boolean, undoLabel?: string }` | `{ result: any }` | CEP Live | **Opt-in ketat** (`ALLOW_RAW_JSX=true`), selalu dicatat di audit log |
| `ae_bridgetalk_send` | Mengirim pesan asinkron antar-aplikasi Adobe CC via `BridgeTalk` (mis. `photoshop-25.0`, `premierepro-24.0`, `aftereffects-24.0`) | `{ targetSpecifier: string, body: string, launchIfNeeded?: boolean, timeoutMs?: number }` | `{ sent: true, responseBody? }` | CEP Live -> BridgeTalk | Membutuhkan aplikasi target Adobe terpasang di PC ini |

---

## Matriks Verifikasi Cakupan 100% Kapabilitas Hasil Audit

| Sumber Kapabilitas Terverifikasi | Dicakup oleh Tool MCP |
|---|---|
| Identitas, Preferensi, Cache, MFR, Viewer, Profiling ([Doc 01](./01-audit-instalasi-dan-runtime.md), [Doc 02 §1](./02-audit-kemampuan-bawaan-dan-api.md)) | Domain 1 (`12` tools) |
| ExtendScript DOM: Project, Items, Footage, Comp, Layers (incl. `ThreeDModelLayer`), Properties, Keyframes, Masks, Shapes, Text/Fonts 24.x ([Doc 02 §1](./02-audit-kemampuan-bawaan-dan-api.md)) | Domain 2–7 (`53` tools) |
| `295` Efek Bawaan/Bundled + `108` `PresetEffects.xml` + `889` `.aex` & `1` `.blaceplugin` Pihak Ketiga ([Doc 03](./03-inventaris-efek-dan-plugin.md)) | `ae_list_installed_effects` + Domain 8 (`6` tools) |
| `679+23` Preset `.ffx`, `29+1` Skrip `.jsx`, `12` CEP, BridgeTalk ([Doc 04](./04-inventaris-preset-skrip-ekstensi.md)) | `ae_list_presets`, `ae_list_scripts`, `ae_preset_apply_or_save`, `ae_script_run_file`, `ae_bridgetalk_send` |
| `1.242` MenuID (`555` numerik + `687` non-numerik) ([Doc 02 §2](./02-audit-kemampuan-bawaan-dan-api.md)) | `ae_menu_find_command_id`, `ae_menu_execute_command` |
| Expressions Engine `javascript-1.0` / `extendscript` ([Doc 02 §3](./02-audit-kemampuan-bawaan-dan-api.md)) | Domain 9 (`4` tools) |
| Render Queue, `5` RS + `12` OM Templates, AME 2024, `aerender.exe` (22 flag), `AfterFX.com` CLI ([Doc 02 §3–§4](./02-audit-kemampuan-bawaan-dan-api.md), [Doc 05](./05-arsitektur-koneksi-dan-keamanan.md)) | Domain 10 (`8` tools) |
| Edge-case DOM & skrip kustom di masa depan | `ae_eval_extendscript_raw` (opt-in) |
