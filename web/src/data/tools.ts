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
    "short": "Macros v2"
  },
  {
    "id": 13,
    "key": "studio",
    "label": "Studio & Vision (v3.0)",
    "short": "Studio v3"
  }
];

export const AE_TOOLS: AeToolItem[] = [
  {
    "name": "ae_get_app_info",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Check live After Effects 2024 connection, version, GPU acceleration, language, effect count, and active project path.",
    "exampleArgs": {}
  },
  {
    "name": "ae_get_preferences",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read an After Effects preference value by section and key via app.preferences.",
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
    "description": "Flush After Effects memory, disk image, snapshot, or undo caches using app.purge.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_installed_effects",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Query all installed built-in and third-party effects via app.effects with optional category and search filters.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_fonts",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Search installed PostScript font names and variable font design axes via app.fonts.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_presets",
    "domainId": 1,
    "channel": "Local Audit",
    "undoable": false,
    "description": "Scan installed .ffx animation presets and User Presets directly on disk without opening After Effects.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_scripts",
    "domainId": 1,
    "channel": "Local Audit",
    "undoable": false,
    "description": "List .jsx and .jsxbin scripts inside Support Files/Scripts and user script folders on disk.",
    "exampleArgs": {}
  },
  {
    "name": "ae_list_render_templates",
    "domainId": 1,
    "channel": "CEP / Local",
    "undoable": false,
    "description": "Fetch Render Settings and Output Module template names from live CEP or local AE preference files.",
    "exampleArgs": {}
  },
  {
    "name": "ae_get_profiling_data",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Inspect composition and layer effect counts and render profiling structure.",
    "exampleArgs": {}
  },
  {
    "name": "ae_get_active_viewer",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Inspect the active Composition, Layer, or Footage Viewer and its current ViewOptions.",
    "exampleArgs": {}
  },
  {
    "name": "ae_set_viewer_options",
    "domainId": 1,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Update active Viewer options (channels, exposure, fastPreview, zoom, guides, rulers, or stopPlayback).",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_new",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a blank After Effects project via app.newProject with optional save handling for the current project.",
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
    "description": "Save the active After Effects project to disk or trigger Increment and Save.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_close",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Close the active After Effects project with explicit save or discard behavior.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_get_info",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read global metadata for the open project (prefer ae_project_snapshot for full comp and layer orientation in one call).",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_set_settings",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure working color space, bit depth (8/16/32), linear blending, expression engine, GPU, and time display.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_list_items",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List Project panel items filtered by folder, type, query, or missing footage (prefer ae_project_snapshot for quick orientation).",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_create_folder",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a FolderItem inside the Project panel to organize compositions and footage.",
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
    "description": "Insert a placeholder FootageItem with explicit dimensions, frame rate, and duration.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_replace_footage",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Replace a FootageItem source with a file, image sequence, solid color (hex or RGB), or placeholder.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_reload_footage",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Reload a FootageItem from disk to pick up updated external media.",
    "exampleArgs": {}
  },
  {
    "name": "ae_project_set_footage_interpretation",
    "domainId": 2,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set FootageSource alpha mode, premultiplied color (hex or RGB), frame rate conform, field separation, or loop count.",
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
    "description": "Delete a Project panel item by ID or read and write project XMP metadata packets.",
    "exampleArgs": {}
  },
  {
    "name": "ae_comp_create",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a new CompItem with width, height, duration, frameRate, optional hex/RGB bgColor, and folder placement.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_get_details",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read composition settings and an optional summary of every layer inside the timeline.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_update_settings",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Modify composition resolution, duration, frame rate, hex/RGB bgColor, motion blur, shutter angle, or shy visibility.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_duplicate",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Duplicate an existing composition and optionally rename the copy.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_open_in_viewer",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Focus a target composition inside the Composition Viewer.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_set_time",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Move the composition CTI playhead to an exact second or frame number.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_set_work_area",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set composition workAreaStart and workAreaDuration in seconds.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_manage_guides",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "List, add, update, or remove horizontal and vertical ruler guides in a composition.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_manage_markers",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "List, add, or remove composition timeline markers with comments, durations, or cue point names.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_save_frame_png",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Render a single composition frame to PNG, wait for disk flush, and return the frame inline as an image for visual inspection.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_comp_renderer_and_mogrt",
    "domainId": 3,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Switch 3D composition renderer (ADBE Picasso / ADBE Ernst / ADBE Advanced 3D) or export a .mogrt template.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_list",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List layers in a composition with permanent IDs, indices, types, timing, and parent links.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_av",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a FootageItem or nested CompItem as an AVLayer in a composition.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_solid",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a Solid or Adjustment layer using hex or RGB color.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_null",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create a 2D or 3D Null Object layer for rigging and parented motion.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_text",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a Point Text or Box Text layer with automatic PostScript font verification, hex/RGB fillColor, and reset baselineShift.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_shape",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Create an empty Shape Layer (for complex vector artwork or icons, prefer ae_svg_import_as_shapes).",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_camera",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a 3D Camera layer (for animated dolly/orbit setups, prefer ae_camera_add_rig).",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_light",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add an Ambient, Environment, Parallel, Point, or Spot light layer with hex or RGB color.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_add_3d_model",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a 3D model asset (glTF/GLB/OBJ/USD) as a native AE 2024 ThreeDModelLayer.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9"
    }
  },
  {
    "name": "ae_layer_update_switches",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Update layer timing, blendingMode, 3D switch, motionBlur, shy, solo, locked, or quality flags by layerId.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerId": 19
    }
  },
  {
    "name": "ae_layer_set_transform",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set layer Anchor Point, Position, Scale, Rotation, Orientation, or Opacity by layerId (for auto-centering/alignment, prefer ae_layout_arrange).",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerId": 19
    }
  },
  {
    "name": "ae_layer_set_parent_and_matte",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Assign layer parenting (via parentLayerId or index) and Track Matte layer/mode.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerId": 19
    }
  },
  {
    "name": "ae_layer_reorder_duplicate_copy",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Reorder, duplicate, copy to another comp, replace source, or delete a layer by layerId.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerId": 19
    }
  },
  {
    "name": "ae_layer_precompose",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Precompose a list of 1-based layer indices into a nested CompItem.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerId": 19
    }
  },
  {
    "name": "ae_layer_geometry_and_scene",
    "domainId": 4,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Measure sourceRectAtTime, convert source/comp coordinates, run Scene Edit Detection, or manage layer markers.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerId": 19
    }
  },
  {
    "name": "ae_property_inspect_tree",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Inspect a layer's PropertyGroup/Property hierarchy and exact matchNames by layerId.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_get_value",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read a property value, expression state, and optional keyframe list by layerId.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_value",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set a static value or insert a keyframe on any property path by layerId.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_keyframes_batch",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Write multiple keyframe times and values atomically with setValuesAtTimes (for standard entrances/reveals, prefer ae_motion_apply_preset).",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_remove_keyframes",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Remove specific keyframe indices or clear all keyframes on a property.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_interpolation",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set keyframe interpolation type (LINEAR, BEZIER, or HOLD) on a property keyframe.",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_temporal_ease",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure KeyframeEase speed, influence, continuous, and autoBezier curves (prefer ae_motion_apply_preset for common animations).",
    "exampleArgs": {}
  },
  {
    "name": "ae_property_set_spatial_tangents",
    "domainId": 5,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure spatial bezier tangents and roving keyframe flags on a motion path.",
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
    "description": "Expose a property to the Essential Graphics panel for Motion Graphics Templates.",
    "exampleArgs": {}
  },
  {
    "name": "ae_shape_add_element",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a vector group, shape, fill, stroke, trim path, or repeater to a Shape Layer (for multi-path icons or illustrations, prefer ae_svg_import_as_shapes).",
    "exampleArgs": {}
  },
  {
    "name": "ae_shape_set_path",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Assign bezier vertices, inTangents, outTangents, and closed flag to a Shape or Mask path.",
    "exampleArgs": {}
  },
  {
    "name": "ae_mask_add",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a vector mask path with mode, feather, opacity, and expansion to a layer.",
    "exampleArgs": {}
  },
  {
    "name": "ae_mask_update",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Patch properties on an existing MaskPropertyGroup by maskIndex.",
    "exampleArgs": {}
  },
  {
    "name": "ae_mask_remove",
    "domainId": 6,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Remove a mask from a layer by 1-based maskIndex.",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_get_document",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read full TextDocument attributes (text, font, fontSize, colors, leading, tracking, justification, box size).",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_set_document",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Update text content, auto-verified PostScript font, size, hex/RGB colors, stroke, leading, tracking, and alignment.",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_set_range_style",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Style a character range selectively using TextDocument.characterRange (AE 24.x) with hex/RGB colors and safe font matching.",
    "exampleArgs": {}
  },
  {
    "name": "ae_text_add_animator",
    "domainId": 7,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a Text Animator with Range, Wiggly, or Expression selector and animated text properties.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_add",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Apply a built-in effect, PresetEffects.xml template, or third-party plugin by matchName with optional hex/RGB color parameters.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_list_on_layer",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List effects applied to a layer along with optional parameter values.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_set_parameters",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Set static or keyframed values on effect parameters by name or 1-based index.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_set_dropdown_items",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Populate menu items on an Expression Dropdown Menu Control effect.",
    "exampleArgs": {}
  },
  {
    "name": "ae_effect_manage",
    "domainId": 8,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Toggle enabled state, reorder, duplicate, or remove an effect on a layer.",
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
    "description": "Assign or update an expression on a property path by layerId and return any immediate expressionError.",
    "exampleArgs": {}
  },
  {
    "name": "ae_expression_get",
    "domainId": 9,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Read an expression string, enabled flag, and current expressionError on a property.",
    "exampleArgs": {}
  },
  {
    "name": "ae_expression_scan_errors",
    "domainId": 9,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Scan a composition or the entire project for any broken expressions.",
    "exampleArgs": {}
  },
  {
    "name": "ae_expression_auto_fix",
    "domainId": 9,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Repair renamed layer references across all project expressions via project.autoFixExpressions.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_list_items",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": false,
    "description": "List queued items and Output Modules in the After Effects Render Queue.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_add_comp",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Add a composition to the Render Queue with optional Render Settings template, Output Module template, and output path.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_configure_item",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure Render Settings templates, time spans, skip frames, logging, or remove a RenderQueueItem.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_configure_output_module",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Configure an Output Module template, output file path, XMP metadata inclusion, or post-render action.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_render_live",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Start, pause, resume, or stop a live GUI Render Queue render.",
    "exampleArgs": {}
  },
  {
    "name": "ae_rq_queue_in_ame",
    "domainId": 10,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Send queued Render Queue items to Adobe Media Encoder 2024.",
    "exampleArgs": {}
  },
  {
    "name": "ae_cli_aerender",
    "domainId": 10,
    "channel": "Headless CLI",
    "undoable": false,
    "description": "Run headless batch rendering via aerender.exe with all 22 flags, Multi-Frame Rendering, and decoded exit codes 0..15.",
    "exampleArgs": {}
  },
  {
    "name": "ae_cli_run_headless_jsx",
    "domainId": 10,
    "channel": "Headless CLI",
    "undoable": false,
    "description": "Execute ExtendScript headlessly via AfterFX.com -noui -m -s with all v3.0 AEMCP.handlers preloaded and JSON I/O.",
    "exampleArgs": {}
  },
  {
    "name": "ae_menu_find_command_id",
    "domainId": 11,
    "channel": "Local Audit",
    "undoable": false,
    "description": "Find numeric After Effects menu command IDs using the static 555-ID index or live app.findMenuCommandId.",
    "exampleArgs": {}
  },
  {
    "name": "ae_menu_execute_command",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Execute an After Effects menu action by numeric Command ID using app.executeCommand.",
    "exampleArgs": {}
  },
  {
    "name": "ae_script_run_file",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Run a local .jsx or .jsxbin script inside the live After Effects session via $.evalFile.",
    "exampleArgs": {}
  },
  {
    "name": "ae_eval_extendscript_raw",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Opt-in ExtendScript ES3 escape hatch gated behind environment variable ALLOW_RAW_JSX=true.",
    "exampleArgs": {}
  },
  {
    "name": "ae_bridgetalk_send",
    "domainId": 11,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Send BridgeTalk messages between Adobe Creative Cloud apps (Photoshop, Premiere Pro, Media Encoder, After Effects).",
    "exampleArgs": {}
  },
  {
    "name": "ae_batch_execute",
    "domainId": 12,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Execute multiple MCP commands in 1 CEP round-trip and 1 atomic UndoGroup, passing prior outputs via '$prev.id' or '$0.id'.",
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
    "description": "Create an 80x80px graph-paper background solid (#eee8dd) with synchronized Anchor and Corner 2D parallax drift.",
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
    "description": "Build an auto-sized hand-drawn comic banner (Body above Shadow, #16161a outline, tilt, and Easy Ease spring pop-in).",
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
    "description": "Build a wooden shelf, whiteboard stage (#faf6ee), zero-offset SquashLand Null, and optional landing dust puffs.",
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
    "description": "Add 6fps hand-inked crinkly line boil (high-complexity Turbulent Displace + optional Roughen Edges) and subtle camera breathe.",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek",
      "layerId": 7,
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
    "description": "Add a 12-degree diagonal Highlighter Wipe transition (-78 deg Linear Wipe + ink-bordered highlighter bar).",
    "exampleArgs": {
      "compName": "MCB_Listrik_Jeglek",
      "layerId": 5,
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
    "description": "Generate a per-word karaoke CaptionPill precomp (upcoming gray -> ink + yellow #fbc50f keyword highlight) from word timestamps.",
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
    "description": "Build animated Trim Paths line charts (with endpoint dots and callout pills) or stacked bar charts natively inside AE.",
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
    "description": "Build a 16:9 Vox/Johnny Harris editorial clipping with Multiply Stabilo sweep and 2.5D macro left-to-right Follow-Cam.",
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
    "description": "Render multiple verification PNG frames in one call, wait for disk flush, and return inline preview images for Visual QA.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "returnImages": true,
      "stills": [
        {
          "name": "mid",
          "timeSeconds": 1.7,
          "outputPath": "qa/mid.png"
        },
        {
          "name": "peak",
          "timeSeconds": 4.5,
          "outputPath": "qa/peak.png"
        }
      ]
    }
  },
  {
    "name": "ae_project_snapshot",
    "domainId": 13,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Get a compact single-call overview of the open project: all comps, active comp layers (with permanent IDs), effects, text previews, and expression errors.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "includeExpressionErrors": true
    }
  },
  {
    "name": "ae_svg_import_as_shapes",
    "domainId": 13,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Convert inline SVG markup or a local .svg file into a native After Effects Shape Layer with exact bezier curves, painter's-order fills/strokes, optional Trim Paths draw-on, and optional line boil.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "name": "Studio Aperture Emblem",
      "svgCode": "<svg viewBox='0 0 200 200'><rect x='14' y='14' width='172' height='172' rx='38' fill='#151b2a' stroke='#4f7cff' stroke-width='6'/></svg>",
      "targetWidth": 168,
      "x": 960,
      "y": 200,
      "trimPaths": {
        "startSec": 0.18,
        "endSec": 1.45
      }
    }
  },
  {
    "name": "ae_layout_arrange",
    "domainId": 13,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Auto-anchor layers via real sourceRectAtTime bounds, align to the comp or a referenceLayerId, and distribute layers in a flex-like row or column with exact pixel gaps.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerIds": [
        21,
        22,
        23
      ],
      "anchorPreset": "center",
      "distribute": "row",
      "gap": 44,
      "centerX": 960,
      "centerY": 766
    }
  },
  {
    "name": "ae_comp_audit_layout",
    "domainId": 13,
    "channel": "CEP Live",
    "undoable": false,
    "description": "Automated composition QA linter: checks OFF_CANVAS clipping, TEXT_OVERLAP collisions (exact px), SAFE_ZONE_VIOLATION (reels_9x16 / hd_16x9), DIRTY_BASELINE_SHIFT, EXPRESSION_ERROR, and MISSING_FOOTAGE.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "sampleTimes": [
        2.8,
        4.5
      ],
      "safeZonePreset": "hd_16x9"
    }
  },
  {
    "name": "ae_motion_apply_preset",
    "domainId": 13,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Apply polished motion-design presets with tuned Bezier curves and automatic Track Mattes: expo_slide_up/down/left/right, masked_reveal_up/left, spring_pop, overshoot_land, counter_up, typewriter_reveal, handheld_float, or cinematic_push.",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "layerId": 19,
      "preset": "masked_reveal_up",
      "startSec": 0.45,
      "durationSec": 0.72
    }
  },
  {
    "name": "ae_camera_add_rig",
    "domainId": 13,
    "channel": "CEP Live",
    "undoable": true,
    "description": "Build a 3D Camera parented to a centered 3D Orbit/Dolly Null Rig with configurable focal length (mm), optional Depth of Field, and smooth camera move presets (dolly_in, dolly_out, orbit_pan, tilt_reveal, static).",
    "exampleArgs": {
      "compName": "Kinetic_SVG_Studio_16x9",
      "focalLength": 35,
      "movePreset": "dolly_in",
      "startSec": 0,
      "endSec": 6,
      "amount": 95
    }
  },
  {
    "name": "ae_audio_detect_beats",
    "domainId": 13,
    "channel": "CEP / Local",
    "undoable": false,
    "description": "Analyze any local audio or video track with ffmpeg to detect beat/onset timestamps, estimated BPM, and silence pauses (optionally writes beat markers directly onto an AE composition).",
    "exampleArgs": {
      "audioPath": "C:\\projects\\audio\\voiceover_mix.wav",
      "sensitivity": 0.6,
      "minIntervalSec": 0.35,
      "addMarkersToComp": true
    }
  }
];
