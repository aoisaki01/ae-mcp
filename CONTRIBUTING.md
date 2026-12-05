# Contributing to ae-mcp

## Prerequisites

- Windows 10 or 11 (x64) with Adobe After Effects 2024 (`v24.6.x`)
- Node.js 20 or newer
- PowerShell (for the CEP installer script)

## Local setup

```powershell
git clone https://github.com/aoisaki01/ae-mcp.git
cd ae-mcp
npm install
npm run build
npm run install:cep
npm run test:smoke
```

## ExtendScript ES3 rules

Everything under `cep/com.ae.mcp.bridge/host/*.jsx` runs inside `extendscript.dll`, which is ECMAScript 3. Follow these rules when editing host files:

1. Avoid ES6+ syntax (`const`, `let`, arrow functions, template literals, destructuring, `Object.keys`, `Array.prototype.map`, `Array.prototype.forEach`, `String.prototype.trim`). Stick to `var`, `function`, and standard `for` loops.
2. `JSON.parse` and `JSON.stringify` are available only because `json2.jsx` loads first.
3. Wrap every DOM mutation in `AEMCP.withUndo(label, fn)` so `Ctrl+Z` reverts the whole call cleanly.
4. Accept `layerId` through `AEMCP.getLayer(comp, args)` on any layer-targeting handler. Relying only on `layerIndex` breaks whenever a new layer gets inserted at index 1.
5. Reset `baselineShift = 0`, `fauxBold = false`, and `fauxItalic = false` when creating text layers so old Character Panel state does not leak into generated comps. Use verified Windows PostScript names (`SegoeUIBlack`, `ComicSansMS-Bold`, `Roboto-Bold`).
6. In shape layers, add the `Body` vector group before `Shadow` because After Effects paints groups top to bottom.
7. In headless scripts run via `AfterFX.com -noui -m -s`, never call `app.newProject()`. Headless boot already opens an empty project, and calling `app.newProject()` causes After Effects to exit with code 1.

## Adding a new tool

1. Add the ES3 handler in `cep/com.ae.mcp.bridge/host/` (`domains_1_5.jsx`, `domains_6_11.jsx`, or `domains_macros.jsx`).
2. Register the Zod schema and handler mapping in `src/tools/registerTools.ts`.
3. Rebuild, sync the CEP bundle, and run the smoke test:

```powershell
npm run build
npm run install:cep
npm run test:smoke
```

4. If the change affects visual output, render verification stills with `ae_qa_render_stills_batch` and inspect them before opening a pull request.
