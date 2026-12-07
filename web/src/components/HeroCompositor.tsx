"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Pause, Play, SlidersHorizontal, Volume2, VolumeX } from "lucide-react";
import { assetUrl } from "@/lib/paths";

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroCompositor() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [showSafeGuides, setShowSafeGuides] = useState(true);
  const [progressPct, setProgressPct] = useState(0);
  const [currentSec, setCurrentSec] = useState(0);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const cloneCmd = "git clone https://github.com/aoisaki01/ae-mcp.git";

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const onTime = () => {
      if (!vid.duration) return;
      setCurrentSec(vid.currentTime);
      setProgressPct((vid.currentTime / vid.duration) * 100);
    };
    vid.addEventListener("timeupdate", onTime);
    return () => vid.removeEventListener("timeupdate", onTime);
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cloneCmd);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      /* ignore clipboard denial */
    }
  };

  const fmtTime = (sec: number) => {
    const f = Math.floor((sec % 1) * 30);
    const s = Math.floor(sec) % 60;
    const m = Math.floor(sec / 60);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `00:${pad(m)}:${pad(s)}:${pad(f)}`;
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/10 ae-compositor-grid pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-16"
    >
      {/* Subtle compositor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[8%] h-[520px] w-[520px] rounded-full bg-[#2D8CFF]/12 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[5%] h-[360px] w-[360px] rounded-full bg-[#9999FF]/10 blur-[120px]"
      />

      <div className="relative mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left column: Clear product framing & controls */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_EXPO }}
            className="mb-5 inline-flex items-center gap-2 rounded-md border border-[#9999FF]/30 bg-[#151521] px-3 py-1.5 text-[12px] font-medium text-[#C8CBFF]"
          >
            <span className="h-2 w-2 rounded-sm bg-[#9999FF]" />
            <span>Adobe After Effects 2024 (v24.6.1) · MCP Server v3.0</span>
          </motion.div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.65, ease: EASE_EXPO }}
              className="font-display text-[42px] font-bold leading-[1.03] tracking-[-0.04em] text-white sm:text-[58px] lg:text-[66px]"
            >
              Prompt your AI.
              <br />
              <span className="text-[#9999FF]">Edit the real .aep.</span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_EXPO }}
            className="mt-5 max-w-[580px] text-[16px] leading-[1.6] text-[#B6BBD0] sm:text-[17px]"
          >
            An open MCP server with 112 native After Effects tools, inline PNG vision, SVG-to-shapes parsing, automated layout linting, and 4 MCP resources over live CEP and headless CLI. Generate editable compositions, 3D rigs, keyframes, and MP4 renders directly inside your project.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: EASE_EXPO }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <a
              href="https://github.com/aoisaki01/ae-mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#2D8CFF] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#1E7AE8]"
            >
              <span>Open GitHub Repo</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="#timeline"
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#161622] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:border-[#9999FF]/60 hover:bg-[#1D1D2C]"
            >
              <span>Inspect the Timeline</span>
            </a>
          </motion.div>

          {/* Copyable CLI box */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: EASE_EXPO }}
            className="mt-5 flex max-w-[540px] items-center justify-between gap-2 rounded-md border border-white/10 bg-[#12121A] px-3.5 py-2.5 font-mono text-[12px] sm:text-[13px]"
          >
            <span className="truncate text-[#C9CEE2]">
              <span className="mr-2 select-none text-[#6E7387]">$</span>
              {cloneCmd}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded border border-white/10 bg-[#1D1D29] px-2.5 py-1 text-[11px] font-medium text-[#D7DCF0] transition-colors hover:border-[#2D8CFF] hover:text-white"
            >
              {copiedCmd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#24C768]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#9BA0B4]" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </motion.div>

          {/* Measured system strip */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: EASE_EXPO }}
            className="mt-8 grid max-w-[560px] grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-4"
          >
            <div>
              <div className="font-display text-[22px] font-bold text-white">112</div>
              <div className="text-[12px] text-[#9BA0B4]">MCP tools</div>
            </div>
            <div>
              <div className="font-display text-[22px] font-bold text-[#9999FF]">17</div>
              <div className="text-[12px] text-[#9BA0B4]">Macros &amp; studio</div>
            </div>
            <div>
              <div className="font-display text-[22px] font-bold text-white">4 + 4</div>
              <div className="text-[12px] text-[#9BA0B4]">Resources &amp; prompts</div>
            </div>
            <div>
              <div className="font-display text-[22px] font-bold text-[#24C768]">702</div>
              <div className="text-[12px] text-[#9BA0B4]">Local .ffx presets</div>
            </div>
          </motion.div>
        </div>

        {/* Right column: Live After Effects Composition Viewer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.14, ease: EASE_EXPO }}
          className="lg:col-span-5"
        >
          <div className="overflow-hidden rounded-lg border border-white/15 bg-[#14141D] shadow-2xl">
            {/* AE Panel Tab Bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A25] px-3 py-2 text-[12px]">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#2D8CFF]" />
                <span className="font-medium text-white">Composition: MCB_Listrik_Jeglek</span>
              </div>
              <span className="font-mono text-[11px] text-[#9BA0B4]">1080x1920 · 30fps</span>
            </div>

            {/* Viewer Canvas */}
            <div className="relative flex justify-center ae-checkerboard p-4 sm:p-5">
              <div className="relative aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded border border-white/15 bg-black">
                <video
                  ref={videoRef}
                  src={assetUrl("/media/mcb_preview.mp4")}
                  poster={assetUrl("/media/mcb_poster.jpg")}
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  className="h-full w-full object-cover"
                />

                {/* Optional AE Title/Action Safe Guides Overlay */}
                {showSafeGuides && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 177.78"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    fill="none"
                  >
                    <rect
                      x="5"
                      y="8.89"
                      width="90"
                      height="160"
                      stroke="#2D8CFF"
                      strokeOpacity="0.48"
                      strokeWidth="0.45"
                      strokeDasharray="2 2"
                    />
                    <rect
                      x="10"
                      y="17.78"
                      width="80"
                      height="142.22"
                      stroke="#9999FF"
                      strokeOpacity="0.38"
                      strokeWidth="0.4"
                      strokeDasharray="1.5 2"
                    />
                    <line x1="50" y1="84" x2="50" y2="93.78" stroke="#2D8CFF" strokeOpacity="0.65" strokeWidth="0.45" />
                    <line x1="45" y1="88.89" x2="55" y2="88.89" stroke="#2D8CFF" strokeOpacity="0.65" strokeWidth="0.45" />
                  </svg>
                )}

                <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] text-[#54B8FF]">
                  100% Native AE Render
                </div>
              </div>
            </div>

            {/* Viewer Transport & CTI Mini Bar */}
            <div className="border-t border-white/10 bg-[#12121A] px-3 py-2.5">
              <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-[#242433]">
                <div
                  className="h-full bg-[#2D8CFF] transition-[width] duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? "Pause preview" : "Play preview"}
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/10 bg-[#1C1C28] text-white transition-colors hover:border-[#2D8CFF]"
                  >
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? "Unmute audio" : "Mute audio"}
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/10 bg-[#1C1C28] text-white transition-colors hover:border-[#2D8CFF]"
                  >
                    {muted ? <VolumeX className="h-3.5 w-3.5 text-[#9BA0B4]" /> : <Volume2 className="h-3.5 w-3.5 text-[#24C768]" />}
                  </button>
                  <span className="ml-1 font-mono text-[12px] tabular-nums text-[#54B8FF]">
                    {fmtTime(currentSec)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSafeGuides((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                    showSafeGuides
                      ? "border-[#2D8CFF]/60 bg-[#2D8CFF]/15 text-[#8EC5FF]"
                      : "border-white/10 bg-[#1C1C28] text-[#9BA0B4] hover:text-white"
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Safe Guides</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
