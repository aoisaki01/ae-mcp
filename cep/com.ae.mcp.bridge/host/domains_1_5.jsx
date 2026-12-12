/* AE MCP Bridge — ExtendScript ES3 Handlers: Domains 1 to 5 */
(function () {
  var H = AEMCP.handlers;

  // ===================== DOMAIN 1: SYSTEM, DIAGNOSTICS & DISCOVERY =====================

  H.ae_get_app_info = function () {
    var gpus = [];
    try {
      var avail = app.availableGPUAccelTypes;
      for (var i = 0; i < avail.length; i++) gpus.push(AEMCP.enumName(GpuAccelType, avail[i]));
    } catch (e) {}
    return {
      version: app.version,
      buildName: app.buildName,
      buildNumber: app.buildNumber,
      isoLanguage: app.isoLanguage,
      isUISuppressed: app.isUISuppressed,
      isRenderEngine: app.isRenderEngine,
      isWatchFolder: app.isWatchFolder,
      availableGPUAccelTypes: gpus,
      activeProjectPath: (app.project && app.project.file) ? app.project.file.fsName : null,
      numProjectItems: app.project ? app.project.numItems : 0,
      effectsCount: app.effects ? app.effects.length : 0
    };
  };

  H.ae_get_preferences = function (a) {
    var pt = AEMCP.resolveEnum(PREFType, a.prefType, PREFType.PREF_Type_MACHINE_INDEPENDENT);
    var exists = app.preferences.havePref(a.section, a.key, pt);
    if (!exists) return { exists: false, value: null };
    var vt = a.valueType || "string";
    var val;
    if (vt === "long") val = app.preferences.getPrefAsLong(a.section, a.key, pt);
    else if (vt === "float") val = app.preferences.getPrefAsFloat(a.section, a.key, pt);
    else if (vt === "bool") val = app.preferences.getPrefAsBool(a.section, a.key, pt);
    else val = app.preferences.getPrefAsString(a.section, a.key, pt);
    return { exists: true, value: val };
  };

  H.ae_set_preference = function (a) {
    if (a.mfr) {
      app.setMultiFrameRenderingConfig(!!a.mfr.enabled, a.mfr.maxCpuPercent || 100);
    }
    if (a.memory) {
      app.setMemoryUsageLimits(a.memory.imageCachePct || 66, a.memory.maxMemPct || 80);
    }
    if (a.section && a.key !== undefined && a.value !== undefined) {
      var pt = AEMCP.resolveEnum(PREFType, a.prefType, PREFType.PREF_Type_MACHINE_INDEPENDENT);
      if (typeof a.value === "boolean") app.preferences.savePrefAsBool(a.section, a.key, a.value, pt);
      else if (typeof a.value === "number") app.preferences.savePrefAsFloat(a.section, a.key, a.value, pt);
      else app.preferences.savePrefAsString(a.section, a.key, String(a.value), pt);
    }
    if (a.saveToDisk) app.preferences.saveToDisk();
    return { updated: true };
  };

  H.ae_purge_cache = function (a) {
    var t = AEMCP.resolveEnum(PurgeTarget, a.target, PurgeTarget.ALL_CACHES);
    app.purge(t);
    return { purged: true, target: AEMCP.enumName(PurgeTarget, t) };
  };

  H.ae_list_installed_effects = function (a) {
    var q = a.query ? String(a.query).toLowerCase() : "";
    var cat = a.category ? String(a.category).toLowerCase() : "";
    var offset = a.offset || 0;
    var limit = a.limit || 200;
    var matched = [];
    for (var i = 0; i < app.effects.length; i++) {
      var ef = app.effects[i];
      if (cat && String(ef.category || "").toLowerCase().indexOf(cat) === -1) continue;
      if (q) {
        var hay = (ef.displayName + " " + ef.matchName + " " + ef.category).toLowerCase();
        if (hay.indexOf(q) === -1) continue;
      }
      matched.push({
        displayName: ef.displayName,
        category: ef.category,
        matchName: ef.matchName,
        version: ef.version
      });
    }
    return {
      total: matched.length,
      effects: matched.slice(offset, offset + limit)
    };
  };

  H.ae_list_fonts = function (a) {
    var q = a.query ? String(a.query).toLowerCase() : "";
    var fam = a.family ? String(a.family).toLowerCase() : "";
    var list = a.missingOnly ? (app.fonts.missingOrSubstitutedFonts || []) : (app.fonts.allFonts || []);
    var out = [];
    var limit = a.limit || 200;
    for (var i = 0; i < list.length; i++) {
      var group = Array.isArray(list[i]) ? list[i] : [list[i]];
      for (var j = 0; j < group.length; j++) {
        var f = group[j];
        if (!f) continue;
        if (fam && String(f.familyName || "").toLowerCase().indexOf(fam) === -1) continue;
        if (q) {
          var hay = (f.postScriptName + " " + f.familyName + " " + f.styleName).toLowerCase();
          if (hay.indexOf(q) === -1) continue;
        }
        var entry = {
          postScriptName: f.postScriptName,
          familyName: f.familyName,
          styleName: f.styleName,
          location: f.location || null,
          hasDesignAxes: !!f.hasDesignAxes
        };
        if (a.includeDesignAxes && f.hasDesignAxes) {
          try { entry.designAxesData = f.designAxesData; } catch (e) {}
        }
        out.push(entry);
        if (out.length >= limit) return { total: out.length, truncated: true, fonts: out };
      }
    }
    return { total: out.length, truncated: false, fonts: out };
  };

  H.ae_list_render_templates = function (a) {
    var comp = null;
    for (var i = 1; i <= app.project.numItems; i++) {
      if (app.project.item(i) instanceof CompItem) { comp = app.project.item(i); break; }
    }
    var tempComp = false;
    if (!comp) {
      comp = app.project.items.addComp("__aemcp_tpl_probe", 64, 64, 1, 1, 24);
      tempComp = true;
    }
    var rqi = app.project.renderQueue.items.add(comp);
    var rs = [];
    var om = [];
    for (var r = 0; r < rqi.templates.length; r++) {
      if (!a.includeHidden && rqi.templates[r].indexOf("_HIDDEN") === 0) continue;
      rs.push(rqi.templates[r]);
    }
    var om0 = rqi.outputModule(1);
    for (var o = 0; o < om0.templates.length; o++) {
      if (!a.includeHidden && om0.templates[o].indexOf("_HIDDEN") === 0) continue;
      om.push(om0.templates[o]);
    }
    rqi.remove();
    if (tempComp) comp.remove();
    return { renderSettingsTemplates: rs, outputModuleTemplates: om };
  };

  H.ae_get_profiling_data = function (a) {
    var comp = AEMCP.getComp(a);
    var layers = [];
    for (var i = 1; i <= comp.numLayers; i++) {
      var l = comp.layer(i);
      layers.push({ index: l.index, name: l.name, enabled: l.enabled, numEffects: l.property("ADBE Effect Parade") ? l.property("ADBE Effect Parade").numProperties : 0 });
    }
    return { compName: comp.name, compId: comp.id, numLayers: comp.numLayers, layers: layers };
  };

  H.ae_get_active_viewer = function () {
    var v = app.activeViewer;
    if (!v) return { active: false };
    var view = v.views && v.views.length ? v.views[v.activeViewIndex] : null;
    var opts = view ? view.options : null;
    return {
      active: true,
      type: AEMCP.enumName(ViewerType, v.type),
      activeViewIndex: v.activeViewIndex,
      maximized: v.maximized,
      options: opts ? {
        channels: AEMCP.enumName(ChannelType, opts.channels),
        exposure: opts.exposure,
        fastPreview: AEMCP.enumName(FastPreviewType, opts.fastPreview),
        zoom: opts.zoom,
        guidesVisibility: opts.guidesVisibility,
        guidesSnap: opts.guidesSnap,
        guidesLocked: opts.guidesLocked,
        rulers: opts.rulers,
        checkerboards: opts.checkerboards
      } : null
    };
  };

  H.ae_set_viewer_options = function (a) {
    var v = app.activeViewer;
    if (!v) throw new Error("No active viewer.");
    if (a.stopPlayback && typeof v.stopPlayback === "function") v.stopPlayback();
    var view = v.views[v.activeViewIndex];
    var opts = view.options;
    if (a.channels !== undefined) opts.channels = AEMCP.resolveEnum(ChannelType, a.channels, opts.channels);
    if (a.exposure !== undefined) opts.exposure = a.exposure;
    if (a.fastPreview !== undefined) opts.fastPreview = AEMCP.resolveEnum(FastPreviewType, a.fastPreview, opts.fastPreview);
    if (a.zoom !== undefined) opts.zoom = a.zoom;
    if (a.guidesVisibility !== undefined) opts.guidesVisibility = !!a.guidesVisibility;
    if (a.guidesSnap !== undefined) opts.guidesSnap = !!a.guidesSnap;
    if (a.guidesLocked !== undefined) opts.guidesLocked = !!a.guidesLocked;
    if (a.rulers !== undefined) opts.rulers = !!a.rulers;
    if (a.checkerboards !== undefined) opts.checkerboards = !!a.checkerboards;
    return { updated: true };
  };

  // ===================== DOMAIN 2: PROJECT & FOOTAGE =====================

  H.ae_project_new = function (a) {
    if (app.project && a.closeCurrentMode) {
      app.project.close(AEMCP.resolveEnum(CloseOptions, a.closeCurrentMode, CloseOptions.PROMPT_TO_SAVE_CHANGES));
    }
    app.newProject();
    return { created: true };
  };

  H.ae_project_open = function (a) {
    var f = new File(a.filePath);
    if (!f.exists) throw new Error("Project file does not exist: " + a.filePath);
    if (a.asTemplate) app.openTemplate(f);
    else if (a.fast && typeof app.openFast === "function") app.openFast(f);
    else app.open(f);
    return { opened: true, filePath: f.fsName, numItems: app.project.numItems };
  };

  H.ae_project_save = function (a) {
    if (a.incrementAndSave) {
      app.executeCommand(3088);
      return { saved: true, filePath: app.project.file ? app.project.file.fsName : null, incremented: true };
    }
    if (a.filePath) {
      var f = new File(a.filePath);
      app.project.save(f);
      return { saved: true, filePath: f.fsName };
    }
    app.project.save();
    return { saved: true, filePath: app.project.file ? app.project.file.fsName : null };
  };

  H.ae_project_close = function (a) {
    var opt = AEMCP.resolveEnum(CloseOptions, a.closeOptions, CloseOptions.PROMPT_TO_SAVE_CHANGES);
    app.project.close(opt);
    return { closed: true };
  };

  H.ae_project_get_info = function () {
    var p = app.project;
    return {
      filePath: p.file ? p.file.fsName : null,
      numItems: p.numItems,
      bitsPerChannel: p.bitsPerChannel,
      workingSpace: p.workingSpace,
      linearBlending: p.linearBlending,
      expressionEngine: p.expressionEngine,
      gpuAccelType: AEMCP.enumName(GpuAccelType, p.gpuAccelType),
      timeDisplayType: AEMCP.enumName(TimeDisplayType, p.timeDisplayType),
      framesCountType: AEMCP.enumName(FramesCountType, p.framesCountType),
      activeItemId: p.activeItem ? p.activeItem.id : null
    };
  };

  H.ae_project_set_settings = function (a) {
    return AEMCP.withUndo("project_set_settings", function () {
      var p = app.project;
      if (a.bitsPerChannel !== undefined) p.bitsPerChannel = a.bitsPerChannel;
      if (a.workingSpace !== undefined) p.workingSpace = a.workingSpace;
      if (a.linearBlending !== undefined) p.linearBlending = !!a.linearBlending;
      if (a.expressionEngine !== undefined) p.expressionEngine = a.expressionEngine;
      if (a.timeDisplayType !== undefined) p.timeDisplayType = AEMCP.resolveEnum(TimeDisplayType, a.timeDisplayType, p.timeDisplayType);
      if (a.framesCountType !== undefined) p.framesCountType = AEMCP.resolveEnum(FramesCountType, a.framesCountType, p.framesCountType);
      if (a.gpuAccelType !== undefined) p.gpuAccelType = AEMCP.resolveEnum(GpuAccelType, a.gpuAccelType, p.gpuAccelType);
      return { updated: true };
    });
  };

  H.ae_project_list_items = function (a) {
    var p = app.project;
    var q = a.query ? String(a.query).toLowerCase() : "";
    var tf = a.typeFilter || "all";
    var items = [];
    for (var i = 1; i <= p.numItems; i++) {
      var it = p.item(i);
      if (a.parentFolderId !== undefined && (!it.parentFolder || it.parentFolder.id !== a.parentFolderId)) continue;
      var kind = (it instanceof CompItem) ? "comp" : ((it instanceof FolderItem) ? "folder" : "footage");
      if (tf !== "all" && kind !== tf) continue;
      if (q && it.name.toLowerCase().indexOf(q) === -1) continue;
      if (a.missingOnly && !(it instanceof FootageItem && it.footageMissing)) continue;
      var rec = {
        id: it.id,
        name: it.name,
        typeName: it.typeName,
        kind: kind,
        parentFolderId: it.parentFolder ? it.parentFolder.id : null
      };
      if (it instanceof CompItem || it instanceof FootageItem) {
        rec.width = it.width;
        rec.height = it.height;
        rec.duration = it.duration;
        rec.frameRate = it.frameRate;
      }
      if (it instanceof FootageItem) {
        rec.footageMissing = it.footageMissing;
        rec.filePath = it.file ? it.file.fsName : null;
      }
      items.push(rec);
    }
    return { total: items.length, items: items };
  };

  H.ae_project_create_folder = function (a) {
    return AEMCP.withUndo("create_folder", function () {
      var f = app.project.items.addFolder(a.name);
      if (a.parentFolderId) {
        var pf = app.project.itemByID(a.parentFolderId);
        if (pf && pf instanceof FolderItem) f.parentFolder = pf;
      }
      return { id: f.id, name: f.name, parentFolderId: f.parentFolder ? f.parentFolder.id : null };
    });
  };

  H.ae_project_import_file = function (a) {
    return AEMCP.withUndo("import_file", function () {
      var f = new File(a.filePath);
      if (!f.exists) throw new Error("File not found: " + a.filePath);
      var io = new ImportOptions(f);
      if (a.importAs) {
        var iType = AEMCP.resolveEnum(ImportAsType, a.importAs, ImportAsType.FOOTAGE);
        if (io.canImportAs(iType)) io.importAs = iType;
      }
      if (a.sequence !== undefined) io.sequence = !!a.sequence;
      if (a.forceAlphabetical !== undefined) io.forceAlphabetical = !!a.forceAlphabetical;
      var it = app.project.importFile(io);
      if (a.parentFolderId) {
        var pf = app.project.itemByID(a.parentFolderId);
        if (pf && pf instanceof FolderItem) it.parentFolder = pf;
      }
      return {
        id: it.id,
        name: it.name,
        typeName: it.typeName,
        width: it.width || 0,
        height: it.height || 0,
        duration: it.duration || 0,
        frameRate: it.frameRate || 0
      };
    });
  };

  H.ae_project_import_placeholder = function (a) {
    return AEMCP.withUndo("import_placeholder", function () {
      var it = app.project.importPlaceholder(a.name, a.width, a.height, a.frameRate, a.duration);
      if (a.parentFolderId) {
        var pf = app.project.itemByID(a.parentFolderId);
        if (pf && pf instanceof FolderItem) it.parentFolder = pf;
      }
      return { id: it.id, name: it.name };
    });
  };

  H.ae_project_replace_footage = function (a) {
    return AEMCP.withUndo("replace_footage", function () {
      var it = app.project.itemByID(a.itemId);
      if (!it || !(it instanceof FootageItem)) throw new Error("FootageItem not found: " + a.itemId);
      if (a.mode === "file") it.replace(new File(a.filePath));
      else if (a.mode === "sequence") it.replaceWithSequence(new File(a.filePath), !!a.alphabetical);
      else if (a.mode === "solid") it.replaceWithSolid(AEMCP.normalizeColor(a.color || [0, 0, 0], false), a.name || it.name, a.width || it.width || 1920, a.height || it.height || 1080, a.pixelAspect || 1);
      else if (a.mode === "placeholder") it.replaceWithPlaceholder(a.name || it.name, a.width || 1920, a.height || 1080, a.frameRate || 30, a.duration || 10);
      else throw new Error("Unknown replace mode: " + a.mode);
      return { itemId: it.id, replaced: true };
    });
  };

  H.ae_project_reload_footage = function (a) {
    var it = app.project.itemByID(a.itemId);
    if (!it || !(it instanceof FootageItem)) throw new Error("FootageItem not found: " + a.itemId);
    it.reload();
    return { itemId: it.id, reloaded: true };
  };

  H.ae_project_set_footage_interpretation = function (a) {
    return AEMCP.withUndo("set_footage_interpretation", function () {
      var it = app.project.itemByID(a.itemId);
      if (!it || !(it instanceof FootageItem)) throw new Error("FootageItem not found: " + a.itemId);
      var src = it.mainSource;
      if (a.alphaMode !== undefined) src.alphaMode = AEMCP.resolveEnum(AlphaMode, a.alphaMode, src.alphaMode);
      if (a.premulColor !== undefined) src.premulColor = AEMCP.normalizeColor(a.premulColor, false);
      if (a.invertAlpha !== undefined) src.invertAlpha = !!a.invertAlpha;
      if (a.conformFrameRate !== undefined) src.conformFrameRate = a.conformFrameRate;
      if (a.fieldSeparationType !== undefined) src.fieldSeparationType = AEMCP.resolveEnum(FieldSeparationType, a.fieldSeparationType, src.fieldSeparationType);
      if (a.loop !== undefined) src.loop = a.loop;
      if (a.pixelAspect !== undefined) it.pixelAspect = a.pixelAspect;
      return { itemId: it.id, updated: true };
    });
  };

  H.ae_project_cleanup = function (a) {
    return AEMCP.withUndo("project_cleanup", function () {
      var count = 0;
      if (a.action === "consolidate") count = app.project.consolidateFootage();
      else if (a.action === "remove_unused") count = app.project.removeUnusedFootage();
      else if (a.action === "reduce_to_items") {
        var keep = [];
        for (var i = 0; i < (a.keepItemIds || []).length; i++) {
          var it = app.project.itemByID(a.keepItemIds[i]);
          if (it) keep.push(it);
        }
        count = app.project.reduceProject(keep);
      } else throw new Error("Unknown cleanup action: " + a.action);
      return { action: a.action, removedCount: count };
    });
  };

  H.ae_project_delete_or_xmp = function (a) {
    if (a.action === "get_xmp") return { xmpPacket: app.project.xmpPacket };
    return AEMCP.withUndo("project_delete_or_xmp", function () {
      if (a.action === "set_xmp") {
        app.project.xmpPacket = String(a.xmpPacket || "");
        return { updated: true };
      }
      if (a.action === "delete_item") {
        var it = app.project.itemByID(a.itemId);
        if (!it) throw new Error("Item not found: " + a.itemId);
        it.remove();
        return { deleted: true, itemId: a.itemId };
      }
      throw new Error("Unknown action: " + a.action);
    });
  };

  // ===================== DOMAIN 3: COMPOSITION & TIMELINE =====================

  H.ae_comp_create = function (a) {
    return AEMCP.withUndo("comp_create", function () {
      var comp = app.project.items.addComp(
        a.name || "Comp 1",
        a.width || 1920,
        a.height || 1080,
        a.pixelAspect || 1,
        a.duration || 10,
        a.frameRate || 30
      );
      if (a.bgColor) comp.bgColor = AEMCP.normalizeColor(a.bgColor, false);
      if (a.parentFolderId) {
        var pf = app.project.itemByID(a.parentFolderId);
        if (pf && pf instanceof FolderItem) comp.parentFolder = pf;
      }
      if (a.openInViewer !== false) {
        try { comp.openInViewer(); } catch (e) {}
      }
      return { id: comp.id, name: comp.name, width: comp.width, height: comp.height, duration: comp.duration, frameRate: comp.frameRate };
    });
  };

  H.ae_comp_get_details = function (a) {
    var c = AEMCP.getComp(a);
    var res = {
      id: c.id,
      name: c.name,
      width: c.width,
      height: c.height,
      pixelAspect: c.pixelAspect,
      duration: c.duration,
      frameRate: c.frameRate,
      time: c.time,
      workAreaStart: c.workAreaStart,
      workAreaDuration: c.workAreaDuration,
      bgColor: c.bgColor,
      renderer: c.renderer,
      renderers: c.renderers,
      numLayers: c.numLayers
    };
    if (a.includeLayers) {
      res.layers = H.ae_layer_list({ compId: c.id }).layers;
    }
    return res;
  };

  H.ae_comp_update_settings = function (a) {
    return AEMCP.withUndo("comp_update_settings", function () {
      var c = AEMCP.getComp(a);
      if (a.name !== undefined) c.name = a.name;
      if (a.width !== undefined) c.width = a.width;
      if (a.height !== undefined) c.height = a.height;
      if (a.pixelAspect !== undefined) c.pixelAspect = a.pixelAspect;
      if (a.duration !== undefined) c.duration = a.duration;
      if (a.frameRate !== undefined) c.frameRate = a.frameRate;
      if (a.bgColor !== undefined) c.bgColor = AEMCP.normalizeColor(a.bgColor, false);
      if (a.motionBlur !== undefined) c.motionBlur = !!a.motionBlur;
      if (a.shutterAngle !== undefined) c.shutterAngle = a.shutterAngle;
      if (a.shutterPhase !== undefined) c.shutterPhase = a.shutterPhase;
      if (a.hideShyLayers !== undefined) c.hideShyLayers = !!a.hideShyLayers;
      if (a.frameBlending !== undefined) c.frameBlending = !!a.frameBlending;
      return { id: c.id, updated: true };
    });
  };

  H.ae_comp_duplicate = function (a) {
    return AEMCP.withUndo("comp_duplicate", function () {
      var c = AEMCP.getComp(a);
      var dup = c.duplicate();
      if (a.newName) dup.name = a.newName;
      return { id: dup.id, name: dup.name };
    });
  };

  H.ae_comp_open_in_viewer = function (a) {
    var c = AEMCP.getComp(a);
    c.openInViewer();
    return { opened: true, compId: c.id };
  };

  H.ae_comp_set_time = function (a) {
    var c = AEMCP.getComp(a);
    var t = (a.timeSeconds !== undefined) ? a.timeSeconds : ((a.frame || 0) / c.frameRate);
    c.time = t;
    return { compId: c.id, timeSeconds: c.time, frame: Math.round(c.time * c.frameRate) };
  };

  H.ae_comp_set_work_area = function (a) {
    return AEMCP.withUndo("comp_set_work_area", function () {
      var c = AEMCP.getComp(a);
      c.workAreaStart = a.startSeconds;
      c.workAreaDuration = a.durationSeconds;
      return { compId: c.id, workAreaStart: c.workAreaStart, workAreaDuration: c.workAreaDuration };
    });
  };

  H.ae_comp_manage_guides = function (a) {
    var c = AEMCP.getComp(a);
    if (a.action === "list") return { guides: c.guides || [] };
    return AEMCP.withUndo("comp_manage_guides", function () {
      if (a.action === "add") c.addGuide(a.orientationType, a.position);
      else if (a.action === "set") c.setGuide(a.position, a.guideIndex);
      else if (a.action === "remove") c.removeGuide(a.guideIndex);
      else throw new Error("Unknown guide action: " + a.action);
      return { guides: c.guides || [] };
    });
  };

  H.ae_comp_manage_markers = function (a) {
    var c = AEMCP.getComp(a);
    var mp = c.markerProperty;
    if (a.action === "list") {
      var arr = [];
      for (var i = 1; i <= mp.numKeys; i++) {
        var mv = mp.keyValue(i);
        arr.push({ index: i, time: mp.keyTime(i), comment: mv.comment, duration: mv.duration, chapter: mv.chapter, cuePointName: mv.cuePointName, protectedRegion: mv.protectedRegion });
      }
      return { markers: arr };
    }
    return AEMCP.withUndo("comp_manage_markers", function () {
      if (a.action === "add") {
        var m = new MarkerValue(a.comment || "");
        if (a.duration !== undefined) m.duration = a.duration;
        if (a.chapter !== undefined) m.chapter = a.chapter;
        if (a.cuePointName !== undefined) m.cuePointName = a.cuePointName;
        if (a.protectedRegion !== undefined) m.protectedRegion = !!a.protectedRegion;
        mp.setValueAtTime(a.timeSeconds || 0, m);
      } else if (a.action === "remove") {
        mp.removeKey(a.markerIndex);
      } else throw new Error("Unknown marker action: " + a.action);
      return { numMarkers: mp.numKeys };
    });
  };

  H.ae_comp_save_frame_png = function (a) {
    var c = AEMCP.getComp(a);
    var t = a.timeSeconds || 0;
    var f = new File(a.outputPath);
    if (f.exists) { try { f.remove(); } catch (eRm) {} }
    c.time = t;
    if (a.draft && typeof c.saveDraftFrameToPng === "function") c.saveDraftFrameToPng(t, f);
    else c.saveFrameToPng(t, f);
    var waitMs = a.maxWaitMs || 15000;
    var waited = 0;
    var lastLen = -1;
    var stableCount = 0;
    while (waited < waitMs) {
      $.sleep(100);
      waited += 100;
      var chkF = new File(a.outputPath);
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
    var finalF = new File(a.outputPath);
    return {
      outputPath: finalF.fsName,
      width: c.width,
      height: c.height,
      timeSeconds: t,
      exists: finalF.exists,
      bytes: finalF.exists ? finalF.length : 0
    };
  };

  H.ae_comp_renderer_and_mogrt = function (a) {
    return AEMCP.withUndo("comp_renderer_mogrt", function () {
      var c = AEMCP.getComp(a);
      if (a.action === "set_renderer") {
        c.renderer = a.renderer;
        return { renderer: c.renderer };
      }
      if (a.action === "open_essential_graphics") {
        c.openInEssentialGraphics();
        return { opened: true };
      }
      if (a.action === "export_mogrt") {
        if (a.templateName) c.motionGraphicsTemplateName = a.templateName;
        var ok = c.exportAsMotionGraphicsTemplate(!!a.overwrite, a.mogrtPath);
        return { exported: ok, mogrtPath: a.mogrtPath };
      }
      throw new Error("Unknown action: " + a.action);
    });
  };

  // ===================== DOMAIN 4: LAYERS & SELECTION =====================

  function layerTypeName(l) {
    if (l instanceof TextLayer) return "TextLayer";
    if (l instanceof ShapeLayer) return "ShapeLayer";
    if (l instanceof CameraLayer) return "CameraLayer";
    if (l instanceof LightLayer) return "LightLayer";
    if (l instanceof AVLayer) return l.nullLayer ? "NullLayer" : (l.adjustmentLayer ? "AdjustmentLayer" : "AVLayer");
    return "Layer";
  }

  function buildPropertyPathAndLayer(prop) {
    var path = [];
    var depth = 0;
    var ownerLayer = null;
    try {
      depth = prop.propertyDepth || 0;
      if (depth >= 1) {
        ownerLayer = prop.propertyGroup(depth);
        for (var d = depth - 1; d >= 1; d--) {
          var grp = prop.propertyGroup(d);
          if (grp) path.push(grp.matchName || grp.name);
        }
      }
      path.push(prop.matchName || prop.name);
    } catch (ePath) {}
    return { layer: ownerLayer, propertyPath: path };
  }

  H.ae_selection_get = function (a) {
    var proj = app.project;
    if (!proj) throw new Error("No active After Effects project.");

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

    var selectedProj = [];
    try {
      var pSel = proj.selection || [];
      for (var pi = 0; pi < pSel.length; pi++) {
        var pit = pSel[pi];
        if (!pit) continue;
        selectedProj.push({
          id: pit.id,
          name: pit.name,
          typeName: pit.typeName,
          kind: (pit instanceof CompItem) ? "comp" : ((pit instanceof FolderItem) ? "folder" : "footage")
        });
      }
    } catch (ePs) {}

    var c = null;
    if (a && (a.compId !== undefined || a.compName)) {
      c = AEMCP.getComp(a);
    } else if (proj.activeItem && (proj.activeItem instanceof CompItem)) {
      c = proj.activeItem;
    }

    if (!c) {
      return {
        activeItem: activeItemSummary,
        selectedProjectItems: selectedProj,
        activeComp: null,
        selectedLayerCount: 0,
        selectedLayers: [],
        selectedProperties: []
      };
    }

    var selPropsRaw = [];
    try { selPropsRaw = c.selectedProperties || []; } catch (eSp) { selPropsRaw = []; }
    var propsByLayerId = {};
    var selectedPropsOut = [];
    for (var spIdx = 0; spIdx < selPropsRaw.length; spIdx++) {
      var sp = selPropsRaw[spIdx];
      if (!sp) continue;
      var info = buildPropertyPathAndLayer(sp);
      var own = info.layer;
      var propEntry = {
        layerId: own ? own.id : null,
        layerName: own ? own.name : null,
        layerIndex: own ? own.index : null,
        name: sp.name,
        matchName: sp.matchName,
        propertyPath: info.propertyPath,
        propertyType: AEMCP.enumName(PropertyType, sp.propertyType)
      };
      if (sp.propertyType === PropertyType.PROPERTY) {
        propEntry.propertyValueType = AEMCP.enumName(PropertyValueType, sp.propertyValueType);
        propEntry.numKeys = sp.numKeys;
        propEntry.canSetExpression = !!sp.canSetExpression;
        if (sp.canSetExpression) {
          propEntry.expressionEnabled = !!sp.expressionEnabled;
          if (sp.expression) propEntry.expression = sp.expression;
          if (sp.expressionError) propEntry.expressionError = sp.expressionError;
        }
        if (sp.propertyValueType !== PropertyValueType.NO_VALUE && sp.propertyValueType !== PropertyValueType.CUSTOM_VALUE) {
          try { propEntry.value = AEMCP.serializePropValue(sp.value); } catch (eV) {}
        }
      }
      selectedPropsOut.push(propEntry);
      if (own) {
        var lidKey = String(own.id);
        if (!propsByLayerId[lidKey]) propsByLayerId[lidKey] = [];
        propsByLayerId[lidKey].push(propEntry);
      }
    }

    var selectedLayersOut = [];
    for (var li = 1; li <= c.numLayers; li++) {
      var l = c.layer(li);
      if (!l.selected) continue;
      var rec = {
        id: l.id,
        index: l.index,
        name: l.name,
        type: layerTypeName(l),
        enabled: l.enabled,
        locked: !!l.locked,
        solo: l.solo,
        shy: l.shy,
        inPoint: l.inPoint,
        outPoint: l.outPoint,
        parentId: l.parent ? l.parent.id : null,
        threeDLayer: l.threeDLayer || false,
        selectedProperties: propsByLayerId[String(l.id)] || []
      };
      try {
        var tr = l.property("ADBE Transform Group");
        if (tr) {
          var pPr = tr.property("ADBE Position");
          var sPr = tr.property("ADBE Scale");
          var oPr = tr.property("ADBE Opacity");
          rec.transform = {
            position: pPr ? pPr.value : null,
            scale: sPr ? sPr.value : null,
            opacity: oPr ? oPr.value : null
          };
        }
      } catch (eTr) {}
      if (l instanceof TextLayer) {
        try {
          var td = l.property("ADBE Text Properties").property("ADBE Text Document").value;
          rec.textPreview = String(td.text || "").substring(0, 80);
          rec.font = td.font;
          rec.fontSize = td.fontSize;
        } catch (eTxt) {}
      }
      selectedLayersOut.push(rec);
    }

    return {
      activeItem: activeItemSummary,
      selectedProjectItems: selectedProj,
      activeComp: {
        id: c.id,
        name: c.name,
        width: c.width,
        height: c.height,
        frameRate: c.frameRate,
        duration: Math.round(c.duration * 1000) / 1000,
        time: Math.round(c.time * 1000) / 1000,
        numLayers: c.numLayers
      },
      selectedLayerCount: selectedLayersOut.length,
      selectedLayers: selectedLayersOut,
      selectedProperties: selectedPropsOut
    };
  };

  H.ae_layer_list = function (a) {
    var c = AEMCP.getComp(a);
    var list = [];
    for (var i = 1; i <= c.numLayers; i++) {
      var l = c.layer(i);
      if (a.selectedOnly && !l.selected) continue;
      var efGrp = l.property("ADBE Effect Parade");
      var type = layerTypeName(l);
      list.push({
        index: l.index,
        id: l.id,
        name: l.name,
        type: type,
        enabled: l.enabled,
        selected: !!l.selected,
        solo: l.solo,
        shy: l.shy,
        locked: l.locked,
        inPoint: l.inPoint,
        outPoint: l.outPoint,
        startTime: l.startTime,
        parentId: l.parent ? l.parent.id : null,
        parentIndex: l.parent ? l.parent.index : null,
        threeDLayer: l.threeDLayer || false,
        blendingMode: l.blendingMode ? AEMCP.enumName(BlendingMode, l.blendingMode) : null,
        trackMatteType: l.trackMatteType ? AEMCP.enumName(TrackMatteType, l.trackMatteType) : null,
        numEffects: efGrp ? efGrp.numProperties : 0
      });
    }
    return { compId: c.id, layers: list };
  };

  H.ae_layer_add_av = function (a) {
    return AEMCP.withUndo("layer_add_av", function () {
      var c = AEMCP.getComp(a);
      var it = app.project.itemByID(a.itemId);
      if (!it) throw new Error("Item not found: " + a.itemId);
      var l = (a.duration !== undefined) ? c.layers.add(it, a.duration) : c.layers.add(it);
      if (a.startTime !== undefined) l.startTime = a.startTime;
      return { index: l.index, id: l.id, name: l.name };
    });
  };

  H.ae_layer_add_solid = function (a) {
    return AEMCP.withUndo("layer_add_solid", function () {
      var c = AEMCP.getComp(a);
      var l = c.layers.addSolid(
        AEMCP.normalizeColor(a.color || [0, 0, 0], false),
        a.name || "Solid",
        a.width || c.width,
        a.height || c.height,
        a.pixelAspect || c.pixelAspect,
        a.duration !== undefined ? a.duration : c.duration
      );
      if (a.adjustmentLayer) l.adjustmentLayer = true;
      return { index: l.index, id: l.id, name: l.name };
    });
  };

  H.ae_layer_add_null = function (a) {
    return AEMCP.withUndo("layer_add_null", function () {
      var c = AEMCP.getComp(a);
      var l = c.layers.addNull(a.duration !== undefined ? a.duration : c.duration);
      if (a.name) l.name = a.name;
      if (a.threeDLayer) l.threeDLayer = true;
      return { index: l.index, id: l.id, name: l.name };
    });
  };

  H.ae_layer_add_text = function (a) {
    return AEMCP.withUndo("layer_add_text", function () {
      var c = AEMCP.getComp(a);
      var l = a.boxSize ? c.layers.addBoxText(a.boxSize, a.text || "") : c.layers.addText(a.text || "");
      if (a.name) l.name = a.name;
      var fontWarning = null;
      var appliedFont = null;
      if (a.fontSize || a.font || a.fillColor || a.justification || a.resetCharacter !== false) {
        var sp = l.property("ADBE Text Properties").property("ADBE Text Document");
        var td = sp.value;
        if (a.resetCharacter !== false) {
          td.baselineShift = 0;
          td.fauxBold = false;
          td.fauxItalic = false;
        }
        if (a.fontSize) td.fontSize = a.fontSize;
        if (a.font) fontWarning = AEMCP.applyFontSafely(td, a.font);
        if (a.fillColor) { td.applyFill = true; td.fillColor = AEMCP.normalizeColor(a.fillColor, false); }
        if (a.justification) td.justification = AEMCP.resolveEnum(ParagraphJustification, a.justification, td.justification);
        appliedFont = td.font;
        sp.setValue(td);
      }
      var res = { index: l.index, id: l.id, name: l.name };
      if (appliedFont) res.font = appliedFont;
      if (fontWarning) res.fontWarning = fontWarning;
      return res;
    });
  };

  H.ae_layer_add_shape = function (a) {
    return AEMCP.withUndo("layer_add_shape", function () {
      var c = AEMCP.getComp(a);
      var l = c.layers.addShape();
      if (a.name) l.name = a.name;
      return { index: l.index, id: l.id, name: l.name };
    });
  };

  H.ae_layer_add_camera = function (a) {
    return AEMCP.withUndo("layer_add_camera", function () {
      var c = AEMCP.getComp(a);
      var l = c.layers.addCamera(a.name || "Camera 1", a.centerPoint || [c.width / 2, c.height / 2]);
      if (a.zoom !== undefined) {
        try { l.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(a.zoom); } catch (e) {}
      }
      return { index: l.index, id: l.id, name: l.name };
    });
  };

  H.ae_layer_add_light = function (a) {
    return AEMCP.withUndo("layer_add_light", function () {
      var c = AEMCP.getComp(a);
      var l = c.layers.addLight(a.name || "Light 1", a.centerPoint || [c.width / 2, c.height / 2]);
      if (a.lightType) l.lightType = AEMCP.resolveEnum(LightType, a.lightType, l.lightType);
      var lo = l.property("ADBE Light Options Group");
      if (lo && a.intensity !== undefined) lo.property("ADBE Light Intensity").setValue(a.intensity);
      if (lo && a.color !== undefined) lo.property("ADBE Light Color").setValue(AEMCP.normalizeColor(a.color, false));
      return { index: l.index, id: l.id, name: l.name };
    });
  };

  H.ae_layer_add_3d_model = function (a) {
    return AEMCP.withUndo("layer_add_3d_model", function () {
      var c = AEMCP.getComp(a);
      var it = app.project.itemByID(a.modelItemId);
      if (!it) throw new Error("3D model item not found: " + a.modelItemId);
      var l = c.layers.add(it);
      if (a.name) l.name = a.name;
      return { index: l.index, id: l.id, name: l.name, isThreeDModelLayer: true };
    });
  };

  H.ae_layer_update_switches = function (a) {
    return AEMCP.withUndo("layer_update_switches", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var p = a.patch || {};
      var updated = [];
      var simple = ["name", "inPoint", "outPoint", "startTime", "stretch", "enabled", "solo", "shy", "locked", "label", "comment", "threeDLayer", "adjustmentLayer", "guideLayer", "environmentLayer", "motionBlur", "collapseTransformation", "audioEnabled", "timeRemapEnabled"];
      for (var i = 0; i < simple.length; i++) {
        var k = simple[i];
        if (p[k] !== undefined) { l[k] = p[k]; updated.push(k); }
      }
      if (p.blendingMode !== undefined) { l.blendingMode = AEMCP.resolveEnum(BlendingMode, p.blendingMode, l.blendingMode); updated.push("blendingMode"); }
      if (p.quality !== undefined) { l.quality = AEMCP.resolveEnum(LayerQuality, p.quality, l.quality); updated.push("quality"); }
      if (p.samplingQuality !== undefined) { l.samplingQuality = AEMCP.resolveEnum(LayerSamplingQuality, p.samplingQuality, l.samplingQuality); updated.push("samplingQuality"); }
      if (p.frameBlendingType !== undefined) { l.frameBlendingType = AEMCP.resolveEnum(FrameBlendingType, p.frameBlendingType, l.frameBlendingType); updated.push("frameBlendingType"); }
      if (p.autoOrient !== undefined) { l.autoOrient = AEMCP.resolveEnum(AutoOrientType, p.autoOrient, l.autoOrient); updated.push("autoOrient"); }
      return { index: l.index, id: l.id, updatedFields: updated };
    });
  };

  H.ae_layer_set_transform = function (a) {
    return AEMCP.withUndo("layer_set_transform", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var tr = l.property("ADBE Transform Group");
      var map = [
        ["anchorPoint", "ADBE Anchor Point"],
        ["position", "ADBE Position"],
        ["scale", "ADBE Scale"],
        ["rotation", "ADBE Rotate Z"],
        ["orientation", "ADBE Orientation"],
        ["xRotation", "ADBE Rotate X"],
        ["yRotation", "ADBE Rotate Y"],
        ["zRotation", "ADBE Rotate Z"],
        ["opacity", "ADBE Opacity"]
      ];
      for (var i = 0; i < map.length; i++) {
        var k = map[i][0], mn = map[i][1];
        if (a[k] !== undefined) {
          var pr = tr.property(mn);
          if (pr) {
            if (a.timeSeconds !== undefined) pr.setValueAtTime(a.timeSeconds, a[k]);
            else pr.setValue(a[k]);
          }
        }
      }
      return { id: l.id, index: l.index, name: l.name, updated: true };
    });
  };

  H.ae_layer_set_parent_and_matte = function (a) {
    return AEMCP.withUndo("layer_set_parent_and_matte", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      if (a.parentLayerId !== undefined) {
        var pById = (a.parentLayerId === null) ? null : AEMCP.getLayer(c, null, a.parentLayerId);
        if (a.withJump && typeof l.setParentWithJump === "function") l.setParentWithJump(pById);
        else l.parent = pById;
      } else if (a.parentLayerIndex !== undefined) {
        var parentLayer = (a.parentLayerIndex === null) ? null : AEMCP.getLayer(c, a.parentLayerIndex);
        if (a.withJump && typeof l.setParentWithJump === "function") l.setParentWithJump(parentLayer);
        else l.parent = parentLayer;
      }
      if (a.trackMatteLayerId !== undefined) {
        if (a.trackMatteLayerId === null) {
          l.removeTrackMatte();
        } else {
          var mlById = AEMCP.getLayer(c, null, a.trackMatteLayerId);
          var mtById = AEMCP.resolveEnum(TrackMatteType, a.trackMatteType, TrackMatteType.ALPHA);
          l.setTrackMatte(mlById, mtById);
        }
      } else if (a.trackMatteLayerIndex !== undefined) {
        if (a.trackMatteLayerIndex === null) {
          l.removeTrackMatte();
        } else {
          var ml = AEMCP.getLayer(c, a.trackMatteLayerIndex);
          var mt = AEMCP.resolveEnum(TrackMatteType, a.trackMatteType, TrackMatteType.ALPHA);
          l.setTrackMatte(ml, mt);
        }
      }
      return {
        index: l.index,
        parentIndex: l.parent ? l.parent.index : null,
        trackMatteType: AEMCP.enumName(TrackMatteType, l.trackMatteType)
      };
    });
  };

  H.ae_layer_reorder_duplicate_copy = function (a) {
    return AEMCP.withUndo("layer_reorder_duplicate_copy", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      if (a.action === "move_top") { l.moveToBeginning(); return { newIndex: l.index }; }
      if (a.action === "move_bottom") { l.moveToEnd(); return { newIndex: l.index }; }
      if (a.action === "move_before") {
        var tb = (a.targetLayerId !== undefined && a.targetLayerId !== null) ? AEMCP.getLayer(c, null, a.targetLayerId) : AEMCP.getLayer(c, a.targetLayerIndex);
        l.moveBefore(tb);
        return { newIndex: l.index };
      }
      if (a.action === "move_after") {
        var ta = (a.targetLayerId !== undefined && a.targetLayerId !== null) ? AEMCP.getLayer(c, null, a.targetLayerId) : AEMCP.getLayer(c, a.targetLayerIndex);
        l.moveAfter(ta);
        return { newIndex: l.index };
      }
      if (a.action === "duplicate") { var d = l.duplicate(); return { newIndex: d.index, id: d.id }; }
      if (a.action === "copy_to_comp") { l.copyToComp(AEMCP.getComp({ compId: a.targetCompId })); return { copied: true }; }
      if (a.action === "replace_source") { l.replaceSource(app.project.itemByID(a.replacementItemId), !!a.fixExpressions); return { replaced: true }; }
      if (a.action === "delete") { l.remove(); return { deleted: true }; }
      throw new Error("Unknown action: " + a.action);
    });
  };

  H.ae_layer_precompose = function (a) {
    return AEMCP.withUndo("layer_precompose", function () {
      var c = AEMCP.getComp(a);
      var pre = c.layers.precompose(a.layerIndices, a.name || "Pre-comp 1", a.moveAllAttributes !== false);
      return { precompId: pre.id, precompName: pre.name };
    });
  };

  H.ae_layer_geometry_and_scene = function (a) {
    var c = AEMCP.getComp(a);
    var l = AEMCP.getLayer(c, a);
    if (a.action === "source_rect") {
      var r = l.sourceRectAtTime(a.timeSeconds || 0, !!a.extents);
      return { result: { top: r.top, left: r.left, width: r.width, height: r.height } };
    }
    if (a.action === "source_to_comp") return { result: l.sourcePointToComp(a.point) };
    if (a.action === "comp_to_source") return { result: l.compPointToSource(a.point) };
    if (a.action === "scene_edit_detection") {
      return AEMCP.withUndo("scene_edit_detection", function () {
        var dm = AEMCP.resolveEnum(SceneEditDetectionMode, a.detectionMode, SceneEditDetectionMode.MARKERS);
        var res = l.doSceneEditDetection(dm);
        return { result: res };
      });
    }
    if (a.action === "markers") {
      var mp = l.property("ADBE Marker");
      var mo = a.markerOp || { action: "list" };
      if (mo.action === "list") {
        var arr = [];
        for (var i = 1; i <= mp.numKeys; i++) arr.push({ index: i, time: mp.keyTime(i), comment: mp.keyValue(i).comment, duration: mp.keyValue(i).duration });
        return { result: arr };
      }
      return AEMCP.withUndo("layer_markers", function () {
        if (mo.action === "add") {
          var mv = new MarkerValue(mo.comment || "");
          if (mo.duration !== undefined) mv.duration = mo.duration;
          mp.setValueAtTime(mo.timeSeconds || 0, mv);
        } else if (mo.action === "remove") {
          mp.removeKey(mo.markerIndex);
        }
        return { result: { numMarkers: mp.numKeys } };
      });
    }
    throw new Error("Unknown action: " + a.action);
  };

  // ===================== DOMAIN 5: PROPERTIES & KEYFRAMES =====================

  H.ae_property_inspect_tree = function (a) {
    var c = AEMCP.getComp(a);
    var l = AEMCP.getLayer(c, a);
    var root = (a.propertyPath && a.propertyPath.length) ? AEMCP.resolveProperty(l, a.propertyPath) : l;
    var maxDepth = (a.maxDepth !== undefined) ? a.maxDepth : 3;
    return { tree: AEMCP.inspectPropertyNode(root, 0, maxDepth) };
  };

  H.ae_property_get_value = function (a) {
    var c = AEMCP.getComp(a);
    var l = AEMCP.getLayer(c, a);
    var pr = AEMCP.resolveProperty(l, a.propertyPath);
    var val = (a.timeSeconds !== undefined) ? pr.valueAtTime(a.timeSeconds, !!a.preExpression) : pr.value;
    var res = {
      compId: c.id,
      layerId: l.id,
      layerName: l.name,
      layerLocked: !!l.locked,
      value: AEMCP.serializePropValue(val),
      propertyValueType: AEMCP.enumName(PropertyValueType, pr.propertyValueType),
      numKeys: pr.numKeys,
      canSetExpression: !!pr.canSetExpression,
      expressionEnabled: pr.canSetExpression ? !!pr.expressionEnabled : false,
      expression: (pr.canSetExpression && pr.expression) ? pr.expression : "",
      expressionError: (pr.canSetExpression && pr.expressionError) ? pr.expressionError : ""
    };
    if (a.includeKeyframes !== false && pr.numKeys > 0) {
      res.keyframes = [];
      for (var k = 1; k <= pr.numKeys; k++) {
        res.keyframes.push({
          index: k,
          time: pr.keyTime(k),
          value: AEMCP.serializePropValue(pr.keyValue(k)),
          inType: AEMCP.enumName(KeyframeInterpolationType, pr.keyInInterpolationType(k)),
          outType: AEMCP.enumName(KeyframeInterpolationType, pr.keyOutInterpolationType(k))
        });
      }
    }
    return res;
  };

  H.ae_property_set_value = function (a) {
    return AEMCP.withUndo("property_set_value", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      if (a.timeSeconds !== undefined) pr.setValueAtTime(a.timeSeconds, a.value);
      else pr.setValue(a.value);
      return { set: true, numKeys: pr.numKeys };
    });
  };

  H.ae_property_set_keyframes_batch = function (a) {
    return AEMCP.withUndo("property_set_keyframes_batch", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      pr.setValuesAtTimes(a.times, a.values);
      return { numKeys: pr.numKeys };
    });
  };

  H.ae_property_remove_keyframes = function (a) {
    return AEMCP.withUndo("property_remove_keyframes", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      var removed = 0;
      if (a.removeAll) {
        while (pr.numKeys > 0) { pr.removeKey(pr.numKeys); removed++; }
      } else if (a.keyIndices && a.keyIndices.length) {
        var sorted = a.keyIndices.slice(0).sort(function (x, y) { return y - x; });
        for (var i = 0; i < sorted.length; i++) { pr.removeKey(sorted[i]); removed++; }
      }
      return { removedCount: removed, remainingKeys: pr.numKeys };
    });
  };

  H.ae_property_set_interpolation = function (a) {
    return AEMCP.withUndo("property_set_interpolation", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      var inT = AEMCP.resolveEnum(KeyframeInterpolationType, a.inType, KeyframeInterpolationType.BEZIER);
      var outT = AEMCP.resolveEnum(KeyframeInterpolationType, a.outType || a.inType, inT);
      pr.setInterpolationTypeAtKey(a.keyIndex, inT, outT);
      return { updated: true };
    });
  };

  H.ae_property_set_temporal_ease = function (a) {
    return AEMCP.withUndo("property_set_temporal_ease", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      var inArr = [], outArr = [];
      for (var i = 0; i < a.inEase.length; i++) inArr.push(new KeyframeEase(a.inEase[i].speed, a.inEase[i].influence));
      var oe = a.outEase || a.inEase;
      for (var j = 0; j < oe.length; j++) outArr.push(new KeyframeEase(oe[j].speed, oe[j].influence));
      pr.setTemporalEaseAtKey(a.keyIndex, inArr, outArr);
      if (a.continuous !== undefined) pr.setTemporalContinuousAtKey(a.keyIndex, !!a.continuous);
      if (a.autoBezier !== undefined) pr.setTemporalAutoBezierAtKey(a.keyIndex, !!a.autoBezier);
      return { updated: true };
    });
  };

  H.ae_property_set_spatial_tangents = function (a) {
    return AEMCP.withUndo("property_set_spatial_tangents", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      if (a.inTangent || a.outTangent) {
        pr.setSpatialTangentsAtKey(a.keyIndex, a.inTangent || [0, 0], a.outTangent || [0, 0]);
      }
      if (a.autoBezier !== undefined) pr.setSpatialAutoBezierAtKey(a.keyIndex, !!a.autoBezier);
      if (a.continuous !== undefined) pr.setSpatialContinuousAtKey(a.keyIndex, !!a.continuous);
      if (a.roving !== undefined) pr.setRovingAtKey(a.keyIndex, !!a.roving);
      return { updated: true };
    });
  };

  H.ae_property_separate_dimensions = function (a) {
    return AEMCP.withUndo("property_separate_dimensions", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      pr.dimensionsSeparated = !!a.separated;
      return { dimensionsSeparated: pr.dimensionsSeparated };
    });
  };

  H.ae_property_add_to_essential_graphics = function (a) {
    return AEMCP.withUndo("add_to_essential_graphics", function () {
      var c = AEMCP.getComp(a);
      var l = AEMCP.getLayer(c, a);
      var pr = AEMCP.resolveProperty(l, a.propertyPath);
      var added = pr.addToMotionGraphicsTemplateAs(c, a.controllerName || pr.name);
      return { added: added, controllerCount: c.motionGraphicsTemplateControllerCount };
    });
  };
})();
