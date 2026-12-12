import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export type ToolProfile = "direct" | "full" | "production" | "core";

export const VALID_TOOL_PROFILES: readonly ToolProfile[] = [
  "direct",
  "production",
  "core",
  "full",
];

export function parseToolProfile(raw?: string): ToolProfile {
  if (raw === undefined || raw.trim() === "") {
    return "direct";
  }
  const normalized = raw.trim().toLowerCase();
  if (
    normalized === "direct" ||
    normalized === "production" ||
    normalized === "core" ||
    normalized === "full"
  ) {
    return normalized;
  }
  throw new Error(
    `Invalid AE_MCP_PROFILE "${raw}". Expected one of: ${VALID_TOOL_PROFILES.join(", ")}.`
  );
}

export interface AeConfig {
  aeSupportFiles: string;
  aerenderPath: string;
  afterFxComPath: string;
  afterFxExePath: string;
  presetsInstallDir: string;
  presetsUserDir: string;
  scriptsInstallDir: string;
  scriptsUserDir: string;
  prefsDir: string;
  cepHost: string;
  cepPort: number;
  cepToken: string;
  sessionFilePath: string;
  allowRawJsx: boolean;
  defaultTimeoutMs: number;
  toolProfile: ToolProfile;
}

export function getSessionFilePath(): string {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
  return path.join(localAppData, "ae-mcp", "session.json");
}

export function loadSessionOverride(): { host?: string; port?: number; token?: string } {
  const sf = getSessionFilePath();
  if (!fs.existsSync(sf)) return {};
  try {
    return JSON.parse(fs.readFileSync(sf, "utf8"));
  } catch {
    return {};
  }
}

export function getConfig(): AeConfig {
  const aeSupportFiles =
    process.env.AE_SUPPORT_FILES ||
    "C:\\Program Files\\Adobe\\Adobe After Effects 2024\\Support Files";
  const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
  const docs = path.join(os.homedir(), "Documents");
  const session = loadSessionOverride();
  const toolProfile = parseToolProfile(process.env.AE_MCP_PROFILE);

  return {
    aeSupportFiles,
    aerenderPath: path.join(aeSupportFiles, "aerender.exe"),
    afterFxComPath: path.join(aeSupportFiles, "AfterFX.com"),
    afterFxExePath: path.join(aeSupportFiles, "AfterFX.exe"),
    presetsInstallDir: path.join(aeSupportFiles, "Presets"),
    presetsUserDir: path.join(docs, "Adobe", "After Effects 2024", "User Presets"),
    scriptsInstallDir: path.join(aeSupportFiles, "Scripts"),
    scriptsUserDir: path.join(appData, "Adobe", "After Effects", "24.6", "Scripts"),
    prefsDir: path.join(appData, "Adobe", "After Effects", "24.6"),
    cepHost: process.env.AE_MCP_HOST || session.host || "127.0.0.1",
    cepPort: Number(process.env.AE_MCP_PORT || session.port || 49152),
    cepToken: process.env.AE_MCP_TOKEN || session.token || "",
    sessionFilePath: getSessionFilePath(),
    allowRawJsx: toolProfile === "direct" ? false : process.env.ALLOW_RAW_JSX === "true",
    defaultTimeoutMs: Number(process.env.AE_MCP_TIMEOUT_MS || 30000),
    toolProfile,
  };
}
