import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runHeadlessJsx } from "../dist/bridge/cliClient.js";
import { loadPngAsImageContent } from "../dist/utils/imageContent.js";
import { parseSvgToAePaths } from "../dist/utils/svgParser.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const outAep = path.join(repoRoot, "templates", "kinetic_svg_studio_16x9.aep");
const outDir =
  process.env.EVAL_OUT_DIR ||
  path.join(
    "C:\\Users\\Carlos\\.gemini\\antigravity\\brain\\cf59a01c-e351-4db6-b4eb-1355b55363d2\\scratch"
  );

fs.mkdirSync(path.dirname(outAep), { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

// Custom multi-path studio aperture emblem SVG (tests rect rx, circle, path C/A/Z, nested <g>, fill & stroke)
const emblemSvg = `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <rect id="BadgeFrame" x="14" y="14" width="172" height="172" rx="38" fill="#151b2a" stroke="#4f7cff" stroke-width="6"/>
  <circle id="OrbitRing" cx="100" cy="100" r="60" fill="none" stroke="#2c3a57" stroke-width="4"/>
  <path id="OrbitArc" d="M 100 40 A 60 60 0 0 1 160 100" fill="none" stroke="#fbc50f" stroke-width="7" stroke-linecap="round"/>
  <path id="OrbitArc2" d="M 100 160 A 60 60 0 0 1 40 100" fill="none" stroke="#39d98a" stroke-width="7" stroke-linecap="round"/>
  <path id="DiamondCore" d="M 100 58 L 136 100 L 100 142 L 64 100 Z" fill="#1e2942" stroke="#f5f7fc" stroke-width="6" stroke-linejoin="round"/>
  <circle id="PlayDot" cx="100" cy="100" r="14" fill="#fbc50f"/>
</svg>
`;

const parsedEmblem = parseSvgToAePaths(emblemSvg, { targetWidth: 168 });

const midPng = path.join(outDir, "eval_v3_mid.png");
const peakPng = path.join(outDir, "eval_v3_peak.png");

const jsxCode = `
var H = AEMCP.handlers;
var inp = AEMCP_INPUT;

// 1. Create 16:9 Studio Comp with hex bgColor
var comp = H.ae_comp_create({
  name: "Kinetic_SVG_Studio_16x9",
  width: 1920,
  height: 1080,
  duration: 6.0,
  frameRate: 30,
  bgColor: "#0c0f16"
});
var cid = comp.id;

// 2. Architectural dark grid backdrop (kept 2D so 3D camera dolly never reveals edges)
H.ae_sketch_create_paper_bg({
  compId: cid,
  name: "Studio Dark Grid BG",
  paperColor: "#0c0f16",
  gridSize: 96,
  borderWidth: 2,
  gridColor: "#28324a",
  gridOpacity: 24,
  parallax: true,
  driftX: 10,
  driftY: 6
});

// Subtle full-frame radial ambient glow (2D solid + ADBE Ramp -> zero blur-edge clipping & clean audit)
var glow = H.ae_layer_add_solid({ compId: cid, name: "Ambient Top Glow", color: "#0c0f16" });
H.ae_effect_add({
  compId: cid, layerId: glow.id,
  matchName: "ADBE Ramp",
  parameters: {
    "Start of Ramp": [960, 120],
    "Start Color": "#2545a8",
    "End of Ramp": [960, 780],
    "End Color": "#0c0f16",
    "Ramp Shape": 2
  }
});
H.ae_layer_update_switches({ compId: cid, layerId: glow.id, patch: { blendingMode: "SCREEN" } });
H.ae_layer_set_transform({ compId: cid, layerId: glow.id, opacity: 38 });

// 3. Import custom SVG emblem as native AE Shape Layer with Trim Paths draw-on
var emblem = H.ae_svg_import_as_shapes({
  compId: cid,
  name: "Studio Aperture Emblem",
  paths: inp.emblemPaths,
  x: 960,
  y: 200,
  trimPaths: { startSec: 0.18, endSec: 1.45 }
});
H.ae_motion_apply_preset({
  compId: cid,
  layerId: emblem.id,
  preset: "spring_pop",
  startSec: 0.1,
  durationSec: 0.55
});

// 4. Eyebrow Pill (shape + text)
var pillBg = H.ae_layer_add_shape({ compId: cid, name: "Eyebrow Pill BG" });
H.ae_shape_add_element({ compId: cid, layerId: pillBg.id, elementMatchName: "ADBE Vector Group", name: "Body" });
H.ae_shape_add_element({
  compId: cid, layerId: pillBg.id,
  parentGroupPath: ["ADBE Root Vectors Group", "Body", "ADBE Vectors Group"],
  elementMatchName: "ADBE Vector Shape - Rect",
  properties: { "ADBE Vector Rect Size": [490, 48], "ADBE Vector Rect Roundness": 24 }
});
H.ae_shape_add_element({
  compId: cid, layerId: pillBg.id,
  parentGroupPath: ["ADBE Root Vectors Group", "Body", "ADBE Vectors Group"],
  elementMatchName: "ADBE Vector Graphic - Fill",
  properties: { "ADBE Vector Fill Color": "#162036" }
});
H.ae_shape_add_element({
  compId: cid, layerId: pillBg.id,
  parentGroupPath: ["ADBE Root Vectors Group", "Body", "ADBE Vectors Group"],
  elementMatchName: "ADBE Vector Graphic - Stroke",
  properties: { "ADBE Vector Stroke Color": "#4f7cff", "ADBE Vector Stroke Width": 2 }
});
H.ae_layer_set_transform({ compId: cid, layerId: pillBg.id, position: [960, 344] });

var pillTxt = H.ae_layer_add_text({
  compId: cid,
  name: "Eyebrow Label",
  text: "AE MCP v3.0  |  AI-NATIVE STUDIO",
  font: "SegoeUI-Bold",
  fontSize: 21,
  fillColor: "#89b4ff",
  justification: "CENTER_JUSTIFY"
});
H.ae_layout_arrange({
  compId: cid,
  layerIds: [pillTxt.id],
  anchorPreset: "center",
  referenceLayerId: pillBg.id,
  align: "comp_center"
});
H.ae_layer_set_parent_and_matte({ compId: cid, layerId: pillTxt.id, parentLayerId: pillBg.id });
H.ae_motion_apply_preset({ compId: cid, layerId: pillBg.id, preset: "expo_slide_up", startSec: 0.35, durationSec: 0.55, distance: 34 });

// 5. Main Headline — deliberately pass "SegoeUI-Black" (hyphenated) to verify v3.0 font auto-correction!
var headline = H.ae_layer_add_text({
  compId: cid,
  name: "Hero Headline",
  text: "BUILT FOR MOTION",
  font: "SegoeUI-Black",
  fontSize: 92,
  fillColor: "#f7f9fc",
  justification: "CENTER_JUSTIFY"
});
H.ae_text_set_document({ compId: cid, layerId: headline.id, tracking: 30 });
H.ae_layer_set_transform({ compId: cid, layerId: headline.id, position: [960, 466] });
H.ae_layout_arrange({ compId: cid, layerIds: [headline.id], anchorPreset: "center", align: "center_x" });
var headlineReveal = H.ae_motion_apply_preset({
  compId: cid,
  layerId: headline.id,
  preset: "masked_reveal_up",
  startSec: 0.45,
  durationSec: 0.72
});

// 6. Subheadline
var sub = H.ae_layer_add_text({
  compId: cid,
  name: "Hero Subheadline",
  text: "SVG Shapes   |   Auto-Layout   |   Visual QA   |   3D Camera Rig",
  font: "SegoeUI-Semibold",
  fontSize: 30,
  fillColor: "#9aa8c4",
  justification: "CENTER_JUSTIFY"
});
H.ae_layer_set_transform({ compId: cid, layerId: sub.id, position: [960, 568] });
H.ae_layout_arrange({ compId: cid, layerIds: [sub.id], anchorPreset: "center", align: "center_x" });
H.ae_motion_apply_preset({ compId: cid, layerId: sub.id, preset: "expo_slide_up", startSec: 0.78, durationSec: 0.62, distance: 36 });

// 7. Three Stat Cards distributed in a flex row via ae_layout_arrange!
var cardSpecs = [
  { name: "Card 1 - Tools", accent: "#fbc50f", fromV: 0, toV: 112, suffix: "", label: "NATIVE AE TOOLS", start: 1.05 },
  { name: "Card 2 - Guidance", accent: "#4f9eff", fromV: 0, toV: 4, suffix: "", label: "RESOURCES & PROMPTS", start: 1.22 },
  { name: "Card 3 - Audit", accent: "#39d98a", fromV: 0, toV: 100, suffix: "%", label: "LAYOUT AUDIT PASS", start: 1.39 }
];

var cardBgIds = [];
for (var ci = 0; ci < cardSpecs.length; ci++) {
  var sp = cardSpecs[ci];
  var card = H.ae_layer_add_shape({ compId: cid, name: sp.name + " BG" });
  // Accent top bar FIRST so it renders on top of card body
  H.ae_shape_add_element({ compId: cid, layerId: card.id, elementMatchName: "ADBE Vector Group", name: "AccentBar" });
  H.ae_shape_add_element({
    compId: cid, layerId: card.id,
    parentGroupPath: ["ADBE Root Vectors Group", "AccentBar", "ADBE Vectors Group"],
    elementMatchName: "ADBE Vector Shape - Rect",
    properties: { "ADBE Vector Rect Size": [340, 6], "ADBE Vector Rect Position": [0, -78], "ADBE Vector Rect Roundness": 3 }
  });
  H.ae_shape_add_element({
    compId: cid, layerId: card.id,
    parentGroupPath: ["ADBE Root Vectors Group", "AccentBar", "ADBE Vectors Group"],
    elementMatchName: "ADBE Vector Graphic - Fill",
    properties: { "ADBE Vector Fill Color": sp.accent }
  });
  // Card body SECOND
  H.ae_shape_add_element({ compId: cid, layerId: card.id, elementMatchName: "ADBE Vector Group", name: "Body" });
  H.ae_shape_add_element({
    compId: cid, layerId: card.id,
    parentGroupPath: ["ADBE Root Vectors Group", "Body", "ADBE Vectors Group"],
    elementMatchName: "ADBE Vector Shape - Rect",
    properties: { "ADBE Vector Rect Size": [410, 186], "ADBE Vector Rect Roundness": 24 }
  });
  H.ae_shape_add_element({
    compId: cid, layerId: card.id,
    parentGroupPath: ["ADBE Root Vectors Group", "Body", "ADBE Vectors Group"],
    elementMatchName: "ADBE Vector Graphic - Fill",
    properties: { "ADBE Vector Fill Color": "#141a29" }
  });
  H.ae_shape_add_element({
    compId: cid, layerId: card.id,
    parentGroupPath: ["ADBE Root Vectors Group", "Body", "ADBE Vectors Group"],
    elementMatchName: "ADBE Vector Graphic - Stroke",
    properties: { "ADBE Vector Stroke Color": "#283552", "ADBE Vector Stroke Width": 2.5 }
  });
  cardBgIds.push(card.id);
}

var arrangedCards = H.ae_layout_arrange({
  compId: cid,
  layerIds: cardBgIds,
  anchorPreset: "center",
  distribute: "row",
  gap: 44,
  centerX: 960,
  centerY: 766
});

var threeDIds = [emblem.id, pillBg.id, pillTxt.id, headline.id, sub.id];
if (headlineReveal.matteLayerId) threeDIds.push(headlineReveal.matteLayerId);

for (var cj = 0; cj < cardSpecs.length; cj++) {
  var cs = cardSpecs[cj];
  var cId = cardBgIds[cj];
  var pos = arrangedCards.layers[cj].position;

  var numTxt = H.ae_layer_add_text({
    compId: cid,
    name: cs.name + " Value",
    text: String(cs.toV) + cs.suffix,
    font: "SegoeUIBlack",
    fontSize: 66,
    fillColor: cs.accent,
    justification: "CENTER_JUSTIFY"
  });
  H.ae_layer_set_transform({ compId: cid, layerId: numTxt.id, position: [pos[0], pos[1] - 20] });
  H.ae_layout_arrange({ compId: cid, layerIds: [numTxt.id], anchorPreset: "center" });
  H.ae_layer_set_transform({ compId: cid, layerId: numTxt.id, position: [pos[0], pos[1] - 20] });

  var capTxt = H.ae_layer_add_text({
    compId: cid,
    name: cs.name + " Caption",
    text: cs.label,
    font: "SegoeUI-Bold",
    fontSize: 20,
    fillColor: "#b5c2db",
    justification: "CENTER_JUSTIFY"
  });
  H.ae_text_set_document({ compId: cid, layerId: capTxt.id, tracking: 45 });
  H.ae_layer_set_transform({ compId: cid, layerId: capTxt.id, position: [pos[0], pos[1] + 46] });
  H.ae_layout_arrange({ compId: cid, layerIds: [capTxt.id], anchorPreset: "center" });
  H.ae_layer_set_transform({ compId: cid, layerId: capTxt.id, position: [pos[0], pos[1] + 46] });

  // Parent texts to card BEFORE applying card spring_pop (zero-offset parenting!)
  H.ae_layer_set_parent_and_matte({ compId: cid, layerId: numTxt.id, parentLayerId: cId });
  H.ae_layer_set_parent_and_matte({ compId: cid, layerId: capTxt.id, parentLayerId: cId });

  H.ae_motion_apply_preset({ compId: cid, layerId: cId, preset: "spring_pop", startSec: cs.start, durationSec: 0.48 });
  H.ae_motion_apply_preset({
    compId: cid, layerId: numTxt.id, preset: "counter_up",
    startSec: cs.start + 0.1, durationSec: 1.05,
    fromValue: cs.fromV, toValue: cs.toV, suffix: cs.suffix
  });

  threeDIds.push(cId, numTxt.id, capTxt.id);
}

// 8. Footer link
var footer = H.ae_layer_add_text({
  compId: cid,
  name: "Footer URL",
  text: "github.com/aoisaki01/ae-mcp   |   Adobe After Effects 2024",
  font: "SegoeUI",
  fontSize: 22,
  fillColor: "#6d7b96",
  justification: "CENTER_JUSTIFY"
});
H.ae_layer_set_transform({ compId: cid, layerId: footer.id, position: [960, 948] });
H.ae_layout_arrange({ compId: cid, layerIds: [footer.id], anchorPreset: "center", align: "center_x" });
H.ae_motion_apply_preset({ compId: cid, layerId: footer.id, preset: "expo_slide_up", startSec: 1.55, durationSec: 0.55, distance: 26 });
threeDIds.push(footer.id);

// 9. Add 3D Camera + Orbit/Dolly Rig (gentle dolly_in so everything stays framed)
var camRig = H.ae_camera_add_rig({
  compId: cid,
  focalLength: 35,
  movePreset: "dolly_in",
  startSec: 0,
  endSec: 6.0,
  amount: 95,
  targetLayerIds: threeDIds
});

// 10. Negative test for ae_comp_audit_layout: add an off-canvas overlapping dummy text, confirm it flags errors, then remove!
var badLyr = H.ae_layer_add_text({
  compId: cid,
  name: "__TempAuditProbe",
  text: "CLIPPING PROBE TEXT",
  font: "SegoeUIBlack",
  fontSize: 60,
  fillColor: "#ff0000"
});
H.ae_layer_set_transform({ compId: cid, layerId: badLyr.id, position: [-120, 466] });
var negAudit = H.ae_comp_audit_layout({ compId: cid, sampleTimes: [3.0], safeZonePreset: "hd_16x9" });
H.ae_layer_reorder_duplicate_copy({ compId: cid, layerId: badLyr.id, action: "delete" });

// 11. Real project snapshot & layout audit on clean comp
var snapshot = H.ae_project_snapshot({ compId: cid });
var cleanAudit = H.ae_comp_audit_layout({ compId: cid, sampleTimes: [2.8, 4.5], safeZonePreset: "hd_16x9" });

// 12. Render QA stills batch & save template .aep
var stills = H.ae_qa_render_stills_batch({
  compId: cid,
  stills: [
    { name: "mid_build", timeSeconds: 1.7, outputPath: inp.midPng },
    { name: "hero_peak", timeSeconds: 4.5, outputPath: inp.peakPng }
  ]
});

H.ae_project_save({ filePath: inp.outAep });

return {
  headlineFont: headline.font,
  headlineFontWarning: headline.fontWarning || null,
  emblemGroups: emblem.vectorGroupsAdded,
  arrangedCards: arrangedCards,
  camRig: camRig,
  negAuditPass: negAudit.pass,
  negAuditErrors: negAudit.errorCount,
  cleanAudit: cleanAudit,
  snapshotLayerCount: snapshot.activeComp ? snapshot.activeComp.totalLayers : 0,
  stills: stills,
  outAep: inp.outAep
};
`;

console.log("Launching headless After Effects 2024 v3.0 evaluation...");
process.env.ALLOW_RAW_JSX = "true";
const res = await runHeadlessJsx({
  jsxCode,
  inputPayload: {
    emblemPaths: parsedEmblem.paths,
    midPng,
    peakPng,
    outAep,
  },
  timeoutMs: 180000,
});

if (!res.ok || !res.data?.resultJson?.ok) {
  console.error("Headless eval FAILED:", JSON.stringify(res, null, 2));
  process.exit(1);
}

const d = res.data.resultJson.data;
console.log("Eval durationMs:", res.data.durationMs);
console.log("Font auto-correction:", d.headlineFont, JSON.stringify(d.headlineFontWarning));
console.log("SVG vector groups added:", d.emblemGroups);
console.log("Negative audit test (should be pass=false):", { pass: d.negAuditPass, errors: d.negAuditErrors });
console.log("Clean audit result:", JSON.stringify({
  pass: d.cleanAudit.pass,
  errorCount: d.cleanAudit.errorCount,
  issueCount: d.cleanAudit.issueCount,
  issues: d.cleanAudit.issues,
}, null, 2));
console.log("Snapshot layer count:", d.snapshotLayerCount);
console.log("Stills:", JSON.stringify(d.stills.stills, null, 2));

if (d.headlineFont !== "SegoeUIBlack" || !d.headlineFontWarning?.autoCorrected) {
  throw new Error(`Expected SegoeUI-Black -> SegoeUIBlack auto-correction, got: ${JSON.stringify(d.headlineFontWarning)}`);
}
if (d.negAuditPass !== false || d.negAuditErrors < 1) {
  throw new Error("Layout audit failed to detect off-canvas probe layer.");
}
if (!d.cleanAudit.pass || d.cleanAudit.errorCount !== 0) {
  throw new Error(`Clean layout audit failed with ${d.cleanAudit.errorCount} errors: ${JSON.stringify(d.cleanAudit.issues)}`);
}

// Verify inline PNG vision encoder produces compact base64 PNGs
const imgMid = await loadPngAsImageContent(midPng, 720);
const imgPeak = await loadPngAsImageContent(peakPng, 720);
if (!imgMid || !imgPeak) {
  throw new Error("Inline PNG vision loader failed on rendered stills.");
}
console.log(`Inline PNG vision verified: mid=${Math.round(imgMid.data.length * 0.75 / 1024)}KB, peak=${Math.round(imgPeak.data.length * 0.75 / 1024)}KB`);
console.log(`Saved template: ${outAep} (${Math.round(fs.statSync(outAep).size / 1024)} KB)`);
console.log("ALL HEADLESS V3.0 EVAL ASSERTIONS PASSED!");
