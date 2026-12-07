import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getConfig } from "../config.js";

const AERENDER_EXIT_CODES: Record<number, string> = {
  0: "OK (render completed without errors)",
  1: "Application failure",
  2: "Usage / argument error",
  3: "Syntax error (logged to stdout)",
  4: "Syntax error (logged to file)",
  5: "Scripting error (logged to stdout)",
  6: "Scripting error (logged to file)",
  7: "aerender runtime error (logged to stdout)",
  8: "aerender runtime error (logged to file)",
  9: "After Effects runtime error (logged to stdout)",
  10: "After Effects runtime error (logged to file)",
  11: "Cannot open TCP socket to aerender parent",
  12: "Unexpected render queue / script error",
  13: "commandLineRenderer.jsx missing or gAECommandLineRenderer undefined",
  15: "Version printed (-version)",
};

export interface AerenderParams {
  projectPath?: string;
  teamProject?: string;
  compName?: string;
  rqIndex?: number;
  rsTemplate?: string;
  renderSettings?: string;
  omTemplate?: string;
  outputSettings?: string;
  outputPath?: string;
  logPath?: string;
  startFrame?: number;
  endFrame?: number;
  increment?: number;
  memUsage?: [number, number];
  mfr?: { enabled: boolean; maxCpuPct: number };
  verbosity?: "ERRORS" | "ERRORS_AND_PROGRESS";
  close?: "DO_NOT_SAVE_CHANGES" | "SAVE_CHANGES" | "DO_NOT_CLOSE";
  reuse?: boolean;
  sound?: boolean;
  continueOnMissingFootage?: boolean;
  versionOnly?: boolean;
}

export async function runAerender(params: AerenderParams): Promise<{
  ok: boolean;
  data: {
    exitCode: number;
    exitMeaning: string;
    commandLine: string[];
    stdout: string;
    stderr: string;
    durationMs: number;
    outputPath?: string;
  };
}> {
  const cfg = getConfig();
  if (!fs.existsSync(cfg.aerenderPath)) {
    throw new Error(`aerender.exe not found at: ${cfg.aerenderPath}`);
  }

  const args: string[] = [];
  if (params.versionOnly) {
    args.push("-version");
  } else {
    if (params.reuse) args.push("-reuse");
    if (params.projectPath) args.push("-project", params.projectPath);
    if (params.teamProject) args.push("-teamproject", params.teamProject);
    if (params.compName) args.push("-comp", params.compName);
    if (params.rqIndex !== undefined) args.push("-rqindex", String(params.rqIndex));
    if (params.rsTemplate) args.push("-RStemplate", params.rsTemplate);
    if (params.renderSettings) args.push("-renderSettings", params.renderSettings);
    if (params.omTemplate) args.push("-OMtemplate", params.omTemplate);
    if (params.outputSettings) args.push("-outputSettings", params.outputSettings);
    if (params.outputPath) args.push("-output", params.outputPath);
    if (params.logPath) args.push("-log", params.logPath);
    if (params.startFrame !== undefined) args.push("-s", String(params.startFrame));
    if (params.endFrame !== undefined) args.push("-e", String(params.endFrame));
    if (params.increment !== undefined) args.push("-i", String(params.increment));
    if (params.memUsage) args.push("-mem_usage", String(params.memUsage[0]), String(params.memUsage[1]));
    if (params.mfr) args.push("-mfr", params.mfr.enabled ? "ON" : "OFF", String(params.mfr.maxCpuPct));
    if (params.verbosity) args.push("-v", params.verbosity);
    if (params.close) args.push("-close", params.close);
    if (params.sound !== undefined) args.push("-sound", params.sound ? "ON" : "OFF");
    if (params.continueOnMissingFootage) args.push("-continueOnMissingFootage");
  }

  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn(cfg.aerenderPath, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString("utf8")));
    child.stderr.on("data", (d) => (stderr += d.toString("utf8")));
    child.on("close", (code) => {
      const exitCode = code ?? -1;
      const ok = params.versionOnly ? (exitCode === 0 || exitCode === 15) : exitCode === 0;
      resolve({
        ok,
        data: {
          exitCode,
          exitMeaning: AERENDER_EXIT_CODES[exitCode] || `Exit code ${exitCode}`,
          commandLine: [cfg.aerenderPath, ...args],
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          durationMs: Date.now() - started,
          outputPath: params.outputPath,
        },
      });
    });
  });
}

