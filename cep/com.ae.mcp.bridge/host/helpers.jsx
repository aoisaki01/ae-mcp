/* Pure ES3 Helpers for AE MCP ExtendScript Host (v3.0 — Self-Healing Errors, Color Normalizer, Font Safety, layerId) */
var AEMCP = AEMCP || {};
AEMCP.handlers = AEMCP.handlers || {};

AEMCP.resolveEnum = function (enumObj, val, fallback) {
  if (val === undefined || val === null) return fallback;
  if (typeof val === "number") return val;
  if (typeof val === "string" && enumObj && enumObj[val] !== undefined) {
    return enumObj[val];
  }
  return fallback;
};

AEMCP.enumName = function (enumObj, numVal) {
  if (!enumObj) return String(numVal);
  for (var k in enumObj) {
    if (enumObj.hasOwnProperty(k) && enumObj[k] === numVal) {
      return k;
    }
  }
  return String(numVal);
};

AEMCP.hexToRgb = function (hexStr) {
  if (Array.isArray(hexStr)) {
    var r = Number(hexStr[0] || 0), g = Number(hexStr[1] || 0), b = Number(hexStr[2] || 0);
    if (r > 1 || g > 1 || b > 1) return [r / 255, g / 255, b / 255];
    return [r, g, b];
  }
  var s = String(hexStr || "#16161a").replace("#", "");
  if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
  return [
    parseInt(s.substring(0, 2), 16) / 255,
    parseInt(s.substring(2, 4), 16) / 255,
    parseInt(s.substring(4, 6), 16) / 255
  ];
};

AEMCP.hexToRgba = function (hexStr, alpha) {
  if (Array.isArray(hexStr)) {
    var rgbArr = AEMCP.hexToRgb(hexStr);
    var aVal = hexStr.length >= 4 ? Number(hexStr[3]) : (alpha !== undefined ? alpha : 1);
    if (aVal > 1) aVal = aVal / 255;
    return [rgbArr[0], rgbArr[1], rgbArr[2], aVal];
  }
  var rgb = AEMCP.hexToRgb(hexStr);
  return [rgb[0], rgb[1], rgb[2], alpha !== undefined ? alpha : 1];
};

AEMCP.normalizeColor = function (val, withAlpha) {
  if (val === undefined || val === null) return withAlpha ? [0, 0, 0, 1] : [0, 0, 0];
  return withAlpha ? AEMCP.hexToRgba(val) : AEMCP.hexToRgb(val);
};

// Cached normalized PostScript font lookup for Windows/AE font auto-correction & hints
AEMCP._fontCache = null;
AEMCP._ensureFontCache = function () {
  if (AEMCP._fontCache !== null) return AEMCP._fontCache;
  var list = [];
  var byExact = {};
  var byNorm = {};
  try {
    if (app.fonts && app.fonts.allFonts) {
      var groups = app.fonts.allFonts;
      for (var i = 0; i < groups.length; i++) {
        var grp = groups[i];
        for (var j = 0; j < grp.length; j++) {
          var ps = String(grp[j].postScriptName || "");
          if (!ps) continue;
          var norm = ps.toLowerCase().replace(/[^a-z0-9]/g, "");
          list.push({ ps: ps, norm: norm, family: String(grp[j].familyName || "") });
          byExact[ps] = true;
          if (!byNorm[norm]) byNorm[norm] = ps;
        }
      }
    }
  } catch (e) {}
  AEMCP._fontCache = { list: list, byExact: byExact, byNorm: byNorm };
  return AEMCP._fontCache;
};

AEMCP.applyFontSafely = function (textDoc, requestedFont) {
  if (!requestedFont) return null;
  var req = String(requestedFont);
  var cache = AEMCP._ensureFontCache();

  // Exact match against installed PostScript fonts (AE does NOT reject invalid names until sp.setValue!)
  if (cache.byExact[req]) {
    textDoc.font = req;
    return null;
  }

  var reqNorm = req.toLowerCase().replace(/[^a-z0-9]/g, "");

  // 1) Normalized alphanumeric match (e.g. "SegoeUI-Black" -> "SegoeUIBlack")
  if (cache.byNorm[reqNorm]) {
    var fixed = cache.byNorm[reqNorm];
    textDoc.font = fixed;
    return {
      autoCorrected: true,
      requested: req,
      applied: fixed,
      message: "Auto-corrected font '" + req + "' to installed PostScript name '" + fixed + "'."
    };
  }

  // 2) Prefix / substring suggestions
  textDoc.font = req;
  var suggestions = [];
  var prefix = reqNorm.substring(0, Math.min(6, reqNorm.length));
  for (var i = 0; i < cache.list.length && suggestions.length < 6; i++) {
    var item = cache.list[i];
    if (prefix && (item.norm.indexOf(prefix) !== -1 || reqNorm.indexOf(item.norm) !== -1)) {
      suggestions.push(item.ps);
    }
  }
  return {
    fallbackDetected: true,
    requested: req,
    actual: textDoc.font,
    suggestions: suggestions,
    message: "Font '" + req + "' not found in installed PostScript fonts."
      + (suggestions.length ? " Closest installed PostScript fonts: " + suggestions.join(", ") : "")
  };
};

