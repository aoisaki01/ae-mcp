import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { callCepBridge } from "../bridge/cepClient.js";
import { runAerender, runHeadlessJsx } from "../bridge/cliClient.js";
import {
  findStaticMenuCommandId,
  listLocalPresets,
  listLocalRenderTemplates,
  listLocalScripts,
} from "../bridge/localAudit.js";
import { getConfig } from "../config.js";

function toMcpResult(payload: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
  };
}

function registerCepTool(
  server: McpServer,
  name: string,
  description: string,
  schema: Record<string, z.ZodTypeAny>
) {
  server.tool(name, description, schema, async (args) => {
    const res = await callCepBridge(name, args as Record<string, unknown>);
    return toMcpResult(res);
  });
}

const compRef = {
  compId: z.number().optional().describe("ID numerik CompItem (opsional jika comp aktif)"),
  compName: z.string().optional().describe("Nama CompItem (opsional)"),
};

const layerRef = {
  ...compRef,
  layerIndex: z.number().optional().describe("Indeks 1-based layer (opsional jika layerId/layerName diberikan)"),
  layerId: z.number().optional().describe("ID permanen layer — direkomendasikan agar kebal pergeseran indeks"),
  layerName: z.string().optional().describe("Nama exact layer (opsional)"),
};

const propPathSchema = z
  .array(z.union([z.string(), z.number()]))
  .describe("Path segmen properti (matchName, nama, atau indeks 1-based)");

