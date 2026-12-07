"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Terminal } from "lucide-react";

const INSTALL_CMD = `git clone https://github.com/aoisaki01/ae-mcp.git
cd ae-mcp
npm install
npm run build
npm run install:cep
npm run test:smoke`;

const MCP_CONFIG = `{
  "mcpServers": {
    "after-effects": {
      "command": "node",
      "args": ["C:\\\\path\\\\to\\\\ae-mcp\\\\dist\\\\index.js"],
      "env": {
        "AE_MCP_PROFILE": "full",
        "ALLOW_RAW_JSX": "false"
      }
    }
  }
}`;

export function QuickStartSection() {
  const [copiedStep, setCopiedStep] = useState<"install" | "config" | null>(null);

  const copyText = async (which: "install" | "config", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStep(which);
      setTimeout(() => setCopiedStep(null), 1600);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <section id="setup" className="border-b border-white/10 bg-[#0E0E16] py-16 sm:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-[720px]">
          <h2 className="font-display text-[30px] font-bold tracking-[-0.03em] text-white sm:text-[38px]">
            Quick Start &amp; Render Queue Setup
          </h2>
          <p className="mt-2 text-[15px] leading-[1.6] text-[#A6ACC0]">
            Requires Windows 10 or 11 (x64), Adobe After Effects 2024 (v24.6.x), and Node.js 20 or newer. Setup takes less than two minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: 1-Click Install & Smoke Test */}
          <div className="overflow-hidden rounded-lg border border-white/12 bg-[#14141D] lg:col-span-6">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A25] px-4 py-2.5 text-[12px]">
              <span className="flex items-center gap-2 font-medium text-white">
                <Terminal className="h-3.5 w-3.5 text-[#9999FF]" />
                1. Build &amp; Install CEP Extension
              </span>
              <button
                type="button"
                onClick={() => copyText("install", INSTALL_CMD)}
                className="inline-flex items-center gap-1 rounded border border-white/12 bg-[#111119] px-2.5 py-1 font-mono text-[11px] text-white hover:border-[#2D8CFF]"
              >
                {copiedStep === "install" ? (
                  <>
                    <Check className="h-3 w-3 text-[#24C768]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[#9BA0B4]" />
                    <span>Copy Commands</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 sm:p-5">
              <pre className="overflow-x-auto rounded border border-white/10 bg-[#09090D] p-3.5 font-mono text-[12px] leading-[1.6] text-[#E2E6F6]">
                {INSTALL_CMD}
              </pre>

              <div className="mt-4 rounded border border-[#24C768]/30 bg-[#101B16] p-3 font-mono text-[11px] leading-[1.55] text-[#98EAB9]">
                <div>[ae-mcp-server] Ready on stdio (v3.0.0 | 112 tools, 4 resources, 4 prompts)</div>
                <div>ae_list_presets: 702 · ae_audio_detect_beats: 125 BPM · aerender: 24.6.1x2</div>
                <div>ALL V3.0 SMOKE TESTS PASSED!</div>
              </div>
            </div>
          </div>

          {/* Right: MCP Client Config & Agent Skill */}
          <div className="overflow-hidden rounded-lg border border-white/12 bg-[#14141D] lg:col-span-6">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A25] px-4 py-2.5 text-[12px]">
              <span className="font-medium text-white">
                2. Connect Your AI Agent (stdio)
              </span>
              <button
                type="button"
                onClick={() => copyText("config", MCP_CONFIG)}
                className="inline-flex items-center gap-1 rounded border border-white/12 bg-[#111119] px-2.5 py-1 font-mono text-[11px] text-white hover:border-[#2D8CFF]"
              >
                {copiedStep === "config" ? (
                  <>
                    <Check className="h-3 w-3 text-[#24C768]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[#9BA0B4]" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 sm:p-5">
              <pre className="overflow-x-auto rounded border border-white/10 bg-[#09090D] p-3.5 font-mono text-[12px] leading-[1.6] text-[#D8DCF0]">
                {MCP_CONFIG}
              </pre>

              <div className="mt-4 flex flex-col justify-between gap-3 rounded border border-white/10 bg-[#181824] p-3.5 sm:flex-row sm:items-center">
                <div className="text-[13px] leading-[1.5] text-[#C6CBE0]">
                  Include <code className="font-mono text-[#9999FF]">skills/ae-video-production</code> or use built-in MCP prompts so your agent defaults to v3.0 Studio tools, layout audits, and inline PNG checks.
                </div>
                <a
                  href="https://github.com/aoisaki01/ae-mcp/tree/main/skills/ae-video-production"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded border border-[#9999FF]/40 bg-[#9999FF]/15 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#9999FF]/25"
                >
                  <span>Read Skill</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
