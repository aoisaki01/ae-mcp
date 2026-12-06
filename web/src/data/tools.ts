export interface ToolDomain {
  id: number;
  key: string;
  label: string;
  short: string;
}

export interface AeToolItem {
  name: string;
  domainId: number;
  channel: "CEP Live" | "Headless CLI" | "Local Audit" | "CEP / Local";
  undoable: boolean;
  description: string;
  exampleArgs: Record<string, unknown>;
}

export const TOOL_DOMAINS: ToolDomain[] = [
  {
    "id": 1,
    "key": "discovery",
    "label": "System & Discovery",
    "short": "System"
  },
  {
    "id": 2,
    "key": "project",
    "label": "Project & Footage",
    "short": "Project"
  },
  {
    "id": 3,
    "key": "comp",
    "label": "Comps & Timeline",
    "short": "Comps"
  },
  {
    "id": 4,
    "key": "layer",
    "label": "Layers & Transform",
    "short": "Layers"
  },
  {
    "id": 5,
    "key": "property",
    "label": "Properties & Keys",
    "short": "Properties"
  },
  {
    "id": 6,
    "key": "shape",
    "label": "Shapes & Masks",
    "short": "Shapes"
  },
  {
    "id": 7,
    "key": "text",
    "label": "Text & Type",
    "short": "Text"
  },
  {
    "id": 8,
    "key": "effect",
    "label": "Effects & Presets",
    "short": "Effects"
  },
  {
    "id": 9,
    "key": "expression",
    "label": "Expressions",
    "short": "Expressions"
  },
  {
    "id": 10,
    "key": "render",
    "label": "Render & Headless CLI",
    "short": "Render"
  },
  {
    "id": 11,
    "key": "menu",
    "label": "Menu & Scripts",
    "short": "Scripts"
  },
  {
    "id": 12,
    "key": "macro",
    "label": "Production Macros (v2.0)",
    "short": "Macros"
  }
];