AEMCP._listCompsSummary = function () {
  var arr = [];
  if (!app.project) return arr;
  for (var i = 1; i <= app.project.numItems && arr.length < 30; i++) {
    var it = app.project.item(i);
    if (it instanceof CompItem) arr.push(it.id + ":" + it.name);
  }
  return arr;
};

AEMCP._listLayersSummary = function (comp) {
  var arr = [];
  if (!comp) return arr;
  for (var i = 1; i <= comp.numLayers && arr.length < 40; i++) {
    var l = comp.layer(i);
    arr.push("#" + l.index + "(id=" + l.id + "):" + l.name);
  }
  return arr;
};

AEMCP.getComp = function (args) {
  var proj = app.project;
  if (!proj) throw new Error("No active After Effects project.");
  if (args && args.compId !== undefined && args.compId !== null) {
    var byId = proj.itemByID(args.compId);
    if (byId && (byId instanceof CompItem)) return byId;
    throw new Error("CompItem not found for compId=" + args.compId + ". Available comps: [" + AEMCP._listCompsSummary().join(", ") + "]");
  }
  if (args && args.compName) {
    for (var i = 1; i <= proj.numItems; i++) {
      var it = proj.item(i);
      if ((it instanceof CompItem) && it.name === args.compName) return it;
    }
    throw new Error("CompItem not found for compName='" + args.compName + "'. Available comps: [" + AEMCP._listCompsSummary().join(", ") + "]");
  }
  if (proj.activeItem && (proj.activeItem instanceof CompItem)) {
    return proj.activeItem;
  }
  throw new Error("No active CompItem and no compId/compName provided. Available comps: [" + AEMCP._listCompsSummary().join(", ") + "]");
};

// Supports permanent layerId, layerName, OR 1-based layerIndex with self-healing error hints!
AEMCP.getLayer = function (comp, layerIndexOrArgs, maybeLayerId) {
  var layerId = maybeLayerId;
  var layerIndex = layerIndexOrArgs;
  var layerName = null;
  if (layerIndexOrArgs && typeof layerIndexOrArgs === "object") {
    layerId = layerIndexOrArgs.layerId;
    layerIndex = layerIndexOrArgs.layerIndex;
    layerName = layerIndexOrArgs.layerName;
  }
  if (layerId !== undefined && layerId !== null) {
    for (var i = 1; i <= comp.numLayers; i++) {
      if (comp.layer(i).id === layerId) return comp.layer(i);
    }
    throw new Error("Layer not found for layerId=" + layerId + " in '" + comp.name + "'. Available layers: [" + AEMCP._listLayersSummary(comp).join(", ") + "]");
  }
  if (layerName) {
    var matches = [];
    var matchedLayer = null;
    for (var li = 1; li <= comp.numLayers; li++) {
      var cand = comp.layer(li);
      if (cand.name === layerName) {
        matches.push("#" + cand.index + "(id=" + cand.id + ")");
        if (!matchedLayer) matchedLayer = cand;
      }
    }
    if (matches.length === 1 && matchedLayer) return matchedLayer;
    if (matches.length > 1) {
      throw new Error(
        "Ambiguous layerName '" + layerName + "' in '" + comp.name + "': found " + matches.length +
        " layers [" + matches.join(", ") + "]. Pass permanent layerId to target one explicitly."
      );
    }
    throw new Error("Layer not found for layerName='" + layerName + "' in '" + comp.name + "'. Available layers: [" + AEMCP._listLayersSummary(comp).join(", ") + "]");
  }
  if (layerIndex === undefined || layerIndex === null || layerIndex < 1 || layerIndex > comp.numLayers) {
    throw new Error("layerIndex out of range: " + layerIndex + " (numLayers=" + comp.numLayers + ") in '" + comp.name + "'. Tip: pass permanent layerId. Available layers: [" + AEMCP._listLayersSummary(comp).join(", ") + "]");
  }
  return comp.layer(layerIndex);
};

AEMCP.resolveProperty = function (layer, propPath) {
  if (!propPath || !propPath.length) {
    throw new Error("propertyPath must be a non-empty array.");
  }
  var cur = layer;
  for (var i = 0; i < propPath.length; i++) {
    var seg = propPath[i];
    if (!cur || typeof cur.property !== "function") {
      throw new Error("Cannot traverse property segment '" + seg + "' at index " + i);
    }
    var next = cur.property(seg);
    if (!next) {
      var children = [];
      try {
        if (cur.numProperties !== undefined) {
          for (var c = 1; c <= cur.numProperties && children.length < 35; c++) {
            var ch = cur.property(c);
            children.push(ch.name + " (" + ch.matchName + ")");
          }
        }
      } catch (eChild) {}
      throw new Error(
        "Property not found at segment '" + seg + "' (index " + i + ") on '" + cur.name + "'." +
        (children.length ? " Valid child properties: [" + children.join(", ") + "]" : "")
      );
    }
    cur = next;
  }
  return cur;
};