export async function runHeadlessJsx(params: {
  scriptPath?: string;
  jsxCode?: string;
  inputPayload?: unknown;
  timeoutMs?: number;
}): Promise<{
  ok: boolean;
  data?: { exitCode: number; resultJson: unknown; stderr: string; durationMs: number };
  error?: { code: string; message: string };
}> {
  const cfg = getConfig();
  if (!cfg.allowRawJsx && params.jsxCode) {
    return {
      ok: false,
      error: {
        code: "RAW_JSX_DISABLED",
        message: "ALLOW_RAW_JSX=true diperlukan untuk menjalankan jsxCode arbitrer via AfterFX.com.",
      },
    };
  }
  if (!fs.existsSync(cfg.afterFxComPath)) {
    return {
      ok: false,
      error: { code: "BINARY_NOT_FOUND", message: `AfterFX.com tidak ditemukan di ${cfg.afterFxComPath}` },
    };
  }

  const id = crypto.randomUUID();
  const tmpDir = os.tmpdir();
  const inFile = path.join(tmpDir, `ae_mcp_in_${id}.json`);
  const outFile = path.join(tmpDir, `ae_mcp_out_${id}.json`);
  const wrapperFile = path.join(tmpDir, `ae_mcp_run_${id}.jsx`);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const hostDir = path.resolve(__dirname, "../../cep/com.ae.mcp.bridge/host").replace(/\\/g, "/");
  const outEsc = outFile.replace(/\\/g, "/");
  const inEsc = inFile.replace(/\\/g, "/");
  const wrapperPosix = wrapperFile.replace(/\\/g, "/");

  fs.writeFileSync(inFile, JSON.stringify(params.inputPayload ?? {}), "utf8");

  const body = params.scriptPath
    ? `return $.evalFile(new File("${params.scriptPath.replace(/\\/g, "/")}"));`
    : String(params.jsxCode || "");

  const wrapper = [
    `$.evalFile(new File("${hostDir}/json2.jsx"));`,
    `$.evalFile(new File("${hostDir}/helpers.jsx"));`,
    `$.evalFile(new File("${hostDir}/domains_1_5.jsx"));`,
    `$.evalFile(new File("${hostDir}/domains_6_11.jsx"));`,
    `$.evalFile(new File("${hostDir}/domains_macros.jsx"));`,
    `$.evalFile(new File("${hostDir}/domains_v3.jsx"));`,
    `var __inF = new File("${inEsc}"); __inF.open("r"); __inF.encoding = "UTF-8"; var AEMCP_INPUT = JSON.parse(__inF.read()); __inF.close();`,
    `var __res = { ok: true, data: null };`,
    `try {`,
    `  app.beginSuppressDialogs();`,
    `  __res.data = (function () { ${body} })();`,
    `} catch (e) {`,
    `  __res = { ok: false, error: { name: e.name, message: e.message, line: e.line } };`,
    `} finally {`,
    `  try { app.endSuppressDialogs(false); } catch (e2) {}`,
    `  var __outF = new File("${outEsc}"); __outF.open("w"); __outF.encoding = "UTF-8"; __outF.write(JSON.stringify(__res)); __outF.close();`,
    `  app.quit();`,
    `}`,
  ].join("\n");

  fs.writeFileSync(wrapperFile, wrapper, "utf8");

  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn(
      cfg.afterFxComPath,
      ["-noui", "-m", "-s", `try{$.evalFile(new File("${wrapperPosix}"));}catch(e){app.quit();}`],
      { windowsHide: true }
    );
    let stderr = "";
    const timer = setTimeout(() => {
      try { child.kill(); } catch {}
    }, params.timeoutMs ?? 120000);

    child.stderr.on("data", (d) => (stderr += d.toString("utf8")));
    child.on("close", (code) => {
      clearTimeout(timer);
      let resultJson: unknown = null;
      if (fs.existsSync(outFile)) {
        try {
          resultJson = JSON.parse(fs.readFileSync(outFile, "utf8"));
        } catch (e) {
          resultJson = { parseError: String(e) };
        }
      }
      for (const f of [inFile, outFile, wrapperFile]) {
        try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch {}
      }
      resolve({
        ok: (code ?? -1) === 0,
        data: {
          exitCode: code ?? -1,
          resultJson,
          stderr: stderr.trim(),
          durationMs: Date.now() - started,
        },
      });
    });
  });
}
