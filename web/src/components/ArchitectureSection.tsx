"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Lock, Monitor, Terminal } from "lucide-react";
import { assetUrl } from "@/lib/paths";

type CurveId = "linear" | "expo" | "boil";

const CURVES: Record<
  CurveId,
  {
    name: string;
    subtitle: string;
    pathD: string;
    transition: { duration: number; ease?: [number, number, number, number]; repeat: number; repeatDelay: number };
    aeCode: string;
  }
> = {
  linear: {
    name: "Linear",
    subtitle: "Constant velocity, no temporal ease.",
    pathD: "M 20 130 L 280 20",
    transition: { duration: 1.4, ease: [0, 0, 1, 1], repeat: Infinity, repeatDelay: 0.4 },
    aeCode: "inType: 'LINEAR', outType: 'LINEAR'",
  },
  expo: {
    name: "Easy Ease (Expo Out)",
    subtitle: "Default curve for pop-ins, wipes, and stage drops.",
    pathD: "M 20 130 C 48 24, 105 20, 280 20",
    transition: { duration: 1.4, ease: [0.16, 1, 0.3, 1], repeat: Infinity, repeatDelay: 0.4 },
    aeCode: "new KeyframeEase(0, 74)",
  },
  boil: {
    name: "6fps Stepped Boil",
    subtitle: "posterizeTime(6) steps every 5 frames at 30fps.",
    pathD:
      "M 20 130 L 63 130 L 63 108 L 106 108 L 106 86 L 150 86 L 150 64 L 193 64 L 193 42 L 236 42 L 236 20 L 280 20",
    transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1], repeat: Infinity, repeatDelay: 0.4 },
    aeCode: "posterizeTime(6); random(0, 1000);",
  },
};

