import { getConfig } from "../config.js";

export interface RpcEnvelope {
  ok: boolean;
  data?: unknown;
  warnings?: string[];
  error?: {
    code: string;
    message: string;
    line?: number;
  };
}

export async function callCepBridge(
  command: string,
  args: Record<string, unknown> = {},
  timeoutMs?: number
): Promise<RpcEnvelope> {
  const cfg = getConfig();
  const url = `http://${cfg.cepHost}:${cfg.cepPort}/rpc`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs ?? cfg.defaultTimeoutMs);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-AE-MCP-Token": cfg.cepToken,
      },
      body: JSON.stringify({ command, args }),
      signal: controller.signal,
    });

    const text = await res.text();
    try {
      return JSON.parse(text) as RpcEnvelope;
    } catch {
      return {
        ok: false,
        error: {
          code: "INVALID_BRIDGE_JSON",
          message: `CEP bridge returned non-JSON (HTTP ${res.status}): ${text.slice(0, 300)}`,
        },
      };
    }
  } catch (err: unknown) {
    const e = err as { name?: string; message?: string; cause?: { code?: string } };
    const isConnRefused =
      e?.cause?.code === "ECONNREFUSED" ||
      String(e?.message || "").includes("fetch failed");
    return {
      ok: false,
      error: {
        code: e?.name === "AbortError" ? "TIMEOUT" : isConnRefused ? "CEP_UNREACHABLE" : "BRIDGE_ERROR",
        message: isConnRefused
          ? `Tidak dapat terhubung ke CEP Bridge di ${url}. Pastikan Adobe After Effects 2024 sedang berjalan dan panel "Window > Extensions > AE MCP Bridge" terbuka (serta jalankan npm run install:cep terlebih dahulu).`
          : `CEP bridge error: ${e?.message || String(err)}`,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
