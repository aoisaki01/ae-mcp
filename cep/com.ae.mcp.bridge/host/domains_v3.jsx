/* AE MCP Bridge v3.0 — AI-Native Studio Handlers (Snapshot, SVG Shapes, Layout Arrange, Layout Audit, Motion Presets, 3D Camera Rig) */
(function () {
  var H = AEMCP.handlers;

  function getLayerTypeLabel(l) {
    if (l instanceof TextLayer) return "TextLayer";
    if (l instanceof ShapeLayer) return "ShapeLayer";
    if (l instanceof CameraLayer) return "CameraLayer";
    if (l instanceof LightLayer) return "LightLayer";
    if (l.nullLayer) return "NullLayer";
    if (l.adjustmentLayer) return "AdjustmentLayer";
    if (l instanceof AVLayer) {
      if (l.source && (l.source instanceof CompItem)) return "PrecompLayer";
      if (l.source && l.source.mainSource && (l.source.mainSource instanceof SolidSource)) return "SolidLayer";
      return l.hasVideo ? "FootageLayer" : "AudioLayer";
    }
    return "Layer";
  }

  function scanExprErrorsInProp(prop, pathPrefix, out) {
    if (!prop) return;
    if (prop.propertyType === PropertyType.PROPERTY) {
      if (prop.canSetExpression && prop.expressionError) {
        out.push({ path: pathPrefix, error: prop.expressionError });
      }
      return;
    }
    if (prop.numProperties !== undefined) {
      for (var i = 1; i <= prop.numProperties; i++) {
        var ch = prop.property(i);
        scanExprErrorsInProp(ch, pathPrefix ? (pathPrefix + " > " + ch.name) : ch.name, out);
      }
    }
  }

  function computeLayerCompBox(layer, t) {
    if (typeof layer.sourceRectAtTime !== "function") return null;
    if (layer instanceof CameraLayer || layer instanceof LightLayer || layer.nullLayer) return null;
    if (layer instanceof AVLayer && !layer.hasVideo) return null;
    var r;
    try { r = layer.sourceRectAtTime(t, false); } catch (e0) { return null; }
    if (!r || r.width <= 0.1 || r.height <= 0.1) return null;

    var corners = [
      [r.left, r.top],
      [r.left + r.width, r.top],
      [r.left + r.width, r.top + r.height],
      [r.left, r.top + r.height]
    ];
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    var hasCompPt = (typeof layer.sourcePointToComp === "function");

    if (hasCompPt) {
      try {
        for (var i = 0; i < 4; i++) {
          var cp = layer.sourcePointToComp(corners[i]);
          if (cp[0] < minX) minX = cp[0];
          if (cp[1] < minY) minY = cp[1];
          if (cp[0] > maxX) maxX = cp[0];
          if (cp[1] > maxY) maxY = cp[1];
        }
        return {
          left: Math.round(minX * 10) / 10,
          top: Math.round(minY * 10) / 10,
          right: Math.round(maxX * 10) / 10,
          bottom: Math.round(maxY * 10) / 10,
          width: Math.round((maxX - minX) * 10) / 10,
          height: Math.round((maxY - minY) * 10) / 10
        };
      } catch (e1) {}
    }

    // Fallback approximation from transform when sourcePointToComp isn't available
    try {
      var tr = layer.property("ADBE Transform Group");
      var pos = tr.property("ADBE Position").valueAtTime(t, false);
      var ap = tr.property("ADBE Anchor Point").valueAtTime(t, false);
      var sc = tr.property("ADBE Scale").valueAtTime(t, false);
      var sx = sc[0] / 100, sy = sc[1] / 100;
      var x1 = pos[0] + (r.left - ap[0]) * sx;
      var y1 = pos[1] + (r.top - ap[1]) * sy;
      var x2 = x1 + r.width * sx;
      var y2 = y1 + r.height * sy;
      return {
        left: Math.round(Math.min(x1, x2) * 10) / 10,
        top: Math.round(Math.min(y1, y2) * 10) / 10,
        right: Math.round(Math.max(x1, x2) * 10) / 10,
        bottom: Math.round(Math.max(y1, y2) * 10) / 10,
        width: Math.round(Math.abs(x2 - x1) * 10) / 10,
        height: Math.round(Math.abs(y2 - y1) * 10) / 10
      };
    } catch (e2) {
      return null;
    }
  }

  function setEaseAllKeys(prop, speed, influence) {
    var val = prop.value;
    var dims = Array.isArray(val) ? val.length : 1;
    // Spatial properties (Position/Anchor Point) take 1-element KeyframeEase array
    if (prop.propertyValueType === PropertyValueType.TwoD_SPATIAL || prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL) {
      dims = 1;
    }
    var easeArr = [];
    for (var d = 0; d < dims; d++) easeArr.push(new KeyframeEase(speed, influence));
    for (var k = 1; k <= prop.numKeys; k++) {
      try { prop.setTemporalEaseAtKey(k, easeArr, easeArr); } catch (e) {}
    }
  }

  // ===================== 1. COMPACT PROJECT SNAPSHOT =====================
  H.ae_project_snapshot = function (a) {
    var proj = app.project;
    if (!proj) throw new Error("No active After Effects project.");

    var comps = [];
    for (var i = 1; i <= proj.numItems; i++) {
      var it = proj.item(i);
      if (it instanceof CompItem) {
        comps.push({
          id: it.id,
          name: it.name,
          width: it.width,
          height: it.height,
          frameRate: it.frameRate,
          duration: Math.round(it.duration * 1000) / 1000,
          numLayers: it.numLayers,
          isActive: !!(proj.activeItem && proj.activeItem.id === it.id)
        });
      }
    }

    var activeItemSummary = null;
    if (proj.activeItem) {
      var ai = proj.activeItem;
      activeItemSummary = {
        id: ai.id,
        name: ai.name,
        typeName: ai.typeName,
        kind: (ai instanceof CompItem) ? "comp" : ((ai instanceof FolderItem) ? "folder" : "footage")
      };
    }

    var activeComp = null;
    var activeCompSource = "none";
    if (a && (a.compId || a.compName)) {
      activeComp = AEMCP.getComp(a);
      activeCompSource = "explicit";
    } else if (proj.activeItem && (proj.activeItem instanceof CompItem)) {
      activeComp = proj.activeItem;
      activeCompSource = "activeItem";
    }

    var compDetail = null;
    if (activeComp) {
      var layers = [];
      var selectedLayerIds = [];
      var maxLayers = (a && a.maxLayers) ? a.maxLayers : 120;
      for (var li = 1; li <= activeComp.numLayers && layers.length < maxLayers; li++) {
        var l = activeComp.layer(li);
        if (l.selected) selectedLayerIds.push(l.id);
        var fxNames = [];
        var fxParade = l.property("ADBE Effect Parade");
        if (fxParade) {
          for (var fi = 1; fi <= fxParade.numProperties; fi++) {
            fxNames.push(fxParade.property(fi).name);
          }
        }
        var exprErrs = [];
        if (a && a.includeExpressionErrors !== false) {
          scanExprErrorsInProp(l, "", exprErrs);
        }
        var entry = {
          id: l.id,
          index: l.index,
          name: l.name,
          type: getLayerTypeLabel(l),
          enabled: l.enabled,
          selected: !!l.selected,
          locked: !!l.locked,
          inPoint: Math.round(l.inPoint * 1000) / 1000,
          outPoint: Math.round(l.outPoint * 1000) / 1000,
          parentId: l.parent ? l.parent.id : null,
          threeD: !!l.threeDLayer,
          effects: fxNames
        };
        if (exprErrs.length) entry.expressionErrors = exprErrs;
        if (l instanceof TextLayer) {
          try {
            var td = l.property("ADBE Text Properties").property("ADBE Text Document").value;
            entry.textPreview = String(td.text || "").substring(0, 60);
            entry.font = td.font;
            entry.fontSize = td.fontSize;
          } catch (eT) {}
        }
        layers.push(entry);
      }
      compDetail = {
        id: activeComp.id,
        name: activeComp.name,
        width: activeComp.width,
        height: activeComp.height,
        frameRate: activeComp.frameRate,
        duration: Math.round(activeComp.duration * 1000) / 1000,
        time: Math.round(activeComp.time * 1000) / 1000,
        totalLayers: activeComp.numLayers,
        selectedLayerIds: selectedLayerIds,
        layers: layers
      };
    }

    return {
      aeVersion: app.version,
      filePath: proj.file ? proj.file.fsName : null,
      bitsPerChannel: proj.bitsPerChannel,
      expressionEngine: proj.expressionEngine,
      totalItems: proj.numItems,
      activeItem: activeItemSummary,
      activeCompSource: activeCompSource,
      comps: comps,
      activeComp: compDetail
    };
  };

  // ===================== 2. SVG -> NATIVE AE VECTOR SHAPE LAYER =====================
  H.ae_svg_import_as_shapes = function (a) {
    return AEMCP.withUndo("svg_import_as_shapes", function () {
      var c = AEMCP.getComp(a);
      var paths = a.paths || [];
      if (!paths.length) throw new Error("No parsed SVG paths provided.");

      var lyr = c.layers.addShape();
      lyr.name = a.name || "SVG Vector";
      var root = lyr.property("ADBE Root Vectors Group");

      // AE paints top-to-bottom: add later SVG elements FIRST so they render ON TOP!
      for (var i = paths.length - 1; i >= 0; i--) {
        var p = paths[i];
        var grp = root.addProperty("ADBE Vector Group");
        grp.name = p.name || ("Path " + (i + 1));
        var gv = grp.property("ADBE Vectors Group");

        var subPaths = p.subPaths || [{
          vertices: p.vertices,
          inTangents: p.inTangents,
          outTangents: p.outTangents,
          closed: p.closed
        }];

        for (var spIdx = 0; spIdx < subPaths.length; spIdx++) {
          var sp = subPaths[spIdx];
          if (!sp.vertices || !sp.vertices.length) continue;
          var pAtom = gv.addProperty("ADBE Vector Shape - Group");
          pAtom.name = "Path " + (spIdx + 1);
          var sh = new Shape();
          sh.vertices = sp.vertices;
          if (sp.inTangents && sp.inTangents.length === sp.vertices.length) sh.inTangents = sp.inTangents;
          if (sp.outTangents && sp.outTangents.length === sp.vertices.length) sh.outTangents = sp.outTangents;
          sh.closed = (sp.closed !== false);
          pAtom.property("ADBE Vector Shape").setValue(sh);
        }

        if (p.fill && p.fill !== "none") {
          var fill = gv.addProperty("ADBE Vector Graphic - Fill");
          fill.property("ADBE Vector Fill Color").setValue(AEMCP.normalizeColor(p.fill, true));
          if (p.fillOpacity !== undefined) {
            fill.property("ADBE Vector Fill Opacity").setValue(Math.round(p.fillOpacity * 100));
          }
        }

        if (p.stroke && p.stroke !== "none" && (p.strokeWidth === undefined || p.strokeWidth > 0)) {
          var st = gv.addProperty("ADBE Vector Graphic - Stroke");
          st.property("ADBE Vector Stroke Color").setValue(AEMCP.normalizeColor(p.stroke, true));
          st.property("ADBE Vector Stroke Width").setValue(p.strokeWidth !== undefined ? p.strokeWidth : 4);
          st.property("ADBE Vector Stroke Line Cap").setValue(p.strokeLineCap || 2);
          st.property("ADBE Vector Stroke Line Join").setValue(p.strokeLineJoin || 2);
          if (p.strokeOpacity !== undefined) {
            st.property("ADBE Vector Stroke Opacity").setValue(Math.round(p.strokeOpacity * 100));
          }
        }
      }

      if (a.trimPaths) {
        var trim = root.addProperty("ADBE Vector Filter - Trim");
        var tStart = a.trimPaths.startSec !== undefined ? a.trimPaths.startSec : 0;
        var tEnd = a.trimPaths.endSec !== undefined ? a.trimPaths.endSec : 1.0;
        var endProp = trim.property("ADBE Vector Trim End");
        endProp.setValuesAtTimes([tStart, tEnd], [0, 100]);
        setEaseAllKeys(endProp, 0, 76);
      }

      var tr = lyr.property("ADBE Transform Group");
      var x = a.x !== undefined ? a.x : c.width / 2;
      var y = a.y !== undefined ? a.y : c.height / 2;
      tr.property("ADBE Position").setValue([x, y]);
      if (a.scale !== undefined) {
        var sv = Array.isArray(a.scale) ? a.scale : [a.scale, a.scale];
        tr.property("ADBE Scale").setValue(sv);
      }
      if (a.rotation !== undefined) tr.property("ADBE Rotate Z").setValue(a.rotation);
      if (a.inPoint !== undefined) lyr.inPoint = a.inPoint;
      if (a.outPoint !== undefined) lyr.outPoint = a.outPoint;
      if (a.parentLayerId !== undefined && a.parentLayerId !== null) {
        lyr.parent = AEMCP.getLayer(c, null, a.parentLayerId);
      }
      if (a.lineBoil && typeof H.ae_sketch_add_line_boil === "function") {
        H.ae_sketch_add_line_boil({ compId: c.id, layerId: lyr.id, boilFps: 6, roughenEdges: false });
      }

      return { id: lyr.id, index: lyr.index, name: lyr.name, vectorGroupsAdded: paths.length };
    });
  };

  // ===================== 3. AUTO-ANCHOR, ALIGN & FLEX DISTRIBUTE =====================
  H.ae_layout_arrange = function (a) {
    return AEMCP.withUndo("layout_arrange", function () {
      var c = AEMCP.getComp(a);
      var ids = a.layerIds || [];
      if (!ids.length && (a.layerId !== undefined || a.layerName || a.layerIndex !== undefined)) {
        ids = [AEMCP.getLayer(c, a).id];
      }
      if (!ids.length) throw new Error("Provide layerIds or layerId/layerName/layerIndex.");

      var layers = [];
      for (var i = 0; i < ids.length; i++) {
        layers.push(AEMCP.getLayer(c, null, ids[i]));
      }

      var sampleT = a.timeSeconds !== undefined ? a.timeSeconds : c.time;
      var origTime = c.time;
      var results = [];
      try {
        c.time = sampleT;

      // Step A: Re-anchor each layer using real sourceRectAtTime
      if (a.anchorPreset) {
        for (var ai = 0; ai < layers.length; ai++) {
          var l = layers[ai];
          if (typeof l.sourceRectAtTime !== "function") continue;
          var tEval = Math.max(l.inPoint + 0.02, Math.min(l.outPoint - 0.02, sampleT));
          var r = l.sourceRectAtTime(tEval, false);
          var ax = r.left + r.width / 2;
          var ay = r.top + r.height / 2;
          if (a.anchorPreset === "top_left") { ax = r.left; ay = r.top; }
          else if (a.anchorPreset === "top_center") { ax = r.left + r.width / 2; ay = r.top; }
          else if (a.anchorPreset === "bottom_center") { ax = r.left + r.width / 2; ay = r.top + r.height; }
          else if (a.anchorPreset === "left_center") { ax = r.left; ay = r.top + r.height / 2; }
          else if (a.anchorPreset === "right_center") { ax = r.left + r.width; ay = r.top + r.height / 2; }

          var tr = l.property("ADBE Transform Group");
          var oldAp = tr.property("ADBE Anchor Point").value;
          var oldPos = tr.property("ADBE Position").value;
          var sc = tr.property("ADBE Scale").value;
          var dx = (ax - oldAp[0]) * (sc[0] / 100);
          var dy = (ay - oldAp[1]) * (sc[1] / 100);
          tr.property("ADBE Anchor Point").setValue(oldAp.length === 3 ? [ax, ay, oldAp[2]] : [ax, ay]);
          if (a.preserveVisualPosition !== false) {
            tr.property("ADBE Position").setValue(oldPos.length === 3 ? [oldPos[0] + dx, oldPos[1] + dy, oldPos[2]] : [oldPos[0] + dx, oldPos[1] + dy]);
          }
        }
      }

      // Compute reference frame bounds (either referenceLayerId or comp bounds - padding)
      var pad = a.padding !== undefined ? a.padding : 0;
      var refBox = { left: pad, top: pad, right: c.width - pad, bottom: c.height - pad, width: c.width - pad * 2, height: c.height - pad * 2 };
      if (a.referenceLayerId) {
        var refL = AEMCP.getLayer(c, null, a.referenceLayerId);
        var rb = computeLayerCompBox(refL, sampleT);
        if (rb) {
          refBox = {
            left: rb.left + pad, top: rb.top + pad,
            right: rb.right - pad, bottom: rb.bottom - pad,
            width: Math.max(10, rb.width - pad * 2),
            height: Math.max(10, rb.height - pad * 2)
          };
        }
      }
      var refCx = (refBox.left + refBox.right) / 2;
      var refCy = (refBox.top + refBox.bottom) / 2;

      // Step B: Align
      if (a.align) {
        for (var bi = 0; bi < layers.length; bi++) {
          var bl = layers[bi];
          var box = computeLayerCompBox(bl, sampleT);
          if (!box) continue;
          var btr = bl.property("ADBE Transform Group");
          var p = btr.property("ADBE Position").value;
          var nx = p[0], ny = p[1];
          if (a.align === "center_x" || a.align === "comp_center") nx += (refCx - (box.left + box.right) / 2);
          if (a.align === "center_y" || a.align === "comp_center") ny += (refCy - (box.top + box.bottom) / 2);
          if (a.align === "left") nx += (refBox.left - box.left);
          if (a.align === "right") nx += (refBox.right - box.right);
          if (a.align === "top") ny += (refBox.top - box.top);
          if (a.align === "bottom") ny += (refBox.bottom - box.bottom);
          btr.property("ADBE Position").setValue(p.length === 3 ? [nx, ny, p[2]] : [nx, ny]);
        }
      }

      // Step C: Flex-like Row or Column Distribute with exact pixel gap
      if (a.distribute === "row" || a.distribute === "column") {
        var gap = a.gap !== undefined ? a.gap : 24;
        var measured = [];
        var totalSpan = 0;
        for (var di = 0; di < layers.length; di++) {
          var dl = layers[di];
          var db = computeLayerCompBox(dl, sampleT);
          if (!db) continue;
          measured.push({ layer: dl, box: db });
          totalSpan += (a.distribute === "row" ? db.width : db.height);
        }
        totalSpan += gap * Math.max(0, measured.length - 1);

        var centerX = a.centerX !== undefined ? a.centerX : refCx;
        var centerY = a.centerY !== undefined ? a.centerY : refCy;
        var cursor = (a.distribute === "row" ? centerX : centerY) - totalSpan / 2;

        for (var mi = 0; mi < measured.length; mi++) {
          var item = measured[mi];
          var dtr = item.layer.property("ADBE Transform Group");
          var dp = dtr.property("ADBE Position").value;
          var boxMidX = (item.box.left + item.box.right) / 2;
          var boxMidY = (item.box.top + item.box.bottom) / 2;
          var tx = dp[0], ty = dp[1];
          if (a.distribute === "row") {
            var targetCx = cursor + item.box.width / 2;
            tx += (targetCx - boxMidX);
            if (a.crossAlign !== false) ty += (centerY - boxMidY);
            cursor += item.box.width + gap;
          } else {
            var targetCy = cursor + item.box.height / 2;
            ty += (targetCy - boxMidY);
            if (a.crossAlign !== false) tx += (centerX - boxMidX);
            cursor += item.box.height + gap;
          }
          dtr.property("ADBE Position").setValue(dp.length === 3 ? [tx, ty, dp[2]] : [tx, ty]);
        }
      }

      for (var ri = 0; ri < layers.length; ri++) {
        var rl = layers[ri];
        var rp = rl.property("ADBE Transform Group").property("ADBE Position").value;
        results.push({ id: rl.id, name: rl.name, position: [Math.round(rp[0] * 10) / 10, Math.round(rp[1] * 10) / 10] });
      }
      return { arrangedCount: results.length, layers: results };
      } finally {
        c.time = origTime;
      }
    });
  };

  // ===================== 4. AUTOMATED LAYOUT, OVERLAP, SAFE-ZONE & EXPRESSION LINTER =====================
  H.ae_comp_audit_layout = function (a) {
    var c = AEMCP.getComp(a);
    var times = (a.sampleTimes && a.sampleTimes.length) ? a.sampleTimes : [a.timeSeconds !== undefined ? a.timeSeconds : c.time];
    var preset = a.safeZonePreset || (c.height > c.width ? "reels_9x16" : "hd_16x9");
    var sz = a.safeZone || (preset === "reels_9x16"
      ? { top: 210, bottom: c.height - 340, left: 40, right: c.width - 40 }
      : { top: 48, bottom: c.height - 48, left: 80, right: c.width - 80 });

    var issues = [];
    var checkedBounds = [];
    var compArea = c.width * c.height;

    // Project/comp wide checks (expression errors, missing footage, dirty baselineShift)
    for (var li = 1; li <= c.numLayers; li++) {
      var l = c.layer(li);
      var exprErrs = [];
      scanExprErrorsInProp(l, "", exprErrs);
      for (var ei = 0; ei < exprErrs.length; ei++) {
        issues.push({ severity: "error", code: "EXPRESSION_ERROR", layerId: l.id, layerName: l.name, detail: exprErrs[ei].path + ": " + exprErrs[ei].error });
      }
      if (l instanceof AVLayer && l.source && l.source.footageMissing) {
        issues.push({ severity: "error", code: "MISSING_FOOTAGE", layerId: l.id, layerName: l.name, detail: "Source footage is missing on disk." });
      }
      if (l instanceof TextLayer) {
        try {
          var td = l.property("ADBE Text Properties").property("ADBE Text Document").value;
          if (Math.abs(td.baselineShift || 0) > 40) {
            issues.push({ severity: "warning", code: "DIRTY_BASELINE_SHIFT", layerId: l.id, layerName: l.name, detail: "baselineShift=" + td.baselineShift + " may shift text off-screen." });
          }
        } catch (eTd) {}
      }
    }

    // Per-timestamp geometric checks (temporarily move playhead so sourcePointToComp evaluates at time t)
    var origAuditTime = c.time;
    try {
    for (var ti = 0; ti < times.length; ti++) {
      var t = times[ti];
      c.time = t;
      var visible = [];
      for (var k = 1; k <= c.numLayers; k++) {
        var ly = c.layer(k);
        if (!ly.enabled || ly.guideLayer) continue;
        if (t < ly.inPoint || t >= ly.outPoint) continue;
        try {
          var op = ly.property("ADBE Transform Group").property("ADBE Opacity").valueAtTime(t, false);
          if (op <= 1) continue;
        } catch (eOp) {}
        var box = computeLayerCompBox(ly, t);
        if (!box) continue;
        var area = box.width * box.height;
        var isBg = area >= compArea * 0.85;
        var isText = (ly instanceof TextLayer);
        var info = { id: ly.id, index: ly.index, name: ly.name, type: getLayerTypeLabel(ly), isText: isText, isBg: isBg, box: box };
        visible.push(info);
        if (ti === 0) checkedBounds.push({ id: ly.id, name: ly.name, type: info.type, box: box });

        if (!isBg) {
          if (box.left < -2 || box.top < -2 || box.right > c.width + 2 || box.bottom > c.height + 2) {
            issues.push({
              severity: "error", code: "OFF_CANVAS", timeSeconds: t, layerId: ly.id, layerName: ly.name,
              detail: "Layer bounds [" + box.left + "," + box.top + " -> " + box.right + "," + box.bottom + "] extend outside " + c.width + "x" + c.height + "."
            });
          }
          if (isText && (box.left < sz.left || box.right > sz.right || box.top < sz.top || box.bottom > sz.bottom)) {
            issues.push({
              severity: "warning", code: "SAFE_ZONE_VIOLATION", timeSeconds: t, layerId: ly.id, layerName: ly.name,
              detail: "Text bounds [" + box.left + "," + box.top + " -> " + box.right + "," + box.bottom + "] exceed safe zone (" + preset + ")."
            });
          }
        }
      }

      // Check text-vs-text collisions at time t
      for (var aIdx = 0; aIdx < visible.length; aIdx++) {
        if (!visible[aIdx].isText) continue;
        for (var bIdx = aIdx + 1; bIdx < visible.length; bIdx++) {
          if (!visible[bIdx].isText) continue;
          var A = visible[aIdx].box;
          var B = visible[bIdx].box;
          var ovX = Math.min(A.right, B.right) - Math.max(A.left, B.left);
          var ovY = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
          if (ovX > 4 && ovY > 4) {
            issues.push({
              severity: "error", code: "TEXT_OVERLAP", timeSeconds: t,
              layerId: visible[aIdx].id, layerName: visible[aIdx].name,
              otherLayerId: visible[bIdx].id, otherLayerName: visible[bIdx].name,
              overlapX: Math.round(ovX), overlapY: Math.round(ovY),
              detail: "'" + visible[aIdx].name + "' overlaps '" + visible[bIdx].name + "' by " + Math.round(ovX) + "x" + Math.round(ovY) + "px."
            });
          }
        }
      }
    }
    } finally {
      c.time = origAuditTime;
    }

    var errorCount = 0;
    for (var j = 0; j < issues.length; j++) {
      if (issues[j].severity === "error") errorCount++;
    }

    return {
      compName: c.name,
      pass: errorCount === 0,
      errorCount: errorCount,
      issueCount: issues.length,
      safeZonePreset: preset,
      checkedTimes: times,
      issues: issues,
      layerBounds: checkedBounds
    };
  };

  // ===================== 5. UNIVERSAL MOTION DESIGN PRESETS =====================
  H.ae_motion_apply_preset = function (a) {
    return AEMCP.withUndo("motion_apply_preset", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var preset = a.preset;
      var t0 = a.startSec !== undefined ? a.startSec : l.inPoint;
      var dur = a.durationSec !== undefined ? a.durationSec : 0.65;
      var dist = a.distance !== undefined ? a.distance : 56;
      var tr = l.property("ADBE Transform Group");
      var posProp = tr.property("ADBE Position");
      var scProp = tr.property("ADBE Scale");
      var opProp = tr.property("ADBE Opacity");
      var curPos = posProp.value;
      var createdMatteId = null;

      function offsetPos(dx, dy) {
        return curPos.length === 3 ? [curPos[0] + dx, curPos[1] + dy, curPos[2]] : [curPos[0] + dx, curPos[1] + dy];
      }

      function makeScale(sx, sy) {
        return scProp.value.length === 3 ? [sx, sy, 100] : [sx, sy];
      }

      if (preset === "expo_slide_up" || preset === "expo_slide_down" || preset === "expo_slide_left" || preset === "expo_slide_right") {
        var dx = preset === "expo_slide_left" ? dist : (preset === "expo_slide_right" ? -dist : 0);
        var dy = preset === "expo_slide_up" ? dist : (preset === "expo_slide_down" ? -dist : 0);
        posProp.setValuesAtTimes([t0, t0 + dur], [offsetPos(dx, dy), curPos]);
        setEaseAllKeys(posProp, 0, 82);
        opProp.setValuesAtTimes([t0, t0 + dur * 0.55], [0, 100]);
        setEaseAllKeys(opProp, 0, 65);
      } else if (preset === "masked_reveal_up" || preset === "masked_reveal_left") {
        var origMT = c.time;
        var box = null;
        try {
          var evalT = Math.max(t0, l.inPoint + 0.05);
          c.time = evalT;
          box = computeLayerCompBox(l, evalT);
        } finally {
          c.time = origMT;
        }
        if (!box) throw new Error("Cannot compute bounding box for masked reveal on layer '" + l.name + "'.");
        var pad = 16;
        var mw = box.width + pad * 2;
        var mh = box.height + pad * 2;
        var mx = (box.left + box.right) / 2;
        var my = (box.top + box.bottom) / 2;

        var matte = c.layers.addShape();
        matte.name = l.name + " Reveal Matte";
        var mg = matte.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var mv = mg.property("ADBE Vectors Group");
        var mr = mv.addProperty("ADBE Vector Shape - Rect");
        mr.property("ADBE Vector Rect Size").setValue([mw, mh]);
        mr.property("ADBE Vector Rect Position").setValue([0, 0]);
        mv.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([1, 1, 1, 1]);
        matte.property("ADBE Transform Group").property("ADBE Position").setValue([mx, my]);
        matte.inPoint = l.inPoint;
        matte.outPoint = l.outPoint;
        matte.moveBefore(l);
        matte.enabled = false;
        if (typeof l.setTrackMatte === "function") {
          l.setTrackMatte(matte, TrackMatteType.ALPHA);
        } else {
          l.trackMatteType = TrackMatteType.ALPHA;
        }
        createdMatteId = matte.id;

        var sdx = preset === "masked_reveal_left" ? (mw + 12) : 0;
        var sdy = preset === "masked_reveal_up" ? (mh + 12) : 0;
        posProp.setValuesAtTimes([t0, t0 + dur], [offsetPos(sdx, sdy), curPos]);
        setEaseAllKeys(posProp, 0, 85);
      } else if (preset === "spring_pop") {
        scProp.setValuesAtTimes([t0, t0 + dur * 0.62, t0 + dur], [makeScale(0, 0), makeScale(107, 107), makeScale(100, 100)]);
        setEaseAllKeys(scProp, 0, 74);
      } else if (preset === "overshoot_land") {
        posProp.setValuesAtTimes([t0, t0 + dur * 0.48], [offsetPos(0, -dist * 2), curPos]);
        setEaseAllKeys(posProp, 0, 78);
        scProp.setValuesAtTimes(
          [t0, t0 + dur * 0.42, t0 + dur * 0.60, t0 + dur * 0.80, t0 + dur],
          [makeScale(95, 106), makeScale(96, 105), makeScale(107, 92), makeScale(98, 102), makeScale(100, 100)]
        );
        setEaseAllKeys(scProp, 0, 72);
      } else if (preset === "counter_up") {
        if (!(l instanceof TextLayer)) throw new Error("counter_up requires a TextLayer.");
        var fromV = a.fromValue !== undefined ? a.fromValue : 0;
        var toV = a.toValue !== undefined ? a.toValue : 100;
        var dec = a.decimals !== undefined ? a.decimals : 0;
        var pref = JSON.stringify(a.prefix || "");
        var suff = JSON.stringify(a.suffix || "");
        var expr =
          "var v = linear(time, " + t0 + ", " + (t0 + dur) + ", " + fromV + ", " + toV + ");" +
          "var fmt = " + (dec > 0 ? "v.toFixed(" + dec + ")" : "Math.round(v)") + ";" +
          pref + " + fmt + " + suff + ";";
        l.property("ADBE Text Properties").property("ADBE Text Document").expression = expr;
      } else if (preset === "typewriter_reveal") {
        if (!(l instanceof TextLayer)) throw new Error("typewriter_reveal requires a TextLayer.");
        var showCur = a.showCursor !== false;
        var exprTw =
          "var txt = value;" +
          "var n = Math.floor(linear(time, " + t0 + ", " + (t0 + dur) + ", 0, txt.length));" +
          "var cur = " + (showCur ? "((time >= " + t0 + " && time < " + (t0 + dur + 0.6) + " && Math.floor(time * 3) % 2 === 0) ? '|' : '')" : "''") + ";" +
          "txt.substring(0, n) + cur;";
        l.property("ADBE Text Properties").property("ADBE Text Document").expression = exprTw;
      } else if (preset === "handheld_float") {
        var amp = a.amplitude !== undefined ? a.amplitude : 6;
        var freq = a.frequency !== undefined ? a.frequency : 1.1;
        posProp.expression = "value + [Math.sin(time * " + freq + ") * " + amp + ", Math.cos(time * " + (freq * 1.3) + ") * " + (amp * 0.7) + "];";
      } else if (preset === "cinematic_push") {
        var endScale = a.endScale !== undefined ? a.endScale : 108;
        scProp.setValuesAtTimes([l.inPoint, l.outPoint], [makeScale(100, 100), makeScale(endScale, endScale)]);
      } else {
        throw new Error("Unknown motion preset '" + preset + "'. Valid presets: expo_slide_up, expo_slide_down, expo_slide_left, expo_slide_right, masked_reveal_up, masked_reveal_left, spring_pop, overshoot_land, counter_up, typewriter_reveal, handheld_float, cinematic_push");
      }

      return { layerId: l.id, layerName: l.name, preset: preset, startSec: t0, durationSec: dur, matteLayerId: createdMatteId };
    });
  };

  // ===================== 6. 3D CAMERA + ORBIT/DOLLY NULL RIG =====================
  H.ae_camera_add_rig = function (a) {
    return AEMCP.withUndo("camera_add_rig", function () {
      var c = AEMCP.getComp(a);
      var dur = c.duration;
      var cx = c.width / 2, cy = c.height / 2;

      if (a.targetLayerIds && a.targetLayerIds.length) {
        for (var i = 0; i < a.targetLayerIds.length; i++) {
          var tl = AEMCP.getLayer(c, null, a.targetLayerIds[i]);
          tl.threeDLayer = true;
        }
      }

      var rigNull = c.layers.addNull(dur);
      rigNull.name = a.rigName || "Camera Orbit Rig";
      rigNull.threeDLayer = true;
      var rTr = rigNull.property("ADBE Transform Group");
      rTr.property("ADBE Anchor Point").setValue([0, 0, 0]);
      rTr.property("ADBE Position").setValue([cx, cy, 0]);
      rTr.property("ADBE Orientation").setValue([0, 0, 0]);
      rTr.property("ADBE Rotate X").setValue(0);
      rTr.property("ADBE Rotate Y").setValue(0);
      rTr.property("ADBE Rotate Z").setValue(0);

      var cam = c.layers.addCamera(a.cameraName || "Studio Camera 35mm", [cx, cy]);
      var camOpts = cam.property("ADBE Camera Options Group");
      var focal = a.focalLength || 35;
      // Match Z distance to zoomPx so layers at z=0 render at exact 1:1 comp scale
      var zoomPx = (c.width * focal) / 36;
      try { camOpts.property("ADBE Camera Zoom").setValue(zoomPx); } catch (eZ) {}
      try { camOpts.property("ADBE Camera Focus Distance").setValue(zoomPx); } catch (eFd) {}
      var cTr = cam.property("ADBE Transform Group");
      try { cTr.property("ADBE Anchor Point").setValue([cx, cy, 0]); } catch (ePoi) {}
      cTr.property("ADBE Position").setValue([cx, cy, -zoomPx]);
      cTr.property("ADBE Orientation").setValue([0, 0, 0]);
      cTr.property("ADBE Rotate X").setValue(0);
      cTr.property("ADBE Rotate Y").setValue(0);
      cTr.property("ADBE Rotate Z").setValue(0);

      if (a.depthOfField) {
        try {
          camOpts.property("ADBE Camera Depth of Field").setValue(1);
          if (a.aperture !== undefined) camOpts.property("ADBE Camera Aperture").setValue(a.aperture);
          if (a.blurLevel !== undefined) camOpts.property("ADBE Camera Blur Level").setValue(a.blurLevel);
          if (a.focusDistance !== undefined) camOpts.property("ADBE Camera Focus Distance").setValue(a.focusDistance);
        } catch (eDof) {}
      }
      cam.parent = rigNull;

      var move = a.movePreset || "dolly_in";
      var t0 = a.startSec !== undefined ? a.startSec : 0;
      var t1 = a.endSec !== undefined ? a.endSec : dur;
      var amount = a.amount !== undefined ? a.amount : 140;

      // In AE 3D space, +Z moves into the screen (closer to z=0 plane -> dolly in)
      if (move === "dolly_in") {
        rTr.property("ADBE Position").setValuesAtTimes([t0, t1], [[cx, cy, 0], [cx, cy, amount]]);
        setEaseAllKeys(rTr.property("ADBE Position"), 0, 65);
      } else if (move === "dolly_out") {
        rTr.property("ADBE Position").setValuesAtTimes([t0, t1], [[cx, cy, amount], [cx, cy, 0]]);
        setEaseAllKeys(rTr.property("ADBE Position"), 0, 65);
      } else if (move === "orbit_pan") {
        var deg = a.angleDeg !== undefined ? a.angleDeg : 8;
        rTr.property("ADBE Rotate Y").setValuesAtTimes([t0, t1], [-deg, deg]);
        setEaseAllKeys(rTr.property("ADBE Rotate Y"), 0, 70);
      } else if (move === "tilt_reveal") {
        var tDeg = a.angleDeg !== undefined ? a.angleDeg : 10;
        rTr.property("ADBE Rotate X").setValuesAtTimes([t0, t1], [tDeg, 0]);
        rTr.property("ADBE Position").setValuesAtTimes([t0, t1], [[cx, cy + 40, amount * 0.6], [cx, cy, 0]]);
        setEaseAllKeys(rTr.property("ADBE Rotate X"), 0, 75);
        setEaseAllKeys(rTr.property("ADBE Position"), 0, 75);
      }

      return { cameraId: cam.id, rigNullId: rigNull.id, focalLength: focal, movePreset: move };
    });
  };
})();
