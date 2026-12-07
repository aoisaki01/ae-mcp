import { spawn } from "node:child_process";
import fs from "node:fs";
import { resolveFfmpegPath } from "./audioBeats.js";

export interface McpImageBlock {
  type: "image";
  data: string;
  mimeType: "image/png";
}

function downscalePngWithFfmpeg(filePath: string, maxWidth: number): Promise<Buffer | null> {
  const ffmpeg = resolveFfmpegPath();
  return new Promise((resolve) => {
    const child = spawn(
      ffmpeg,
      [
        "-v",
        "error",
        "-i",
        filePath,
        "-vf",
        `scale='min(${Math.max(160, Math.round(maxWidth))},iw)':-2`,
        "-compression_level",
        "9",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "pipe:1",
      ],
      { windowsHide: true }
    );
    const chunks: Buffer[] = [];
    child.stdout.on("data", (d: Buffer) => chunks.push(d));
    child.on("error", () => resolve(null));
    child.on("close", (code) => {
      if (code === 0 && chunks.length > 0) resolve(Buffer.concat(chunks));
      else resolve(null);
    });
  });
}

/**
 * Reads a rendered PNG frame and returns an MCP ImageContent block, downscaling
 * large frames in memory via ffmpeg so the LLM sees the rendered comp directly
 * without overflowing its context window.
 */
export async function loadPngAsImageContent(
  filePath: string,
  maxWidth = 720
): Promise<McpImageBlock | null> {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const stat = fs.statSync(filePath);
    if (stat.size === 0) return null;

    if (stat.size <= 260_000) {
      return {
        type: "image",
        data: fs.readFileSync(filePath).toString("base64"),
        mimeType: "image/png",
      };
    }

    const scaled = await downscalePngWithFfmpeg(filePath, maxWidth);
    if (scaled && scaled.byteLength > 0) {
      return {
        type: "image",
        data: scaled.toString("base64"),
        mimeType: "image/png",
      };
    }

    // Fallback if ffmpeg is not installed and raw file is reasonably sized
    if (stat.size <= 2_000_000) {
      return {
        type: "image",
        data: fs.readFileSync(filePath).toString("base64"),
        mimeType: "image/png",
      };
    }
    return null;
  } catch {
    return null;
  }
}
