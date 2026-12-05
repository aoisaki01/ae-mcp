# Contributing to `ae-mcp`

Terima kasih sudah berkontribusi di **AE MCP Server** untuk Adobe After Effects 2024!

## Prasyarat Lokal

- **Windows 10/11 (x64)** dengan **Adobe After Effects 2024** (`v24.6.x`)
- **Node.js `>= 20`** (`npm`)
- PowerShell (untuk memasang ekstensi CEP)

## Setup Development

```powershell
git clone https://github.com/aoisaki01/ae-mcp.git
cd ae-mcp
npm install
npm run build
npm run install:cep
npm run test:smoke
```

## Aturan Wajib ExtendScript (ES3)

Seluruh berkas di `cep/com.ae.mcp.bridge/host/*.jsx` dieksekusi oleh `extendscript.dll` (**ECMAScript 3**):

1. **Jangan gunakan sintaks ES6+** (`const`, `let`, arrow function `=>`, template literal, destructuring, `Object.keys`, `Array.prototype.map/forEach`, `String.prototype.trim`). Gunakan `var`, `function`, dan loop `for`.
2. **Gunakan `JSON.parse` / `JSON.stringify`** hanya karena `json2.jsx` sudah dimuat di awal.
3. **Setiap mutasi DOM wajib dibungkus `AEMCP.withUndo(label, fn)`** agar seluruh operasi bisa di-undo dalam 1 klik (`Ctrl+Z`).
4. **Selalu dukung `layerId`** melalui `AEMCP.getLayer(comp, args)` — hindari bergantung hanya pada `layerIndex` karena penambahan layer baru selalu menggeser indeks layer lama `+1`.
5. **Reset Character Panel state saat membuat Text Layer**: selalu set `baselineShift = 0`, `fauxBold = false`, `fauxItalic = false`, dan nama font PostScript Windows yang terverifikasi (`SegoeUIBlack`, `ComicSansMS-Bold`, `Roboto-Bold`).
6. **Shape Group Paint Order**: tambahkan grup `"Body"` sebelum `"Shadow"` agar shadow dirender di belakang body.
7. **Headless `-noui` Mode**: `AfterFX.com -noui -m -s` sudah membuka `app.project` kosong saat boot — jangan memanggil `app.newProject()` di dalam skrip headless.

## Alur Menambah Tool Baru

1. Implementasikan handler ES3 di `cep/com.ae.mcp.bridge/host/` (`domains_1_5.jsx`, `domains_6_11.jsx`, atau `domains_macros.jsx`).
2. Daftarkan skema Zod & metadata tool di `src/tools/registerTools.ts`.
3. Sinkronkan bundle CEP dan verifikasi:
   ```powershell
   npm run build
   npm run install:cep
   npm run test:smoke
   ```
4. Jika menambah/mengubah macro visual, wajib render frame verifikasi via `ae_qa_render_stills_batch` sebelum membuka Pull Request.