export function registerAllTools(server: McpServer) {
  // ===================== DOMAIN 1: SYSTEM, DIAGNOSTICS & DISCOVERY (12) =====================
  registerCepTool(server, "ae_get_app_info", "Cek status koneksi live AE 2024, versi, GPU, bahasa, jumlah efek & proyek aktif", {});
  registerCepTool(server, "ae_get_preferences", "Baca nilai preferensi AE via app.preferences", {
    section: z.string(),
    key: z.string(),
    prefType: z.string().optional(),
    valueType: z.enum(["string", "long", "float", "bool"]).optional(),
  });
  registerCepTool(server, "ae_set_preference", "Ubah preferensi runtime, MFR, atau batas memori AE", {
    section: z.string().optional(),
    key: z.string().optional(),
    value: z.unknown().optional(),
    prefType: z.string().optional(),
    mfr: z.object({ enabled: z.boolean(), maxCpuPercent: z.number() }).optional(),
    memory: z.object({ imageCachePct: z.number(), maxMemPct: z.number() }).optional(),
    saveToDisk: z.boolean().optional(),
  });
  registerCepTool(server, "ae_purge_cache", "Bersihkan cache memori/disk/undo/snapshot (app.purge)", {
    target: z.enum(["ALL_CACHES", "IMAGE_CACHES", "SNAPSHOT_CACHES", "UNDO_CACHES", "ALL_MEMORY_CACHES"]).default("ALL_CACHES"),
  });
  registerCepTool(server, "ae_list_installed_effects", "Daftar otoritatif efek bawaan & pihak ketiga aktif via app.effects", {
    query: z.string().optional(),
    category: z.string().optional(),
    limit: z.number().optional(),
    offset: z.number().optional(),
  });
  registerCepTool(server, "ae_list_fonts", "Cari font terpasang & sumbu variable font via app.fonts", {
    query: z.string().optional(),
    family: z.string().optional(),
    includeDesignAxes: z.boolean().optional(),
    missingOnly: z.boolean().optional(),
    limit: z.number().optional(),
  });

  server.tool(
    "ae_list_presets",
    "Cari daftar preset .ffx instalasi (679) dan User Presets (23) di disk lokal",
    {
      scope: z.enum(["all", "installation", "user"]).optional(),
      category: z.string().optional(),
      query: z.string().optional(),
    },
    async (args) => toMcpResult({ ok: true, data: listLocalPresets(args) })
  );

  server.tool(
    "ae_list_scripts",
    "Cari daftar skrip .jsx/.jsxbin di Support Files\\Scripts dan folder skrip pengguna",
    {
      scope: z.enum(["all", "root", "panels", "startup", "user"]).optional(),
      query: z.string().optional(),
    },
    async (args) => toMcpResult({ ok: true, data: listLocalScripts(args) })
  );

  server.tool(
    "ae_list_render_templates",
    "Ambil daftar Render Settings & Output Module templates (live CEP atau fallback Prefs lokal)",
    {
      includeHidden: z.boolean().optional(),
      preferLocal: z.boolean().optional(),
    },
    async (args) => {
      if (args.preferLocal) {
        return toMcpResult({ ok: true, data: listLocalRenderTemplates(!!args.includeHidden) });
      }
      const live = await callCepBridge("ae_list_render_templates", args as Record<string, unknown>);
      if (live.ok) return toMcpResult(live);
      return toMcpResult({ ok: true, data: listLocalRenderTemplates(!!args.includeHidden), warnings: ["CEP offline; dibaca dari Prefs lokal"] });
    }
  );

  registerCepTool(server, "ae_get_profiling_data", "Inspeksi data profil performa komposisi/layer", { ...compRef });
  registerCepTool(server, "ae_get_active_viewer", "Inspeksi Viewer aktif dan ViewOptions", {});
  registerCepTool(server, "ae_set_viewer_options", "Atur opsi Viewer aktif (channels, zoom, fastPreview, guides, stopPlayback)", {
    channels: z.string().optional(),
    exposure: z.number().optional(),
    fastPreview: z.string().optional(),
    zoom: z.number().optional(),
    guidesVisibility: z.boolean().optional(),
    guidesSnap: z.boolean().optional(),
    guidesLocked: z.boolean().optional(),
    rulers: z.boolean().optional(),
    checkerboards: z.boolean().optional(),
    stopPlayback: z.boolean().optional(),
  });

  // ===================== DOMAIN 2: PROJECT & FOOTAGE (15) =====================
  registerCepTool(server, "ae_project_new", "Buat proyek kosong baru (app.newProject)", {
    closeCurrentMode: z.enum(["DO_NOT_SAVE_CHANGES", "PROMPT_TO_SAVE_CHANGES", "SAVE_CHANGES"]).optional(),
  });
  registerCepTool(server, "ae_project_open", "Buka berkas .aep atau template .aet", {
    filePath: z.string(),
    fast: z.boolean().optional(),
    asTemplate: z.boolean().optional(),
  });
  registerCepTool(server, "ae_project_save", "Simpan proyek aktif atau Increment and Save", {
    filePath: z.string().optional(),
    incrementAndSave: z.boolean().optional(),
  });
  registerCepTool(server, "ae_project_close", "Tutup proyek aktif", {
    closeOptions: z.enum(["DO_NOT_SAVE_CHANGES", "PROMPT_TO_SAVE_CHANGES", "SAVE_CHANGES"]).default("PROMPT_TO_SAVE_CHANGES"),
  });
  registerCepTool(server, "ae_project_get_info", "Baca metadata global proyek aktif", {});
  registerCepTool(server, "ae_project_set_settings", "Ubah pengaturan warna, bit depth, expressionEngine, GPU, dan tampilan waktu", {
    bitsPerChannel: z.union([z.literal(8), z.literal(16), z.literal(32)]).optional(),
    workingSpace: z.string().optional(),
    linearBlending: z.boolean().optional(),
    expressionEngine: z.enum(["javascript-1.0", "extendscript"]).optional(),
    timeDisplayType: z.string().optional(),
    framesCountType: z.string().optional(),
    gpuAccelType: z.string().optional(),
  });
  registerCepTool(server, "ae_project_list_items", "Daftar seluruh item di Project Panel (comp, footage, folder)", {
    parentFolderId: z.number().optional(),
    typeFilter: z.enum(["all", "comp", "footage", "folder"]).optional(),
    query: z.string().optional(),
    missingOnly: z.boolean().optional(),
  });
  registerCepTool(server, "ae_project_create_folder", "Buat FolderItem baru di Project Panel", {
    name: z.string(),
    parentFolderId: z.number().optional(),
  });
  registerCepTool(server, "ae_project_import_file", "Impor media/footage, sequence, PSD/AI layered, atau .aep", {
    filePath: z.string(),
    importAs: z.string().optional(),
    sequence: z.boolean().optional(),
    forceAlphabetical: z.boolean().optional(),
    parentFolderId: z.number().optional(),
  });
  registerCepTool(server, "ae_project_import_placeholder", "Buat footage placeholder", {
    name: z.string(),
    width: z.number(),
    height: z.number(),
    frameRate: z.number(),
    duration: z.number(),
    parentFolderId: z.number().optional(),
  });
  registerCepTool(server, "ae_project_replace_footage", "Ganti sumber FootageItem (file, sequence, solid, placeholder)", {
    itemId: z.number(),
    mode: z.enum(["file", "sequence", "solid", "placeholder"]),
    filePath: z.string().optional(),
    name: z.string().optional(),
    color: z.array(z.number()).optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    pixelAspect: z.number().optional(),
    duration: z.number().optional(),
    frameRate: z.number().optional(),
    alphabetical: z.boolean().optional(),
  });
  registerCepTool(server, "ae_project_reload_footage", "Muat ulang footage dari disk", { itemId: z.number() });
  registerCepTool(server, "ae_project_set_footage_interpretation", "Atur interpretasi FootageSource (alphaMode, fps, loop, field separation)", {
    itemId: z.number(),
    alphaMode: z.string().optional(),
    premulColor: z.array(z.number()).optional(),
    invertAlpha: z.boolean().optional(),
    conformFrameRate: z.number().optional(),
    fieldSeparationType: z.string().optional(),
    loop: z.number().optional(),
    pixelAspect: z.number().optional(),
  });
  registerCepTool(server, "ae_project_cleanup", "Jalankan consolidate, remove_unused, atau reduce_to_items", {
    action: z.enum(["consolidate", "remove_unused", "reduce_to_items"]),
    keepItemIds: z.array(z.number()).optional(),
  });
  registerCepTool(server, "ae_project_delete_or_xmp", "Hapus item proyek atau baca/tulis project.xmpPacket", {
    action: z.enum(["delete_item", "get_xmp", "set_xmp"]),
    itemId: z.number().optional(),
    xmpPacket: z.string().optional(),
  });

  // ===================== DOMAIN 3: COMPOSITION & TIMELINE (11) =====================
  registerCepTool(server, "ae_comp_create", "Buat CompItem baru", {
    name: z.string().default("Comp 1"),
    width: z.number().default(1920),
    height: z.number().default(1080),
    pixelAspect: z.number().optional(),
    duration: z.number().default(10),
    frameRate: z.number().default(30),
    bgColor: z.array(z.number()).optional(),
    parentFolderId: z.number().optional(),
    openInViewer: z.boolean().optional(),
  });
  registerCepTool(server, "ae_comp_get_details", "Baca detail komposisi dan ringkasan layer opsional", {
    ...compRef,
    includeLayers: z.boolean().optional(),
  });
  registerCepTool(server, "ae_comp_update_settings", "Ubah pengaturan komposisi (resolusi, durasi, fps, bgColor, motionBlur, dll.)", {
    ...compRef,
    name: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    pixelAspect: z.number().optional(),
    duration: z.number().optional(),
    frameRate: z.number().optional(),
    bgColor: z.array(z.number()).optional(),
    motionBlur: z.boolean().optional(),
    shutterAngle: z.number().optional(),
    shutterPhase: z.number().optional(),
    hideShyLayers: z.boolean().optional(),
    frameBlending: z.boolean().optional(),
  });
  registerCepTool(server, "ae_comp_duplicate", "Duplikasi komposisi", { ...compRef, newName: z.string().optional() });
  registerCepTool(server, "ae_comp_open_in_viewer", "Buka komposisi di Composition Viewer", { ...compRef });
  registerCepTool(server, "ae_comp_set_time", "Pindahkan playhead komposisi (detik atau nomor frame)", {
    ...compRef,
    timeSeconds: z.number().optional(),
    frame: z.number().optional(),
  });
  registerCepTool(server, "ae_comp_set_work_area", "Atur workAreaStart dan workAreaDuration", {
    ...compRef,
    startSeconds: z.number(),
    durationSeconds: z.number(),
  });
  registerCepTool(server, "ae_comp_manage_guides", "Kelola guides komposisi (list, add, set, remove)", {
    ...compRef,
    action: z.enum(["list", "add", "set", "remove"]),
    orientationType: z.number().optional(),
    position: z.number().optional(),
    guideIndex: z.number().optional(),
  });
  registerCepTool(server, "ae_comp_manage_markers", "Kelola marker komposisi (list, add, remove)", {
    ...compRef,
    action: z.enum(["list", "add", "remove"]),
    timeSeconds: z.number().optional(),
    comment: z.string().optional(),
    duration: z.number().optional(),
    chapter: z.string().optional(),
    cuePointName: z.string().optional(),
    protectedRegion: z.boolean().optional(),
    markerIndex: z.number().optional(),
  });
  registerCepTool(server, "ae_comp_save_frame_png", "Render 1 frame komposisi ke berkas PNG untuk inspeksi visual", {
    ...compRef,
    timeSeconds: z.number().default(0),
    outputPath: z.string(),
    draft: z.boolean().optional(),
  });
  registerCepTool(server, "ae_comp_renderer_and_mogrt", "Atur 3D renderer (ADBE Escher / C4D / Advanced 3D) atau ekspor MOGRT", {
    ...compRef,
    action: z.enum(["set_renderer", "export_mogrt", "open_essential_graphics"]),
    renderer: z.string().optional(),
    mogrtPath: z.string().optional(),
    overwrite: z.boolean().optional(),
    templateName: z.string().optional(),
  });

  // ===================== DOMAIN 4: LAYERS (15) =====================
  registerCepTool(server, "ae_layer_list", "Daftar seluruh layer dalam komposisi", {
    ...compRef,
    selectedOnly: z.boolean().optional(),
  });
  registerCepTool(server, "ae_layer_add_av", "Tambahkan AVItem (footage/comp) sebagai layer", {
    ...compRef,
    itemId: z.number(),
    duration: z.number().optional(),
    startTime: z.number().optional(),
  });
  registerCepTool(server, "ae_layer_add_solid", "Tambahkan Solid atau Adjustment layer", {
    ...compRef,
    name: z.string().optional(),
    color: z.array(z.number()).optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    pixelAspect: z.number().optional(),
    duration: z.number().optional(),
    adjustmentLayer: z.boolean().optional(),
  });
  registerCepTool(server, "ae_layer_add_null", "Tambahkan Null layer", {
    ...compRef,
    name: z.string().optional(),
    duration: z.number().optional(),
    threeDLayer: z.boolean().optional(),
  });
  registerCepTool(server, "ae_layer_add_text", "Tambahkan Point Text atau Box Text layer", {
    ...compRef,
    text: z.string(),
    boxSize: z.array(z.number()).optional(),
    name: z.string().optional(),
    fontSize: z.number().optional(),
    font: z.string().optional(),
    fillColor: z.array(z.number()).optional(),
  });
  registerCepTool(server, "ae_layer_add_shape", "Tambahkan Shape layer baru", { ...compRef, name: z.string().optional() });
  registerCepTool(server, "ae_layer_add_camera", "Tambahkan Camera layer", {
    ...compRef,
    name: z.string().optional(),
    centerPoint: z.array(z.number()).optional(),
    zoom: z.number().optional(),
  });
  registerCepTool(server, "ae_layer_add_light", "Tambahkan Light layer (AMBIENT/ENVIRONMENT/PARALLEL/POINT/SPOT)", {
    ...compRef,
    name: z.string().optional(),
    centerPoint: z.array(z.number()).optional(),
    lightType: z.string().optional(),
    intensity: z.number().optional(),
    color: z.array(z.number()).optional(),
  });
  registerCepTool(server, "ae_layer_add_3d_model", "Tambahkan ThreeDModelLayer (glTF/GLB/OBJ/USD di AE 2024)", {
    ...compRef,
    modelItemId: z.number(),
    name: z.string().optional(),
  });
  registerCepTool(server, "ae_layer_update_switches", "Ubah switch, timing, blendingMode, 3D, quality, dan properti layer", {
    ...compRef,
    layerIndex: z.number(),
    patch: z.record(z.unknown()),
  });
  registerCepTool(server, "ae_layer_set_transform", "Atur cepat Transform layer (Anchor, Position, Scale, Rotation, Opacity)", {
    ...compRef,
    layerIndex: z.number(),
    timeSeconds: z.number().optional(),
    anchorPoint: z.array(z.number()).optional(),
    position: z.array(z.number()).optional(),
    scale: z.array(z.number()).optional(),
    rotation: z.number().optional(),
    orientation: z.array(z.number()).optional(),
    xRotation: z.number().optional(),
    yRotation: z.number().optional(),
    zRotation: z.number().optional(),
    opacity: z.number().optional(),
  });
  registerCepTool(server, "ae_layer_set_parent_and_matte", "Atur Parenting (via layerId/layerIndex) dan Track Matte layer", {
    ...layerRef,
    parentLayerId: z.number().nullable().optional(),
    parentLayerIndex: z.number().nullable().optional(),
    withJump: z.boolean().optional(),
    trackMatteLayerIndex: z.number().nullable().optional(),
    trackMatteType: z.string().optional(),
  });
  registerCepTool(server, "ae_layer_reorder_duplicate_copy", "Urutkan, duplikasi, copy ke comp lain, ganti sumber, atau hapus layer", {
    ...compRef,
    layerIndex: z.number(),
    action: z.enum(["move_top", "move_bottom", "move_before", "move_after", "duplicate", "copy_to_comp", "replace_source", "delete"]),
    targetLayerIndex: z.number().optional(),
    targetCompId: z.number().optional(),
    replacementItemId: z.number().optional(),
    fixExpressions: z.boolean().optional(),
  });
  registerCepTool(server, "ae_layer_precompose", "Precompose sekumpulan layer", {
    ...compRef,
    layerIndices: z.array(z.number()),
    name: z.string().optional(),
    moveAllAttributes: z.boolean().optional(),
  });
  registerCepTool(server, "ae_layer_geometry_and_scene", "sourceRectAtTime, konversi koordinat, Scene Edit Detection, dan marker layer", {
    ...compRef,
    layerIndex: z.number(),
    action: z.enum(["source_rect", "source_to_comp", "comp_to_source", "scene_edit_detection", "markers"]),
    timeSeconds: z.number().optional(),
    extents: z.boolean().optional(),
    point: z.array(z.number()).optional(),
    detectionMode: z.string().optional(),
    markerOp: z.record(z.unknown()).optional(),
  });

  // ===================== DOMAIN 5: PROPERTIES & KEYFRAMES (10) =====================
  registerCepTool(server, "ae_property_inspect_tree", "Telusuri pohon PropertyGroup/Property layer", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema.optional(),
    maxDepth: z.number().optional(),
  });
  registerCepTool(server, "ae_property_get_value", "Baca nilai properti dan daftar keyframe-nya", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    timeSeconds: z.number().optional(),
    preExpression: z.boolean().optional(),
    includeKeyframes: z.boolean().optional(),
  });
  registerCepTool(server, "ae_property_set_value", "Tetapkan nilai statis atau keyframe pada properti", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    value: z.unknown(),
    timeSeconds: z.number().optional(),
  });
  registerCepTool(server, "ae_property_set_keyframes_batch", "Tetapkan banyak keyframe sekaligus (setValuesAtTimes)", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    times: z.array(z.number()),
    values: z.array(z.unknown()),
  });
  registerCepTool(server, "ae_property_remove_keyframes", "Hapus keyframe tertentu atau seluruh keyframe pada properti", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    keyIndices: z.array(z.number()).optional(),
    removeAll: z.boolean().optional(),
  });
  registerCepTool(server, "ae_property_set_interpolation", "Atur tipe interpolasi keyframe (LINEAR, BEZIER, HOLD)", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    keyIndex: z.number(),
    inType: z.enum(["LINEAR", "BEZIER", "HOLD"]),
    outType: z.enum(["LINEAR", "BEZIER", "HOLD"]).optional(),
  });
  registerCepTool(server, "ae_property_set_temporal_ease", "Atur KeyframeEase (speed & influence) dan continuous/autoBezier", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    keyIndex: z.number(),
    inEase: z.array(z.object({ speed: z.number(), influence: z.number() })),
    outEase: z.array(z.object({ speed: z.number(), influence: z.number() })).optional(),
    continuous: z.boolean().optional(),
    autoBezier: z.boolean().optional(),
  });
  registerCepTool(server, "ae_property_set_spatial_tangents", "Atur tangent spasial dan roving keyframe", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    keyIndex: z.number(),
    inTangent: z.array(z.number()).optional(),
    outTangent: z.array(z.number()).optional(),
    autoBezier: z.boolean().optional(),
    continuous: z.boolean().optional(),
    roving: z.boolean().optional(),
  });
  registerCepTool(server, "ae_property_separate_dimensions", "Pisahkan atau gabungkan dimensi properti (mis. Position X/Y/Z)", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    separated: z.boolean(),
  });
  registerCepTool(server, "ae_property_add_to_essential_graphics", "Ekspos properti ke Essential Graphics Panel", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    controllerName: z.string().optional(),
  });

  // ===================== DOMAIN 6: SHAPES, MASKS & PATHS (5) =====================
  registerCepTool(server, "ae_shape_add_element", "Tambahkan elemen/grup/fill/stroke/trim/repeater ke Shape Layer", {
    ...compRef,
    layerIndex: z.number(),
    parentGroupPath: propPathSchema.optional(),
    elementMatchName: z.string(),
    name: z.string().optional(),
    properties: z.record(z.unknown()).optional(),
  });
  registerCepTool(server, "ae_shape_set_path", "Tetapkan objek Shape (vertices, tangents, closed) pada Shape/Mask Path", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    vertices: z.array(z.array(z.number())),
    inTangents: z.array(z.array(z.number())).optional(),
    outTangents: z.array(z.array(z.number())).optional(),
    closed: z.boolean().optional(),
    timeSeconds: z.number().optional(),
  });
  registerCepTool(server, "ae_mask_add", "Tambahkan mask vektor ke layer", {
    ...compRef,
    layerIndex: z.number(),
    name: z.string().optional(),
    vertices: z.array(z.array(z.number())),
    inTangents: z.array(z.array(z.number())).optional(),
    outTangents: z.array(z.array(z.number())).optional(),
    closed: z.boolean().optional(),
    maskMode: z.string().optional(),
    inverted: z.boolean().optional(),
    feather: z.array(z.number()).optional(),
    opacity: z.number().optional(),
    expansion: z.number().optional(),
  });
  registerCepTool(server, "ae_mask_update", "Perbarui properti MaskPropertyGroup", {
    ...compRef,
    layerIndex: z.number(),
    maskIndex: z.number(),
    patch: z.record(z.unknown()),
  });
  registerCepTool(server, "ae_mask_remove", "Hapus mask dari layer", {
    ...compRef,
    layerIndex: z.number(),
    maskIndex: z.number(),
  });

  // ===================== DOMAIN 7: TEXT & TYPOGRAPHY (4) =====================
  registerCepTool(server, "ae_text_get_document", "Baca properti lengkap TextDocument pada layer teks", {
    ...compRef,
    layerIndex: z.number(),
    timeSeconds: z.number().optional(),
  });
  registerCepTool(server, "ae_text_set_document", "Perbarui isi & gaya global TextDocument", {
    ...compRef,
    layerIndex: z.number(),
    timeSeconds: z.number().optional(),
    text: z.string().optional(),
    font: z.string().optional(),
    fontSize: z.number().optional(),
    applyFill: z.boolean().optional(),
    fillColor: z.array(z.number()).optional(),
    applyStroke: z.boolean().optional(),
    strokeColor: z.array(z.number()).optional(),
    strokeWidth: z.number().optional(),
    strokeOverFill: z.boolean().optional(),
    leading: z.number().optional(),
    autoLeading: z.boolean().optional(),
    tracking: z.number().optional(),
    baselineShift: z.number().optional(),
    fauxBold: z.boolean().optional(),
    fauxItalic: z.boolean().optional(),
    allCaps: z.boolean().optional(),
    smallCaps: z.boolean().optional(),
    justification: z.string().optional(),
    boxTextSize: z.array(z.number()).optional(),
    lineJoinType: z.string().optional(),
    direction: z.string().optional(),
    digitSet: z.string().optional(),
  });
  registerCepTool(server, "ae_text_set_range_style", "Atur gaya per-rentang karakter via TextDocument.characterRange (AE 24.x)", {
    ...compRef,
    layerIndex: z.number(),
    start: z.number(),
    end: z.number(),
    style: z.record(z.unknown()),
  });
  registerCepTool(server, "ae_text_add_animator", "Tambahkan Text Animator beserta selector dan properti animasi teks", {
    ...compRef,
    layerIndex: z.number(),
    animatorName: z.string().optional(),
    selectorType: z.enum(["range", "wiggly", "expression"]).optional(),
    animatedProperties: z.record(z.unknown()).optional(),
  });

  // ===================== DOMAIN 8: EFFECTS & PRESETS (6) =====================
  registerCepTool(server, "ae_effect_add", "Tambahkan efek bawaan, PresetEffects.xml, atau plugin 3rd-party via matchName", {
    ...compRef,
    layerIndex: z.number(),
    matchName: z.string(),
    displayName: z.string().optional(),
    parameters: z.record(z.unknown()).optional(),
  });
  registerCepTool(server, "ae_effect_list_on_layer", "Daftar efek yang terpasang pada layer beserta parameter opsional", {
    ...compRef,
    layerIndex: z.number(),
    includeParameters: z.boolean().optional(),
  });
  registerCepTool(server, "ae_effect_set_parameters", "Atur parameter efek (nilai statis atau keyframe)", {
    ...compRef,
    layerIndex: z.number(),
    effectIndex: z.number(),
    parameters: z.record(z.unknown()),
  });
  registerCepTool(server, "ae_effect_set_dropdown_items", "Atur item opsi pada Dropdown Menu Control", {
    ...compRef,
    layerIndex: z.number(),
    effectIndex: z.number(),
    items: z.array(z.string()),
  });
  registerCepTool(server, "ae_effect_manage", "Toggle, pindahkan urutan, duplikasi, atau hapus efek pada layer", {
    ...compRef,
    layerIndex: z.number(),
    effectIndex: z.number(),
    action: z.enum(["toggle", "move", "duplicate", "remove"]),
    enabled: z.boolean().optional(),
    targetIndex: z.number().optional(),
  });
  registerCepTool(server, "ae_preset_apply_or_save", "Terapkan berkas preset .ffx ke layer atau simpan preset baru", {
    ...compRef,
    layerIndex: z.number(),
    action: z.enum(["apply", "save"]),
    presetPath: z.string(),
  });

  // ===================== DOMAIN 9: EXPRESSIONS (4) =====================
  registerCepTool(server, "ae_expression_set", "Tulis atau ubah expression pada properti", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
    expression: z.string(),
    enabled: z.boolean().optional(),
  });
  registerCepTool(server, "ae_expression_get", "Baca kode expression, status aktif, dan error saat ini", {
    ...compRef,
    layerIndex: z.number(),
    propertyPath: propPathSchema,
  });
  registerCepTool(server, "ae_expression_scan_errors", "Pindai komposisi/proyek untuk menemukan semua expressionError", {
    ...compRef,
  });
  registerCepTool(server, "ae_expression_auto_fix", "Perbaiki referensi nama di expression via project.autoFixExpressions", {
    oldText: z.string(),
    newText: z.string(),
  });

  // ===================== DOMAIN 10: RENDER QUEUE, AME & HEADLESS CLI (8) =====================
  registerCepTool(server, "ae_rq_list_items", "Daftar antrean Render Queue & Output Modules", {});
  registerCepTool(server, "ae_rq_add_comp", "Tambahkan komposisi ke Render Queue", {
    ...compRef,
    rsTemplate: z.string().optional(),
    omTemplate: z.string().optional(),
    outputPath: z.string().optional(),
  });
  registerCepTool(server, "ae_rq_configure_item", "Konfigurasi atau hapus RenderQueueItem", {
    rqIndex: z.number(),
    rsTemplate: z.string().optional(),
    settings: z.record(z.unknown()).optional(),
    timeSpanStart: z.number().optional(),
    timeSpanDuration: z.number().optional(),
    skipFrames: z.number().optional(),
    logType: z.string().optional(),
    enabled: z.boolean().optional(),
    remove: z.boolean().optional(),
  });
  registerCepTool(server, "ae_rq_configure_output_module", "Konfigurasi OutputModule (template, file, settings, postRenderAction)", {
    rqIndex: z.number(),
    omIndex: z.number().optional(),
    omTemplate: z.string().optional(),
    outputPath: z.string().optional(),
    settings: z.record(z.unknown()).optional(),
    postRenderAction: z.string().optional(),
    includeSourceXMP: z.boolean().optional(),
  });
  registerCepTool(server, "ae_rq_render_live", "Mulai, jeda, lanjutkan, atau hentikan Render Queue di sesi live GUI", {
    action: z.enum(["start", "pause", "resume", "stop"]),
  });
  registerCepTool(server, "ae_rq_queue_in_ame", "Kirim Render Queue ke Adobe Media Encoder 2024", {
    renderImmediately: z.boolean().optional(),
  });

  server.tool(
    "ae_cli_aerender",
    "Jalankan render headless/batch via aerender.exe dengan dukungan penuh seluruh 22 flag & exit code 0..13",
    {
      projectPath: z.string().optional(),
      teamProject: z.string().optional(),
      compName: z.string().optional(),
      rqIndex: z.number().optional(),
      rsTemplate: z.string().optional(),
      renderSettings: z.string().optional(),
      omTemplate: z.string().optional(),
      outputSettings: z.string().optional(),
      outputPath: z.string().optional(),
      logPath: z.string().optional(),
      startFrame: z.number().optional(),
      endFrame: z.number().optional(),
      increment: z.number().optional(),
      memUsage: z.tuple([z.number(), z.number()]).optional(),
      mfr: z.object({ enabled: z.boolean(), maxCpuPct: z.number() }).optional(),
      verbosity: z.enum(["ERRORS", "ERRORS_AND_PROGRESS"]).optional(),
      close: z.enum(["DO_NOT_SAVE_CHANGES", "SAVE_CHANGES", "DO_NOT_CLOSE"]).optional(),
      reuse: z.boolean().optional(),
      sound: z.boolean().optional(),
      continueOnMissingFootage: z.boolean().optional(),
      versionOnly: z.boolean().optional(),
    },
    async (args) => toMcpResult(await runAerender(args))
  );

  server.tool(
    "ae_cli_run_headless_jsx",
    "Jalankan skrip ExtendScript secara headless via AfterFX.com -noui -m -noerr -ro dengan pertukaran JSON",
    {
      scriptPath: z.string().optional(),
      jsxCode: z.string().optional(),
      inputPayload: z.unknown().optional(),
      timeoutMs: z.number().optional(),
    },
    async (args) => toMcpResult(await runHeadlessJsx(args))
  );

  // ===================== DOMAIN 11: MENU COMMANDS, SCRIPTS, BRIDGETALK & RAW (5) =====================
  server.tool(
    "ae_menu_find_command_id",
    "Cari numeric Command ID dari label menu (indeks statis 555 ID AfterFXLib.dll atau live app.findMenuCommandId)",
    {
      label: z.string(),
      useStaticIndex: z.boolean().optional(),
    },
    async (args) => {
      if (args.useStaticIndex !== false) {
        const matches = findStaticMenuCommandId(args.label);
        if (matches.length > 0 || args.useStaticIndex === true) {
          return toMcpResult({ ok: true, data: { source: "static_index", total: matches.length, matches: matches.slice(0, 50) } });
        }
      }
      return toMcpResult(await callCepBridge("ae_menu_find_command_id", { label: args.label }));
    }
  );

  registerCepTool(server, "ae_menu_execute_command", "Eksekusi perintah menu AE berdasarkan numeric Command ID (app.executeCommand)", {
    commandId: z.number(),
    suppressDialogs: z.boolean().optional(),
  });

  server.tool(
    "ae_script_run_file",
    "Jalankan berkas skrip .jsx/.jsxbin lokal di sesi AE live ($.evalFile)",
    { scriptPath: z.string() },
    async (args) => toMcpResult(await callCepBridge("ae_script_run_file", args))
  );

  server.tool(
    "ae_eval_extendscript_raw",
    "Escape hatch opt-in untuk eksekusi ExtendScript ES3 kustom (wajib env ALLOW_RAW_JSX=true)",
    {
      code: z.string(),
      wrapUndoGroup: z.boolean().optional(),
      undoLabel: z.string().optional(),
    },
    async (args) => {
      if (!getConfig().allowRawJsx) {
        return toMcpResult({
          ok: false,
          error: {
            code: "RAW_JSX_DISABLED",
            message: "ae_eval_extendscript_raw dinonaktifkan demi keamanan. Set environment variable ALLOW_RAW_JSX=true untuk mengaktifkannya.",
          },
        });
      }
      return toMcpResult(await callCepBridge("ae_eval_extendscript_raw", args));
    }
  );

  registerCepTool(server, "ae_bridgetalk_send", "Kirim pesan BridgeTalk antar-aplikasi Adobe CC (Photoshop, Premiere, AME, AE)", {
    targetSpecifier: z.string(),
    body: z.string(),
    launchIfNeeded: z.boolean().optional(),
    timeoutMs: z.number().optional(),
  });

  // ===================== DOMAIN 12: HIGH-LEVEL PRODUCTION MACROS (v2.0 — 10 TOOLS) =====================
  registerCepTool(
    server,
    "ae_batch_execute",
    "Eksekusi banyak perintah MCP dalam 1 round-trip CEP + 1 atomic Undo Group (mendukung referensi '$prev.id' / '$0.id')",
    {
      undoLabel: z.string().optional(),
      steps: z.array(z.object({ command: z.string(), args: z.record(z.unknown()).optional() })),
    }
  );

  registerCepTool(
    server,
    "ae_sketch_create_paper_bg",
    "Buat latar kertas kotak-kotak (#eee8dd, 80px grid) dengan 2D parallax drift (9:16 Reels / 16:9 Doc)",
    {
      ...compRef,
      name: z.string().optional(),
      paperColor: z.string().optional(),
      gridSize: z.number().optional(),
      borderWidth: z.number().optional(),
      gridColor: z.string().optional(),
      gridOpacity: z.number().optional(),
      parallax: z.boolean().optional(),
      driftX: z.number().optional(),
      driftY: z.number().optional(),
      moveToBottom: z.boolean().optional(),
    }
  );

  registerCepTool(
    server,
    "ae_sketch_create_banner",
    "Buat banner hand-drawn (Body di atas Shadow, auto-width padding, outline #16161a, tilt, pop-in Easy Ease)",
    {
      ...compRef,
      name: z.string().optional(),
      text: z.string(),
      x: z.number().optional(),
      y: z.number().optional(),
      width: z.number().optional(),
      minWidth: z.number().optional(),
      height: z.number().optional(),
      radius: z.number().optional(),
      backgroundColor: z.string().optional(),
      textColor: z.string().optional(),
      strokeColor: z.string().optional(),
      strokeWidth: z.number().optional(),
      fontSize: z.number().optional(),
      font: z.string().optional(),
      rotateDeg: z.number().optional(),
      inPoint: z.number().optional(),
      outPoint: z.number().optional(),
      popIn: z.boolean().optional(),
      popAtSec: z.number().optional(),
    }
  );

  registerCepTool(
    server,
    "ae_sketch_create_stage_shelf",
    "Buat rak kayu + whiteboard stage (#faf6ee) dengan animasi SquashLand 0-offset & DustPuffs opsional",
    {
      ...compRef,
      nullName: z.string().optional(),
      x: z.number().optional(),
      cardWidth: z.number().optional(),
      cardHeight: z.number().optional(),
      cardY: z.number().optional(),
      shelfY: z.number().optional(),
      shelfWidth: z.number().optional(),
      duration: z.number().optional(),
      dropStartSec: z.number().optional(),
      dropDistance: z.number().optional(),
      animateSquashLand: z.boolean().optional(),
      dustPuffs: z.boolean().optional(),
    }
  );

  registerCepTool(
    server,
    "ae_sketch_add_line_boil",
    "Add 6fps hand-inked crinkly line boil (high-complexity Turbulent Displace + optional Roughen Edges) and optional camera breathe",
    {
      ...layerRef,
      amount: z.number().optional(),
      size: z.number().optional(),
      complexity: z.number().optional(),
      boilFps: z.number().optional(),
      roughenEdges: z.boolean().optional(),
      roughenBorder: z.number().optional(),
      roughenSharpness: z.number().optional(),
      roughenScale: z.number().optional(),
      cameraBreathe: z.boolean().optional(),
      breatheBase: z.number().optional(),
      breatheAmp: z.number().optional(),
      breatheFreq: z.number().optional(),
    }
  );

  registerCepTool(
    server,
    "ae_sketch_add_highlighter_wipe",
    "Tambahkan transisi diagonal Highlighter Wipe (-78° Linear Wipe + bar stabilo 12° berborder tinta)",
    {
      ...layerRef,
      startSec: z.number().optional(),
      durationSec: z.number().optional(),
      color: z.string().optional(),
      barName: z.string().optional(),
    }
  );

  registerCepTool(
    server,
    "ae_sketch_create_karaoke_captions",
    "Bangun pre-comp CaptionPill karaoke 1:1 per-kata (abu-abu -> tinta + stabilo kuning #fbc50f dari timestamp Whisper)",
    {
      ...compRef,
      compName: z.string().optional(),
      parentFolderId: z.number().optional(),
      font: z.string().optional(),
      fontSize: z.number().optional(),
      pillY: z.number().optional(),
      inkColor: z.string().optional(),
      upcomingColor: z.string().optional(),
      highlightColor: z.string().optional(),
      chunks: z.array(
        z.object({
          startSec: z.number(),
          endSec: z.number(),
          words: z.array(z.object({ text: z.string(), atSec: z.number(), highlight: z.boolean().optional() })),
        })
      ),
    }
  );

  registerCepTool(
    server,
    "ae_sketch_create_chart",
    "Bangun grafik garis Trim Paths (dengan titik ujung & tag) atau diagram batang bertumpuk animasi langsung di AE",
    {
      ...compRef,
      chartType: z.enum(["line", "bar"]),
      x: z.number().optional(),
      y: z.number().optional(),
      parentLayerId: z.number().optional(),
      xAxisLabel: z.string().optional(),
      series: z.array(z.record(z.unknown())).optional(),
      bars: z.array(z.record(z.unknown())).optional(),
    }
  );

  registerCepTool(
    server,
    "ae_doc_stabilo_follow_cam",
    "Buat kliping editorial 16:9 ala Vox/Johnny Harris dengan Stabilo Sweep (Multiply) + 2.5D macro Follow-Cam kiri->kanan",
    {
      ...compRef,
      name: z.string().optional(),
      headline: z.string(),
      sourceCitation: z.string().optional(),
      stabiloColor: z.string().optional(),
      cardWidth: z.number().optional(),
      cardHeight: z.number().optional(),
      fontSize: z.number().optional(),
      font: z.string().optional(),
      tiltX: z.number().optional(),
      inPoint: z.number().optional(),
      durationSec: z.number().optional(),
    }
  );

  registerCepTool(
    server,
    "ae_qa_render_stills_batch",
    "Render banyak frame verifikasi PNG sekaligus dalam 1 panggilan untuk Visual QA Gate wajib",
    {
      ...compRef,
      draft: z.boolean().optional(),
      stills: z.array(z.object({ name: z.string().optional(), timeSeconds: z.number(), outputPath: z.string() })),
    }
  );
}