AEMCP.serializePropValue = function (val) {
  if (val === undefined || val === null) return null;
  if (typeof val === "number" || typeof val === "string" || typeof val === "boolean") return val;
  if (Array.isArray(val)) return val;
  if (val instanceof Shape) {
    return {
      __type: "Shape",
      vertices: val.vertices,
      inTangents: val.inTangents,
      outTangents: val.outTangents,
      closed: val.closed
    };
  }
  if (val instanceof TextDocument) {
    return { __type: "TextDocument", text: val.text, font: val.font, fontSize: val.fontSize };
  }
  if (val instanceof MarkerValue) {
    return {
      __type: "MarkerValue",
      comment: val.comment,
      duration: val.duration,
      chapter: val.chapter,
      cuePointName: val.cuePointName,
      protectedRegion: val.protectedRegion
    };
  }
  return String(val);
};

AEMCP.inspectPropertyNode = function (prop, depth, maxDepth) {
  var node = {
    name: prop.name,
    matchName: prop.matchName,
    propertyIndex: prop.propertyIndex,
    propertyType: AEMCP.enumName(PropertyType, prop.propertyType),
    enabled: prop.enabled,
    isModified: prop.isModified
  };
  if (prop.propertyType === PropertyType.PROPERTY) {
    node.propertyValueType = AEMCP.enumName(PropertyValueType, prop.propertyValueType);
    node.numKeys = prop.numKeys;
    node.canSetExpression = prop.canSetExpression;
    if (prop.canSetExpression) {
      node.expressionEnabled = prop.expressionEnabled;
      if (prop.expression) node.expression = prop.expression;
      if (prop.expressionError) node.expressionError = prop.expressionError;
    }
    if (prop.propertyValueType !== PropertyValueType.NO_VALUE && prop.propertyValueType !== PropertyValueType.CUSTOM_VALUE) {
      try { node.value = AEMCP.serializePropValue(prop.value); } catch (e) { node.value = null; }
    }
  } else if (depth < maxDepth && prop.numProperties > 0) {
    node.children = [];
    for (var i = 1; i <= prop.numProperties; i++) {
      node.children.push(AEMCP.inspectPropertyNode(prop.property(i), depth + 1, maxDepth));
    }
  } else if (prop.numProperties !== undefined) {
    node.numProperties = prop.numProperties;
  }
  return node;
};

AEMCP._undoDepth = 0;

AEMCP.withUndo = function (label, fn) {
  var isOuter = (AEMCP._undoDepth === 0);
  AEMCP._undoDepth++;
  if (isOuter) app.beginUndoGroup("MCP: " + label);
  try {
    return fn();
  } finally {
    AEMCP._undoDepth--;
    if (isOuter) app.endUndoGroup();
  }
};

AEMCP.dispatch = function (jsonPayloadStr) {
  var req;
  try {
    req = JSON.parse(jsonPayloadStr);
  } catch (parseErr) {
    return JSON.stringify({
      ok: false,
      error: { code: "INVALID_PAYLOAD", message: String(parseErr) }
    });
  }

  var cmd = req && req.command ? String(req.command) : "";
  var args = (req && req.args) ? req.args : {};
  var handler = AEMCP.handlers[cmd];
  if (typeof handler !== "function") {
    return JSON.stringify({
      ok: false,
      error: { code: "UNKNOWN_COMMAND", message: "No ExtendScript handler for: " + cmd }
    });
  }

  var suppress = (args.suppressDialogs !== false);
  if (suppress) {
    try { app.beginSuppressDialogs(); } catch (e0) {}
  }

  try {
    var data = handler(args);
    return JSON.stringify({ ok: true, data: data });
  } catch (err) {
    var errObj = {
      code: (err && err.code) ? err.code : ((err && err.name) ? err.name : "JSX_ERROR"),
      message: (err && err.message) ? err.message : String(err),
      line: (err && err.line) ? err.line : undefined
    };
    if (err && err.details && typeof err.details === "object") {
      for (var dk in err.details) {
        if (err.details.hasOwnProperty(dk) && err.details[dk] !== undefined) {
          errObj[dk] = err.details[dk];
        }
      }
    }
    return JSON.stringify({
      ok: false,
      error: errObj
    });
  } finally {
    if (suppress) {
      try { app.endSuppressDialogs(false); } catch (e1) {}
    }
  }
};
