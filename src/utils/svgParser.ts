/**
 * Zero-dependency SVG -> Adobe After Effects native vector Shape paths converter.
 * Supports <path> (M/m/L/l/H/h/V/v/C/c/S/s/Q/q/T/t/A/a/Z/z), <rect>, <circle>,
 * <ellipse>, <line>, <polygon>, <polyline>, nested <g> attribute inheritance,
 * inline style="", and 2D affine transform matrices (translate, scale, rotate, matrix).
 */

export interface AeSubPath {
  vertices: [number, number][];
  inTangents: [number, number][];
  outTangents: [number, number][];
  closed: boolean;
}

export interface AeSvgPathGroup {
  name: string;
  subPaths: AeSubPath[];
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeLineCap?: number;
  strokeLineJoin?: number;
  strokeOpacity?: number;
}

export interface ParsedSvgResult {
  viewBox: { x: number; y: number; width: number; height: number };
  scaleFactor: number;
  paths: AeSvgPathGroup[];
}

type Mat2D = [number, number, number, number, number, number]; // [a, b, c, d, e, f]
type Pt = [number, number];

const KAPPA = 0.5522847498307936; // (4/3) * tan(pi/8)

function matIdentity(): Mat2D {
  return [1, 0, 0, 1, 0, 0];
}

function matMul(m1: Mat2D, m2: Mat2D): Mat2D {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function applyMatPt(m: Mat2D, p: Pt): Pt {
  return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
}

function applyMatVec(m: Mat2D, v: Pt): Pt {
  return [m[0] * v[0] + m[2] * v[1], m[1] * v[0] + m[3] * v[1]];
}

function parseTransform(str?: string): Mat2D {
  let m = matIdentity();
  if (!str) return m;
  const re = /([a-zA-Z]+)\s*\(([^)]*)\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(str)) !== null) {
    const fn = match[1].toLowerCase();
    const nums = (match[2].match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number);
    let t: Mat2D = matIdentity();
    if (fn === "translate" && nums.length >= 1) {
      t = [1, 0, 0, 1, nums[0], nums[1] ?? 0];
    } else if (fn === "scale" && nums.length >= 1) {
      t = [nums[0], 0, 0, nums[1] ?? nums[0], 0, 0];
    } else if (fn === "rotate" && nums.length >= 1) {
      const rad = (nums[0] * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      if (nums.length >= 3) {
        const cx = nums[1];
        const cy = nums[2];
        t = matMul(matMul([1, 0, 0, 1, cx, cy], [cos, sin, -sin, cos, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
      } else {
        t = [cos, sin, -sin, cos, 0, 0];
      }
    } else if (fn === "skewx" && nums.length >= 1) {
      t = [1, 0, Math.tan((nums[0] * Math.PI) / 180), 1, 0, 0];
    } else if (fn === "skewy" && nums.length >= 1) {
      t = [1, Math.tan((nums[0] * Math.PI) / 180), 0, 1, 0, 0];
    } else if (fn === "matrix" && nums.length >= 6) {
      t = [nums[0], nums[1], nums[2], nums[3], nums[4], nums[5]];
    }
    m = matMul(m, t);
  }
  return m;
}

function parseAttributes(attrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrStr)) !== null) {
    attrs[m[1].toLowerCase()] = m[2] !== undefined ? m[2] : m[3];
  }
  if (attrs.style) {
    for (const part of attrs.style.split(";")) {
      const idx = part.indexOf(":");
      if (idx === -1) continue;
      const k = part.slice(0, idx).trim().toLowerCase();
      const v = part.slice(idx + 1).trim();
      if (k && v) attrs[k] = v;
    }
  }
  return attrs;
}

