"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Square, Eye, Layers, Sparkles } from "lucide-react";
import { TIMELINE_PROJECTS } from "@/data/timelineProjects";
import { assetUrl } from "@/lib/paths";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function TimelineScrubberSection() {
  const [projectIdx, setProjectIdx] = useState(0);
  const [beatIdx, setBeatIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [showOverlayBox, setShowOverlayBox] = useState(true);

  const project = TIMELINE_PROJECTS[projectIdx];
  const beat = project.beats[beatIdx] || project.beats[0];

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setBeatIdx((prev) => (prev + 1) % project.beats.length);
    }, 2100);
    return () => clearInterval(id);
  }, [autoPlay, project.beats.length]);

  const handleProjectSwitch = (idx: number) => {
    setProjectIdx(idx);
    setBeatIdx(0);
    setAutoPlay(false);
  };

  const ctiPct = (beat.timeSec / project.durationSec) * 100;

  return (
    <section id="timeline" className="border-b border-white/10 bg-[#0D0D14] py-14 sm:py-16">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-[30px] font-bold tracking-[-0.03em] text-white sm:text-[38px]">
              Interactive Timeline and Effect Inspector
            </h2>
            <p className="mt-2 max-w-[680px] text-[15px] leading-[1.6] text-[#A6ACC0]">
              Click any diamond keyframe or drag the slider below to scrub three real After Effects projects built by the MCP server, including the 16:9 v3.0 Kinetic SVG Studio render.
            </p>
          </div>

          {/* Project Switcher */}
          <div className="flex flex-wrap gap-2">
            {TIMELINE_PROJECTS.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => handleProjectSwitch(idx)}
                className={`rounded-md border px-3.5 py-2 text-left text-[12px] font-medium transition-colors ${
                  idx === projectIdx
                    ? "border-[#2D8CFF] bg-[#2D8CFF]/15 text-white"
                    : "border-white/10 bg-[#151520] text-[#9BA0B4] hover:border-white/25 hover:text-white"
                }`}
              >
                <div className="font-mono font-semibold">{proj.aepFile}</div>
                <div className="text-[11px] text-[#9BA0B4]">
                  {proj.beats.length} beats · {proj.durationSec}s
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3-Panel AE Workstation Shell */}
        <div className="overflow-hidden rounded-lg border border-white/12 bg-[#14141D]">
          {/* Upper Panels: Composition Preview + Effect Controls */}
          <div className="grid grid-cols-1 border-b border-white/10 lg:grid-cols-12">
            {/* Left: Comp Viewer */}
            <div className="border-b border-white/10 lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A25] px-4 py-2 text-[12px]">
                <span className="font-medium text-white">
                  Comp: {project.compName}
                </span>
                <button
                  type="button"
                  onClick={() => setShowOverlayBox((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] transition-colors ${
                    showOverlayBox
                      ? "border-[#9999FF]/50 bg-[#9999FF]/15 text-[#D1D3FF]"
                      : "border-white/10 bg-[#12121A] text-[#9BA0B4]"
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>Layer Handles</span>
                </button>
              </div>

              <div className="relative flex min-h-[340px] items-center justify-center ae-checkerboard p-4">
                <div
                  className={`relative w-full overflow-hidden rounded border border-white/15 bg-[#09090D] ${
                    project.resolution.startsWith("1920")
                      ? "aspect-video max-w-[460px]"
                      : "aspect-[9/16] max-w-[240px]"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={beat.id}
                      src={assetUrl(beat.image)}
                      alt={`${project.compName} frame at ${beat.timecode}`}
                      initial={{ opacity: 0.25, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.2 }}
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>

                  {/* AE Red/Blue Layer Selection Handles */}
                  {showOverlayBox && !project.resolution.startsWith("1920") && (
                    <div className="pointer-events-none absolute inset-0">
                      {/* Caption Pill bounding box */}
                      <div className="absolute left-[14%] right-[14%] top-[12.5%] h-[7%] border border-[#F5A623]/80">
                        <span className="absolute -left-1 -top-1 h-2 w-2 bg-[#F5A623]" />
                        <span className="absolute -right-1 -top-1 h-2 w-2 bg-[#F5A623]" />
                        <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-[#F5A623]" />
                        <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-[#F5A623]" />
                      </div>
                      {/* Main Stage bounding box */}
                      <div className="absolute left-[8%] right-[8%] top-[33%] h-[34%] border border-[#2D8CFF]/80">
                        <span className="absolute -left-1 -top-1 h-2 w-2 bg-[#2D8CFF]" />
                        <span className="absolute -right-1 -top-1 h-2 w-2 bg-[#2D8CFF]" />
                        <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-[#2D8CFF]" />
                        <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-[#2D8CFF]" />
                        <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2D8CFF]" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Effect Controls + Live MCP Payload */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A25] px-4 py-2 text-[12px]">
                  <span className="flex items-center gap-2 font-medium text-white">
                    <Sparkles className="h-3.5 w-3.5 text-[#9999FF]" />
                    <span>Effect Controls: {beat.activeLayer}</span>
                  </span>
                  <span className="font-mono text-[12px] tabular-nums text-[#54B8FF]">
                    {beat.timecode}
                  </span>
                </div>

                <div className="p-4 sm:p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/10 bg-[#0F0F17] px-3.5 py-2.5">
                    <div>
                      <div className="text-[11px] text-[#9BA0B4]">Active Caption Line</div>
                      <div className="font-medium text-white">&quot;{beat.captionLine}&quot;</div>
                    </div>
                    <div className="rounded bg-[#9999FF]/15 px-2.5 py-1 font-mono text-[11px] text-[#C8CBFF]">
                      {beat.activeEffect}
                    </div>
                  </div>

                  {/* Key-Value AE Effect Sliders */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {beat.params.map((p) => (
                      <div
                        key={p.name}
                        className="flex items-center justify-between rounded border border-white/8 bg-[#181823] px-3 py-2 text-[12px]"
                      >
                        <span className="text-[#9BA0B4]">{p.name}</span>
                        <span className="font-mono font-medium text-[#54B8FF]">{p.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* MCP JSON-RPC Preview */}
              <div className="border-t border-white/10 bg-[#0D0D14] p-4 sm:p-5">
                <div className="mb-2 flex items-center justify-between text-[12px]">
                  <span className="font-mono font-semibold text-[#24C768]">
                    MCP Call: {beat.mcpTool}
                  </span>
                  <span className="font-mono text-[11px] text-[#6E7387]">
                    {project.resolution} · {project.fps}fps
                  </span>
                </div>
                <pre className="max-h-[175px] overflow-auto rounded border border-white/10 bg-[#09090E] p-3 font-mono text-[12px] leading-[1.5] text-[#D8DCF0]">
                  {JSON.stringify(beat.mcpPayload, null, 2)}
                </pre>
              </div>
            </div>
          </div>

          {/* Bottom Interactive Multi-Track AE Timeline */}
          <div className="bg-[#111119] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[12px]">
                <Layers className="h-4 w-4 text-[#2D8CFF]" />
                <span className="font-semibold text-white">Timeline Track Scrub</span>
                <span className="font-mono text-[#54B8FF]">
                  {beat.timeSec.toFixed(2)}s / {project.durationSec.toFixed(2)}s
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoPlay((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    autoPlay
                      ? "border-[#24C768]/60 bg-[#24C768]/15 text-[#7AE8A8]"
                      : "border-white/12 bg-[#1A1A26] text-[#D5D9EA] hover:border-[#2D8CFF]"
                  }`}
                >
                  {autoPlay ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{autoPlay ? "Stop Sequence" : "Auto-Step Beats"}</span>
                </button>
              </div>
            </div>

            {/* Range Scrubber & Time Ruler */}
            <div className="relative mb-3 pt-2">
              <input
                type="range"
                aria-label="Scrub timeline beats"
                min={0}
                max={project.beats.length - 1}
                step={1}
                value={beatIdx}
                onChange={(e) => {
                  setAutoPlay(false);
                  setBeatIdx(Number(e.target.value));
                }}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#232333] accent-[#2D8CFF]"
              />
            </div>

            {/* Multi-Track Keyframe Diamond Strip */}
            <div className="relative overflow-x-auto rounded border border-white/10 bg-[#0B0B11] p-3">
              <div className="min-w-[640px] space-y-2">
                {/* Layer Rows */}
                {[
                  { name: "CaptionPill_Karaoke", color: "#F5A623" },
                  { name: "Scene Precomp + 6fps Line Boil", color: "#9999FF" },
                  { name: "Highlighter Wipe 12 deg", color: "#24C768" },
                  { name: "Graph Paper BG 80px", color: "#54B8FF" },
                ].map((track, tIdx) => (
                  <div
                    key={track.name}
                    className="relative flex h-8 items-center rounded bg-[#151520] px-2.5"
                  >
                    <div className="flex w-56 shrink-0 items-center gap-2 pr-3">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: track.color }}
                      />
                      <span className="truncate font-mono text-[11px] text-[#D2D6E6]">
                        {track.name}
                      </span>
                    </div>

                    {/* Track Bar + Clickable Diamond Keyframes */}
                    <div className="relative h-4 flex-1 rounded bg-[#1E1E2C]">
                      <div
                        className="absolute inset-y-0 left-0 rounded opacity-25"
                        style={{
                          width: `${Math.min(100, ctiPct + 4)}%`,
                          backgroundColor: track.color,
                        }}
                      />

                      {project.beats.map((b, idx) => {
                        const leftPct = Math.min(
                          97,
                          Math.max(2, (b.timeSec / project.durationSec) * 100)
                        );
                        const isActive = idx === beatIdx;
                        // Offset keyframes on secondary tracks slightly to look natural
                        if (tIdx === 2 && !b.label.toLowerCase().includes("wipe") && idx % 2 === 1) {
                          return null;
                        }
                        return (
                          <button
                            key={b.id + track.name}
                            type="button"
                            title={`${b.label} (${b.timeSec}s)`}
                            onClick={() => {
                              setAutoPlay(false);
                              setBeatIdx(idx);
                            }}
                            style={{ left: `${leftPct}%` }}
                            className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border transition-transform ${
                              isActive
                                ? "z-20 scale-125 border-white bg-[#2D8CFF]"
                                : "z-10 border-[#0B0B11] bg-[#9999FF]/80 hover:scale-125 hover:bg-white"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Beat Buttons Row for Fast Mobile/Desktop Selection */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.beats.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setBeatIdx(idx);
                  }}
                  className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    idx === beatIdx
                      ? "border-[#2D8CFF] bg-[#2D8CFF] font-semibold text-white"
                      : "border-white/10 bg-[#171723] text-[#A8AEC4] hover:border-white/25 hover:text-white"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
