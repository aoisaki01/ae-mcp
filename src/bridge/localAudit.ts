import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getConfig } from "../config.js";

function walkFiles(dir: string, extFilter?: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of entries) {
      const full = path.join(current, ent.name);
      if (ent.isDirectory()) {
        stack.push(full);
      } else if (!extFilter || extFilter.includes(path.extname(ent.name).toLowerCase())) {
        results.push(full);
      }
    }
  }
  return results.sort();
}

export function listLocalPresets(params: {
  scope?: "all" | "installation" | "user";
  category?: string;
  query?: string;
}) {
  const cfg = getConfig();
  const scope = params.scope || "all";
  const cat = params.category?.toLowerCase() || "";
  const q = params.query?.toLowerCase() || "";

  const out: Array<{ name: string; category: string; scope: string; path: string; sizeBytes: number }> = [];

  const scan = (baseDir: string, tag: "installation" | "user") => {
    for (const f of walkFiles(baseDir, [".ffx"])) {
      const rel = path.relative(baseDir, f);
      const category = path.dirname(rel) === "." ? "(root)" : path.dirname(rel);
      const name = path.basename(f);
      if (cat && !category.toLowerCase().includes(cat)) continue;
      if (q && !`${name} ${category}`.toLowerCase().includes(q)) continue;
      const st = fs.statSync(f);
      out.push({ name, category, scope: tag, path: f, sizeBytes: st.size });
    }
  };

  if (scope === "all" || scope === "installation") scan(cfg.presetsInstallDir, "installation");
  if (scope === "all" || scope === "user") scan(cfg.presetsUserDir, "user");

  return { total: out.length, presets: out };
}

export function listLocalScripts(params: {
  scope?: "all" | "root" | "panels" | "startup" | "user";
  query?: string;
}) {
  const cfg = getConfig();
  const scope = params.scope || "all";
  const q = params.query?.toLowerCase() || "";
  const out: Array<{ name: string; scope: string; path: string; isJsxbin: boolean }> = [];

  const addFile = (f: string, tag: string) => {
    const name = path.basename(f);
    if (q && !`${name} ${f}`.toLowerCase().includes(q)) return;
    let isJsxbin = path.extname(f).toLowerCase() === ".jsxbin";
    if (!isJsxbin) {
      try {
        const head = fs.readFileSync(f, "utf8").slice(0, 16);
        if (head.startsWith("@JSXBIN@")) isJsxbin = true;
      } catch {}
    }
    out.push({ name, scope: tag, path: f, isJsxbin });
  };

  const scanDir = (dir: string, tag: string, recursive = true) => {
    if (!fs.existsSync(dir)) return;
    const files = recursive
      ? walkFiles(dir, [".jsx", ".jsxbin"])
      : fs
          .readdirSync(dir, { withFileTypes: true })
          .filter((e) => e.isFile() && [".jsx", ".jsxbin"].includes(path.extname(e.name).toLowerCase()))
          .map((e) => path.join(dir, e.name));
    for (const f of files) addFile(f, tag);
  };

  if (scope === "all" || scope === "root") scanDir(cfg.scriptsInstallDir, "root", false);
  if (scope === "all" || scope === "panels") scanDir(path.join(cfg.scriptsInstallDir, "ScriptUI Panels"), "panels");
  if (scope === "all" || scope === "startup") scanDir(path.join(cfg.scriptsInstallDir, "Startup"), "startup");
  if (scope === "all" || scope === "user") scanDir(cfg.scriptsUserDir, "user");

  return { total: out.length, scripts: out };
}

export function listLocalRenderTemplates(includeHidden = false) {
  const cfg = getConfig();
  const parseHexPrefsTemplates = (filePath: string): string[] => {
    if (!fs.existsSync(filePath)) return [];
    const text = fs.readFileSync(filePath, "utf8").replace(/\\\r?\n\s*/g, "");
    const found: string[] = [];
    // AE stores template names inside hex blobs as 00"<Name>"000000...
    const re = /00"([^"\r\n]{2,100})"000000/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const name = m[1];
      if (/^[A-Za-z0-9]{4}$/.test(name) && !name.includes(" ")) continue;
      if (includeHidden || !name.startsWith("_HIDDEN")) {
        if (!found.includes(name)) found.push(name);
      }
    }
    return found;
  };

  const rsFile = path.join(cfg.prefsDir, "Adobe After Effects 24.6 Prefs-indep-render.txt");
  const omFile = path.join(cfg.prefsDir, "Adobe After Effects 24.6 Prefs-indep-output.txt");

  return {
    source: "local_prefs",
    renderSettingsTemplates: parseHexPrefsTemplates(rsFile),
    outputModuleTemplates: parseHexPrefsTemplates(omFile),
  };
}

export interface StaticMenuEntry {
  id: number;
  group: string;
  key: string;
  label: string;
}

let cachedMenuIds: StaticMenuEntry[] | null = null;

export function findStaticMenuCommandId(query: string): StaticMenuEntry[] {
  if (!cachedMenuIds) {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const jsonPath = path.resolve(__dirname, "../../src/data/menuIds.json");
    if (fs.existsSync(jsonPath)) {
      cachedMenuIds = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as StaticMenuEntry[];
    } else {
      cachedMenuIds = [];
    }
  }
  const q = query.toLowerCase();
  return cachedMenuIds.filter(
    (e) =>
      e.label.toLowerCase().includes(q) ||
      e.key.toLowerCase().includes(q) ||
      String(e.id) === q
  );
}
