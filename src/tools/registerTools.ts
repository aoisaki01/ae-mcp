import fs from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { callCepBridge } from "../bridge/cepClient.js";
import { runAerender, runHeadlessJsx } from "../bridge/cliClient.js";
import {
  findStaticMenuCommandId,
  listLocalPresets,
  listLocalRenderTemplates,
  listLocalScripts,
} from "../bridge/localAudit.js";
import { getConfig, type ToolProfile } from "../config.js";
import { detectAudioBeats } from "../utils/audioBeats.js";
import { loadPngAsImageContent, type McpImageBlock } from "../utils/imageContent.js";
import { parseSvgToAePaths } from "../utils/svgParser.js";
import { type RegisteredToolMeta, validateBatchBeforeExecution } from "./batchValidation.js";

type ContentBlock = { type: "text"; text: string } | McpImageBlock;

function toMcpResult(payload: unknown, extraImages?: McpImageBlock[]) {
  const content: ContentBlock[] = [
    { type: "text" as const, text: JSON.stringify(payload, null, 2) },
  ];
  if (extraImages && extraImages.length > 0) {
    content.push(...extraImages);
  }
  const isError =
    payload !== null &&
    typeof payload === "object" &&
    (payload as { ok?: unknown }).ok === false;
  return isError ? { content, isError: true } : { content };
}

const READ_ONLY: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const MUTATE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
};

const IDEMPOTENT_MUTATE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const DESTRUCTIVE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: false,
  openWorldHint: false,
};

export const DIRECT_PROFILE_TOOLS = new Set<string>([
  // Domain 1: Live discovery, presets, fonts, installed effects & viewer read/options (no scripts/global prefs)
  "ae_get_app_info",
  "ae_list_installed_effects",
  "ae_list_fonts",
  "ae_list_presets",
  "ae_list_render_templates",
  "ae_get_profiling_data",
  "ae_get_active_viewer",
  "ae_set_viewer_options",
  // Domain 2: Active project inspection, media, settings & save (no project new/close/open session replacement)
  "ae_project_get_info",
  "ae_project_list_items",
  "ae_project_set_settings",
  "ae_project_create_folder",
  "ae_project_import_file",
  "ae_project_import_placeholder",
  "ae_project_replace_footage",
  "ae_project_reload_footage",
  "ae_project_set_footage_interpretation",
  "ae_project_save",
  "ae_project_delete_or_xmp",
  // Domain 3: Composition, timeline & single-frame preview QA
  "ae_comp_create",
  "ae_comp_get_details",
  "ae_comp_update_settings",
  "ae_comp_duplicate",
  "ae_comp_open_in_viewer",
  "ae_comp_set_time",
  "ae_comp_set_work_area",
  "ae_comp_manage_guides",
  "ae_comp_manage_markers",
  "ae_comp_save_frame_png",
  "ae_comp_renderer_and_mogrt",
  // Domain 4: Selection & all structured layer operations
  "ae_selection_get",
  "ae_layer_list",
  "ae_layer_add_av",
  "ae_layer_add_solid",
  "ae_layer_add_null",
  "ae_layer_add_text",
  "ae_layer_add_shape",
  "ae_layer_add_camera",
  "ae_layer_add_light",
  "ae_layer_add_3d_model",
  "ae_layer_update_switches",
  "ae_layer_set_transform",
  "ae_layer_set_parent_and_matte",
  "ae_layer_reorder_duplicate_copy",
  "ae_layer_precompose",
  "ae_layer_geometry_and_scene",
  // Domain 5: Properties & keyframes
  "ae_property_inspect_tree",
  "ae_property_get_value",
  "ae_property_set_value",
  "ae_property_set_keyframes_batch",
  "ae_property_remove_keyframes",
  "ae_property_set_interpolation",
  "ae_property_set_temporal_ease",
  "ae_property_set_spatial_tangents",
  "ae_property_separate_dimensions",
  "ae_property_add_to_essential_graphics",
  // Domain 6: Shapes, masks & paths
  "ae_shape_add_element",
  "ae_shape_set_path",
  "ae_mask_add",
  "ae_mask_update",
  "ae_mask_remove",
  // Domain 7: Text & typography
  "ae_text_get_document",
  "ae_text_set_document",
  "ae_text_set_range_style",
  "ae_text_add_animator",
  // Domain 8: Effects & .ffx presets
  "ae_effect_add",
  "ae_effect_list_on_layer",
  "ae_effect_set_parameters",
  "ae_effect_set_dropdown_items",
  "ae_effect_manage",
  "ae_preset_apply_or_save",
  // Domain 9: Read-only expression inspection & error scan (excludes free-form ae_expression_set)
  "ae_expression_get",
  "ae_expression_scan_errors",
  // Domain 10: Live GUI Render Queue & AME deliverables (excludes ae_cli_* headless tools)
  "ae_rq_list_items",
  "ae_rq_add_comp",
  "ae_rq_configure_item",
  "ae_rq_configure_output_module",
  "ae_rq_render_live",
  "ae_rq_queue_in_ame",
  // Domain 11: Completely excluded in direct mode (menus, script files, raw JSX, BridgeTalk)
  // Domain 12: Production macros, validated batches & visual QA stills
  "ae_batch_execute",
  "ae_sketch_create_paper_bg",
  "ae_sketch_create_banner",
  "ae_sketch_create_stage_shelf",
  "ae_sketch_add_line_boil",
  "ae_sketch_add_highlighter_wipe",
  "ae_sketch_create_karaoke_captions",
  "ae_sketch_create_chart",
  "ae_doc_stabilo_follow_cam",
  "ae_qa_render_stills_batch",
  // Domain 13: AI-native studio & vision tools
  "ae_project_snapshot",
  "ae_svg_import_as_shapes",
  "ae_layout_arrange",
  "ae_comp_audit_layout",
  "ae_motion_apply_preset",
  "ae_camera_add_rig",
  "ae_audio_detect_beats",
]);

export const PRODUCTION_PROFILE_TOOLS = new Set<string>([
  // Orientation, project & media
  "ae_project_snapshot",
  "ae_get_app_info",
  "ae_project_open",
  "ae_project_save",
  "ae_project_import_file",
  "ae_list_fonts",
  // Comp & visual QA
  "ae_comp_create",
  "ae_comp_update_settings",
  "ae_comp_manage_markers",
  "ae_comp_save_frame_png",
  // Core layers, text, effects, keyframes & expressions
  "ae_layer_add_av",
  "ae_layer_add_solid",
  "ae_layer_add_null",
  "ae_layer_add_text",
  "ae_layer_set_transform",
  "ae_layer_update_switches",
  "ae_layer_set_parent_and_matte",
  "ae_text_set_document",
  "ae_effect_add",
  "ae_property_set_keyframes_batch",
  "ae_expression_set",
  // Headless CLI & rendering
  "ae_cli_aerender",
  "ae_cli_run_headless_jsx",
  // Domain 12: v2.0 Production Macros (10)
  "ae_batch_execute",
  "ae_sketch_create_paper_bg",
  "ae_sketch_create_banner",
  "ae_sketch_create_stage_shelf",
  "ae_sketch_add_line_boil",
  "ae_sketch_add_highlighter_wipe",
  "ae_sketch_create_karaoke_captions",
  "ae_sketch_create_chart",
  "ae_doc_stabilo_follow_cam",
  "ae_qa_render_stills_batch",
  // Domain 13: v3.0 Studio & Vision (6 remaining; snapshot is above)
  "ae_svg_import_as_shapes",
  "ae_layout_arrange",
  "ae_comp_audit_layout",
  "ae_motion_apply_preset",
  "ae_camera_add_rig",
  "ae_audio_detect_beats",
]);