function normalizeSvgColor(raw: string | undefined, fallback?: string): string | undefined {
  if (!raw) return fallback;
  const s = raw.trim().toLowerCase();
  if (!s || s === "none" || s === "transparent") return "none";
  if (s.startsWith("#")) return s;
  if (s.startsWith("url(")) return fallback || "#16161a";
  const rgbMatch = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  if (rgbMatch) {
    const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
    return `#${toHex(Number(rgbMatch[1]))}${toHex(Number(rgbMatch[2]))}${toHex(Number(rgbMatch[3]))}`;
  }
  const named: Record<string, string> = {
    black: "#000000",
    white: "#ffffff",
    red: "#ff0000",
    green: "#008000",
    blue: "#0000ff",
    yellow: "#ffff00",
    cyan: "#00ffff",
    magenta: "#ff00ff",
    orange: "#ffa500",
    gray: "#808080",
    grey: "#808080",
    currentcolor: fallback || "#16161a",
  };
  return named[s] || fallback || "#16161a";
}

function parseLineCap(v?: string): number {
  if (!v) return 2;
  const s = v.toLowerCase();
  if (s === "butt") return 1;
  if (s === "square") return 3;
  return 2; // round
}

function parseLineJoin(v?: string): number {
  if (!v) return 2;
  const s = v.toLowerCase();
  if (s === "miter") return 1;
  if (s === "bevel") return 3;
  return 2; // round
}

// Convert SVG elliptical arc to cubic Bezier segments (W3C SVG F.6.5/F.6.6)
function arcToCubicSegments(
  x1: number,
  y1: number,
  rxIn: number,
  ryIn: number,
  phiDeg: number,
  largeArcFlag: number,
  sweepFlag: number,
  x2: number,
  y2: number
): [Pt, Pt, Pt][] {
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-6) return [];
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx < 1e-6 || ry < 1e-6) {
    return [[[x1, y1], [x2, y2], [x2, y2]]];
  }

  const phi = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (x1 - x2) / 2;
  const dy2 = (y1 - y2) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  const rxSq = rx * rx;
  const rySq = ry * ry;
  const x1pSq = x1p * x1p;
  const y1pSq = y1p * y1p;

  const lambda = x1pSq / rxSq + y1pSq / rySq;
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
  }

  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const num = Math.max(0, rx2 * ry2 - rx2 * y1pSq - ry2 * x1pSq);
  const den = rx2 * y1pSq + ry2 * x1pSq;
  const sign = largeArcFlag === sweepFlag ? -1 : 1;
  const coef = sign * Math.sqrt(den > 1e-12 ? num / den : 0);

  const cxp = (coef * rx * y1p) / ry;
  const cyp = (-coef * ry * x1p) / rx;

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

  function vecAngle(ux: number, uy: number, vx: number, vy: number): number {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const ratio = Math.max(-1, Math.min(1, len > 1e-12 ? dot / len : 1));
    const ang = Math.acos(ratio);
    return ux * vy - uy * vx < 0 ? -ang : ang;
  }

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = vecAngle(1, 0, ux, uy);
  let dTheta = vecAngle(ux, uy, vx, vy);
  if (!sweepFlag && dTheta > 0) dTheta -= Math.PI * 2;
  if (sweepFlag && dTheta < 0) dTheta += Math.PI * 2;

  const segCount = Math.max(1, Math.ceil(Math.abs(dTheta) / (Math.PI / 2)));
  const delta = dTheta / segCount;
  const alpha = (4 / 3) * Math.tan(delta / 4);

  const mapPt = (px: number, py: number): Pt => [
    cx + cosPhi * rx * px - sinPhi * ry * py,
    cy + sinPhi * rx * px + cosPhi * ry * py,
  ];

  const segs: [Pt, Pt, Pt][] = [];
  for (let i = 0; i < segCount; i++) {
    const t1 = theta1 + i * delta;
    const t2 = t1 + delta;
    const c1x = Math.cos(t1);
    const c1y = Math.sin(t1);
    const c2x = Math.cos(t2);
    const c2y = Math.sin(t2);

    const cp1 = mapPt(c1x - alpha * c1y, c1y + alpha * c1x);
    const cp2 = mapPt(c2x + alpha * c2y, c2y - alpha * c2x);
    const end = i === segCount - 1 ? ([x2, y2] as Pt) : mapPt(c2x, c2y);
    segs.push([cp1, cp2, end]);
  }
  return segs;
}