export const AE_TOOLS: AeToolItem[] = [
  {
    "name": "ae_get_app_info",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Check live After Effects 2024 connection, build version, GPU acceleration, language, effect count, and active project.",
    "exampleArgs": {}
  },
  {
    "name": "ae_get_preferences",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read an After Effects preference value by section and key through app.preferences.",
    "exampleArgs": {}
  },
  {
    "name": "ae_set_preference",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Update runtime preferences, Multi-Frame Rendering CPU limits, or memory cache limits.",
    "exampleArgs": {}
  },
  {
    "name": "ae_purge_cache",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Flush memory, disk image, snapshot, or undo caches using app.purge.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_installed_effects",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Query all active built-in and third-party effects via app.effects with category filtering.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_fonts",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Search installed PostScript fonts and variable font design axes through app.fonts.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_presets",
    "domainId": 1,
    "channel": "Local Audit",
    "undoable": false,
    "description": "Scan 679 installation and 23 user .ffx presets directly on disk without opening AE.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_scripts",
    "domainId": 1,
    "channel": "Local Audit",
    "undoable": false,
    "description": "List .jsx and .jsxbin scripts inside Support Files/Scripts and user folders.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_render_templates",
    "domainId": 1,
    "channel": "CEP / Local",
    "undoable": false,
    "description": "Fetch Render Settings and Output Module templates from live CEP or local preference files.",
    "exampleArgs": {}
  },
  {
    "name": "ae_get_profiling_data",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Inspect composition and layer render timing diagnostics.",
    "exampleArgs": {}
  },
  {
    "name": "ae_get_active_viewer",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Inspect the currently active Composition, Layer, or Footage viewer and its ViewOptions.",
    "exampleArgs": {}
  },
  {
    "name": "ae_set_viewer_options",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set viewer channels, exposure, fast preview mode, zoom, guides, rulers, or stop playback.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_new",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a blank After Effects project via app.newProject with optional save prompt handling.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_open",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Open a local .aep project file or .aet template, with optional fast open mode.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_save",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Save the active project to disk or trigger Increment and Save.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_close",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Close the active project with explicit save or discard behavior.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_get_info",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read global metadata for the open project, including item counts, bit depth, and file path.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_set_settings",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure working color space, bit depth, linear blending, expression engine, GPU, and timecode display.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_list_items",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List items in the Project panel filtered by folder, type, search query, or missing footage.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_create_folder",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a FolderItem inside the Project panel to keep comps and assets organized.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_import_file",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Import video, audio, image sequences, layered PSD/AI files, or another .aep project.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_import_placeholder",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Insert a placeholder FootageItem with defined dimensions, frame rate, and duration.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_replace_footage",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Swap a FootageItem source with a new file, image sequence, solid, or placeholder.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_reload_footage",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Reload a FootageItem from disk to pick up updated source media.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_set_footage_interpretation",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set alpha mode, premultiplied color, frame rate conform, field separation, or loop count.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_cleanup",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Run Consolidate All Footage, Remove Unused Footage, or Reduce Project to specific item IDs.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_delete_or_xmp",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Delete a project item or read and write project XMP metadata packets.",
    "exampleArgs": {}
  },
  {
    "name": "ae_comp_create",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a new CompItem with width, height, frame rate, duration, background color, and folder placement.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_get_details",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read composition settings and an optional summary of every layer inside the timeline.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_update_settings",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Modify resolution, duration, frame rate, motion blur, shutter angle, or shy layer visibility.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_duplicate",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Duplicate an existing composition and optionally rename the copy.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_open_in_viewer",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Bring a target composition to focus inside the Composition Viewer.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_set_time",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Move the composition CTI playhead to an exact second or frame number.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_set_work_area",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set frame-aligned workAreaStart and workAreaDuration for timeline preview or rendering.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_manage_guides",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "List, add, update, or remove horizontal and vertical ruler guides.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_manage_markers",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "List, add, or remove composition timeline markers with comments, durations, or cue names.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_save_frame_png",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Export a single composition frame to PNG for visual verification.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_comp_renderer_and_mogrt",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Switch 3D comp renderer (Classic, Cinema 4D, Advanced 3D) or export a Motion Graphics Template (.mogrt).",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_list",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List layers in a composition with indices, permanent IDs, in/out points, and parent links.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_av",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a footage item or precomp into a composition timeline at a given start time.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_solid",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a Solid or Adjustment layer sized to the composition or custom bounds.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_null",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a 2D or 3D Null Object layer for rigging and parented motion.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_text",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a Point Text or Box Text layer with explicit font styling and reset Character Panel offsets.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_shape",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a blank vector Shape Layer ready for groups, paths, fills, and strokes.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_camera",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a 3D Camera layer with custom zoom and center point.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_light",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add an Ambient, Environment, Parallel, Point, or Spot light layer.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_add_3d_model",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Place a 3D model asset (glTF, GLB, OBJ, USD) as a native AE 2024 ThreeDModelLayer.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_update_switches",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Update layer timing, blending mode, 3D switch, motion blur, shy, solo, lock, or quality flags.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_set_transform",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set Anchor Point, Position, Scale, Rotation, Orientation, or Opacity by layerId or index.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_set_parent_and_matte",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Assign parent layers by permanent layerId and configure AE Track Matte layers and modes.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_reorder_duplicate_copy",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Move, duplicate, copy across comps, replace source, or delete a layer.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_precompose",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Precompose selected layer indices into a nested composition with attribute transfer options.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_layer_geometry_and_scene",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Measure sourceRectAtTime, convert coordinates, run Scene Edit Detection, or edit layer markers.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek"
    }
  },
  {
    "name": "ae_property_inspect_tree",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Walk a layer PropertyGroup tree to discover exact matchNames and child properties.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_get_value",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read current values, expression evaluation state, and keyframe lists from any property path.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_value",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set a static value or insert a keyframe at a specific timestamp on any property.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_keyframes_batch",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Write multiple keyframe times and values in one atomic setValuesAtTimes call.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_remove_keyframes",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Delete specific keyframe indices or clear all keyframes on a property.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_interpolation",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set keyframe in/out interpolation types between LINEAR, BEZIER, and HOLD.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_temporal_ease",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure KeyframeEase speed, influence, continuous, and autoBezier curves.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_spatial_tangents",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set spatial bezier handles and roving keyframe flags on motion paths.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_separate_dimensions",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Separate or recombine multi-dimensional properties such as Position X, Y, and Z.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_add_to_essential_graphics",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Expose a property as a slider or control inside the Essential Graphics panel.",
    "exampleArgs": {}
  },
  {
    "name": "ae_shape_add_element",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Insert vector groups, rectangles, ellipses, fills, strokes, Trim Paths, or repeaters into a Shape Layer.",
    "exampleArgs": {}
  },
  {
    "name": "ae_shape_set_path",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Assign bezier vertices, inTangents, outTangents, and closed state to a Shape or Mask path.",
    "exampleArgs": {}
  },
  {
    "name": "ae_mask_add",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a vector mask path with feather, opacity, expansion, and blend mode to any layer.",
    "exampleArgs": {}
  },
  {
    "name": "ae_mask_update",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Patch properties on an existing MaskPropertyGroup.",
    "exampleArgs": {}
  },
  {
    "name": "ae_mask_remove",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Remove a mask from a layer by index.",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_get_document",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read full TextDocument attributes including font, size, color, tracking, and justification.",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_set_document",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Update text contents, PostScript font, size, fills, strokes, tracking, leading, and alignment.",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_set_range_style",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Style a character range selectively using TextDocument.characterRange in AE 2024.",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_add_animator",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a Text Animator with Range, Wiggly, or Expression selectors and animated properties.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_add",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Apply a built-in effect, PresetEffects.xml template, or third-party plugin by matchName.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_list_on_layer",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List applied effects on a layer along with optional parameter values.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_set_parameters",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set static or keyframed values on effect parameters by name or index.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_set_dropdown_items",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Populate option labels on an Expression Dropdown Menu Control effect.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_manage",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Enable, reorder, duplicate, or remove an effect already on a layer.",
    "exampleArgs": {}
  },
  {
    "name": "ae_preset_apply_or_save",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Apply a .ffx animation preset to a layer or export a layer preset back to disk.",
    "exampleArgs": {}
  },
  {
    "name": "ae_expression_set",
    "domainId": 9,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Assign or update an expression string on a property path and toggle its active flag.",
    "exampleArgs": {}
  },
  {
    "name": "ae_expression_get",
    "domainId": 9,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read an expression string, enabled state, and any active expressionError message.",
    "exampleArgs": {}
  },
  {
    "name": "ae_expression_scan_errors",
    "domainId": 9,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Scan a composition or the entire project for broken expressions.",
    "exampleArgs": {}
  },
  {
    "name": "ae_expression_auto_fix",
    "domainId": 9,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Repair renamed layer references across expressions via project.autoFixExpressions.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_list_items",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List queued items and Output Modules currently sitting in the Render Queue.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_add_comp",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Queue a composition for rendering with Render Settings, Output Module, and output file path.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_configure_item",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure Render Settings templates, time spans, skip frames, logging, or remove a queue item.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_configure_output_module",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure Output Module template, destination path, XMP inclusion, and post-render action.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_render_live",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Start, pause, resume, or stop a live GUI Render Queue job.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_queue_in_ame",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Send the Render Queue to Adobe Media Encoder 2024 and optionally start encoding.",
    "exampleArgs": {}
  },
  {
    "name": "ae_cli_aerender",
    "domainId": 10,
    "channel": "Headless CLI",
    "undoable": false,
    "description": "Run headless batch rendering through aerender.exe with all 22 flags, Multi-Frame Rendering, and decoded exit codes.",
    "exampleArgs": {}
  },
  {
    "name": "ae_cli_run_headless_jsx",
    "domainId": 10,
    "channel": "Headless CLI",
    "undoable": false,
    "description": "Run ExtendScript headlessly via AfterFX.com -noui -m -s with 101 preloaded host handlers and JSON I/O.",
    "exampleArgs": {}
  },
  {
    "name": "ae_menu_find_command_id",
    "domainId": 11,
    "channel": "Local Audit",
    "undoable": false,
    "description": "Find numeric AE menu command IDs using the static 555-ID index or live app.findMenuCommandId.",
    "exampleArgs": {}
  },
  {
    "name": "ae_menu_execute_command",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Trigger an After Effects menu action by numeric Command ID using app.executeCommand.",
    "exampleArgs": {}
  },
  {
    "name": "ae_script_run_file",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Run a local .jsx or .jsxbin script inside the active After Effects session via $.evalFile.",
    "exampleArgs": {}
  },
  {
    "name": "ae_eval_extendscript_raw",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Opt-in ExtendScript ES3 escape hatch gated behind ALLOW_RAW_JSX=true.",
    "exampleArgs": {}
  },
  {
    "name": "ae_bridgetalk_send",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Send BridgeTalk messages between Adobe Creative Cloud apps such as Photoshop, Premiere Pro, and Media Encoder.",
    "exampleArgs": {}
  },
  {
    "name": "ae_batch_execute",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Execute a sequence of MCP commands in one CEP round-trip and one UndoGroup, passing results via $prev.id or $0.id.",
    "exampleArgs": {
      "undoLabel": "build_scene_1_hook",
      "steps": [
        {
          "command": "ae_comp_create",
          "args": {
            "name": "Scene 1 - Hook",
            "width": 1080,
            "height": 1920,
            "duration": 5.03,
            "frameRate": 30
          }
        },
        {
          "command": "ae_sketch_create_stage_shelf",
          "args": {
            "compId": "$0.id",
            "cardY": 920,
            "dustPuffs": true
          }
        },
        {
          "command": "ae_sketch_create_banner",
          "args": {
            "compId": "$0.id",
            "text": "NYALAIN RICE COOKER + AC...",
            "y": 445,
            "backgroundColor": "#fbc50f"
          }
        }
      ]
    }
  },
  {
    "name": "ae_sketch_create_paper_bg",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create an 80x80px graph-paper background solid with synchronized Anchor and Corner parallax expressions.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek",
      "gridSize": 80,
      "parallax": true,
      "driftX": 12,
      "driftY": 8
    }
  },
  {
    "name": "ae_sketch_create_banner",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Build an auto-sized rounded comic banner with Body above Shadow, outline stroke, slight tilt, and spring pop-in.",
    "exampleArgs": {
      "compName": "Scene 1",
      "text": "CEK DALAM MCB!",
      "y": 445,
      "backgroundColor": "#ef462b",
      "textColor": "#ffffff",
      "rotateDeg": -0.8
    }
  },
  {
    "name": "ae_sketch_create_stage_shelf",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a wooden shelf, whiteboard stage, zero-offset SquashLand null, and optional landing dust puffs.",
    "exampleArgs": {
      "compName": "Scene 1",
      "cardY": 920,
      "cardWidth": 860,
      "cardHeight": 500,
      "dustPuffs": true
    }
  },
  {
    "name": "ae_sketch_add_line_boil",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Apply 6fps hand-inked crinkly outlines (Turbulent Displace + Roughen Edges with posterizeTime(6)) and gentle scale breathing.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek",
      "layerIndex": 2,
      "amount": 8.5,
      "size": 6,
      "complexity": 4,
      "boilFps": 6,
      "roughenEdges": true,
      "cameraBreathe": true
    }
  },
  {
    "name": "ae_sketch_add_highlighter_wipe",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a 12-degree diagonal Linear Wipe transition paired with an ink-bordered highlighter bar.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek",
      "layerIndex": 3,
      "startSec": 24.37,
      "durationSec": 0.56,
      "color": "#24993f"
    }
  },
  {
    "name": "ae_sketch_create_karaoke_captions",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Generate a word-timed karaoke caption precomp using SegoeUIBlack, aligned cap-height baselines, and yellow keyword pills.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek",
      "font": "SegoeUIBlack",
      "fontSize": 38,
      "pillY": 300,
      "chunks": [
        {
          "startSec": 0,
          "endSec": 1.48,
          "words": [
            {
              "text": "Pernah",
              "atSec": 0
            },
            {
              "text": "nyalain",
              "atSec": 1.24,
              "highlight": true
            }
          ]
        }
      ]
    }
  },
  {
    "name": "ae_sketch_create_chart",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Build animated Trim Paths line charts with callout pills or stacked bar charts inside a stage card.",
    "exampleArgs": {
      "compName": "Scene 2 - Line Chart",
      "chartType": "line",
      "series": [
        {
          "label": "Harga Rumah Naik",
          "color": "#ef462b",
          "points": [
            [
              -285,
              88
            ],
            [
              260,
              -108
            ]
          ],
          "startSec": 2.2,
          "endSec": 5
        }
      ]
    }
  },
  {
    "name": "ae_doc_stabilo_follow_cam",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Build a 16:9 paper-cut clipping with a Multiply Stabilo sweep and 2.5D tilt follow-cam pan.",
    "exampleArgs": {
      "compName": "Doc_Timeline",
      "headline": "GRID CAPACITY TRIPPED AT 16A",
      "sourceCitation": "PLN Technical Manual",
      "stabiloColor": "#fbc50f",
      "durationSec": 5
    }
  },
  {
    "name": "ae_qa_render_stills_batch",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Render a batch of composition timestamps to PNG and poll disk flush completion before returning sizes.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek",
      "stills": [
        {
          "name": "s1",
          "timeSeconds": 3.9,
          "outputPath": "qa/qa_s1.png"
        },
        {
          "name": "s3",
          "timeSeconds": 18.6,
          "outputPath": "qa/qa_s3.png"
        }
      ]
    }
  }
];
