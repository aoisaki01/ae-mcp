/* AE MCP Bridge v2.0 — High-Level Production Macro Tools (Sketch Explainer 9:16 + Documentary 16:9 + Batch) */
(function () {
  var H = AEMCP.handlers;

  // Internal helper: create rounded box with Body FIRST (renders on top of Shadow in AE!)
  function createBoxLayer(comp, opts) {
    var layer = comp.layers.addShape();
    layer.name = opts.name || "Box";
    var root = layer.property("ADBE Root Vectors Group");

    // 1. Body group FIRST
    var body = root.addProperty("ADBE Vector Group");
    body.name = "Body";
    var bv = body.property("ADBE Vectors Group");
    var rect = bv.addProperty("ADBE Vector Shape - Rect");
    rect.property("ADBE Vector Rect Size").setValue([opts.w, opts.h]);
    rect.property("ADBE Vector Rect Position").setValue([0, 0]);
    rect.property("ADBE Vector Rect Roundness").setValue(opts.r !== undefined ? opts.r : 24);

    if (opts.fill) {
      var fill = bv.addProperty("ADBE Vector Graphic - Fill");
      fill.property("ADBE Vector Fill Color").setValue(AEMCP.hexToRgba(opts.fill));
    }
    var sw = (opts.strokeW !== undefined) ? opts.strokeW : 7;
    if (sw > 0) {
      var st = bv.addProperty("ADBE Vector Graphic - Stroke");
      st.property("ADBE Vector Stroke Color").setValue(AEMCP.hexToRgba(opts.stroke || "#16161a"));
      st.property("ADBE Vector Stroke Width").setValue(sw);
    }

    // 2. Shadow group SECOND (renders behind Body!)
    if (opts.shadow !== false) {
      var sh = root.addProperty("ADBE Vector Group");
      sh.name = "Shadow";
      var sv = sh.property("ADBE Vectors Group");
      var srect = sv.addProperty("ADBE Vector Shape - Rect");
      srect.property("ADBE Vector Rect Size").setValue([opts.w, opts.h]);
      srect.property("ADBE Vector Rect Position").setValue(opts.shadowOff || [10, 12]);
      srect.property("ADBE Vector Rect Roundness").setValue(opts.r !== undefined ? opts.r : 24);
      var sfill = sv.addProperty("ADBE Vector Graphic - Fill");
      sfill.property("ADBE Vector Fill Color").setValue(AEMCP.hexToRgba(opts.shadowColor || "#16161a"));
    }

    var tr = layer.property("ADBE Transform Group");
    tr.property("ADBE Position").setValue([opts.x, opts.y]);
    if (opts.rot) tr.property("ADBE Rotate Z").setValue(opts.rot);
    if (opts.inT !== undefined) layer.inPoint = opts.inT;
    if (opts.outT !== undefined) layer.outPoint = opts.outT;
    return layer;
  }

  function createCenteredText(comp, opts) {
    var layer = comp.layers.addText(opts.text || "");
    layer.name = opts.name || "Text";
    var sp = layer.property("ADBE Text Properties").property("ADBE Text Document");
    var td = sp.value;
    AEMCP.applyFontSafely(td, opts.font || "ComicSansMS-Bold");
    td.fontSize = opts.size || 32;
    td.applyFill = true;
    td.fillColor = AEMCP.hexToRgb(opts.color || "#16161a");
    td.applyStroke = false;
    td.fauxBold = false;
    td.fauxItalic = false;
    td.baselineShift = 0;
    td.justification = ParagraphJustification.CENTER_JUSTIFY;
    td.tracking = opts.tracking !== undefined ? opts.tracking : 10;
    sp.setValue(td);

    var sampleT = opts.inT !== undefined ? Math.min(opts.inT + 0.05, comp.duration - 0.05) : 0;
    var r = layer.sourceRectAtTime(sampleT, false);
    var tr = layer.property("ADBE Transform Group");
    tr.property("ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
    tr.property("ADBE Position").setValue([opts.x, opts.y]);
    if (opts.rot) tr.property("ADBE Rotate Z").setValue(opts.rot);
    if (opts.inT !== undefined) layer.inPoint = opts.inT;
    if (opts.outT !== undefined) layer.outPoint = opts.outT;
    return layer;
  }

  function applyPopIn(layer, atSec, dur) {
    var d = dur || 0.36;
    var sc = layer.property("ADBE Transform Group").property("ADBE Scale");
    sc.setValuesAtTimes([atSec, atSec + d * 0.65, atSec + d], [[0, 0], [107, 107], [100, 100]]);
    var ease = [new KeyframeEase(0, 74), new KeyframeEase(0, 74), new KeyframeEase(0, 74)];
    for (var k = 1; k <= 3; k++) sc.setTemporalEaseAtKey(k, ease, ease);
  }

  // ===================== 1. BATCH EXECUTE (Atomic Undo + Strict Validation + $prev references) =====================
  var BACKWARD_REF_RE = /^\$(\d+|prev)\.([A-Za-z_][A-Za-z0-9_]*)$/;
  var SUSPICIOUS_REF_RE = /^\$(?:-\d+|next|\d+\.|prev\b|\d+$)/i;

  var DIRECT_PROHIBITED_ARG_KEYS = {
    code: true,
    jsxcode: true,
    scriptpath: true,
    expression: true,
    expressionenabled: true,
    body: true,
    rawjsx: true,
    evalscript: true
  };

  var KNOWN_EXCLUDED_IN_DIRECT = {
    ae_expression_set: true,
    ae_eval_extendscript_raw: true,
    ae_script_run_file: true,
    ae_menu_execute_command: true,
    ae_bridgetalk_send: true,
    ae_cli_aerender: true,
    ae_cli_run_headless_jsx: true,
    ae_project_new_or_close: true,
    ae_project_open: true,
    ae_list_scripts: true,
    ae_get_preferences: true,
    ae_set_preference: true,
    ae_batch_execute: true
  };

  var DIRECT_ALLOWED_BATCH_COMMANDS = {
    ae_get_app_info: true,
    ae_list_installed_effects: true,
    ae_list_fonts: true,
    ae_list_presets: true,
    ae_list_render_templates: true,
    ae_get_profiling_data: true,
    ae_get_active_viewer: true,
    ae_set_viewer_options: true,
    ae_project_get_info: true,
    ae_project_list_items: true,
    ae_project_set_settings: true,
    ae_project_create_folder: true,
    ae_project_import_file: true,
    ae_project_import_placeholder: true,
    ae_project_replace_footage: true,
    ae_project_reload_footage: true,
    ae_project_set_footage_interpretation: true,
    ae_project_save: true,
    ae_project_delete_or_xmp: true,
    ae_comp_create: true,
    ae_comp_get_details: true,
    ae_comp_update_settings: true,
    ae_comp_duplicate: true,
    ae_comp_open_in_viewer: true,
    ae_comp_set_time: true,
    ae_comp_set_work_area: true,
    ae_comp_manage_guides: true,
    ae_comp_manage_markers: true,
    ae_comp_save_frame_png: true,
    ae_comp_renderer_and_mogrt: true,
    ae_selection_get: true,
    ae_layer_list: true,
    ae_layer_add_av: true,
    ae_layer_add_solid: true,
    ae_layer_add_null: true,
    ae_layer_add_text: true,
    ae_layer_add_shape: true,
    ae_layer_add_camera: true,
    ae_layer_add_light: true,
    ae_layer_add_3d_model: true,
    ae_layer_update_switches: true,
    ae_layer_set_transform: true,
    ae_layer_set_parent_and_matte: true,
    ae_layer_reorder_duplicate_copy: true,
    ae_layer_precompose: true,
    ae_layer_geometry_and_scene: true,
    ae_property_inspect_tree: true,
    ae_property_get_value: true,
    ae_property_set_value: true,
    ae_property_set_keyframes_batch: true,
    ae_property_remove_keyframes: true,
    ae_property_set_interpolation: true,
    ae_property_set_temporal_ease: true,
    ae_property_set_spatial_tangents: true,
    ae_property_separate_dimensions: true,
    ae_property_add_to_essential_graphics: true,
    ae_shape_add_element: true,
    ae_shape_set_path: true,
    ae_mask_add: true,
    ae_mask_update: true,
    ae_mask_remove: true,
    ae_text_get_document: true,
    ae_text_set_document: true,
    ae_text_set_range_style: true,
    ae_text_add_animator: true,
    ae_effect_add: true,
    ae_effect_list_on_layer: true,
    ae_effect_set_parameters: true,
    ae_effect_set_dropdown_items: true,
    ae_effect_manage: true,
    ae_preset_apply_or_save: true,
    ae_expression_get: true,
    ae_expression_scan_errors: true,
    ae_rq_list_items: true,
    ae_rq_add_comp: true,
    ae_rq_configure_item: true,
    ae_rq_configure_output_module: true,
    ae_rq_render_live: true,
    ae_rq_queue_in_ame: true,
    ae_sketch_create_paper_bg: true,
    ae_sketch_create_banner: true,
    ae_sketch_create_stage_shelf: true,
    ae_sketch_add_line_boil: true,
    ae_sketch_add_highlighter_wipe: true,
    ae_sketch_create_karaoke_captions: true,
    ae_sketch_create_chart: true,
    ae_doc_stabilo_follow_cam: true,
    ae_qa_render_stills_batch: true,
    ae_project_snapshot: true,
    ae_svg_import_as_shapes: true,
    ae_layout_arrange: true,
    ae_comp_audit_layout: true,
    ae_motion_apply_preset: true,
    ae_camera_add_rig: true
  };

  function isEs3Array(v) {
    return v !== null && typeof v === "object" && Object.prototype.toString.call(v) === "[object Array]";
  }

  function isPlainEs3Object(v) {
    return v !== null && typeof v === "object" && !isEs3Array(v);
  }

  function isFiniteNum(v) {
    return typeof v === "number" && !isNaN(v) && isFinite(v);
  }

  function isBackwardRefString(v) {
    return typeof v === "string" && BACKWARD_REF_RE.test(v);
  }

  function trimEs3(s) {
    return String(s).replace(/^\s+|\s+$/g, "");
  }

  function batchError(code, message, details) {
    return {
      name: "BatchError",
      code: code,
      message: message,
      details: details || null
    };
  }

  function inStringArray(arr, val) {
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] === val) return true;
    }
    return false;
  }

  function scanBatchArgsPre(profile, val, stepIndex, fieldPath) {
    if (typeof val === "string") {
      var m = val.match(BACKWARD_REF_RE);
      if (m) {
        if (m[1] === "prev") {
          if (stepIndex === 0) {
            throw batchError("INVALID_BATCH_REFERENCE", "Batch step 0 (" + fieldPath + ") cannot use $prev reference.", {
              failedStepIndex: stepIndex,
              fieldPath: fieldPath
            });
          }
        } else {
          var refIdx = parseInt(m[1], 10);
          if (isNaN(refIdx) || refIdx < 0 || refIdx >= stepIndex) {
            throw batchError(
              "INVALID_BATCH_REFERENCE",
              "Batch step " + stepIndex + " (" + fieldPath + ") contains forward or out-of-range reference '" + val + "'. Only steps 0.." + (stepIndex > 0 ? stepIndex - 1 : 0) + " may be referenced.",
              { failedStepIndex: stepIndex, fieldPath: fieldPath, reference: val }
            );
          }
        }
        return;
      }
      if (/(^|\.)[a-z0-9_]*(id|ids|index|indices)$/i.test(fieldPath) && SUSPICIOUS_REF_RE.test(val)) {
        throw batchError(
          "INVALID_BATCH_REFERENCE",
          "Batch step " + stepIndex + " (" + fieldPath + ") contains invalid reference syntax '" + val + "'. Use '$prev.<field>' or '$<priorIndex>.<field>'.",
          { failedStepIndex: stepIndex, fieldPath: fieldPath, reference: val }
        );
      }
      return;
    }

    if (isEs3Array(val)) {
      for (var i = 0; i < val.length; i++) {
        scanBatchArgsPre(profile, val[i], stepIndex, fieldPath + "[" + i + "]");
      }
      return;
    }

    if (isPlainEs3Object(val)) {
      for (var k in val) {
        if (val.hasOwnProperty(k)) {
          if (profile === "direct" && DIRECT_PROHIBITED_ARG_KEYS.hasOwnProperty(k.toLowerCase())) {
            throw batchError(
              "PROHIBITED_CODE_ARGUMENT",
              "Batch step " + stepIndex + " (" + fieldPath + "." + k + "): code argument '" + k + "' is prohibited in direct mode.",
              { failedStepIndex: stepIndex, fieldPath: fieldPath + "." + k, key: k }
            );
          }
          scanBatchArgsPre(profile, val[k], stepIndex, fieldPath + "." + k);
        }
      }
    }
  }

  function validateStepFieldTypes(cmd, args, stepIndex, allowBackwardRefs, contextDetails) {
    var numKeys = [
      "compId", "layerId", "itemId", "parentLayerId", "targetCompId", "rqItemId", "folderId", "trackMatteLayerId",
      "layerIndex", "effectIndex", "maskIndex", "outputModuleIndex", "keyframeIndex",
      "width", "height", "duration", "frameRate", "pixelAspect", "fontSize",
      "time", "inPoint", "outPoint", "startTime", "endTime", "opacity", "strokeWidth", "tracking", "leading", "feather"
    ];
    var i, key, val;
    for (i = 0; i < numKeys.length; i++) {
      key = numKeys[i];
      if (args.hasOwnProperty(key) && args[key] !== undefined && args[key] !== null) {
        val = args[key];
        if (allowBackwardRefs && isBackwardRefString(val)) continue;
        if (!isFiniteNum(val)) {
          throw batchError(
            allowBackwardRefs ? "INVALID_BATCH_STEP_ARGS" : "POST_RESOLVE_TYPE_MISMATCH",
            "Batch step " + stepIndex + " (" + cmd + "): field '" + key + "' must be a finite number, got " + typeof val + ".",
            contextDetails || { failedStepIndex: stepIndex, failedCommand: cmd, field: key, actualType: typeof val }
          );
        }
      }
    }

    var boolKeys = [
      "threeDLayer", "shy", "locked", "solo", "enabled", "audioEnabled", "motionBlur",
      "adjustmentLayer", "collapseTransformation", "preserveTransparency", "is3D",
      "rotoBezier", "closed", "inverted", "autoOrient", "active", "recursive"
    ];
    for (i = 0; i < boolKeys.length; i++) {
      key = boolKeys[i];
      if (args.hasOwnProperty(key) && args[key] !== undefined && args[key] !== null) {
        val = args[key];
        if (allowBackwardRefs && isBackwardRefString(val)) continue;
        if (typeof val !== "boolean") {
          throw batchError(
            allowBackwardRefs ? "INVALID_BATCH_STEP_ARGS" : "POST_RESOLVE_TYPE_MISMATCH",
            "Batch step " + stepIndex + " (" + cmd + "): field '" + key + "' must be a boolean, got " + typeof val + ".",
            contextDetails || { failedStepIndex: stepIndex, failedCommand: cmd, field: key, actualType: typeof val }
          );
        }
      }
    }

    var strKeys = ["compName", "layerName", "name", "text", "font", "matchName", "effectMatchName", "presetPath", "filePath", "outputPath"];
    for (i = 0; i < strKeys.length; i++) {
      key = strKeys[i];
      if (args.hasOwnProperty(key) && args[key] !== undefined && args[key] !== null) {
        val = args[key];
        if (allowBackwardRefs && isBackwardRefString(val)) continue;
        if (typeof val !== "string") {
          throw batchError(
            allowBackwardRefs ? "INVALID_BATCH_STEP_ARGS" : "POST_RESOLVE_TYPE_MISMATCH",
            "Batch step " + stepIndex + " (" + cmd + "): field '" + key + "' must be a string, got " + typeof val + ".",
            contextDetails || { failedStepIndex: stepIndex, failedCommand: cmd, field: key, actualType: typeof val }
          );
        }
      }
    }

    if (args.hasOwnProperty("propertyPath") && args.propertyPath !== undefined) {
      val = args.propertyPath;
      if (!(allowBackwardRefs && isBackwardRefString(val))) {
        if (!isEs3Array(val)) {
          throw batchError(
            allowBackwardRefs ? "INVALID_BATCH_STEP_ARGS" : "POST_RESOLVE_TYPE_MISMATCH",
            "Batch step " + stepIndex + " (" + cmd + "): field 'propertyPath' must be an array.",
            contextDetails || { failedStepIndex: stepIndex, failedCommand: cmd, field: "propertyPath" }
          );
        }
      }
    }

    if (args.hasOwnProperty("layerIds") && args.layerIds !== undefined) {
      val = args.layerIds;
      if (!(allowBackwardRefs && isBackwardRefString(val))) {
        if (!isEs3Array(val)) {
          throw batchError(
            allowBackwardRefs ? "INVALID_BATCH_STEP_ARGS" : "POST_RESOLVE_TYPE_MISMATCH",
            "Batch step " + stepIndex + " (" + cmd + "): field 'layerIds' must be an array of numeric IDs.",
            contextDetails || { failedStepIndex: stepIndex, failedCommand: cmd, field: "layerIds" }
          );
        }
        for (i = 0; i < val.length; i++) {
          if (allowBackwardRefs && isBackwardRefString(val[i])) continue;
          if (!isFiniteNum(val[i])) {
            throw batchError(
              allowBackwardRefs ? "INVALID_BATCH_STEP_ARGS" : "POST_RESOLVE_TYPE_MISMATCH",
              "Batch step " + stepIndex + " (" + cmd + "): field 'layerIds[" + i + "]' must be a finite number.",
              contextDetails || { failedStepIndex: stepIndex, failedCommand: cmd, field: "layerIds[" + i + "]" }
            );
          }
        }
      }
    }
  }

  function validateBatchPlanPre(a) {
    var profile = (a && typeof a.__profile === "string" && a.__profile) ? a.__profile : "direct";
    var allowedList = (a && isEs3Array(a.__allowedCommands)) ? a.__allowedCommands : null;
    var steps = a ? a.steps : null;

    if (!isEs3Array(steps) || steps.length === 0) {
      throw batchError("INVALID_BATCH_STRUCTURE", "ae_batch_execute requires a non-empty steps array.");
    }

    for (var i = 0; i < steps.length; i++) {
      var st = steps[i];
      if (!isPlainEs3Object(st)) {
        throw batchError("INVALID_BATCH_STRUCTURE", "Batch step " + i + " must be an object with command and optional args.");
      }
      var cmd = st.command;
      if (typeof cmd !== "string" || trimEs3(cmd) === "") {
        throw batchError("INVALID_BATCH_STRUCTURE", "Batch step " + i + " must specify a non-empty command string.");
      }
      if (cmd === "ae_batch_execute") {
        throw batchError("NESTED_BATCH_FORBIDDEN", "Batch step " + i + ": nested ae_batch_execute is prohibited.");
      }
      if (st.args !== undefined && !isPlainEs3Object(st.args)) {
        throw batchError("INVALID_BATCH_STRUCTURE", "Batch step " + i + " (" + cmd + "): args must be a plain object.");
      }
      if (profile === "direct" && !DIRECT_ALLOWED_BATCH_COMMANDS.hasOwnProperty(cmd)) {
        throw batchError(
          KNOWN_EXCLUDED_IN_DIRECT.hasOwnProperty(cmd) ? "COMMAND_NOT_IN_PROFILE_ALLOWLIST" : "UNKNOWN_BATCH_COMMAND",
          KNOWN_EXCLUDED_IN_DIRECT.hasOwnProperty(cmd)
            ? "Batch step " + i + ": command '" + cmd + "' is excluded from profile 'direct'."
            : "Batch step " + i + ": unknown or disallowed command '" + cmd + "' in profile 'direct'."
        );
      }
      if (allowedList && !inStringArray(allowedList, cmd)) {
        throw batchError(
          "COMMAND_NOT_IN_PROFILE_ALLOWLIST",
          "Batch step " + i + ": command '" + cmd + "' is not in allowed commands for profile '" + profile + "'."
        );
      }
      if (!H.hasOwnProperty(cmd) || typeof H[cmd] !== "function") {
        throw batchError("UNKNOWN_BATCH_COMMAND", "Batch step " + i + ": unknown host command '" + cmd + "'.");
      }

      var stepArgs = st.args || {};
      scanBatchArgsPre(profile, stepArgs, i, "steps[" + i + "].args");
      validateStepFieldTypes(cmd, stepArgs, i, true, null);
    }
  }

  function resolveRefs(val, results, stepIndex, fieldPath) {
    if (typeof val === "string") {
      var m = val.match(BACKWARD_REF_RE);
      if (m) {
        var idx = (m[1] === "prev") ? (results.length - 1) : parseInt(m[1], 10);
        if (idx < 0 || idx >= results.length || !results[idx] || !results[idx].hasOwnProperty(m[2]) || results[idx][m[2]] === undefined) {
          throw batchError(
            "UNRESOLVED_BATCH_REFERENCE",
            "Batch step " + stepIndex + " (" + fieldPath + "): reference '" + val + "' could not be resolved on step " + idx + " result.",
            {
              failedStepIndex: stepIndex,
              fieldPath: fieldPath,
              reference: val,
              targetStepIndex: idx,
              field: m[2]
            }
          );
        }
        return results[idx][m[2]];
      }
      return val;
    }
    if (isEs3Array(val)) {
      var arr = [];
      for (var i = 0; i < val.length; i++) {
        arr.push(resolveRefs(val[i], results, stepIndex, fieldPath + "[" + i + "]"));
      }
      return arr;
    }
    if (isPlainEs3Object(val)) {
      var o = {};
      for (var k in val) {
        if (val.hasOwnProperty(k)) {
          o[k] = resolveRefs(val[k], results, stepIndex, fieldPath + "." + k);
        }
      }
      return o;
    }
    return val;
  }

  function recheckResolvedBatchTypes(cmd, resolvedArgs, stepIdx, failureDetails) {
    validateStepFieldTypes(cmd, resolvedArgs, stepIdx, false, failureDetails);
  }

  H.ae_batch_execute = function (a) {
    validateBatchPlanPre(a);
    var steps = a.steps;
    var undoLabel = a.undoLabel || "batch_execute";
    return AEMCP.withUndo(undoLabel, function () {
      var results = [];
      for (var i = 0; i < steps.length; i++) {
        var st = steps[i];
        var fn = H[st.command];
        var baseDetails = {
          failedStepIndex: i,
          failedCommand: st.command,
          totalSteps: steps.length,
          executedSteps: results.length,
          completedResults: results,
          undoGroupLabel: undoLabel,
          recoveryGuidance:
            "Step " + i + " (" + st.command + ") failed after " + results.length +
            " completed step(s) inside undo group '" + undoLabel +
            "'. Call ae_project_snapshot to inspect live project state or Undo once in After Effects (Ctrl+Z) to revert completed steps."
        };
        try {
          var resolvedArgs = resolveRefs(st.args || {}, results, i, "steps[" + i + "].args");
          recheckResolvedBatchTypes(st.command, resolvedArgs, i, baseDetails);
          results.push(fn(resolvedArgs));
        } catch (stepErr) {
          var stepCode = (stepErr && stepErr.code) ? stepErr.code : "BATCH_STEP_FAILED";
          var stepMsg = (stepErr && stepErr.message) ? stepErr.message : String(stepErr);
          baseDetails.stepErrorCode = stepCode;
          baseDetails.stepErrorMessage = stepMsg;
          var errCode = (stepCode === "UNRESOLVED_BATCH_REFERENCE" || stepCode === "POST_RESOLVE_TYPE_MISMATCH")
            ? stepCode
            : (i > 0 ? "PARTIAL_BATCH_FAILURE" : stepCode);
          throw batchError(
            errCode,
            "Batch failed at step " + i + " (" + st.command + "): " + stepMsg,
            baseDetails
          );
        }
      }
      return { executedSteps: results.length, results: results };
    });
  };

  // ===================== 2. GRAPH PAPER / ARCHIVAL DESK BACKGROUND =====================
  H.ae_sketch_create_paper_bg = function (a) {
    return AEMCP.withUndo("sketch_create_paper_bg", function () {
      var c = AEMCP.getComp(a);
      var dur = a.duration !== undefined ? a.duration : c.duration;
      var solid = c.layers.addSolid(AEMCP.hexToRgb(a.paperColor || "#eee8dd"), a.name || "Graph Paper BG", c.width, c.height, c.pixelAspect, dur);
      var grid = solid.property("ADBE Effect Parade").addProperty("ADBE Grid");
      var gSize = a.gridSize || 80;
      grid.property("Size From").setValue(1);
      grid.property("Anchor").setValue([0, 0]);
      grid.property("Corner").setValue([gSize, gSize]);
      grid.property("Border").setValue(a.borderWidth || 2);
      grid.property("Color").setValue(AEMCP.hexToRgba(a.gridColor || "#968a76"));
      grid.property("Opacity").setValue(a.gridOpacity !== undefined ? a.gridOpacity : 26);
      grid.property("Blending Mode").setValue(2);
      if (a.parallax !== false) {
        var px = a.driftX !== undefined ? a.driftX : 12;
        var py = a.driftY !== undefined ? a.driftY : 8;
        grid.property("Anchor").expression = "[time * " + px + ", time * " + py + "];";
        grid.property("Corner").expression = "[time * " + px + " + " + gSize + ", time * " + py + " + " + gSize + "];";
      }
      if (a.moveToBottom !== false) solid.moveToEnd();
      return { id: solid.id, index: solid.index, name: solid.name };
    });
  };

  // ===================== 3. HAND-DRAWN SKETCH BANNER =====================
  H.ae_sketch_create_banner = function (a) {
    return AEMCP.withUndo("sketch_create_banner", function () {
      var c = AEMCP.getComp(a);
      var inT = a.inPoint !== undefined ? a.inPoint : 0;
      var outT = a.outPoint !== undefined ? a.outPoint : c.duration;
      var x = a.x !== undefined ? a.x : c.width / 2;
      var y = a.y !== undefined ? a.y : 525;
      var rot = a.rotateDeg !== undefined ? a.rotateDeg : -0.8;

      // Measure text first so banner auto-fits cleanly with generous padding!
      var lbl = createCenteredText(c, {
        name: (a.name || "Banner") + " Text",
        text: a.text,
        x: x, y: y,
        size: a.fontSize || 32,
        color: a.textColor || "#16161a",
        font: a.font || "ComicSansMS-Bold",
        rot: rot,
        inT: inT, outT: outT
      });
      var r = lbl.sourceRectAtTime(Math.min(inT + 0.05, c.duration - 0.05), false);
      var autoW = Math.min(c.width - 70, Math.max(a.minWidth || 420, Math.round(r.width + 92)));
      var w = a.width || autoW;
      var h = a.height || Math.max(82, Math.round(r.height + 42));

      var box = createBoxLayer(c, {
        name: (a.name || "Banner") + " BG",
        x: x, y: y, w: w, h: h, r: a.radius !== undefined ? a.radius : 20,
        fill: a.backgroundColor || "#fbc50f",
        stroke: a.strokeColor || "#16161a",
        strokeW: a.strokeWidth !== undefined ? a.strokeWidth : 7,
        shadow: true,
        shadowOff: [10, 10],
        rot: rot,
        inT: inT, outT: outT
      });
      box.moveAfter(lbl);

      if (a.popIn !== false) {
        var popAt = a.popAtSec !== undefined ? a.popAtSec : inT;
        applyPopIn(box, popAt, 0.36);
        applyPopIn(lbl, popAt, 0.36);
      }
      return { boxId: box.id, textId: lbl.id, width: w, height: h };
    });
  };

  // ===================== 4. WOODEN SHELF + WHITEBOARD WITH ZERO-OFFSET SQUASHLAND =====================
  H.ae_sketch_create_stage_shelf = function (a) {
    return AEMCP.withUndo("sketch_create_stage_shelf", function () {
      var c = AEMCP.getComp(a);
      var dur = a.duration !== undefined ? a.duration : c.duration;
      var cx = a.x !== undefined ? a.x : c.width / 2;
      var cardW = a.cardWidth || 840;
      var cardH = a.cardHeight || 495;
      var cardY = a.cardY !== undefined ? a.cardY : 946;
      var shelfY = a.shelfY !== undefined ? a.shelfY : (cardY + Math.round(cardH / 2) + 16);
      var shelfW = a.shelfWidth || 960;

      // Wooden shelf + brackets + subtle hand-drawn wood grain lines
      createBoxLayer(c, { name: "Shelf Bracket L", x: cx - shelfW / 2 + 75, y: shelfY + 34, w: 34, h: 44, r: 4, fill: "#6a401a", strokeW: 5, shadow: false, rot: 20, inT: 0, outT: dur });
      createBoxLayer(c, { name: "Shelf Bracket R", x: cx + shelfW / 2 - 75, y: shelfY + 34, w: 34, h: 44, r: 4, fill: "#6a401a", strokeW: 5, shadow: false, rot: -20, inT: 0, outT: dur });
      createBoxLayer(c, { name: "Wooden Shelf", x: cx, y: shelfY, w: shelfW, h: 34, r: 12, fill: "#8c5828", strokeW: 6, shadow: false, inT: 0, outT: dur });
      createBoxLayer(c, { name: "Shelf Grain 1", x: cx - 190, y: shelfY - 4, w: 360, h: 4, r: 2, fill: "#6a401a", strokeW: 0, shadow: false, inT: 0, outT: dur });
      createBoxLayer(c, { name: "Shelf Grain 2", x: cx + 210, y: shelfY + 5, w: 320, h: 4, r: 2, fill: "#6a401a", strokeW: 0, shadow: false, inT: 0, outT: dur });

      // CRITICAL ZERO-OFFSET PATTERN:
      // 1) Create Null AT RESTING POSE [cx, cardY] with Scale [100, 100] and NO keyframes yet
      var stageNull = c.layers.addNull(dur);
      stageNull.name = a.nullName || "Stage SquashLand Null";
      var nTr = stageNull.property("ADBE Transform Group");
      nTr.property("ADBE Anchor Point").setValue([50, 50]);
      nTr.property("ADBE Position").setValue([cx, cardY]);
      nTr.property("ADBE Scale").setValue([100, 100]);

      // 2) Create Whiteboard AT [cx, cardY] and parent to Null while Null is static at resting pose!
      var wb = createBoxLayer(c, {
        name: "Whiteboard Stage",
        x: cx, y: cardY, w: cardW, h: cardH, r: 34,
        fill: "#faf6ee", stroke: "#16161a", strokeW: 8, shadow: true, shadowOff: [14, 14],
        inT: 0, outT: dur
      });
      wb.parent = stageNull;

      // 3) NOW apply SquashLand keyframes on stageNull! (Any future child parented at time >= landEnd inherits exact 0-offset!)
      var startSec = a.dropStartSec !== undefined ? a.dropStartSec : 0.12;
      var dropDist = a.dropDistance !== undefined ? a.dropDistance : 130;
      if (a.animateSquashLand !== false) {
        nTr.property("ADBE Position").setValuesAtTimes([startSec, startSec + 0.22], [[cx, cardY - dropDist], [cx, cardY]]);
        nTr.property("ADBE Scale").setValuesAtTimes(
          [startSec, startSec + 0.19, startSec + 0.26, startSec + 0.36, startSec + 0.46],
          [[96, 105], [97, 104], [106, 93], [98, 102], [100, 100]]
        );
        // Zero pre-entry ghost opacity on whiteboard!
        wb.property("ADBE Transform Group").property("ADBE Opacity").setValuesAtTimes([0, startSec, startSec + 0.06], [0, 0, 100]);
      }

      // Optional Dust Puffs on impact!
      if (a.dustPuffs) {
        var trigger = startSec + 0.22;
        var offsets = [-240, -145, -55, 55, 145, 240];
        for (var i = 0; i < offsets.length; i++) {
          var ox = offsets[i];
          var p = c.layers.addShape();
          p.name = "Dust Puff " + (i + 1);
          var g = p.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
          var gv = g.property("ADBE Vectors Group");
          var el = gv.addProperty("ADBE Vector Shape - Ellipse");
          el.property("ADBE Vector Ellipse Size").setValue([34, 24]);
          gv.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(AEMCP.hexToRgba("#e2ddd4"));
          var pst = gv.addProperty("ADBE Vector Graphic - Stroke");
          pst.property("ADBE Vector Stroke Color").setValue(AEMCP.hexToRgba("#16161a"));
          pst.property("ADBE Vector Stroke Width").setValue(3);
          var ptr = p.property("ADBE Transform Group");
          ptr.property("ADBE Position").setValuesAtTimes([trigger, trigger + 0.34], [[cx + ox * 0.4, shelfY - 12], [cx + ox * 1.15, shelfY - 34 - (i % 2) * 14]]);
          ptr.property("ADBE Scale").setValuesAtTimes([trigger, trigger + 0.14, trigger + 0.34], [[20, 20], [115, 115], [40, 40]]);
          ptr.property("ADBE Opacity").setValuesAtTimes([trigger, trigger + 0.06, trigger + 0.34], [0, 90, 0]);
          p.inPoint = trigger;
          p.outPoint = trigger + 0.38;
        }
      }

      return { stageNullId: stageNull.id, whiteboardId: wb.id, restingPose: [cx, cardY], settledAtSec: startSec + 0.5 };
    });
  };

  // ===================== 5. HAND-DRAWN 6FPS CRINKLY LINE BOIL + CAMERA BREATHE =====================
  H.ae_sketch_add_line_boil = function (a) {
    return AEMCP.withUndo("sketch_add_line_boil", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var fps = a.boilFps || 6;
      var evoExpr = "posterizeTime(" + fps + "); random(0, 1000);";

      // 1) High-complexity tight Turbulent Displace -> crisp hand-inked crinkle on all strokes & glyphs
      var td = l.property("ADBE Effect Parade").addProperty("ADBE Turbulent Displace");
      td.property("Displacement").setValue(1); // Turbulent
      td.property("Amount").setValue(a.amount !== undefined ? a.amount : 8.5);
      td.property("Size").setValue(a.size !== undefined ? a.size : 6.0);
      td.property("Complexity").setValue(a.complexity !== undefined ? a.complexity : 4.0);
      td.property("Evolution").expression = evoExpr;

      // 2) Subtle Roughen Edges -> organic marker-on-paper tooth along outer alpha borders
      var applyRoughen = a.roughenEdges !== false;
      if (applyRoughen) {
        var re = l.property("ADBE Effect Parade").addProperty("ADBE Roughen Edges");
        re.property("Edge Type").setValue(1); // Roughen
        re.property("Border").setValue(a.roughenBorder !== undefined ? a.roughenBorder : 2.2);
        re.property("Edge Sharpness").setValue(a.roughenSharpness !== undefined ? a.roughenSharpness : 1.8);
        re.property("Fractal Influence").setValue(1.0);
        re.property("Scale").setValue(a.roughenScale !== undefined ? a.roughenScale : 26);
        re.property("Complexity").setValue(4);
        re.property("Evolution").expression = evoExpr;
      }

      if (a.cameraBreathe) {
        var base = a.breatheBase || 102;
        var amp = a.breatheAmp || 2;
        var freq = a.breatheFreq || 1.5;
        l.property("ADBE Transform Group").property("ADBE Scale").expression =
          "var s = " + base + " + Math.sin((time - inPoint) * " + freq + ") * " + amp + "; [s, s];";
      }
      return { layerId: l.id, boilApplied: true, roughenEdges: applyRoughen, cameraBreathe: !!a.cameraBreathe };
    });
  };

  // ===================== 6. DIAGONAL HIGHLIGHTER WIPE TRANSITION =====================
  H.ae_sketch_add_highlighter_wipe = function (a) {
    return AEMCP.withUndo("sketch_add_highlighter_wipe", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var startT = a.startSec !== undefined ? a.startSec : l.inPoint;
      var dur = a.durationSec !== undefined ? a.durationSec : 0.56;

      var lw = l.property("ADBE Effect Parade").addProperty("ADBE Linear Wipe");
      lw.property("Wipe Angle").setValue(-78);
      lw.property("Feather").setValue(0);
      lw.property("Transition Completion").setValuesAtTimes([startT, startT + dur], [100, 0]);

      var bar = createBoxLayer(c, {
        name: a.barName || ("Highlighter Wipe - " + l.name),
        x: -220, y: c.height / 2, w: 150, h: Math.round(c.height * 1.25), r: 0,
        fill: a.color || "#fbc50f", stroke: "#16161a", strokeW: 8, shadow: false, rot: 12,
        inT: startT, outT: startT + dur + 0.04
      });
      bar.moveBefore(l);
      bar.property("ADBE Transform Group").property("ADBE Position").setValuesAtTimes([startT, startT + dur], [[-220, c.height / 2], [c.width + 220, c.height / 2]]);

      return { targetLayerId: l.id, barLayerId: bar.id };
    });
  };

  // ===================== 7. 1:1 PER-WORD KARAOKE CAPTION PILL =====================
  H.ae_sketch_create_karaoke_captions = function (a) {
    return AEMCP.withUndo("sketch_create_karaoke_captions", function () {
      var mainComp = AEMCP.getComp(a);
      var chunks = a.chunks || [];
      var font = a.font || "SegoeUIBlack";
      var fontSize = a.fontSize || 40;
      var pillY = a.pillY !== undefined ? a.pillY : 345;
      var inkRgba = AEMCP.hexToRgba(a.inkColor || "#16161a");
      var upRgba = AEMCP.hexToRgba(a.upcomingColor || "#a9a49c");
      var hlHex = a.highlightColor || "#fbc50f";

      var folder = null;
      if (a.parentFolderId) folder = app.project.itemByID(a.parentFolderId);
      var capComp = app.project.items.addComp(a.compName || "CaptionPill_Karaoke", mainComp.width, 220, 1, mainComp.duration, mainComp.frameRate);
      if (folder && folder instanceof FolderItem) capComp.parentFolder = folder;

      var pillCenterY = 105;

      // Measure a clean reference capital letter with baselineShift=0 so ALL words share
      // the exact same optical vertical center & rock-solid horizontal typographic baseline!
      var refL = capComp.layers.addText("H");
      var refSp = refL.property("ADBE Text Properties").property("ADBE Text Document");
      var refTd = refSp.value;
      AEMCP.applyFontSafely(refTd, font);
      refTd.fontSize = fontSize;
      refTd.baselineShift = 0;
      refTd.fauxBold = false;
      refTd.fauxItalic = false;
      refTd.justification = ParagraphJustification.LEFT_JUSTIFY;
      refSp.setValue(refTd);
      var refRect = refL.sourceRectAtTime(0, false);
      var capMidY = refRect.top + refRect.height / 2;
      refL.remove();

      for (var ci = 0; ci < chunks.length; ci++) {
        var ch = chunks[ci];
        var cStart = ch.startSec;
        var cEnd = ch.endSec;
        var words = ch.words || [];
        if (!words.length) continue;

        var measured = [];
        for (var wi = 0; wi < words.length; wi++) {
          var w = words[wi];
          var wl = capComp.layers.addText(w.text);
          wl.name = "C" + (ci + 1) + "_W" + (wi + 1) + "_" + w.text;
          var sp = wl.property("ADBE Text Properties").property("ADBE Text Document");
          var td = sp.value;
          AEMCP.applyFontSafely(td, font);
          td.fontSize = fontSize;
          td.applyFill = true;
          td.fillColor = AEMCP.hexToRgb(a.inkColor || "#16161a");
          td.applyStroke = false;
          td.fauxBold = false;
          td.fauxItalic = false;
          td.baselineShift = 0;
          td.justification = ParagraphJustification.LEFT_JUSTIFY;
          sp.setValue(td);

          var rect = wl.sourceRectAtTime(Math.min(cStart + 0.05, capComp.duration - 0.05), false);
          var padX = w.highlight ? 22 : 4;
          measured.push({ layer: wl, rect: rect, padX: padX, word: w });
        }

        var gap = 14;
        var totalW = 0;
        for (var mi = 0; mi < measured.length; mi++) totalW += measured[mi].rect.width + measured[mi].padX;
        totalW += gap * Math.max(0, measured.length - 1);

        // Auto-fit scale if a chunk is wider than 900px
        var rowScale = totalW > 900 ? (900 / totalW) : 1.0;
        var scaledTotalW = totalW * rowScale;
        var pillW = Math.min(990, Math.max(240, Math.round(scaledTotalW + 76)));

        var pillBg = createBoxLayer(capComp, {
          name: "PillBG_C" + (ci + 1),
          x: capComp.width / 2, y: pillCenterY, w: pillW, h: 94, r: 28,
          fill: "#faf6ee", stroke: "#16161a", strokeW: 5, shadow: true, shadowOff: [8, 8],
          inT: cStart, outT: cEnd
        });
        pillBg.moveToEnd();

        var curX = capComp.width / 2 - scaledTotalW / 2;
        for (var j = 0; j < measured.length; j++) {
          var it = measured[j];
          var slotW = (it.rect.width + it.padX) * rowScale;
          var centerX = curX + slotW / 2;
          curX += slotW + gap * rowScale;

          var tr = it.layer.property("ADBE Transform Group");
          tr.property("ADBE Anchor Point").setValue([it.rect.left + it.rect.width / 2, capMidY]);
          tr.property("ADBE Position").setValue([centerX, pillCenterY]);
          if (rowScale < 1.0) {
            tr.property("ADBE Scale").setValue([rowScale * 100, rowScale * 100]);
          }
          it.layer.inPoint = cStart;
          it.layer.outPoint = cEnd;

          var fillFx = it.layer.property("ADBE Effect Parade").addProperty("ADBE Fill");
          fillFx.property("Color").expression =
            "time >= " + Number(it.word.atSec).toFixed(3) + " ? [" + inkRgba.join(",") + "] : [" + upRgba.join(",") + "];";

          if (it.word.highlight) {
            var hl = createBoxLayer(capComp, {
              name: "HL_C" + (ci + 1) + "_W" + (j + 1),
              x: centerX, y: pillCenterY, w: Math.round((it.rect.width + 22) * rowScale), h: Math.round(fontSize * rowScale * 1.44), r: 12,
              fill: hlHex, strokeW: 0, shadow: false,
              inT: it.word.atSec, outT: cEnd
            });
            applyPopIn(hl, it.word.atSec, 0.16);
            hl.moveAfter(it.layer);
          }
        }
      }

      var mounted = mainComp.layers.add(capComp);
      mounted.property("ADBE Transform Group").property("ADBE Position").setValue([mainComp.width / 2, pillY]);
      return { captionCompId: capComp.id, mountedLayerId: mounted.id, chunkCount: chunks.length };
    });
  };

  // ===================== 8. ANIMATED SKETCH CHART (LINE OR STACKED BAR) =====================
  H.ae_sketch_create_chart = function (a) {
    return AEMCP.withUndo("sketch_create_chart", function () {
      var c = AEMCP.getComp(a);
      var dur = c.duration;
      var cx = a.x !== undefined ? a.x : c.width / 2;
      var cy = a.y !== undefined ? a.y : 940;
      var parentNull = a.parentLayerId ? AEMCP.getLayer(c, null, a.parentLayerId) : null;
      var createdIds = [];

      if (a.chartType === "line") {
        // Horizontal guide lines
        var gyList = [-110, -5, 90];
        for (var gi = 0; gi < gyList.length; gi++) {
          var gl = createBoxLayer(c, { name: "Chart Guide " + (gi + 1), x: cx + 5, y: cy + gyList[gi], w: 600, h: 3, r: 0, fill: "#e2ddd4", strokeW: 0, shadow: false, inT: 0, outT: dur });
          if (parentNull) gl.parent = parentNull;
          createdIds.push(gl.id);
        }
        // Axes
        var ax = c.layers.addShape();
        ax.name = "Chart Axes";
        var ag = ax.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var av = ag.property("ADBE Vectors Group");
        var ap = av.addProperty("ADBE Vector Shape - Group");
        var ash = new Shape(); ash.vertices = [[-300, -155], [-300, 145], [315, 145]]; ash.closed = false;
        ap.property("ADBE Vector Shape").setValue(ash);
        var ast = av.addProperty("ADBE Vector Graphic - Stroke");
        ast.property("ADBE Vector Stroke Color").setValue(AEMCP.hexToRgba("#16161a"));
        ast.property("ADBE Vector Stroke Width").setValue(7);
        ax.property("ADBE Transform Group").property("ADBE Position").setValue([cx, cy]);
        if (parentNull) ax.parent = parentNull;
        createdIds.push(ax.id);

        // Series lines with Trim Paths + Endpoint Dots + Callout Pills
        var series = a.series || [];
        for (var si = 0; si < series.length; si++) {
          var s = series[si];
          var ln = c.layers.addShape();
          ln.name = "Line - " + (s.label || si);
          var lg = ln.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
          var lv = lg.property("ADBE Vectors Group");
          var lp = lv.addProperty("ADBE Vector Shape - Group");
          var lsh = new Shape(); lsh.vertices = s.points; lsh.closed = false;
          lp.property("ADBE Vector Shape").setValue(lsh);
          var lst = lv.addProperty("ADBE Vector Graphic - Stroke");
          lst.property("ADBE Vector Stroke Color").setValue(AEMCP.hexToRgba(s.color || "#ef462b"));
          lst.property("ADBE Vector Stroke Width").setValue(10);
          lst.property("ADBE Vector Stroke Line Cap").setValue(2);
          var trim = lv.addProperty("ADBE Vector Filter - Trim");
          trim.property("ADBE Vector Trim End").setValuesAtTimes([s.startSec || 0.5, s.endSec || 3.5], [0, 100]);
          ln.property("ADBE Transform Group").property("ADBE Position").setValue([cx, cy]);
          if (parentNull) ln.parent = parentNull;
          createdIds.push(ln.id);

          var lastPt = s.points[s.points.length - 1];
          var dot = createBoxLayer(c, {
            name: "Dot - " + (s.label || si),
            x: cx + lastPt[0], y: cy + lastPt[1], w: 26, h: 26, r: 13,
            fill: s.color || "#ef462b", strokeW: 5, shadow: false,
            inT: (s.endSec || 3.5) - 0.1, outT: dur
          });
          applyPopIn(dot, (s.endSec || 3.5) - 0.1, 0.24);
          if (parentNull) dot.parent = parentNull;
          createdIds.push(dot.id);

          if (s.label) {
            var lx = cx + (s.labelOffset ? s.labelOffset[0] : (lastPt[0] - 75));
            var ly = cy + (s.labelOffset ? s.labelOffset[1] : (lastPt[1] - 50));
            var lAt = s.labelAtSec !== undefined ? s.labelAtSec : ((s.startSec || 0.5) + 1.0);
            var tagBox = createBoxLayer(c, {
              name: "TagBG - " + s.label, x: lx, y: ly, w: s.labelWidth || 270, h: 52, r: 14,
              fill: s.labelBg || "#ffffff", stroke: s.color || "#16161a", strokeW: 4, shadow: false,
              inT: lAt, outT: dur
            });
            var tagTxt = createCenteredText(c, {
              name: "TagTxt - " + s.label, text: s.label, x: lx, y: ly, size: 22, color: s.color || "#16161a", inT: lAt, outT: dur
            });
            applyPopIn(tagBox, lAt, 0.3);
            applyPopIn(tagTxt, lAt, 0.3);
            if (parentNull) { tagBox.parent = parentNull; tagTxt.parent = parentNull; }
            createdIds.push(tagBox.id, tagTxt.id);
          }
        }
        if (a.xAxisLabel) {
          var xl = createCenteredText(c, { name: "X Axis Label", text: a.xAxisLabel, x: cx + 5, y: cy + 186, size: 23, color: "#16161a", inT: 0.25, outT: dur });
          if (parentNull) xl.parent = parentNull;
          createdIds.push(xl.id);
        }
      } else if (a.chartType === "bar") {
        var baseY = cy + 132;
        var base = createBoxLayer(c, { name: "Chart Baseline", x: cx, y: baseY, w: 640, h: 7, r: 3, fill: "#16161a", strokeW: 0, shadow: false, inT: 0, outT: dur });
        if (parentNull) base.parent = parentNull;
        createdIds.push(base.id);

        var bars = a.bars || [];
        for (var bi = 0; bi < bars.length; bi++) {
          var b = bars[bi];
          var bx = cx + b.offsetX;
          var curTop = baseY;
          var segs = b.segments || [];
          for (var sgi = 0; sgi < segs.length; sgi++) {
            var sg = segs[sgi];
            var segY = curTop - sg.height / 2 - 2;
            curTop -= (sg.height + 4);
            var box = createBoxLayer(c, {
              name: "Bar - " + sg.label, x: bx, y: segY, w: b.width || 176, h: sg.height, r: 14,
              fill: sg.fill, strokeW: 6, shadow: false, inT: sg.atSec || 0.4, outT: dur
            });
            applyPopIn(box, sg.atSec || 0.4, 0.36);
            var bt = createCenteredText(c, {
              name: "BarTxt - " + sg.label, text: sg.label, x: bx, y: segY, size: 26, color: sg.textColor || "#ffffff", inT: (sg.atSec || 0.4) + 0.15, outT: dur
            });
            if (parentNull) { box.parent = parentNull; bt.parent = parentNull; }
            createdIds.push(box.id, bt.id);
          }
          if (b.topBadge) {
            var bb = createBoxLayer(c, {
              name: "BarBadge", x: bx, y: curTop - 32, w: 224, h: 48, r: 14,
              fill: b.topBadge.fill || "#fbc50f", strokeW: 5, shadow: false, inT: b.topBadge.atSec || 3.0, outT: dur
            });
            applyPopIn(bb, b.topBadge.atSec || 3.0, 0.32);
            var bbt = createCenteredText(c, {
              name: "BarBadgeTxt", text: b.topBadge.text, x: bx, y: curTop - 32, size: 21, color: b.topBadge.textColor || "#16161a", inT: b.topBadge.atSec || 3.0, outT: dur
            });
            if (parentNull) { bb.parent = parentNull; bbt.parent = parentNull; }
            createdIds.push(bb.id, bbt.id);
          }
          if (b.bottomLabel) {
            var bl = createCenteredText(c, {
              name: "BarBottom - " + b.bottomLabel, text: b.bottomLabel, x: bx, y: baseY + 40, size: 22, color: "#16161a", inT: 0.4, outT: dur
            });
            if (parentNull) bl.parent = parentNull;
            createdIds.push(bl.id);
          }
        }
      }
      return { chartType: a.chartType, createdLayerIds: createdIds };
    });
  };

  // ===================== 9. 16:9 VOX / JOHNNY HARRIS STABILO FOLLOW-CAM =====================
  H.ae_doc_stabilo_follow_cam = function (a) {
    return AEMCP.withUndo("doc_stabilo_follow_cam", function () {
      var c = AEMCP.getComp(a);
      var inT = a.inPoint !== undefined ? a.inPoint : 0;
      var dur = a.durationSec !== undefined ? a.durationSec : 5.0;
      var outT = inT + dur;
      var sweepStart = inT + 0.45;
      var sweepEnd = inT + Math.min(dur - 0.8, 2.2);

      // Clipping card + headline text + sweeping Stabilo bar with Multiply blend + 2.5D tilt camera pan
      var clipNull = c.layers.addNull(dur);
      clipNull.name = (a.name || "Stabilo Follow") + " CamNull";
      clipNull.threeDLayer = true;
      clipNull.inPoint = inT;
      clipNull.outPoint = outT;
      var nTr = clipNull.property("ADBE Transform Group");
      nTr.property("ADBE Anchor Point").setValue([50, 50, 0]);
      nTr.property("ADBE Position").setValue([c.width / 2, c.height / 2, 0]);

      var cardW = a.cardWidth || 1280;
      var cardH = a.cardHeight || 420;
      var card = createBoxLayer(c, {
        name: "Editorial Clipping", x: c.width / 2, y: c.height / 2, w: cardW, h: cardH, r: 8,
        fill: "#faf6ee", stroke: "#16161a", strokeW: 4, shadow: true, shadowOff: [16, 18],
        inT: inT, outT: outT
      });
      card.threeDLayer = true;
      card.parent = clipNull;

      var hlBar = createBoxLayer(c, {
        name: "Stabilo Sweep", x: c.width / 2, y: c.height / 2, w: cardW - 140, h: 86, r: 4,
        fill: a.stabiloColor || "#fbc50f", strokeW: 0, shadow: false,
        inT: inT, outT: outT
      });
      hlBar.threeDLayer = true;
      hlBar.blendingMode = BlendingMode.MULTIPLY;
      var lw = hlBar.property("ADBE Effect Parade").addProperty("ADBE Linear Wipe");
      lw.property("Wipe Angle").setValue(-90);
      lw.property("Transition Completion").setValuesAtTimes([sweepStart, sweepEnd], [100, 0]);
      hlBar.parent = clipNull;

      var txt = createCenteredText(c, {
        name: "Editorial Headline", text: a.headline, x: c.width / 2, y: c.height / 2,
        size: a.fontSize || 62, color: "#16161a", font: a.font || "SegoeUIBlack",
        inT: inT, outT: outT
      });
      txt.threeDLayer = true;
      txt.parent = clipNull;

      if (a.sourceCitation) {
        var cit = createCenteredText(c, {
          name: "Source Citation", text: a.sourceCitation, x: c.width / 2, y: c.height / 2 + 135,
          size: 26, color: "#5e5b56", font: "ArialMT", inT: inT, outT: outT
        });
        cit.threeDLayer = true;
        cit.parent = clipNull;
      }

      // 2.5D macro tilt + left-to-right Follow-Cam tracking!
      nTr.property("ADBE Rotate X").setValue(a.tiltX !== undefined ? a.tiltX : 7);
      nTr.property("ADBE Rotate Y").setValuesAtTimes([inT, outT], [-6, 6]);
      nTr.property("ADBE Position").setValuesAtTimes([inT, sweepStart, sweepEnd, outT], [
        [c.width / 2 + 120, c.height / 2, -60],
        [c.width / 2 + 100, c.height / 2, -90],
        [c.width / 2 - 110, c.height / 2, -90],
        [c.width / 2, c.height / 2, 0]
      ]);

      return { camNullId: clipNull.id, cardId: card.id, stabiloId: hlBar.id, textId: txt.id };
    });
  };

  // ===================== 10. BATCH VISUAL QA STILLS RENDERER =====================
  H.ae_qa_render_stills_batch = function (a) {
    var c = AEMCP.getComp(a);
    var stills = a.stills || [];
    var waitMs = a.maxWaitPerStillMs || 15000;
    var out = [];
    for (var i = 0; i < stills.length; i++) {
      var s = stills[i];
      var f = new File(s.outputPath);
      if (f.exists) { try { f.remove(); } catch (eRm) {} }
      c.time = s.timeSeconds;
      if (a.draft && typeof c.saveDraftFrameToPng === "function") c.saveDraftFrameToPng(s.timeSeconds, f);
      else c.saveFrameToPng(s.timeSeconds, f);
      // Wait for AE's async PNG flush to finish before requesting next frame / quitting!
      var waited = 0;
      var lastLen = -1;
      var stableCount = 0;
      while (waited < waitMs) {
        $.sleep(100);
        waited += 100;
        var chkF = new File(s.outputPath);
        if (chkF.exists && chkF.length > 0) {
          if (chkF.length === lastLen) {
            stableCount++;
            if (stableCount >= 2) break;
          } else {
            lastLen = chkF.length;
            stableCount = 0;
          }
        }
      }
      var finalF = new File(s.outputPath);
      out.push({
        name: s.name || ("still_" + i),
        timeSeconds: s.timeSeconds,
        outputPath: finalF.fsName,
        exists: finalF.exists,
        bytes: finalF.exists ? finalF.length : 0
      });
    }
    return { compName: c.name, renderedCount: out.length, stills: out };
  };
})();
