/* Pure ES3 Helpers for AE MCP ExtendScript Host */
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

AEMCP.getComp = function (args) {
  var proj = app.project;
  if (!proj) throw new Error("No active After Effects project.");
  if (args && args.compId !== undefined && args.compId !== null) {
    var byId = proj.itemByID(args.compId);
    if (byId && (byId instanceof CompItem)) return byId;
    throw new Error("CompItem not found for compId=" + args.compId);
  }
  if (args && args.compName) {
    for (var i = 1; i <= proj.numItems; i++) {
      var it = proj.item(i);
      if ((it instanceof CompItem) && it.name === args.compName) return it;
    }
    throw new Error("CompItem not found for compName=" + args.compName);
  }
  if (proj.activeItem && (proj.activeItem instanceof CompItem)) {
    return proj.activeItem;
  }
  throw new Error("No active CompItem and no compId/compName provided.");
};

AEMCP.getLayer = function (comp, layerIndex) {
  if (layerIndex < 1 || layerIndex > comp.numLayers) {
    throw new Error("layerIndex out of range: " + layerIndex + " (numLayers=" + comp.numLayers + ")");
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
    cur = cur.property(seg);
    if (!cur) {
      throw new Error("Property not found at segment '" + seg + "' (index " + i + ")");
    }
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
    return {
      __type: "TextDocument",
      text: val.text,
      font: val.font,
      fontSize: val.fontSize
    };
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
      try {
        node.value = AEMCP.serializePropValue(prop.value);
      } catch (e) {
        node.value = null;
      }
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

AEMCP.withUndo = function (label, fn) {
  app.beginUndoGroup("MCP: " + label);
  try {
    return fn();
  } finally {
    app.endUndoGroup();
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
    return JSON.stringify({
      ok: false,
      error: {
        code: err.name || "JSX_ERROR",
        message: err.message || String(err),
        line: err.line || undefined
      }
    });
  } finally {
    if (suppress) {
      try { app.endSuppressDialogs(false); } catch (e1) {}
    }
  }
};