interface SubPathBuilder {
  vertices: Pt[];
  inTangents: Pt[];
  outTangents: Pt[];
  closed: boolean;
}

function finalizeSubPath(sp: SubPathBuilder): AeSubPath | null {
  if (sp.vertices.length === 0) return null;
  if (sp.closed && sp.vertices.length > 1) {
    const first = sp.vertices[0];
    const last = sp.vertices[sp.vertices.length - 1];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-3) {
      sp.inTangents[0] = sp.inTangents[sp.vertices.length - 1];
      sp.vertices.pop();
      sp.inTangents.pop();
      sp.outTangents.pop();
    }
  }
  return sp;
}

export function parseSvgPathData(d: string): AeSubPath[] {
  const result: AeSubPath[] = [];
  let curSp: SubPathBuilder | null = null;
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;
  let lastCmd = "";
  let lastCubicCp: Pt | null = null;
  let lastQuadCp: Pt | null = null;

  let i = 0;
  const len = d.length;

  function skipSep() {
    while (i < len && (d[i] === " " || d[i] === "\t" || d[i] === "\n" || d[i] === "\r" || d[i] === ",")) i++;
  }

  function hasMoreNumbers(): boolean {
    skipSep();
    if (i >= len) return false;
    const ch = d[i];
    return ch === "-" || ch === "+" || ch === "." || (ch >= "0" && ch <= "9");
  }

  function readNumber(): number {
    skipSep();
    const start = i;
    if (i < len && (d[i] === "+" || d[i] === "-")) i++;
    let hasDot = false;
    while (i < len && ((d[i] >= "0" && d[i] <= "9") || (!hasDot && d[i] === "."))) {
      if (d[i] === ".") hasDot = true;
      i++;
    }
    if (i < len && (d[i] === "e" || d[i] === "E")) {
      i++;
      if (i < len && (d[i] === "+" || d[i] === "-")) i++;
      while (i < len && d[i] >= "0" && d[i] <= "9") i++;
    }
    const raw = d.slice(start, i);
    const n = parseFloat(raw);
    if (Number.isNaN(n)) {
      i++; // avoid infinite loop on malformed chars
      return 0;
    }
    return n;
  }

  function readFlag(): number {
    skipSep();
    if (i >= len) return 0;
    const ch = d[i];
    if (ch === "0" || ch === "1") {
      i++;
      return ch === "1" ? 1 : 0;
    }
    return readNumber() ? 1 : 0;
  }

  function flushSp() {
    if (curSp) {
      const done = finalizeSubPath(curSp);
      if (done) result.push(done);
      curSp = null;
    }
  }

  function startSubPath(x: number, y: number) {
    flushSp();
    curSp = {
      vertices: [[x, y]],
      inTangents: [[0, 0]],
      outTangents: [[0, 0]],
      closed: false,
    };
    cx = x;
    cy = y;
    startX = x;
    startY = y;
  }

  function lineTo(x: number, y: number) {
    if (!curSp) startSubPath(cx, cy);
    const sp = curSp!;
    sp.vertices.push([x, y]);
    sp.inTangents.push([0, 0]);
    sp.outTangents.push([0, 0]);
    cx = x;
    cy = y;
  }

  function cubicTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number) {
    if (!curSp) startSubPath(cx, cy);
    const sp = curSp!;
    const prevIdx = sp.vertices.length - 1;
    const prev = sp.vertices[prevIdx];
    sp.outTangents[prevIdx] = [c1x - prev[0], c1y - prev[1]];
    sp.vertices.push([x, y]);
    sp.inTangents.push([c2x - x, c2y - y]);
    sp.outTangents.push([0, 0]);
    cx = x;
    cy = y;
  }

  let cmd = "";
  while (i < len) {
    skipSep();
    if (i >= len) break;
    const ch = d[i];
    if (/[a-zA-Z]/.test(ch)) {
      cmd = ch;
      i++;
    } else if (!cmd) {
      i++;
      continue;
    }

    const isRel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();

    if (C === "Z") {
      const spNow = curSp as SubPathBuilder | null;
      if (spNow) {
        spNow.closed = true;
        cx = startX;
        cy = startY;
      }
      flushSp();
      lastCmd = C;
      lastCubicCp = null;
      lastQuadCp = null;
      cmd = "";
      continue;
    }

    if (C === "M") {
      const x = readNumber() + (isRel ? cx : 0);
      const y = readNumber() + (isRel ? cy : 0);
      startSubPath(x, y);
      lastCmd = C;
      lastCubicCp = null;
      lastQuadCp = null;
      // Subsequent coordinate pairs after M/m are implicit L/l
      cmd = isRel ? "l" : "L";
      continue;
    }

    if (C === "L") {
      do {
        const x = readNumber() + (isRel ? cx : 0);
        const y = readNumber() + (isRel ? cy : 0);
        lineTo(x, y);
      } while (hasMoreNumbers());
      lastCmd = C;
      lastCubicCp = null;
      lastQuadCp = null;
    } else if (C === "H") {
      do {
        const x = readNumber() + (isRel ? cx : 0);
        lineTo(x, cy);
      } while (hasMoreNumbers());
      lastCmd = C;
      lastCubicCp = null;
      lastQuadCp = null;
    } else if (C === "V") {
      do {
        const y = readNumber() + (isRel ? cy : 0);
        lineTo(cx, y);
      } while (hasMoreNumbers());
      lastCmd = C;
      lastCubicCp = null;
      lastQuadCp = null;
    } else if (C === "C") {
      do {
        const bx = isRel ? cx : 0;
        const by = isRel ? cy : 0;
        const x1 = readNumber() + bx;
        const y1 = readNumber() + by;
        const x2 = readNumber() + bx;
        const y2 = readNumber() + by;
        const x = readNumber() + bx;
        const y = readNumber() + by;
        cubicTo(x1, y1, x2, y2, x, y);
        lastCubicCp = [x2, y2];
        lastQuadCp = null;
        lastCmd = C;
      } while (hasMoreNumbers());
    } else if (C === "S") {
      do {
        const bx = isRel ? cx : 0;
        const by = isRel ? cy : 0;
        const x1 = lastCmd === "C" || lastCmd === "S" ? 2 * cx - (lastCubicCp ? lastCubicCp[0] : cx) : cx;
        const y1 = lastCmd === "C" || lastCmd === "S" ? 2 * cy - (lastCubicCp ? lastCubicCp[1] : cy) : cy;
        const x2 = readNumber() + bx;
        const y2 = readNumber() + by;
        const x = readNumber() + bx;
        const y = readNumber() + by;
        cubicTo(x1, y1, x2, y2, x, y);
        lastCubicCp = [x2, y2];
        lastQuadCp = null;
        lastCmd = C;
      } while (hasMoreNumbers());
    } else if (C === "Q") {
      do {
        const bx = isRel ? cx : 0;
        const by = isRel ? cy : 0;
        const qx = readNumber() + bx;
        const qy = readNumber() + by;
        const x = readNumber() + bx;
        const y = readNumber() + by;
        const c1x = cx + (2 / 3) * (qx - cx);
        const c1y = cy + (2 / 3) * (qy - cy);
        const c2x = x + (2 / 3) * (qx - x);
        const c2y = y + (2 / 3) * (qy - y);
        cubicTo(c1x, c1y, c2x, c2y, x, y);
        lastQuadCp = [qx, qy];
        lastCubicCp = null;
        lastCmd = C;
      } while (hasMoreNumbers());
    } else if (C === "T") {
      do {
        const bx = isRel ? cx : 0;
        const by = isRel ? cy : 0;
        const prevQ: Pt | null = lastQuadCp;
        const qx: number = lastCmd === "Q" || lastCmd === "T" ? 2 * cx - (prevQ ? prevQ[0] : cx) : cx;
        const qy: number = lastCmd === "Q" || lastCmd === "T" ? 2 * cy - (prevQ ? prevQ[1] : cy) : cy;
        const x = readNumber() + bx;
        const y = readNumber() + by;
        const c1x = cx + (2 / 3) * (qx - cx);
        const c1y = cy + (2 / 3) * (qy - cy);
        const c2x = x + (2 / 3) * (qx - x);
        const c2y = y + (2 / 3) * (qy - y);
        cubicTo(c1x, c1y, c2x, c2y, x, y);
        lastQuadCp = [qx, qy];
        lastCubicCp = null;
        lastCmd = C;
      } while (hasMoreNumbers());
    } else if (C === "A") {
      do {
        const rx = readNumber();
        const ry = readNumber();
        const rot = readNumber();
        const la = readFlag();
        const sw = readFlag();
        const x = readNumber() + (isRel ? cx : 0);
        const y = readNumber() + (isRel ? cy : 0);
        const segs = arcToCubicSegments(cx, cy, rx, ry, rot, la, sw, x, y);
        for (const [cp1, cp2, end] of segs) {
          cubicTo(cp1[0], cp1[1], cp2[0], cp2[1], end[0], end[1]);
        }
        lastCubicCp = null;
        lastQuadCp = null;
        lastCmd = C;
      } while (hasMoreNumbers());
    } else {
      cmd = "";
    }
  }

  flushSp();
  return result;
}

