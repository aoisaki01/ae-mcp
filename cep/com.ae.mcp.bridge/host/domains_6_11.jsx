/* AE MCP Bridge — ExtendScript ES3 Handlers: Domains 6 to 11 */
(function () {
  var H = AEMCP.handlers;

  // ===================== DOMAIN 6: SHAPES, MASKS & PATHS =====================

  H.ae_shape_add_element = function (a) {
    return AEMCP.withUndo("shape_add_element", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var parent = (a.parentGroupPath && a.parentGroupPath.length)
        ? AEMCP.resolveProperty(l, a.parentGroupPath)
        : l.property("ADBE Root Vectors Group");
      var el = parent.addProperty(a.elementMatchName);
      if (a.name) el.name = a.name;
      if (a.properties) {
        for (var k in a.properties) {
          if (a.properties.hasOwnProperty(k)) {
            var sub = el.property(k);
            if (sub) {
              var v = a.properties[k];
              if (sub.propertyValueType === PropertyValueType.COLOR) {
                v = AEMCP.normalizeColor(v, true);
              }
              sub.setValue(v);
            }
          }
        }
      }
      return { added: true, name: el.name, matchName: el.matchName, propertyIndex: el.propertyIndex };
    });
  };

  H.ae_shape_set_path = function (a) {
    return AEMCP.withUndo("shape_set_path", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      var sh = new Shape();
      sh.vertices = a.vertices;
      if (a.inTangents) sh.inTangents = a.inTangents;
      if (a.outTangents) sh.outTangents = a.outTangents;
      sh.closed = (a.closed !== false);
      if (a.timeSeconds !== undefined) pr.setValueAtTime(a.timeSeconds, sh);
      else pr.setValue(sh);
      return { updated: true, vertexCount: a.vertices.length };
    });
  };

  H.ae_mask_add = function (a) {
    return AEMCP.withUndo("mask_add", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var mp = l.property("ADBE Mask Parade");
      var m = mp.addProperty("ADBE Mask Atom");
      if (a.name) m.name = a.name;
      var sh = new Shape();
      sh.vertices = a.vertices;
      if (a.inTangents) sh.inTangents = a.inTangents;
      if (a.outTangents) sh.outTangents = a.outTangents;
      sh.closed = (a.closed !== false);
      m.property("ADBE Mask Shape").setValue(sh);
      if (a.maskMode !== undefined) m.maskMode = AEMCP.resolveEnum(MaskMode, a.maskMode, MaskMode.ADD);
      if (a.inverted !== undefined) m.inverted = !!a.inverted;
      if (a.feather !== undefined) m.property("ADBE Mask Feather").setValue(a.feather);
      if (a.opacity !== undefined) m.property("ADBE Mask Opacity").setValue(a.opacity);
      if (a.expansion !== undefined) m.property("ADBE Mask Offset").setValue(a.expansion);
      return { maskIndex: m.propertyIndex, name: m.name };
    });
  };

  H.ae_mask_update = function (a) {
    return AEMCP.withUndo("mask_update", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var m = l.property("ADBE Mask Parade").property(a.maskIndex);
      if (!m) throw new Error("Mask not found at index " + a.maskIndex);
      var p = a.patch || {};
      if (p.name !== undefined) m.name = p.name;
      if (p.maskMode !== undefined) m.maskMode = AEMCP.resolveEnum(MaskMode, p.maskMode, m.maskMode);
      if (p.inverted !== undefined) m.inverted = !!p.inverted;
      if (p.rotoBezier !== undefined) m.rotoBezier = !!p.rotoBezier;
      if (p.maskMotionBlur !== undefined) m.maskMotionBlur = AEMCP.resolveEnum(MaskMotionBlur, p.maskMotionBlur, m.maskMotionBlur);
      if (p.maskFeatherFalloff !== undefined) m.maskFeatherFalloff = AEMCP.resolveEnum(MaskFeatherFalloff, p.maskFeatherFalloff, m.maskFeatherFalloff);
      if (p.color !== undefined) m.color = AEMCP.normalizeColor(p.color, false);
      if (p.feather !== undefined) m.property("ADBE Mask Feather").setValue(p.feather);
      if (p.opacity !== undefined) m.property("ADBE Mask Opacity").setValue(p.opacity);
      if (p.expansion !== undefined) m.property("ADBE Mask Offset").setValue(p.expansion);
      return { maskIndex: m.propertyIndex, updated: true };
    });
  };

  H.ae_mask_remove = function (a) {
    return AEMCP.withUndo("mask_remove", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var m = l.property("ADBE Mask Parade").property(a.maskIndex);
      if (!m) throw new Error("Mask not found at index " + a.maskIndex);
      m.remove();
      return { removed: true };
    });
  };

  // ===================== DOMAIN 7: TEXT & TYPOGRAPHY =====================

  H.ae_text_get_document = function (a) {
    var c = AEMCP.getComp(a);
    var l = AEMCP.getLayer(c, a);
    var sp = l.property("ADBE Text Properties").property("ADBE Text Document");
    var td = (a.timeSeconds !== undefined) ? sp.valueAtTime(a.timeSeconds, false) : sp.value;
    return {
      compId: c.id,
      layerId: l.id,
      layerName: l.name,
      layerLocked: !!l.locked,
      text: td.text,
      font: td.font,
      fontFamily: td.fontFamily,
      fontStyle: td.fontStyle,
      fontSize: td.fontSize,
      applyFill: td.applyFill,
      fillColor: td.applyFill ? td.fillColor : null,
      applyStroke: td.applyStroke,
      strokeColor: td.applyStroke ? td.strokeColor : null,
      strokeWidth: td.strokeWidth,
      leading: td.leading,
      tracking: td.tracking,
      baselineShift: td.baselineShift,
      fauxBold: !!td.fauxBold,
      fauxItalic: !!td.fauxItalic,
      justification: AEMCP.enumName(ParagraphJustification, td.justification),
      boxText: td.boxText,
      boxTextSize: td.boxText ? td.boxTextSize : null
    };
  };

  H.ae_text_set_document = function (a) {
    return AEMCP.withUndo("text_set_document", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var sp = l.property("ADBE Text Properties").property("ADBE Text Document");
      var td = (a.timeSeconds !== undefined) ? sp.valueAtTime(a.timeSeconds, false) : sp.value;
      var fontWarning = null;
      var fields = ["text", "fontSize", "applyFill", "applyStroke", "strokeWidth", "strokeOverFill", "leading", "autoLeading", "tracking", "baselineShift", "fauxBold", "fauxItalic", "allCaps", "smallCaps", "boxTextSize"];
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i];
        if (a[f] !== undefined) td[f] = a[f];
      }
      if (a.font !== undefined) fontWarning = AEMCP.applyFontSafely(td, a.font);
      if (a.fillColor !== undefined) td.fillColor = AEMCP.normalizeColor(a.fillColor, false);
      if (a.strokeColor !== undefined) td.strokeColor = AEMCP.normalizeColor(a.strokeColor, false);
      if (a.justification !== undefined) td.justification = AEMCP.resolveEnum(ParagraphJustification, a.justification, td.justification);
      if (a.lineJoinType !== undefined) td.lineJoinType = AEMCP.resolveEnum(LineJoinType, a.lineJoinType, td.lineJoinType);
      if (a.direction !== undefined) td.direction = AEMCP.resolveEnum(ParagraphDirection, a.direction, td.direction);
      if (a.digitSet !== undefined) td.digitSet = AEMCP.resolveEnum(DigitSet, a.digitSet, td.digitSet);
      if (a.timeSeconds !== undefined) sp.setValueAtTime(a.timeSeconds, td);
      else sp.setValue(td);
      var res = { updated: true, font: td.font };
      if (fontWarning) res.fontWarning = fontWarning;
      return res;
    });
  };

  H.ae_text_set_range_style = function (a) {
    return AEMCP.withUndo("text_set_range_style", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var sp = l.property("ADBE Text Properties").property("ADBE Text Document");
      var td = sp.value;
      var rng = td.characterRange(a.start, a.end);
      var st = a.style || {};
      var fontWarning = null;
      var fields = ["fontSize", "tracking", "fauxBold", "fauxItalic", "baselineShift", "applyFill", "applyStroke"];
      for (var i = 0; i < fields.length; i++) {
        var k = fields[i];
        if (st[k] !== undefined) rng[k] = st[k];
      }
      if (st.font !== undefined) fontWarning = AEMCP.applyFontSafely(rng, st.font);
      if (st.fillColor !== undefined) rng.fillColor = AEMCP.normalizeColor(st.fillColor, false);
      if (st.strokeColor !== undefined) rng.strokeColor = AEMCP.normalizeColor(st.strokeColor, false);
      sp.setValue(td);
      var res = { updated: true, start: a.start, end: a.end };
      if (fontWarning) res.fontWarning = fontWarning;
      return res;
    });
  };

  H.ae_text_add_animator = function (a) {
    return AEMCP.withUndo("text_add_animator", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var anims = l.property("ADBE Text Properties").property("ADBE Text Animators");
      var anim = anims.addProperty("ADBE Text Animator");
      if (a.animatorName) anim.name = a.animatorName;
      var sels = anim.property("ADBE Text Selectors");
      if (a.selectorType === "wiggly") sels.addProperty("ADBE Text Wiggly Selector");
      else if (a.selectorType === "expression") sels.addProperty("ADBE Text Expressible Selector");
      else sels.addProperty("ADBE Text Selector");
      var props = anim.property("ADBE Text Animator Properties");
      if (a.animatedProperties) {
        for (var mn in a.animatedProperties) {
          if (a.animatedProperties.hasOwnProperty(mn)) {
            var p = props.addProperty(mn);
            if (p && a.animatedProperties[mn] !== null) p.setValue(a.animatedProperties[mn]);
          }
        }
      }
      return { animatorIndex: anim.propertyIndex, name: anim.name };
    });
  };

  // ===================== DOMAIN 8: EFFECTS & PRESETS =====================

  H.ae_effect_add = function (a) {
    return AEMCP.withUndo("effect_add", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var ep = l.property("ADBE Effect Parade");
      if (!ep.canAddProperty(a.matchName)) {
        throw new Error("Effect cannot be added to this layer (invalid or unavailable matchName): " + a.matchName);
      }
      var ef = ep.addProperty(a.matchName);
      if (a.displayName) ef.name = a.displayName;
      if (a.parameters) {
        for (var pk in a.parameters) {
          if (a.parameters.hasOwnProperty(pk)) {
            var pr = ef.property(pk);
            if (pr) {
              var pv = a.parameters[pk];
              if (pr.propertyValueType === PropertyValueType.COLOR) pv = AEMCP.normalizeColor(pv, true);
              pr.setValue(pv);
            }
          }
        }
      }
      var summary = [];
      for (var i = 1; i <= ef.numProperties; i++) {
        var sp = ef.property(i);
        summary.push({ index: i, name: sp.name, matchName: sp.matchName });
      }
      return { effectIndex: ef.propertyIndex, name: ef.name, matchName: ef.matchName, parametersSummary: summary };
    });
  };

  H.ae_effect_list_on_layer = function (a) {
    var c = AEMCP.getComp(a);
    var l = AEMCP.getLayer(c, a);
    var ep = l.property("ADBE Effect Parade");
    var list = [];
    for (var i = 1; i <= ep.numProperties; i++) {
      var ef = ep.property(i);
      var entry = { index: i, name: ef.name, matchName: ef.matchName, enabled: ef.enabled };
      if (a.includeParameters) {
        entry.parameters = [];
        for (var j = 1; j <= ef.numProperties; j++) {
          var p = ef.property(j);
          var pVal = null;
          try {
            if (p.propertyValueType !== PropertyValueType.NO_VALUE && p.propertyValueType !== PropertyValueType.CUSTOM_VALUE) {
              pVal = AEMCP.serializePropValue(p.value);
            }
          } catch (e) {}
          entry.parameters.push({ index: j, name: p.name, matchName: p.matchName, value: pVal });
        }
      }
      list.push(entry);
    }
    return { effects: list };
  };

  H.ae_effect_set_parameters = function (a) {
    return AEMCP.withUndo("effect_set_parameters", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var ef = l.property("ADBE Effect Parade").property(a.effectIndex);
      if (!ef) throw new Error("Effect not found at index " + a.effectIndex);
      var updated = [];
      for (var pk in a.parameters) {
        if (a.parameters.hasOwnProperty(pk)) {
          var pr = ef.property(pk);
          if (!pr) throw new Error("Effect parameter not found: " + pk);
          var spec = a.parameters[pk];
          var isCol = (pr.propertyValueType === PropertyValueType.COLOR);
          if (spec && typeof spec === "object" && spec.hasOwnProperty("value")) {
            var sv = isCol ? AEMCP.normalizeColor(spec.value, true) : spec.value;
            if (spec.timeSeconds !== undefined) pr.setValueAtTime(spec.timeSeconds, sv);
            else pr.setValue(sv);
          } else {
            pr.setValue(isCol ? AEMCP.normalizeColor(spec, true) : spec);
          }
          updated.push(pk);
        }
      }
      return { effectIndex: ef.propertyIndex, updatedParams: updated };
    });
  };

  H.ae_effect_set_dropdown_items = function (a) {
    return AEMCP.withUndo("effect_set_dropdown_items", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var ef = l.property("ADBE Effect Parade").property(a.effectIndex);
      if (!ef) throw new Error("Effect not found at index " + a.effectIndex);
      var menuProp = ef.property(1);
      menuProp.setPropertyParameters(a.items);
      return { updated: true, itemCount: a.items.length };
    });
  };

  H.ae_effect_manage = function (a) {
    return AEMCP.withUndo("effect_manage", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var ef = l.property("ADBE Effect Parade").property(a.effectIndex);
      if (!ef) throw new Error("Effect not found at index " + a.effectIndex);
      if (a.action === "toggle") ef.enabled = !!a.enabled;
      else if (a.action === "move") ef.moveTo(a.targetIndex);
      else if (a.action === "duplicate") ef.duplicate();
      else if (a.action === "remove") ef.remove();
      else throw new Error("Unknown effect action: " + a.action);
      return { ok: true };
    });
  };

  H.ae_preset_apply_or_save = function (a) {
    return AEMCP.withUndo("preset_apply_or_save", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var f = new File(a.presetPath);
      if (a.action === "apply") {
        if (!f.exists) throw new Error("Preset file not found: " + a.presetPath);
        l.applyPreset(f);
      } else if (a.action === "save") {
        l.savePreset(f);
      } else throw new Error("Unknown preset action: " + a.action);
      return { ok: true, presetPath: f.fsName };
    });
  };

  // ===================== DOMAIN 9: EXPRESSIONS =====================

  H.ae_expression_set = function (a) {
    return AEMCP.withUndo("expression_set", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      if (!pr.canSetExpression) throw new Error("Property does not support expressions.");
      pr.expression = String(a.expression || "");
      if (a.enabled !== undefined) pr.expressionEnabled = !!a.enabled;
      return { set: true, expressionEnabled: pr.expressionEnabled, expressionError: pr.expressionError || "" };
    });
  };

  H.ae_expression_get = function (a) {
    var c = AEMCP.getComp(a);
    var l = AEMCP.getLayer(c, a);
    var pr = AEMCP.resolveProperty(l, a.propertyPath);
    return {
      canSetExpression: pr.canSetExpression,
      expression: pr.expression || "",
      expressionEnabled: pr.expressionEnabled,
      expressionError: pr.expressionError || ""
    };
  };

  function scanPropsForExprErrors(comp, layer, grp, pathArr, out) {
    for (var i = 1; i <= grp.numProperties; i++) {
      var p = grp.property(i);
      var nextPath = pathArr.concat([p.matchName || p.name]);
      if (p.propertyType === PropertyType.PROPERTY) {
        if (p.canSetExpression && p.expressionError && p.expressionError !== "") {
          out.push({
            compId: comp.id,
            compName: comp.name,
            layerIndex: layer.index,
            layerName: layer.name,
            propertyPath: nextPath,
            expressionError: p.expressionError
          });
        }
      } else if (p.numProperties > 0) {
        scanPropsForExprErrors(comp, layer, p, nextPath, out);
      }
    }
  }

  H.ae_expression_scan_errors = function (a) {
    var errors = [];
    var comps = [];
    if (a.compId !== undefined || a.compName) {
      comps.push(AEMCP.getComp(a));
    } else {
      for (var i = 1; i <= app.project.numItems; i++) {
        if (app.project.item(i) instanceof CompItem) comps.push(app.project.item(i));
      }
    }
    for (var ci = 0; ci < comps.length; ci++) {
      var c = comps[ci];
      for (var li = 1; li <= c.numLayers; li++) {
        scanPropsForExprErrors(c, c.layer(li), c.layer(li), [], errors);
      }
    }
    return { totalErrors: errors.length, errors: errors };
  };

  H.ae_expression_auto_fix = function (a) {
    return AEMCP.withUndo("expression_auto_fix", function () {
      app.project.autoFixExpressions(a.oldText, a.newText);
      return { executed: true };
    });
  };

  // ===================== DOMAIN 10: RENDER QUEUE & AME =====================

  H.ae_rq_list_items = function () {
    var rq = app.project.renderQueue;
    var items = [];
    for (var i = 1; i <= rq.numItems; i++) {
      var rqi = rq.item(i);
      var oms = [];
      for (var j = 1; j <= rqi.numOutputModules; j++) {
        var om = rqi.outputModule(j);
        oms.push({
          index: j,
          name: om.name,
          file: om.file ? om.file.fsName : null,
          postRenderAction: AEMCP.enumName(PostRenderAction, om.postRenderAction)
        });
      }
      items.push({
        index: i,
        compName: rqi.comp ? rqi.comp.name : null,
        status: AEMCP.enumName(RQItemStatus, rqi.status),
        render: rqi.render,
        timeSpanStart: rqi.timeSpanStart,
        timeSpanDuration: rqi.timeSpanDuration,
        elapsedSeconds: rqi.elapsedSeconds,
        outputModules: oms
      });
    }
    return { rendering: rq.rendering, canQueueInAME: rq.canQueueInAME, items: items };
  };

  H.ae_rq_add_comp = function (a) {
    return AEMCP.withUndo("rq_add_comp", function () {
      var c = AEMCP.getComp(a);
      var rqi = app.project.renderQueue.items.add(c);
      if (a.rsTemplate) rqi.applyTemplate(a.rsTemplate);
      var om = rqi.outputModule(1);
      if (a.omTemplate) om.applyTemplate(a.omTemplate);
      if (a.outputPath) om.file = new File(a.outputPath);
      return { rqIndex: rqi.index, compName: c.name, status: AEMCP.enumName(RQItemStatus, rqi.status) };
    });
  };

  H.ae_rq_configure_item = function (a) {
    return AEMCP.withUndo("rq_configure_item", function () {
      var rqi = app.project.renderQueue.item(a.rqIndex);
      if (a.remove) { rqi.remove(); return { removed: true }; }
      if (a.rsTemplate) rqi.applyTemplate(a.rsTemplate);
      if (a.settings) rqi.setSettings(a.settings);
      if (a.timeSpanStart !== undefined) rqi.timeSpanStart = a.timeSpanStart;
      if (a.timeSpanDuration !== undefined) rqi.timeSpanDuration = a.timeSpanDuration;
      if (a.skipFrames !== undefined) rqi.skipFrames = a.skipFrames;
      if (a.logType !== undefined) rqi.logType = AEMCP.resolveEnum(LogType, a.logType, rqi.logType);
      if (a.enabled !== undefined) rqi.render = !!a.enabled;
      return { rqIndex: rqi.index, updated: true };
    });
  };

  H.ae_rq_configure_output_module = function (a) {
    return AEMCP.withUndo("rq_configure_output_module", function () {
      var rqi = app.project.renderQueue.item(a.rqIndex);
      var om = rqi.outputModule(a.omIndex || 1);
      if (a.omTemplate) om.applyTemplate(a.omTemplate);
      if (a.settings) om.setSettings(a.settings);
      if (a.outputPath) om.file = new File(a.outputPath);
      if (a.postRenderAction !== undefined) om.postRenderAction = AEMCP.resolveEnum(PostRenderAction, a.postRenderAction, om.postRenderAction);
      if (a.includeSourceXMP !== undefined) om.includeSourceXMP = !!a.includeSourceXMP;
      return { rqIndex: a.rqIndex, omIndex: a.omIndex || 1, file: om.file ? om.file.fsName : null };
    });
  };

  H.ae_rq_render_live = function (a) {
    var rq = app.project.renderQueue;
    if (a.action === "start") rq.render();
    else if (a.action === "pause") rq.pauseRendering(true);
    else if (a.action === "resume") rq.pauseRendering(false);
    else if (a.action === "stop") rq.stopRendering();
    else throw new Error("Unknown render action: " + a.action);
    return { action: a.action, rendering: rq.rendering };
  };

  H.ae_rq_queue_in_ame = function (a) {
    var rq = app.project.renderQueue;
    if (!rq.canQueueInAME) throw new Error("No queued items eligible for Adobe Media Encoder.");
    rq.queueInAME(!!a.renderImmediately);
    return { queued: true };
  };

  // ===================== DOMAIN 11: MENU COMMANDS, SCRIPTS, BRIDGETALK, RAW =====================

  H.ae_menu_find_command_id = function (a) {
    var id = app.findMenuCommandId(a.label);
    return { commandId: id, label: a.label };
  };

  H.ae_menu_execute_command = function (a) {
    app.executeCommand(a.commandId);
    return { executed: true, commandId: a.commandId };
  };

  H.ae_script_run_file = function (a) {
    var f = new File(a.scriptPath);
    if (!f.exists) throw new Error("Script file not found: " + a.scriptPath);
    var res = $.evalFile(f);
    return { executed: true, returnValue: AEMCP.serializePropValue(res) };
  };

  H.ae_eval_extendscript_raw = function (a) {
    var exec = function () {
      var fn = new Function(a.code);
      return fn();
    };
    var out = a.wrapUndoGroup ? AEMCP.withUndo(a.undoLabel || "eval_raw", exec) : exec();
    return { result: AEMCP.serializePropValue(out) };
  };

  H.ae_bridgetalk_send = function (a) {
    if (typeof BridgeTalk === "undefined") throw new Error("BridgeTalk unavailable in this runtime.");
    var bt = new BridgeTalk();
    bt.target = a.targetSpecifier;
    bt.body = a.body;
    if (a.launchIfNeeded && !BridgeTalk.isRunning(a.targetSpecifier)) {
      BridgeTalk.launch(a.targetSpecifier);
    }
    bt.send(a.timeoutMs ? Math.ceil(a.timeoutMs / 1000) : 10);
    return { sent: true, target: a.targetSpecifier };
  };
})();