export function ArchitectureSection() {
  const [curve, setCurve] = useState<CurveId>("expo");
  const activeCurve = CURVES[curve];

  return (
    <section id="architecture" className="border-b border-white/10 bg-[#0E0E16] py-16 sm:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-[740px]">
          <h2 className="font-display text-[30px] font-bold tracking-[-0.03em] text-white sm:text-[38px]">
            Dual-Channel Architecture &amp; Motion Graph
          </h2>
          <p className="mt-2 text-[15px] leading-[1.6] text-[#A6ACC0]">
            The server talks to an open After Effects window over a local CEP 11/12 HTTP bridge when you want interactive live edits, or launches headless CLI workers when After Effects is closed.
          </p>
        </div>

        {/* Animated Architecture Diagram */}
        <div className="mb-8 rounded-lg border border-white/12 bg-[#14141D] p-5 sm:p-7">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Left: MCP Server */}
            <div className="rounded-md border border-[#9999FF]/40 bg-[#181826] p-4 lg:col-span-4">
              <div className="flex items-center justify-between text-[12px] text-[#C8CBFF]">
                <span className="font-mono font-semibold">NODE.JS + ZOD</span>
                <Cpu className="h-4 w-4 text-[#9999FF]" />
              </div>
              <div className="mt-2 font-display text-[19px] font-bold text-white">
                ae-mcp-server v3.0 (112 Tools)
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.5] text-[#9BA0B4]">
                Speaks MCP over stdio with 4 resources, 4 prompts, inline PNG vision, SVG-to-shapes parsing, profile filtering, and Zod validation.
              </p>
            </div>

            {/* Animated Signal Connector SVG */}
            <div className="hidden justify-center lg:col-span-2 lg:flex">
              <svg viewBox="0 0 180 150" className="h-36 w-full" fill="none" aria-hidden="true">
                <path d="M 0 75 C 55 75, 70 25, 180 25" stroke="#2D8CFF" strokeOpacity="0.35" strokeWidth="2" />
                <motion.path
                  d="M 0 75 C 55 75, 70 25, 180 25"
                  stroke="#2D8CFF"
                  strokeWidth="2.5"
                  strokeDasharray="10 18"
                  animate={{ strokeDashoffset: [0, -56] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                />

                <path d="M 0 75 L 180 75" stroke="#9999FF" strokeOpacity="0.35" strokeWidth="2" />
                <motion.path
                  d="M 0 75 L 180 75"
                  stroke="#9999FF"
                  strokeWidth="2.5"
                  strokeDasharray="10 18"
                  animate={{ strokeDashoffset: [0, -56] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: "linear" }}
                />

                <path d="M 0 75 C 55 75, 70 125, 180 125" stroke="#24C768" strokeOpacity="0.35" strokeWidth="2" />
                <motion.path
                  d="M 0 75 C 55 75, 70 125, 180 125"
                  stroke="#24C768"
                  strokeWidth="2.5"
                  strokeDasharray="10 18"
                  animate={{ strokeDashoffset: [0, -56] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
                />
              </svg>
            </div>

            {/* Right: 3 Execution Channels */}
            <div className="space-y-3 lg:col-span-6">
              <div className="rounded-md border border-[#2D8CFF]/35 bg-[#121622] p-3.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="flex items-center gap-2 font-semibold text-[#54B8FF]">
                    <Monitor className="h-4 w-4" />
                    Channel A: Live CEP Extension (CSXS 11/12)
                  </span>
                  <span className="font-mono text-[11px] text-[#9BA0B4]">127.0.0.1:49152</span>
                </div>
                <p className="mt-1 text-[13px] text-[#B6BBD0]">
                  Runs 107 ExtendScript ES3 handlers inside the active AE session via CSInterface.evalScript, wrapped in single Ctrl+Z UndoGroups with permanent layerId lookup.
                </p>
              </div>

              <div className="rounded-md border border-[#9999FF]/35 bg-[#161524] p-3.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="flex items-center gap-2 font-semibold text-[#C8CBFF]">
                    <Terminal className="h-4 w-4" />
                    Channel B: Headless CLI &amp; Multi-Frame Render
                  </span>
                  <span className="font-mono text-[11px] text-[#9BA0B4]">AfterFX.com -noui -m -s</span>
                </div>
                <p className="mt-1 text-[13px] text-[#B6BBD0]">
                  Preloads all 107 handlers for unattended .aep assembly (16:9 studio comp built in 9.6s) and delegates H.264 MP4 output to aerender.exe.
                </p>
              </div>

              <div className="rounded-md border border-[#24C768]/35 bg-[#121D18] p-3.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="flex items-center gap-2 font-semibold text-[#7AE8A8]">
                    <Lock className="h-4 w-4" />
                    Channel C: Local Scanners, Audio Beats &amp; Security
                  </span>
                  <span className="font-mono text-[11px] text-[#9BA0B4]">AE_MCP_PROFILE=full</span>
                </div>
                <p className="mt-1 text-[13px] text-[#B6BBD0]">
                  Scans 702 .ffx presets, 23 scripts, 555 MenuIDs, and local ffmpeg audio beats with zero AE round-trips, locked to localhost plus random session tokens.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Grid: Live CEP Screenshot + Interactive Graph Editor */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Live CEP Proof Screenshot */}
          <div className="overflow-hidden rounded-lg border border-white/12 bg-[#14141D] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A25] px-4 py-2 text-[12px]">
              <span className="font-medium text-white">
                CEP Bridge Running Inside After Effects 2024
              </span>
              <span className="rounded bg-[#24C768]/15 px-2 py-0.5 font-mono text-[11px] text-[#7AE8A8]">
                Status: Listening
              </span>
            </div>
            <div className="p-3 bg-[#0C0C12]">
              <img
                src={assetUrl("/media/showcase/ae_cep_bridge_live.png")}
                alt="AE MCP Bridge panel listening inside Adobe After Effects 2024"
                className="w-full rounded border border-white/10"
              />
            </div>
          </div>

          {/* Interactive AE Speed Graph Editor Widget */}
          <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-white/12 bg-[#14141D] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A25] px-4 py-2 text-[12px]">
                <span className="font-medium text-white">Value Graph Editor Preview</span>
                <span className="font-mono text-[11px] text-[#9999FF]">Interpolation</span>
              </div>

              <div className="p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {(Object.keys(CURVES) as CurveId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCurve(id)}
                      className={`rounded border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        curve === id
                          ? "border-[#9999FF] bg-[#9999FF]/20 text-white"
                          : "border-white/10 bg-[#1A1A26] text-[#9BA0B4] hover:text-white"
                      }`}
                    >
                      {CURVES[id].name}
                    </button>
                  ))}
                </div>

                <p className="mb-3 text-[13px] text-[#A6ACC0]">{activeCurve.subtitle}</p>

                {/* SVG Curve Viewport */}
                <div className="rounded border border-white/10 bg-[#0B0B11] p-3">
                  <svg viewBox="0 0 300 150" className="h-36 w-full" fill="none">
                    {/* Grid lines */}
                    <line x1="20" y1="20" x2="280" y2="20" stroke="#ffffff" strokeOpacity="0.08" />
                    <line x1="20" y1="75" x2="280" y2="75" stroke="#ffffff" strokeOpacity="0.06" strokeDasharray="3 3" />
                    <line x1="20" y1="130" x2="280" y2="130" stroke="#ffffff" strokeOpacity="0.08" />

                    {/* Curve Path */}
                    <motion.path
                      key={curve}
                      d={activeCurve.pathD}
                      stroke="#9999FF"
                      strokeWidth="3"
                      initial={{ pathLength: 0.15 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45 }}
                    />

                    {/* Keyframe Handles */}
                    <rect x="16" y="126" width="8" height="8" transform="rotate(45 20 130)" fill="#2D8CFF" stroke="#fff" strokeWidth="1" />
                    <rect x="276" y="16" width="8" height="8" transform="rotate(45 280 20)" fill="#2D8CFF" stroke="#fff" strokeWidth="1" />
                  </svg>
                </div>

                {/* Live Animated Preview Track */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-[#9BA0B4]">
                    <span>Motion Output</span>
                    <span className="text-[#54B8FF]">{activeCurve.aeCode}</span>
                  </div>
                  <div className="relative h-9 overflow-hidden rounded border border-white/10 bg-[#0B0B11] px-2">
                    <motion.div
                      key={curve}
                      className="absolute top-1.5 h-6 w-6 rotate-45 rounded-sm border border-white/60 bg-[#2D8CFF]"
                      animate={
                        curve === "boil"
                          ? { left: ["6%", "86%", "86%"], rotate: [45, 52, 39, 45] }
                          : { left: ["6%", "86%"] }
                      }
                      transition={activeCurve.transition}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 bg-[#101018] px-4 py-3 text-[12px] text-[#9BA0B4]">
              Handled natively by <code className="text-[#D2D6E8]">ae_property_set_temporal_ease</code> and <code className="text-[#D2D6E8]">ae_sketch_add_line_boil</code>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