function makeEllipseSubPath(cx: number, cy: number, rx: number, ry: number): AeSubPath {
  const kx = rx * KAPPA;
  const ky = ry * KAPPA;
  return {
    vertices: [
      [cx, cy - ry],
      [cx + rx, cy],
      [cx, cy + ry],
      [cx - rx, cy],
    ],
    inTangents: [
      [-kx, 0],
      [0, -ky],
      [kx, 0],
      [0, ky],
    ],
    outTangents: [
      [kx, 0],
      [0, ky],
      [-kx, 0],
      [0, -ky],
    ],
    closed: true,
  };
}

function makeRectSubPath(x: number, y: number, w: number, h: number, rxIn: number, ryIn: number): AeSubPath {
  const rx = Math.min(w / 2, Math.max(0, rxIn));
  const ry = Math.min(h / 2, Math.max(0, ryIn));
  if (rx <= 0.01 && ry <= 0.01) {
    return {
      vertices: [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      inTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
      outTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
      closed: true,
    };
  }
  const kx = rx * KAPPA;
  const ky = ry * KAPPA;
  return {
    vertices: [
      [x + rx, y],
      [x + w - rx, y],
      [x + w, y + ry],
      [x + w, y + h - ry],
      [x + w - rx, y + h],
      [x + rx, y + h],
      [x, y + h - ry],
      [x, y + ry],
    ],
    inTangents: [
      [-kx, 0],
      [0, 0],
      [0, -ky],
      [0, 0],
      [kx, 0],
      [0, 0],
      [0, ky],
      [0, 0],
    ],
    outTangents: [
      [0, 0],
      [kx, 0],
      [0, 0],
      [0, ky],
      [0, 0],
      [-kx, 0],
      [0, 0],
      [0, -ky],
    ],
    closed: true,
  };
}

interface InheritedState {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLineCap?: string;
  strokeLineJoin?: string;
  opacity: number;
  fillOpacity?: number;
  strokeOpacity?: number;
  matrix: Mat2D;
}

export function parseSvgToAePaths(
  svgCode: string,
  options?: {
    targetWidth?: number;
    targetHeight?: number;
    defaultFill?: string;
    defaultStroke?: string;
    defaultStrokeWidth?: number;
  }
): ParsedSvgResult {
  const cleaned = svgCode
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<defs[\s\S]*?<\/defs>/gi, "")
    .replace(/<clipPath[\s\S]*?<\/clipPath>/gi, "")
    .replace(/<mask[\s\S]*?<\/mask>/gi, "");

  // Extract viewBox or width/height from <svg ...>
  let vb = { x: 0, y: 0, width: 100, height: 100 };
  const svgTagMatch = cleaned.match(/<svg\b([^>]*)>/i);
  if (svgTagMatch) {
    const svgAttrs = parseAttributes(svgTagMatch[1]);
    if (svgAttrs.viewbox) {
      const nums = (svgAttrs.viewbox.match(/[-+]?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number);
      if (nums.length >= 4 && nums[2] > 0 && nums[3] > 0) {
        vb = { x: nums[0], y: nums[1], width: nums[2], height: nums[3] };
      }
    } else if (svgAttrs.width && svgAttrs.height) {
      const w = parseFloat(svgAttrs.width);
      const h = parseFloat(svgAttrs.height);
      if (w > 0 && h > 0) vb = { x: 0, y: 0, width: w, height: h };
    }
  }

  // Compute uniform scale factor to fit targetWidth / targetHeight
  let scaleFactor = 1;
  if (options?.targetWidth && options?.targetHeight) {
    scaleFactor = Math.min(options.targetWidth / vb.width, options.targetHeight / vb.height);
  } else if (options?.targetWidth) {
    scaleFactor = options.targetWidth / vb.width;
  } else if (options?.targetHeight) {
    scaleFactor = options.targetHeight / vb.height;
  }

  const centerX = vb.x + vb.width / 2;
  const centerY = vb.y + vb.height / 2;

  const stack: InheritedState[] = [
    {
      fill: options?.defaultFill,
      stroke: options?.defaultStroke,
      strokeWidth: options?.defaultStrokeWidth,
      opacity: 1,
      matrix: matIdentity(),
    },
  ];

  const rawGroups: AeSvgPathGroup[] = [];
  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let m: RegExpExecArray | null;
  let shapeIdx = 0;

  while ((m = tagRe.exec(cleaned)) !== null) {
    const isClose = m[1] === "/";
    const tag = m[2].toLowerCase();
    const attrStr = m[3] || "";
    const isSelfClosing = m[4] === "/";

    if (isClose) {
      if ((tag === "g" || tag === "svg") && stack.length > 1) stack.pop();
      continue;
    }

    const attrs = parseAttributes(attrStr);
    const parent = stack[stack.length - 1];
    const localOp = attrs.opacity !== undefined ? parseFloat(attrs.opacity) : 1;
    const nextState: InheritedState = {
      fill: attrs.fill !== undefined ? attrs.fill : parent.fill,
      stroke: attrs.stroke !== undefined ? attrs.stroke : parent.stroke,
      strokeWidth: attrs["stroke-width"] !== undefined ? parseFloat(attrs["stroke-width"]) : parent.strokeWidth,
      strokeLineCap: attrs["stroke-linecap"] !== undefined ? attrs["stroke-linecap"] : parent.strokeLineCap,
      strokeLineJoin: attrs["stroke-linejoin"] !== undefined ? attrs["stroke-linejoin"] : parent.strokeLineJoin,
      opacity: parent.opacity * (Number.isNaN(localOp) ? 1 : localOp),
      fillOpacity: attrs["fill-opacity"] !== undefined ? parseFloat(attrs["fill-opacity"]) : parent.fillOpacity,
      strokeOpacity: attrs["stroke-opacity"] !== undefined ? parseFloat(attrs["stroke-opacity"]) : parent.strokeOpacity,
      matrix: attrs.transform ? matMul(parent.matrix, parseTransform(attrs.transform)) : parent.matrix,
    };

    if (tag === "g" || tag === "svg") {
      if (!isSelfClosing) stack.push(nextState);
      continue;
    }

    let subPaths: AeSubPath[] = [];
    let isOpenDefault = false;

    if (tag === "path" && attrs.d) {
      subPaths = parseSvgPathData(attrs.d);
    } else if (tag === "rect") {
      const x = parseFloat(attrs.x || "0");
      const y = parseFloat(attrs.y || "0");
      const w = parseFloat(attrs.width || "0");
      const h = parseFloat(attrs.height || "0");
      const rx = attrs.rx !== undefined ? parseFloat(attrs.rx) : attrs.ry !== undefined ? parseFloat(attrs.ry) : 0;
      const ry = attrs.ry !== undefined ? parseFloat(attrs.ry) : rx;
      if (w > 0 && h > 0) subPaths = [makeRectSubPath(x, y, w, h, rx, ry)];
    } else if (tag === "circle") {
      const cx = parseFloat(attrs.cx || "0");
      const cy = parseFloat(attrs.cy || "0");
      const r = parseFloat(attrs.r || "0");
      if (r > 0) subPaths = [makeEllipseSubPath(cx, cy, r, r)];
    } else if (tag === "ellipse") {
      const cx = parseFloat(attrs.cx || "0");
      const cy = parseFloat(attrs.cy || "0");
      const rx = parseFloat(attrs.rx || "0");
      const ry = parseFloat(attrs.ry || "0");
      if (rx > 0 && ry > 0) subPaths = [makeEllipseSubPath(cx, cy, rx, ry)];
    } else if (tag === "line") {
      isOpenDefault = true;
      const x1 = parseFloat(attrs.x1 || "0");
      const y1 = parseFloat(attrs.y1 || "0");
      const x2 = parseFloat(attrs.x2 || "0");
      const y2 = parseFloat(attrs.y2 || "0");
      subPaths = [{ vertices: [[x1, y1], [x2, y2]], inTangents: [[0, 0], [0, 0]], outTangents: [[0, 0], [0, 0]], closed: false }];
    } else if ((tag === "polygon" || tag === "polyline") && attrs.points) {
      isOpenDefault = tag === "polyline";
      const nums = (attrs.points.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number);
      const verts: Pt[] = [];
      for (let k = 0; k + 1 < nums.length; k += 2) verts.push([nums[k], nums[k + 1]]);
      if (verts.length >= 2) {
        subPaths = [
          {
            vertices: verts,
            inTangents: verts.map(() => [0, 0] as Pt),
            outTangents: verts.map(() => [0, 0] as Pt),
            closed: tag === "polygon",
          },
        ];
      }
    }

    if (subPaths.length === 0) continue;
    shapeIdx++;

    // Transform subPaths by inherited matrix, center around viewBox midpoint, and apply uniform scaleFactor
    const round2 = (n: number) => Math.round(n * 100) / 100;
    const mappedSubPaths: AeSubPath[] = subPaths.map((sp) => ({
      closed: sp.closed,
      vertices: sp.vertices.map((v) => {
        const tv = applyMatPt(nextState.matrix, v);
        return [round2((tv[0] - centerX) * scaleFactor), round2((tv[1] - centerY) * scaleFactor)] as Pt;
      }),
      inTangents: sp.inTangents.map((t) => {
        const tt = applyMatVec(nextState.matrix, t);
        return [round2(tt[0] * scaleFactor), round2(tt[1] * scaleFactor)] as Pt;
      }),
      outTangents: sp.outTangents.map((t) => {
        const tt = applyMatVec(nextState.matrix, t);
        return [round2(tt[0] * scaleFactor), round2(tt[1] * scaleFactor)] as Pt;
      }),
    }));

    const fillNorm = normalizeSvgColor(nextState.fill, isOpenDefault ? "none" : nextState.stroke ? "none" : "#16161a");
    const strokeNorm = normalizeSvgColor(nextState.stroke, "none");
    const matScale = Math.hypot(nextState.matrix[0], nextState.matrix[1]) || 1;
    const rawSw = nextState.strokeWidth !== undefined ? nextState.strokeWidth : 2;
    const scaledSw = Math.max(0.5, Math.round(rawSw * matScale * scaleFactor * 100) / 100);

    const group: AeSvgPathGroup = {
      name: attrs.id || `${tag}_${shapeIdx}`,
      subPaths: mappedSubPaths,
      fill: fillNorm,
      fillOpacity: (nextState.fillOpacity ?? 1) * nextState.opacity,
      stroke: strokeNorm,
      strokeWidth: strokeNorm && strokeNorm !== "none" ? scaledSw : 0,
      strokeLineCap: parseLineCap(nextState.strokeLineCap),
      strokeLineJoin: parseLineJoin(nextState.strokeLineJoin),
      strokeOpacity: (nextState.strokeOpacity ?? 1) * nextState.opacity,
    };
    rawGroups.push(group);
  }

  return { viewBox: vb, scaleFactor, paths: rawGroups };
}