function shouldRegister(profile: ToolProfile, domainId: number, name: string): boolean {
  if (profile === "full") return true;
  if (profile === "core") return domainId <= 11;
  if (profile === "direct") return DIRECT_PROFILE_TOOLS.has(name);
  return PRODUCTION_PROFILE_TOOLS.has(name);
}

const compRef = {
  compId: z.number().optional().describe("Numeric CompItem ID (optional if a comp is active)"),
  compName: z.string().optional().describe("Exact CompItem name (optional if a comp is active)"),
};

const layerRef = {
  ...compRef,
  layerId: z
    .number()
    .optional()
    .describe("Permanent layer ID (recommended: immune to layer index shifts when adding layers)"),
  layerName: z.string().optional().describe("Exact layer name (optional)"),
  layerIndex: z
    .number()
    .optional()
    .describe("1-based layer index (fallback when layerId or layerName is not provided)"),
};

const colorSchema = z
  .union([z.string(), z.array(z.number())])
  .describe("Color as hex string ('#fbc50f'), [0..1] RGB(A) array, or [0..255] RGB(A) array");

const propPathSchema = z
  .array(z.union([z.string(), z.number()]))
  .describe("Property path segments by matchName, display name, or 1-based index");

export function registerAllTools(server: McpServer): number {
  const profile = getConfig().toolProfile;
  let registeredCount = 0;
  const registeredToolsMeta = new Map<string, RegisteredToolMeta>();
  const knownAllToolNames = new Set<string>();

  function registerCustom<S extends Record<string, z.ZodTypeAny>>(
    domainId: number,
    name: string,
    description: string,
    inputSchema: S,
    annotations: ToolAnnotations,
    cb: (args: z.infer<z.ZodObject<S>>) => Promise<{ content: ContentBlock[]; isError?: boolean }>,
    batchable = false,
    isCep = false
  ) {
    knownAllToolNames.add(name);
    if (!shouldRegister(profile, domainId, name)) return;
    registeredCount++;
    registeredToolsMeta.set(name, {
      name,
      domainId,
      shape: inputSchema,
      isCep,
      batchable,
    });
    server.registerTool(
      name,
      { description, inputSchema, annotations },
      cb as never
    );
  }

  function registerCepTool<S extends Record<string, z.ZodTypeAny>>(
    domainId: number,
    name: string,
    description: string,
    inputSchema: S,
    annotations: ToolAnnotations = MUTATE,
    batchable = true
  ) {
    registerCustom(
      domainId,
      name,
      description,
      inputSchema,
      annotations,
      async (args) => {
        const res = await callCepBridge(name, args as Record<string, unknown>);
        return toMcpResult(res);
      },
      batchable,
      true
    );
  }

  // ===================== DOMAIN 1: SYSTEM, DIAGNOSTICS & DISCOVERY (12) =====================
  registerCepTool(
    1,
    "ae_get_app_info",
    "Check live After Effects 2024 connection, version, GPU acceleration, language, effect count, and active project path.",
    {},
    READ_ONLY
  );
  registerCepTool(
    1,
    "ae_get_preferences",
    "Read an After Effects preference value by section and key via app.preferences.",
    {
      section: z.string(),
      key: z.string(),
      prefType: z.string().optional(),
      valueType: z.enum(["string", "long", "float", "bool"]).optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    1,
    "ae_set_preference",
    "Update runtime preferences, Multi-Frame Rendering CPU limits, or memory cache limits.",
    {
      section: z.string().optional(),
      key: z.string().optional(),
      value: z.unknown().optional(),
      prefType: z.string().optional(),
      mfr: z.object({ enabled: z.boolean(), maxCpuPercent: z.number() }).optional(),
      memory: z.object({ imageCachePct: z.number(), maxMemPct: z.number() }).optional(),
      saveToDisk: z.boolean().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    1,
    "ae_purge_cache",
    "Flush After Effects memory, disk image, snapshot, or undo caches using app.purge.",
    {
      target: z
        .enum(["ALL_CACHES", "IMAGE_CACHES", "SNAPSHOT_CACHES", "UNDO_CACHES", "ALL_MEMORY_CACHES"])
        .default("ALL_CACHES"),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    1,
    "ae_list_installed_effects",
    "Query all installed built-in and third-party effects via app.effects with optional category and search filters.",
    {
      query: z.string().optional(),
      category: z.string().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    1,
    "ae_list_fonts",
    "Search installed PostScript font names and variable font design axes via app.fonts.",
    {
      query: z.string().optional(),
      family: z.string().optional(),
      includeDesignAxes: z.boolean().optional(),
      missingOnly: z.boolean().optional(),
      limit: z.number().optional(),
    },
    READ_ONLY
  );
  registerCustom(
    1,
    "ae_list_presets",
    "Scan installed .ffx animation presets and User Presets directly on disk without opening After Effects.",
    {
      scope: z.enum(["all", "installation", "user"]).optional(),
      category: z.string().optional(),
      query: z.string().optional(),
    },
    READ_ONLY,
    async (args) => toMcpResult({ ok: true, data: listLocalPresets(args) })
  );
  registerCustom(
    1,
    "ae_list_scripts",
    "List .jsx and .jsxbin scripts inside Support Files/Scripts and user script folders on disk.",
    {
      scope: z.enum(["all", "root", "panels", "startup", "user"]).optional(),
      query: z.string().optional(),
    },
    READ_ONLY,
    async (args) => toMcpResult({ ok: true, data: listLocalScripts(args) })
  );
  registerCustom(
    1,
    "ae_list_render_templates",
    "Fetch Render Settings and Output Module template names from live CEP or local AE preference files.",
    {
      includeHidden: z.boolean().optional(),
      preferLocal: z.boolean().optional(),
    },
    READ_ONLY,
    async (args) => {
      if (args.preferLocal) {
        return toMcpResult({ ok: true, data: listLocalRenderTemplates(!!args.includeHidden) });
      }
      const live = await callCepBridge("ae_list_render_templates", args as Record<string, unknown>);
      if (live.ok) return toMcpResult(live);
      return toMcpResult({
        ok: true,
        data: listLocalRenderTemplates(!!args.includeHidden),
        warnings: ["CEP offline; loaded render templates from local preference files."],
      });
    }
  );
  registerCepTool(
    1,
    "ae_get_profiling_data",
    "Inspect composition and layer effect counts and render profiling structure.",
    { ...compRef },
    READ_ONLY
  );
  registerCepTool(
    1,
    "ae_get_active_viewer",
    "Inspect the active Composition, Layer, or Footage Viewer and its current ViewOptions.",
    {},
    READ_ONLY
  );
  registerCepTool(
    1,
    "ae_set_viewer_options",
    "Update active Viewer options (channels, exposure, fastPreview, zoom, guides, rulers, or stopPlayback).",
    {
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
    },
    IDEMPOTENT_MUTATE
  );

  // ===================== DOMAIN 2: PROJECT & FOOTAGE (15) =====================
  registerCepTool(
    2,
    "ae_project_new",
    "Create a blank After Effects project via app.newProject with optional save handling for the current project.",
    {
      closeCurrentMode: z.enum(["DO_NOT_SAVE_CHANGES", "PROMPT_TO_SAVE_CHANGES", "SAVE_CHANGES"]).optional(),
    },
    DESTRUCTIVE
  );
  registerCepTool(
    2,
    "ae_project_open",
    "Open a local .aep project file or .aet template, with optional fast open mode.",
    {
      filePath: z.string(),
      fast: z.boolean().optional(),
      asTemplate: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    2,
    "ae_project_save",
    "Save the active After Effects project to disk or trigger Increment and Save.",
    {
      filePath: z.string().optional(),
      incrementAndSave: z.boolean().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    2,
    "ae_project_close",
    "Close the active After Effects project with explicit save or discard behavior.",
    {
      closeOptions: z
        .enum(["DO_NOT_SAVE_CHANGES", "PROMPT_TO_SAVE_CHANGES", "SAVE_CHANGES"])
        .default("PROMPT_TO_SAVE_CHANGES"),
    },
    DESTRUCTIVE
  );
  registerCepTool(
    2,
    "ae_project_get_info",
    "Read global metadata for the open project (prefer ae_project_snapshot for full comp and layer orientation in one call).",
    {},
    READ_ONLY
  );
  registerCepTool(
    2,
    "ae_project_set_settings",
    "Configure working color space, bit depth (8/16/32), linear blending, expression engine, GPU, and time display.",
    {
      bitsPerChannel: z.union([z.literal(8), z.literal(16), z.literal(32)]).optional(),
      workingSpace: z.string().optional(),
      linearBlending: z.boolean().optional(),
      expressionEngine: z.enum(["javascript-1.0", "extendscript"]).optional(),
      timeDisplayType: z.string().optional(),
      framesCountType: z.string().optional(),
      gpuAccelType: z.string().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    2,
    "ae_project_list_items",
    "List Project panel items filtered by folder, type, query, or missing footage (prefer ae_project_snapshot for quick orientation).",
    {
      parentFolderId: z.number().optional(),
      typeFilter: z.enum(["all", "comp", "footage", "folder"]).optional(),
      query: z.string().optional(),
      missingOnly: z.boolean().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    2,
    "ae_project_create_folder",
    "Create a FolderItem inside the Project panel to organize compositions and footage.",
    {
      name: z.string(),
      parentFolderId: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    2,
    "ae_project_import_file",
    "Import video, audio, image sequences, layered PSD/AI files, or another .aep project.",
    {
      filePath: z.string(),
      importAs: z.string().optional(),
      sequence: z.boolean().optional(),
      forceAlphabetical: z.boolean().optional(),
      parentFolderId: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    2,
    "ae_project_import_placeholder",
    "Insert a placeholder FootageItem with explicit dimensions, frame rate, and duration.",
    {
      name: z.string(),
      width: z.number(),
      height: z.number(),
      frameRate: z.number(),
      duration: z.number(),
      parentFolderId: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    2,
    "ae_project_replace_footage",
    "Replace a FootageItem source with a file, image sequence, solid color (hex or RGB), or placeholder.",
    {
      itemId: z.number(),
      mode: z.enum(["file", "sequence", "solid", "placeholder"]),
      filePath: z.string().optional(),
      name: z.string().optional(),
      color: colorSchema.optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      pixelAspect: z.number().optional(),
      duration: z.number().optional(),
      frameRate: z.number().optional(),
      alphabetical: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    2,
    "ae_project_reload_footage",
    "Reload a FootageItem from disk to pick up updated external media.",
    { itemId: z.number() },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    2,
    "ae_project_set_footage_interpretation",
    "Set FootageSource alpha mode, premultiplied color (hex or RGB), frame rate conform, field separation, or loop count.",
    {
      itemId: z.number(),
      alphaMode: z.string().optional(),
      premulColor: colorSchema.optional(),
      invertAlpha: z.boolean().optional(),
      conformFrameRate: z.number().optional(),
      fieldSeparationType: z.string().optional(),
      loop: z.number().optional(),
      pixelAspect: z.number().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    2,
    "ae_project_cleanup",
    "Run Consolidate All Footage, Remove Unused Footage, or Reduce Project to specific item IDs.",
    {
      action: z.enum(["consolidate", "remove_unused", "reduce_to_items"]),
      keepItemIds: z.array(z.number()).optional(),
    },
    DESTRUCTIVE
  );
  registerCepTool(
    2,
    "ae_project_delete_or_xmp",
    "Delete a Project panel item by ID or read and write project XMP metadata packets.",
    {
      action: z.enum(["delete_item", "get_xmp", "set_xmp"]),
      itemId: z.number().optional(),
      xmpPacket: z.string().optional(),
    },
    DESTRUCTIVE
  );

  // ===================== DOMAIN 3: COMPOSITION & TIMELINE (11) =====================
  registerCepTool(
    3,
    "ae_comp_create",
    "Create a new CompItem with width, height, duration, frameRate, optional hex/RGB bgColor, and folder placement.",
    {
      name: z.string().default("Comp 1"),
      width: z.number().default(1920),
      height: z.number().default(1080),
      pixelAspect: z.number().optional(),
      duration: z.number().default(10),
      frameRate: z.number().default(30),
      bgColor: colorSchema.optional(),
      parentFolderId: z.number().optional(),
      openInViewer: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    3,
    "ae_comp_get_details",
    "Read composition settings and an optional summary of every layer inside the timeline.",
    {
      ...compRef,
      includeLayers: z.boolean().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    3,
    "ae_comp_update_settings",
    "Modify composition resolution, duration, frame rate, hex/RGB bgColor, motion blur, shutter angle, or shy visibility.",
    {
      ...compRef,
      name: z.string().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      pixelAspect: z.number().optional(),
      duration: z.number().optional(),
      frameRate: z.number().optional(),
      bgColor: colorSchema.optional(),
      motionBlur: z.boolean().optional(),
      shutterAngle: z.number().optional(),
      shutterPhase: z.number().optional(),
      hideShyLayers: z.boolean().optional(),
      frameBlending: z.boolean().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    3,
    "ae_comp_duplicate",
    "Duplicate an existing composition and optionally rename the copy.",
    { ...compRef, newName: z.string().optional() },
    MUTATE
  );
  registerCepTool(
    3,
    "ae_comp_open_in_viewer",
    "Focus a target composition inside the Composition Viewer.",
    { ...compRef },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    3,
    "ae_comp_set_time",
    "Move the composition CTI playhead to an exact second or frame number.",
    {
      ...compRef,
      timeSeconds: z.number().optional(),
      frame: z.number().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    3,
    "ae_comp_set_work_area",
    "Set composition workAreaStart and workAreaDuration in seconds.",
    {
      ...compRef,
      startSeconds: z.number(),
      durationSeconds: z.number(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    3,
    "ae_comp_manage_guides",
    "List, add, update, or remove horizontal and vertical ruler guides in a composition.",
    {
      ...compRef,
      action: z.enum(["list", "add", "set", "remove"]),
      orientationType: z.number().optional(),
      position: z.number().optional(),
      guideIndex: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    3,
    "ae_comp_manage_markers",
    "List, add, or remove composition timeline markers with comments, durations, or cue point names.",
    {
      ...compRef,
      action: z.enum(["list", "add", "remove"]),
      timeSeconds: z.number().optional(),
      comment: z.string().optional(),
      duration: z.number().optional(),
      chapter: z.string().optional(),
      cuePointName: z.string().optional(),
      protectedRegion: z.boolean().optional(),
      markerIndex: z.number().optional(),
    },
    MUTATE
  );
  registerCustom(
    3,
    "ae_comp_save_frame_png",
    "Render a single composition frame to PNG, wait for disk flush, and return the frame inline as an image for visual inspection.",
    {
      ...compRef,
      timeSeconds: z.number().default(0),
      outputPath: z.string(),
      draft: z.boolean().optional(),
      returnImages: z.boolean().default(true).describe("Attach the rendered PNG inline as multimodal ImageContent"),
      maxImageWidth: z.number().default(720).describe("Max pixel width for the inline preview image"),
    },
    READ_ONLY,
    async (args) => {
      const { returnImages, maxImageWidth, ...cepArgs } = args;
      const res = await callCepBridge("ae_comp_save_frame_png", cepArgs as Record<string, unknown>);
      const images: McpImageBlock[] = [];
      if (returnImages !== false && res.ok && res.data && typeof res.data === "object") {
        const outPath = String((res.data as Record<string, unknown>).outputPath || args.outputPath);
        const img = await loadPngAsImageContent(outPath, maxImageWidth ?? 720);
        if (img) images.push(img);
      }
      return toMcpResult(res, images);
    },
    true,
    true
  );
  registerCepTool(
    3,
    "ae_comp_renderer_and_mogrt",
    "Switch 3D composition renderer (ADBE Picasso / ADBE Ernst / ADBE Advanced 3D) or export a .mogrt template.",
    {
      ...compRef,
      action: z.enum(["set_renderer", "export_mogrt", "open_essential_graphics"]),
      renderer: z.string().optional(),
      mogrtPath: z.string().optional(),
      overwrite: z.boolean().optional(),
      templateName: z.string().optional(),
    },
    MUTATE
  );

  // ===================== DOMAIN 4: LAYERS & SELECTION (16) =====================
  registerCepTool(
    4,
    "ae_selection_get",
    "Read the active project item, selected Project panel items, and selected layers and properties in the active composition (including permanent layerId, locked state, and matchName propertyPath).",
    {
      ...compRef,
    },
    READ_ONLY
  );
  registerCepTool(
    4,
    "ae_layer_list",
    "List layers in a composition with permanent IDs, indices, types, timing, and parent links.",
    {
      ...compRef,
      selectedOnly: z.boolean().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    4,
    "ae_layer_add_av",
    "Add a FootageItem or nested CompItem as an AVLayer in a composition.",
    {
      ...compRef,
      itemId: z.number(),
      duration: z.number().optional(),
      startTime: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_add_solid",
    "Create a Solid or Adjustment layer using hex or RGB color.",
    {
      ...compRef,
      name: z.string().optional(),
      color: colorSchema.optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      pixelAspect: z.number().optional(),
      duration: z.number().optional(),
      adjustmentLayer: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_add_null",
    "Create a 2D or 3D Null Object layer for rigging and parented motion.",
    {
      ...compRef,
      name: z.string().optional(),
      duration: z.number().optional(),
      threeDLayer: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_add_text",
    "Add a Point Text or Box Text layer with automatic PostScript font verification, hex/RGB fillColor, and reset baselineShift.",
    {
      ...compRef,
      text: z.string(),
      boxSize: z.array(z.number()).optional(),
      name: z.string().optional(),
      fontSize: z.number().optional(),
      font: z.string().optional(),
      fillColor: colorSchema.optional(),
      justification: z.string().optional(),
      resetCharacter: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_add_shape",
    "Create an empty Shape Layer (for complex vector artwork or icons, prefer ae_svg_import_as_shapes).",
    { ...compRef, name: z.string().optional() },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_add_camera",
    "Add a 3D Camera layer (for animated dolly/orbit setups, prefer ae_camera_add_rig).",
    {
      ...compRef,
      name: z.string().optional(),
      centerPoint: z.array(z.number()).optional(),
      zoom: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_add_light",
    "Add an Ambient, Environment, Parallel, Point, or Spot light layer with hex or RGB color.",
    {
      ...compRef,
      name: z.string().optional(),
      centerPoint: z.array(z.number()).optional(),
      lightType: z.string().optional(),
      intensity: z.number().optional(),
      color: colorSchema.optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_add_3d_model",
    "Add a 3D model asset (glTF/GLB/OBJ/USD) as a native AE 2024 ThreeDModelLayer.",
    {
      ...compRef,
      modelItemId: z.number(),
      name: z.string().optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_update_switches",
    "Update layer timing, blendingMode, 3D switch, motionBlur, shy, solo, locked, or quality flags by layerId.",
    {
      ...layerRef,
      patch: z.record(z.unknown()),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_set_transform",
    "Set layer Anchor Point, Position, Scale, Rotation, Orientation, or Opacity by layerId (for auto-centering/alignment, prefer ae_layout_arrange).",
    {
      ...layerRef,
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
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_set_parent_and_matte",
    "Assign layer parenting (via parentLayerId or index) and Track Matte layer/mode.",
    {
      ...layerRef,
      parentLayerId: z.number().nullable().optional(),
      parentLayerIndex: z.number().nullable().optional(),
      withJump: z.boolean().optional(),
      trackMatteLayerId: z.number().nullable().optional(),
      trackMatteLayerIndex: z.number().nullable().optional(),
      trackMatteType: z.string().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_reorder_duplicate_copy",
    "Reorder, duplicate, copy to another comp, replace source, or delete a layer by layerId.",
    {
      ...layerRef,
      action: z.enum([
        "move_top",
        "move_bottom",
        "move_before",
        "move_after",
        "duplicate",
        "copy_to_comp",
        "replace_source",
        "delete",
      ]),
      targetLayerId: z.number().optional(),
      targetLayerIndex: z.number().optional(),
      targetCompId: z.number().optional(),
      replacementItemId: z.number().optional(),
      fixExpressions: z.boolean().optional(),
    },
    DESTRUCTIVE
  );
  registerCepTool(
    4,
    "ae_layer_precompose",
    "Precompose a list of 1-based layer indices into a nested CompItem.",
    {
      ...compRef,
      layerIndices: z.array(z.number()),
      name: z.string().optional(),
      moveAllAttributes: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    4,
    "ae_layer_geometry_and_scene",
    "Measure sourceRectAtTime, convert source/comp coordinates, run Scene Edit Detection, or manage layer markers.",
    {
      ...layerRef,
      action: z.enum(["source_rect", "source_to_comp", "comp_to_source", "scene_edit_detection", "markers"]),
      timeSeconds: z.number().optional(),
      extents: z.boolean().optional(),
      point: z.array(z.number()).optional(),
      detectionMode: z.string().optional(),
      markerOp: z.record(z.unknown()).optional(),
    },
    READ_ONLY
  );

  // ===================== DOMAIN 5: PROPERTIES & KEYFRAMES (10) =====================
  registerCepTool(
    5,
    "ae_property_inspect_tree",
    "Inspect a layer's PropertyGroup/Property hierarchy and exact matchNames by layerId.",
    {
      ...layerRef,
      propertyPath: propPathSchema.optional(),
      maxDepth: z.number().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    5,
    "ae_property_get_value",
    "Read a property value, expression state, and optional keyframe list by layerId.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      timeSeconds: z.number().optional(),
      preExpression: z.boolean().optional(),
      includeKeyframes: z.boolean().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    5,
    "ae_property_set_value",
    "Set a static value or insert a keyframe on any property path by layerId.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      value: z.unknown(),
      timeSeconds: z.number().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    5,
    "ae_property_set_keyframes_batch",
    "Write multiple keyframe times and values atomically with setValuesAtTimes (for standard entrances/reveals, prefer ae_motion_apply_preset).",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      times: z.array(z.number()),
      values: z.array(z.unknown()),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    5,
    "ae_property_remove_keyframes",
    "Remove specific keyframe indices or clear all keyframes on a property.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      keyIndices: z.array(z.number()).optional(),
      removeAll: z.boolean().optional(),
    },
    DESTRUCTIVE
  );
  registerCepTool(
    5,
    "ae_property_set_interpolation",
    "Set keyframe interpolation type (LINEAR, BEZIER, or HOLD) on a property keyframe.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      keyIndex: z.number(),
      inType: z.enum(["LINEAR", "BEZIER", "HOLD"]),
      outType: z.enum(["LINEAR", "BEZIER", "HOLD"]).optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    5,
    "ae_property_set_temporal_ease",
    "Configure KeyframeEase speed, influence, continuous, and autoBezier curves (prefer ae_motion_apply_preset for common animations).",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      keyIndex: z.number(),
      inEase: z.array(z.object({ speed: z.number(), influence: z.number() })),
      outEase: z.array(z.object({ speed: z.number(), influence: z.number() })).optional(),
      continuous: z.boolean().optional(),
      autoBezier: z.boolean().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    5,
    "ae_property_set_spatial_tangents",
    "Configure spatial bezier tangents and roving keyframe flags on a motion path.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      keyIndex: z.number(),
      inTangent: z.array(z.number()).optional(),
      outTangent: z.array(z.number()).optional(),
      autoBezier: z.boolean().optional(),
      continuous: z.boolean().optional(),
      roving: z.boolean().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    5,
    "ae_property_separate_dimensions",
    "Separate or recombine multi-dimensional properties such as Position X, Y, and Z.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      separated: z.boolean(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    5,
    "ae_property_add_to_essential_graphics",
    "Expose a property to the Essential Graphics panel for Motion Graphics Templates.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      controllerName: z.string().optional(),
    },
    MUTATE
  );

  // ===================== DOMAIN 6: SHAPES, MASKS & PATHS (5) =====================
  registerCepTool(
    6,
    "ae_shape_add_element",
    "Add a vector group, shape, fill, stroke, trim path, or repeater to a Shape Layer (for multi-path icons or illustrations, prefer ae_svg_import_as_shapes).",
    {
      ...layerRef,
      parentGroupPath: propPathSchema.optional(),
      elementMatchName: z.string(),
      name: z.string().optional(),
      properties: z.record(z.unknown()).optional(),
    },
    MUTATE
  );
  registerCepTool(
    6,
    "ae_shape_set_path",
    "Assign bezier vertices, inTangents, outTangents, and closed flag to a Shape or Mask path.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      vertices: z.array(z.array(z.number())),
      inTangents: z.array(z.array(z.number())).optional(),
      outTangents: z.array(z.array(z.number())).optional(),
      closed: z.boolean().optional(),
      timeSeconds: z.number().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    6,
    "ae_mask_add",
    "Add a vector mask path with mode, feather, opacity, and expansion to a layer.",
    {
      ...layerRef,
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
    },
    MUTATE
  );
  registerCepTool(
    6,
    "ae_mask_update",
    "Patch properties on an existing MaskPropertyGroup by maskIndex.",
    {
      ...layerRef,
      maskIndex: z.number(),
      patch: z.record(z.unknown()),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    6,
    "ae_mask_remove",
    "Remove a mask from a layer by 1-based maskIndex.",
    {
      ...layerRef,
      maskIndex: z.number(),
    },
    DESTRUCTIVE
  );

  // ===================== DOMAIN 7: TEXT & TYPOGRAPHY (4) =====================
  registerCepTool(
    7,
    "ae_text_get_document",
    "Read full TextDocument attributes (text, font, fontSize, colors, leading, tracking, justification, box size).",
    {
      ...layerRef,
      timeSeconds: z.number().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    7,
    "ae_text_set_document",
    "Update text content, auto-verified PostScript font, size, hex/RGB colors, stroke, leading, tracking, and alignment.",
    {
      ...layerRef,
      timeSeconds: z.number().optional(),
      text: z.string().optional(),
      font: z.string().optional(),
      fontSize: z.number().optional(),
      applyFill: z.boolean().optional(),
      fillColor: colorSchema.optional(),
      applyStroke: z.boolean().optional(),
      strokeColor: colorSchema.optional(),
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
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    7,
    "ae_text_set_range_style",
    "Style a character range selectively using TextDocument.characterRange (AE 24.x) with hex/RGB colors and safe font matching.",
    {
      ...layerRef,
      start: z.number(),
      end: z.number(),
      style: z.record(z.unknown()),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    7,
    "ae_text_add_animator",
    "Add a Text Animator with Range, Wiggly, or Expression selector and animated text properties.",
    {
      ...layerRef,
      animatorName: z.string().optional(),
      selectorType: z.enum(["range", "wiggly", "expression"]).optional(),
      animatedProperties: z.record(z.unknown()).optional(),
    },
    MUTATE
  );

  // ===================== DOMAIN 8: EFFECTS & PRESETS (6) =====================
  registerCepTool(
    8,
    "ae_effect_add",
    "Apply a built-in effect, PresetEffects.xml template, or third-party plugin by matchName with optional hex/RGB color parameters.",
    {
      ...layerRef,
      matchName: z.string(),
      displayName: z.string().optional(),
      parameters: z.record(z.unknown()).optional(),
    },
    MUTATE
  );
  registerCepTool(
    8,
    "ae_effect_list_on_layer",
    "List effects applied to a layer along with optional parameter values.",
    {
      ...layerRef,
      includeParameters: z.boolean().optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    8,
    "ae_effect_set_parameters",
    "Set static or keyframed values on effect parameters by name or 1-based index.",
    {
      ...layerRef,
      effectIndex: z.number(),
      parameters: z.record(z.unknown()),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    8,
    "ae_effect_set_dropdown_items",
    "Populate menu items on an Expression Dropdown Menu Control effect.",
    {
      ...layerRef,
      effectIndex: z.number(),
      items: z.array(z.string()),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    8,
    "ae_effect_manage",
    "Toggle enabled state, reorder, duplicate, or remove an effect on a layer.",
    {
      ...layerRef,
      effectIndex: z.number(),
      action: z.enum(["toggle", "move", "duplicate", "remove"]),
      enabled: z.boolean().optional(),
      targetIndex: z.number().optional(),
    },
    DESTRUCTIVE
  );
  registerCepTool(
    8,
    "ae_preset_apply_or_save",
    "Apply a .ffx animation preset to a layer or export a layer preset back to disk.",
    {
      ...layerRef,
      action: z.enum(["apply", "save"]),
      presetPath: z.string(),
    },
    MUTATE
  );

  // ===================== DOMAIN 9: EXPRESSIONS (4) =====================
  registerCepTool(
    9,
    "ae_expression_set",
    "Assign or update an expression on a property path by layerId and return any immediate expressionError.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
      expression: z.string(),
      enabled: z.boolean().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    9,
    "ae_expression_get",
    "Read an expression string, enabled flag, and current expressionError on a property.",
    {
      ...layerRef,
      propertyPath: propPathSchema,
    },
    READ_ONLY
  );
  registerCepTool(
    9,
    "ae_expression_scan_errors",
    "Scan a composition or the entire project for any broken expressions.",
    { ...compRef },
    READ_ONLY
  );
  registerCepTool(
    9,
    "ae_expression_auto_fix",
    "Repair renamed layer references across all project expressions via project.autoFixExpressions.",
    {
      oldText: z.string(),
      newText: z.string(),
    },
    IDEMPOTENT_MUTATE
  );

  // ===================== DOMAIN 10: RENDER QUEUE, AME & HEADLESS CLI (8) =====================
  registerCepTool(
    10,
    "ae_rq_list_items",
    "List queued items and Output Modules in the After Effects Render Queue.",
    {},
    READ_ONLY
  );
  registerCepTool(
    10,
    "ae_rq_add_comp",
    "Add a composition to the Render Queue with optional Render Settings template, Output Module template, and output path.",
    {
      ...compRef,
      rsTemplate: z.string().optional(),
      omTemplate: z.string().optional(),
      outputPath: z.string().optional(),
    },
    MUTATE
  );
  registerCepTool(
    10,
    "ae_rq_configure_item",
    "Configure Render Settings templates, time spans, skip frames, logging, or remove a RenderQueueItem.",
    {
      rqIndex: z.number(),
      rsTemplate: z.string().optional(),
      settings: z.record(z.unknown()).optional(),
      timeSpanStart: z.number().optional(),
      timeSpanDuration: z.number().optional(),
      skipFrames: z.number().optional(),
      logType: z.string().optional(),
      enabled: z.boolean().optional(),
      remove: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    10,
    "ae_rq_configure_output_module",
    "Configure an Output Module template, output file path, XMP metadata inclusion, or post-render action.",
    {
      rqIndex: z.number(),
      omIndex: z.number().optional(),
      omTemplate: z.string().optional(),
      outputPath: z.string().optional(),
      settings: z.record(z.unknown()).optional(),
      postRenderAction: z.string().optional(),
      includeSourceXMP: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    10,
    "ae_rq_render_live",
    "Start, pause, resume, or stop a live GUI Render Queue render.",
    {
      action: z.enum(["start", "pause", "resume", "stop"]),
    },
    MUTATE
  );
  registerCepTool(
    10,
    "ae_rq_queue_in_ame",
    "Send queued Render Queue items to Adobe Media Encoder 2024.",
    {
      renderImmediately: z.boolean().optional(),
    },
    MUTATE
  );
  registerCustom(
    10,
    "ae_cli_aerender",
    "Run headless batch rendering via aerender.exe with all 22 flags, Multi-Frame Rendering, and decoded exit codes 0..15.",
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
    MUTATE,
    async (args) => toMcpResult(await runAerender(args))
  );
  registerCustom(
    10,
    "ae_cli_run_headless_jsx",
    "Execute ExtendScript headlessly via AfterFX.com -noui -m -s with all v3.0 AEMCP.handlers preloaded and JSON I/O.",
    {
      scriptPath: z.string().optional(),
      jsxCode: z.string().optional(),
      inputPayload: z.unknown().optional(),
      timeoutMs: z.number().optional(),
    },
    MUTATE,
    async (args) => toMcpResult(await runHeadlessJsx(args))
  );

  // ===================== DOMAIN 11: MENU COMMANDS, SCRIPTS, BRIDGETALK & RAW (5) =====================
  registerCustom(
    11,
    "ae_menu_find_command_id",
    "Find numeric After Effects menu command IDs using the static 555-ID index or live app.findMenuCommandId.",
    {
      label: z.string(),
      useStaticIndex: z.boolean().optional(),
    },
    READ_ONLY,
    async (args) => {
      if (args.useStaticIndex !== false) {
        const matches = findStaticMenuCommandId(args.label);
        if (matches.length > 0 || args.useStaticIndex === true) {
          return toMcpResult({
            ok: true,
            data: { source: "static_index", total: matches.length, matches: matches.slice(0, 50) },
          });
        }
      }
      return toMcpResult(await callCepBridge("ae_menu_find_command_id", { label: args.label }));
    }
  );
  registerCepTool(
    11,
    "ae_menu_execute_command",
    "Execute an After Effects menu action by numeric Command ID using app.executeCommand.",
    {
      commandId: z.number(),
      suppressDialogs: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    11,
    "ae_script_run_file",
    "Run a local .jsx or .jsxbin script inside the live After Effects session via $.evalFile.",
    { scriptPath: z.string() },
    MUTATE
  );
  registerCustom(
    11,
    "ae_eval_extendscript_raw",
    "Opt-in ExtendScript ES3 escape hatch gated behind environment variable ALLOW_RAW_JSX=true.",
    {
      code: z.string(),
      wrapUndoGroup: z.boolean().optional(),
      undoLabel: z.string().optional(),
    },
    DESTRUCTIVE,
    async (args) => {
      if (!getConfig().allowRawJsx) {
        return toMcpResult({
          ok: false,
          error: {
            code: "RAW_JSX_DISABLED",
            message:
              "ae_eval_extendscript_raw is disabled for safety. Set environment variable ALLOW_RAW_JSX=true to enable it.",
          },
        });
      }
      return toMcpResult(await callCepBridge("ae_eval_extendscript_raw", args));
    }
  );
  registerCepTool(
    11,
    "ae_bridgetalk_send",
    "Send BridgeTalk messages between Adobe Creative Cloud apps (Photoshop, Premiere Pro, Media Encoder, After Effects).",
    {
      targetSpecifier: z.string(),
      body: z.string(),
      launchIfNeeded: z.boolean().optional(),
      timeoutMs: z.number().optional(),
    },
    MUTATE
  );

  // ===================== DOMAIN 12: HIGH-LEVEL PRODUCTION MACROS (10) =====================
  registerCustom(
    12,
    "ae_batch_execute",
    "Execute multiple allowed MCP commands in 1 CEP round-trip and 1 atomic UndoGroup, passing prior outputs via '$prev.id' or '$0.id'. Validates command allowlist, step structure, references, and argument types before step 0 mutates anything.",
    {
      undoLabel: z.string().optional(),
      steps: z.array(z.object({ command: z.string(), args: z.record(z.unknown()).optional() })),
    },
    MUTATE,
    async (args) => {
      const check = validateBatchBeforeExecution(
        profile,
        args.steps,
        registeredToolsMeta,
        knownAllToolNames
      );
      if (!check.ok) {
        return toMcpResult({
          ok: false,
          error: {
            code: check.code,
            message: check.message,
          },
        });
      }

      let preparedSteps: Array<{ command: string; args: Record<string, unknown> }>;
      try {
        preparedSteps = check.steps.map((st, idx) => {
          if (st.command !== "ae_svg_import_as_shapes") {
            return { command: st.command, args: st.args || {} };
          }
          const svgArgs = st.args || {};
          let markup = typeof svgArgs.svgCode === "string" ? svgArgs.svgCode : "";
          if (!markup && typeof svgArgs.svgFilePath === "string") {
            if (!fs.existsSync(svgArgs.svgFilePath)) {
              throw new Error(`Batch step ${idx} (ae_svg_import_as_shapes): SVG file not found: ${svgArgs.svgFilePath}`);
            }
            markup = fs.readFileSync(svgArgs.svgFilePath, "utf8");
          }
          if (!markup.trim()) {
            throw new Error(`Batch step ${idx} (ae_svg_import_as_shapes): provide either svgCode or svgFilePath.`);
          }
          const parsed = parseSvgToAePaths(markup, {
            targetWidth: typeof svgArgs.targetWidth === "number" ? svgArgs.targetWidth : undefined,
            targetHeight: typeof svgArgs.targetHeight === "number" ? svgArgs.targetHeight : undefined,
            defaultFill: typeof svgArgs.defaultFill === "string" ? svgArgs.defaultFill : undefined,
            defaultStroke: typeof svgArgs.defaultStroke === "string" ? svgArgs.defaultStroke : undefined,
            defaultStrokeWidth:
              typeof svgArgs.defaultStrokeWidth === "number" ? svgArgs.defaultStrokeWidth : undefined,
          });
          if (parsed.paths.length === 0) {
            throw new Error(`Batch step ${idx} (ae_svg_import_as_shapes): no convertible SVG shape elements found.`);
          }
          return {
            command: st.command,
            args: {
              compId: svgArgs.compId,
              compName: svgArgs.compName,
              name: svgArgs.name,
              paths: parsed.paths,
              x: svgArgs.x,
              y: svgArgs.y,
              scale: svgArgs.scale,
              rotation: svgArgs.rotation,
              inPoint: svgArgs.inPoint,
              outPoint: svgArgs.outPoint,
              parentLayerId: svgArgs.parentLayerId,
              trimPaths: svgArgs.trimPaths,
              lineBoil: svgArgs.lineBoil,
            },
          };
        });
      } catch (prepErr) {
        return toMcpResult({
          ok: false,
          error: {
            code: "INVALID_BATCH_STEP_ARGS",
            message: prepErr instanceof Error ? prepErr.message : String(prepErr),
          },
        });
      }

      const allowedCommands = Array.from(registeredToolsMeta.entries())
        .filter(([, meta]) => meta.batchable)
        .map(([toolName]) => toolName);

      const res = await callCepBridge("ae_batch_execute", {
        undoLabel: args.undoLabel,
        steps: preparedSteps,
        __profile: profile,
        __allowedCommands: allowedCommands,
      });
      return toMcpResult(res);
    },
    false,
    true
  );
  registerCepTool(
    12,
    "ae_sketch_create_paper_bg",
    "Create an 80x80px graph-paper background solid (#eee8dd) with synchronized Anchor and Corner 2D parallax drift.",
    {
      ...compRef,
      name: z.string().optional(),
      paperColor: colorSchema.optional(),
      gridSize: z.number().optional(),
      borderWidth: z.number().optional(),
      gridColor: colorSchema.optional(),
      gridOpacity: z.number().optional(),
      parallax: z.boolean().optional(),
      driftX: z.number().optional(),
      driftY: z.number().optional(),
      moveToBottom: z.boolean().optional(),
    },
    MUTATE
  );
  registerCepTool(
    12,
    "ae_sketch_create_banner",
    "Build an auto-sized hand-drawn comic banner (Body above Shadow, #16161a outline, tilt, and Easy Ease spring pop-in).",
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
      backgroundColor: colorSchema.optional(),
      textColor: colorSchema.optional(),
      strokeColor: colorSchema.optional(),
      strokeWidth: z.number().optional(),
      fontSize: z.number().optional(),
      font: z.string().optional(),
      rotateDeg: z.number().optional(),
      inPoint: z.number().optional(),
      outPoint: z.number().optional(),
      popIn: z.boolean().optional(),
      popAtSec: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    12,
    "ae_sketch_create_stage_shelf",
    "Build a wooden shelf, whiteboard stage (#faf6ee), zero-offset SquashLand Null, and optional landing dust puffs.",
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
    },
    MUTATE
  );
  registerCepTool(
    12,
    "ae_sketch_add_line_boil",
    "Add 6fps hand-inked crinkly line boil (high-complexity Turbulent Displace + optional Roughen Edges) and subtle camera breathe.",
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
    },
    MUTATE
  );
  registerCepTool(
    12,
    "ae_sketch_add_highlighter_wipe",
    "Add a 12-degree diagonal Highlighter Wipe transition (-78 deg Linear Wipe + ink-bordered highlighter bar).",
    {
      ...layerRef,
      startSec: z.number().optional(),
      durationSec: z.number().optional(),
      color: colorSchema.optional(),
      barName: z.string().optional(),
    },
    MUTATE
  );
  registerCepTool(
    12,
    "ae_sketch_create_karaoke_captions",
    "Generate a per-word karaoke CaptionPill precomp (upcoming gray -> ink + yellow #fbc50f keyword highlight) from word timestamps.",
    {
      ...compRef,
      compName: z.string().optional(),
      parentFolderId: z.number().optional(),
      font: z.string().optional(),
      fontSize: z.number().optional(),
      pillY: z.number().optional(),
      inkColor: colorSchema.optional(),
      upcomingColor: colorSchema.optional(),
      highlightColor: colorSchema.optional(),
      chunks: z.array(
        z.object({
          startSec: z.number(),
          endSec: z.number(),
          words: z.array(
            z.object({
              text: z.string(),
              atSec: z.number(),
              highlight: z.boolean().optional(),
            })
          ),
        })
      ),
    },
    MUTATE
  );
  registerCepTool(
    12,
    "ae_sketch_create_chart",
    "Build animated Trim Paths line charts (with endpoint dots and callout pills) or stacked bar charts natively inside AE.",
    {
      ...compRef,
      chartType: z.enum(["line", "bar"]),
      x: z.number().optional(),
      y: z.number().optional(),
      parentLayerId: z.number().optional(),
      xAxisLabel: z.string().optional(),
      series: z.array(z.record(z.unknown())).optional(),
      bars: z.array(z.record(z.unknown())).optional(),
    },
    MUTATE
  );
  registerCepTool(
    12,
    "ae_doc_stabilo_follow_cam",
    "Build a 16:9 Vox/Johnny Harris editorial clipping with Multiply Stabilo sweep and 2.5D macro left-to-right Follow-Cam.",
    {
      ...compRef,
      name: z.string().optional(),
      headline: z.string(),
      sourceCitation: z.string().optional(),
      stabiloColor: colorSchema.optional(),
      cardWidth: z.number().optional(),
      cardHeight: z.number().optional(),
      fontSize: z.number().optional(),
      font: z.string().optional(),
      tiltX: z.number().optional(),
      inPoint: z.number().optional(),
      durationSec: z.number().optional(),
    },
    MUTATE
  );
  registerCustom(
    12,
    "ae_qa_render_stills_batch",
    "Render multiple verification PNG frames in one call, wait for disk flush, and return inline preview images for Visual QA.",
    {
      ...compRef,
      draft: z.boolean().optional(),
      returnImages: z.boolean().default(true).describe("Attach rendered PNG frames inline as multimodal ImageContent"),
      maxImageWidth: z.number().default(720).describe("Max pixel width for inline preview images"),
      stills: z.array(
        z.object({
          name: z.string().optional(),
          timeSeconds: z.number(),
          outputPath: z.string(),
        })
      ),
    },
    READ_ONLY,
    async (args) => {
      const { returnImages, maxImageWidth, ...cepArgs } = args;
      const res = await callCepBridge("ae_qa_render_stills_batch", cepArgs as Record<string, unknown>);
      const images: McpImageBlock[] = [];
      if (returnImages !== false && res.ok && res.data && typeof res.data === "object") {
        const stillsOut = (res.data as { stills?: Array<{ outputPath?: string; exists?: boolean }> }).stills || [];
        for (const s of stillsOut) {
          if (s.outputPath && s.exists !== false) {
            const img = await loadPngAsImageContent(s.outputPath, maxImageWidth ?? 720);
            if (img) images.push(img);
          }
        }
      }
      return toMcpResult(res, images);
    },
    true,
    true
  );

  // ===================== DOMAIN 13: AI-NATIVE STUDIO & VISION (v3.0 — 7 TOOLS) =====================
  registerCepTool(
    13,
    "ae_project_snapshot",
    "Get a compact single-call overview of the open project: all comps, active comp layers (with permanent IDs), effects, text previews, and expression errors.",
    {
      ...compRef,
      maxLayers: z.number().optional(),
      includeExpressionErrors: z.boolean().optional(),
    },
    READ_ONLY
  );
  registerCustom(
    13,
    "ae_svg_import_as_shapes",
    "Convert inline SVG markup or a local .svg file into a native After Effects Shape Layer with exact bezier curves, painter's-order fills/strokes, optional Trim Paths draw-on, and optional line boil.",
    {
      ...compRef,
      name: z.string().optional(),
      svgCode: z.string().optional().describe("Raw <svg>...</svg> markup"),
      svgFilePath: z.string().optional().describe("Path to a local .svg file on disk"),
      targetWidth: z.number().optional().describe("Uniformly scale SVG to fit this width in pixels"),
      targetHeight: z.number().optional().describe("Uniformly scale SVG to fit this height in pixels"),
      defaultFill: z.string().optional(),
      defaultStroke: z.string().optional(),
      defaultStrokeWidth: z.number().optional(),
      x: z.number().optional(),
      y: z.number().optional(),
      scale: z.union([z.number(), z.array(z.number())]).optional(),
      rotation: z.number().optional(),
      inPoint: z.number().optional(),
      outPoint: z.number().optional(),
      parentLayerId: z.number().optional(),
      trimPaths: z
        .object({
          startSec: z.number().optional(),
          endSec: z.number().optional(),
        })
        .optional()
        .describe("Animate stroke draw-on via Trim Paths"),
      lineBoil: z.boolean().optional().describe("Apply 6fps hand-inked line boil to the imported vector shape"),
    },
    MUTATE,
    async (args) => {
      let markup = args.svgCode || "";
      if (!markup && args.svgFilePath) {
        if (!fs.existsSync(args.svgFilePath)) {
          return toMcpResult({
            ok: false,
            error: { code: "SVG_NOT_FOUND", message: `SVG file not found: ${args.svgFilePath}` },
          });
        }
        markup = fs.readFileSync(args.svgFilePath, "utf8");
      }
      if (!markup.trim()) {
        return toMcpResult({
          ok: false,
          error: { code: "EMPTY_SVG", message: "Provide either svgCode or svgFilePath." },
        });
      }
      const parsed = parseSvgToAePaths(markup, {
        targetWidth: args.targetWidth,
        targetHeight: args.targetHeight,
        defaultFill: args.defaultFill,
        defaultStroke: args.defaultStroke,
        defaultStrokeWidth: args.defaultStrokeWidth,
      });
      if (parsed.paths.length === 0) {
        return toMcpResult({
          ok: false,
          error: { code: "NO_SVG_SHAPES", message: "No convertible SVG shape elements found in markup." },
        });
      }
      const res = await callCepBridge("ae_svg_import_as_shapes", {
        compId: args.compId,
        compName: args.compName,
        name: args.name,
        paths: parsed.paths,
        x: args.x,
        y: args.y,
        scale: args.scale,
        rotation: args.rotation,
        inPoint: args.inPoint,
        outPoint: args.outPoint,
        parentLayerId: args.parentLayerId,
        trimPaths: args.trimPaths,
        lineBoil: args.lineBoil,
      });
      return toMcpResult(res);
    },
    true,
    true
  );
  registerCepTool(
    13,
    "ae_layout_arrange",
    "Auto-anchor layers via real sourceRectAtTime bounds, align to the comp or a referenceLayerId, and distribute layers in a flex-like row or column with exact pixel gaps.",
    {
      ...layerRef,
      layerIds: z.array(z.number()).optional().describe("List of permanent layer IDs to arrange together"),
      anchorPreset: z
        .enum(["center", "top_left", "top_center", "bottom_center", "left_center", "right_center"])
        .optional(),
      preserveVisualPosition: z.boolean().optional(),
      referenceLayerId: z.number().optional(),
      padding: z.number().optional(),
      align: z.enum(["center_x", "center_y", "comp_center", "left", "right", "top", "bottom"]).optional(),
      distribute: z.enum(["row", "column"]).optional(),
      gap: z.number().optional(),
      centerX: z.number().optional(),
      centerY: z.number().optional(),
      crossAlign: z.boolean().optional(),
      timeSeconds: z.number().optional(),
    },
    IDEMPOTENT_MUTATE
  );
  registerCepTool(
    13,
    "ae_comp_audit_layout",
    "Automated composition QA linter: checks OFF_CANVAS clipping, TEXT_OVERLAP collisions (exact px), SAFE_ZONE_VIOLATION (reels_9x16 / hd_16x9), DIRTY_BASELINE_SHIFT, EXPRESSION_ERROR, and MISSING_FOOTAGE.",
    {
      ...compRef,
      timeSeconds: z.number().optional(),
      sampleTimes: z.array(z.number()).optional().describe("List of timestamps in seconds to audit"),
      safeZonePreset: z.enum(["reels_9x16", "hd_16x9"]).optional(),
      safeZone: z
        .object({ top: z.number(), bottom: z.number(), left: z.number(), right: z.number() })
        .optional(),
    },
    READ_ONLY
  );
  registerCepTool(
    13,
    "ae_motion_apply_preset",
    "Apply polished motion-design presets with tuned Bezier curves and automatic Track Mattes: expo_slide_up/down/left/right, masked_reveal_up/left, spring_pop, overshoot_land, counter_up, typewriter_reveal, handheld_float, or cinematic_push.",
    {
      ...layerRef,
      preset: z.enum([
        "expo_slide_up",
        "expo_slide_down",
        "expo_slide_left",
        "expo_slide_right",
        "masked_reveal_up",
        "masked_reveal_left",
        "spring_pop",
        "overshoot_land",
        "counter_up",
        "typewriter_reveal",
        "handheld_float",
        "cinematic_push",
      ]),
      startSec: z.number().optional(),
      durationSec: z.number().optional(),
      distance: z.number().optional(),
      fromValue: z.number().optional(),
      toValue: z.number().optional(),
      decimals: z.number().optional(),
      prefix: z.string().optional(),
      suffix: z.string().optional(),
      showCursor: z.boolean().optional(),
      amplitude: z.number().optional(),
      frequency: z.number().optional(),
      endScale: z.number().optional(),
    },
    MUTATE
  );
  registerCepTool(
    13,
    "ae_camera_add_rig",
    "Build a 3D Camera parented to a centered 3D Orbit/Dolly Null Rig with configurable focal length (mm), optional Depth of Field, and smooth camera move presets (dolly_in, dolly_out, orbit_pan, tilt_reveal, static).",
    {
      ...compRef,
      cameraName: z.string().optional(),
      rigName: z.string().optional(),
      focalLength: z.number().optional().describe("Lens focal length in mm (default 35)"),
      depthOfField: z.boolean().optional(),
      aperture: z.number().optional(),
      blurLevel: z.number().optional(),
      focusDistance: z.number().optional(),
      movePreset: z.enum(["dolly_in", "dolly_out", "orbit_pan", "tilt_reveal", "static"]).optional(),
      startSec: z.number().optional(),
      endSec: z.number().optional(),
      amount: z.number().optional(),
      angleDeg: z.number().optional(),
      targetLayerIds: z
        .array(z.number())
        .optional()
        .describe("Optional layer IDs to enable 3D switch on automatically"),
    },
    MUTATE
  );
  registerCustom(
    13,
    "ae_audio_detect_beats",
    "Analyze any local audio or video track with ffmpeg to detect beat/onset timestamps, estimated BPM, and silence pauses (optionally writes beat markers directly onto an AE composition).",
    {
      audioPath: z.string().describe("Absolute path to local WAV, MP3, M4A, or MP4 audio/video file"),
      sensitivity: z.number().min(0.1).max(1.0).optional().describe("Onset detection sensitivity 0.1..1.0 (default 0.6)"),
      minIntervalSec: z.number().optional().describe("Minimum seconds between detected beats (default 0.35)"),
      maxBeats: z.number().optional().describe("Maximum beats to return (default 200)"),
      minSilenceSec: z.number().optional().describe("Minimum pause duration for silenceSegments (default 0.35)"),
      addMarkersToComp: z
        .boolean()
        .optional()
        .describe("If true and AE CEP is live, add beat markers directly to the target composition"),
      ...compRef,
    },
    READ_ONLY,
    async (args) => {
      try {
        const analysis = await detectAudioBeats({
          audioPath: args.audioPath,
          sensitivity: args.sensitivity,
          minIntervalSec: args.minIntervalSec,
          maxBeats: args.maxBeats,
          minSilenceSec: args.minSilenceSec,
        });
        let markersAdded = 0;
        if (args.addMarkersToComp && analysis.beats.length > 0) {
          const steps = analysis.beats.slice(0, 80).map((b, idx) => ({
            command: "ae_comp_manage_markers",
            args: {
              compId: args.compId,
              compName: args.compName,
              action: "add",
              timeSeconds: b.timeSec,
              comment: `Beat ${idx + 1} (${Math.round(b.strength * 100)}%)`,
            },
          }));
          const batchRes = await callCepBridge("ae_batch_execute", {
            undoLabel: "add_audio_beat_markers",
            steps,
            __profile: profile,
          });
          if (batchRes.ok) markersAdded = steps.length;
        }
        return toMcpResult({
          ok: true,
          data: {
            ...analysis,
            ...(args.addMarkersToComp ? { markersAdded } : {}),
          },
        });
      } catch (err) {
        return toMcpResult({
          ok: false,
          error: { code: "AUDIO_BEAT_ERROR", message: err instanceof Error ? err.message : String(err) },
        });
      }
    }
  );

  return registeredCount;
}
