"use client";

import { useEffect, useState } from "react";
import { useScroll } from "framer-motion";
import { ArrowUpRight, Layers } from "lucide-react";

function formatTimecode(progress: number, totalSec = 57.77, fps = 30) {
  const clamped = Math.max(0, Math.min(1, progress));
  const curSec = clamped * totalSec;
  const totalFrames = Math.round(curSec * fps);
  const f = totalFrames % fps;
  const s = Math.floor(totalFrames / fps) % 60;
  const m = Math.floor(totalFrames / (fps * 60)) % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `00:${pad(m)}:${pad(s)}:${pad(f)}`;
}

const NAV_LINKS = [
  { href: "#timeline", label: "Timeline" },
  { href: "#compare", label: "Compare" },
  { href: "#architecture", label: "Architecture" },
  { href: "#tools", label: "105 Tools" },
  { href: "#setup", label: "Setup" },
];

export function StudioTopBar() {
  const { scrollYProgress } = useScroll();
  const [timecode, setTimecode] = useState("00:00:00:00");

  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      setTimecode(formatTimecode(v));
    });
    return () => unsub();
  }, [scrollYProgress]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101018]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#9999FF]/70 bg-[#00005B] text-[13px] font-bold tracking-tight text-[#9999FF] transition-transform duration-150 group-hover:scale-105">
            Ae
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[15px] font-semibold tracking-tight text-white">
              ae-mcp
            </span>
            <span className="hidden rounded border border-white/10 bg-[#1C1C28] px-1.5 py-0.5 font-mono text-[11px] text-[#9BA0B4] sm:inline-block">
              v2.0.1
            </span>
          </div>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium text-[#A6ACC0] transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            aria-label="Scroll timecode readout"
            className="hidden items-center gap-2 rounded border border-white/10 bg-[#0C0C12] px-2.5 py-1 font-mono text-[12px] tabular-nums lg:flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#2D8CFF]" />
            <span className="text-[#54B8FF]">{timecode}</span>
            <span className="text-[#6E7387]">30fps</span>
          </div>

          <a
            href="#tools"
            className="hidden items-center gap-1.5 rounded border border-white/10 bg-[#181823] px-2.5 py-1.5 text-[12px] font-medium text-[#D6DAE8] transition-colors hover:border-[#9999FF]/50 hover:text-white sm:inline-flex"
          >
            <Layers className="h-3.5 w-3.5 text-[#9999FF]" />
            <span>105 Tools</span>
          </a>

          <a
            href="https://github.com/aoisaki01/ae-mcp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2D8CFF] px-3 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E7AE8]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
