"use client";

import { useEffect, useRef, useState } from "react";
import { TIMELINE_SCENES, type TimelineScene } from "../data/aeData";

function formatTimecode(sec: number): string {
  const clamped = Math.max(0, sec);
  const wholeSec = Math.floor(clamped);
  const frames = Math.min(29, Math.floor((clamped - wholeSec) * 30));
  const mins = Math.floor(wholeSec / 60);
  const remSec = wholeSec % 60;
  const two = (n: number) => (n < 10 ? "0" + n : String(n));
  return "00:" + two(mins) + ":" + two(remSec) + ":" + two(frames);
}

export default function AeHeroWorkspace() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [mode, setMode] = useState<"play" | "scrub">("play");
  const [dragPct, setDragPct] = useState<number>(TIMELINE_SCENES[0].progressPct);
  const [videoTimecode, setVideoTimecode] = useState<string>(TIMELINE_SCENES[0].timecode);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const draggingRef = useRef<boolean>(false);

  const currentScene: TimelineScene = TIMELINE_SCENES[activeIndex];

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (mode === "play") {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [mode]);

  const selectScene = (idx: number) => {
    const bounded = Math.max(0, Math.min(TIMELINE_SCENES.length - 1, idx));
    setActiveIndex(bounded);
    setDragPct(TIMELINE_SCENES[bounded].progressPct);
    setMode("scrub");
  };

  const scrubFromClientX = (clientX: number) => {
    const el = scrubberRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const pct = Math.max(0, Math.min(100, rawPct));
    setDragPct(pct);
    setMode("scrub");

    let closestIdx = 0;
    let bestDist = Math.abs(pct - TIMELINE_SCENES[0].progressPct);
    for (let i = 1; i < TIMELINE_SCENES.length; i++) {
      const dist = Math.abs(pct - TIMELINE_SCENES[i].progressPct);
      if (dist < bestDist) {
        bestDist = dist;
        closestIdx = i;
      }
    }
    setActiveIndex(closestIdx);
  };

  const handleScrubberKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectScene(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectScene(activeIndex - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      setMode((m) => (m === "play" ? "scrub" : "play"));
    }
  };

  const shownTimecode = mode === "play" ? videoTimecode : currentScene.timecode;
  const shownPct = mode === "play" ? Math.max(4, Math.min(98, dragPct)) : dragPct;

  return (
    <div className="ae-workspace" aria-label="Interactive After Effects 2024 workspace">
      <div className="ae-topbar" data-ui>
        <div className="ae-comp-meta">
          <span className="ae-comp-name">MCB_Listrik_Jeglek.aep</span>
          <span>1080 x 1920</span>
          <span>30 fps</span>
          <span>CEP 127.0.0.1:49152</span>
          <span className="ae-timecode" aria-live="polite">
            {shownTimecode}
          </span>
        </div>

        <div className="ae-controls">
          <button
            type="button"
            className={`ae-mode-btn ${mode === "play" ? "is-active" : ""}`}
            onClick={() => setMode("play")}
          >
            Play MP4 loop
          </button>
          <button
            type="button"
            className={`ae-mode-btn ${mode === "scrub" ? "is-active" : ""}`}
            onClick={() => setMode("scrub")}
          >
            Scrub frames
          </button>
        </div>
      </div>

      <div className="ae-desk" data-ui>
        <div className="ae-viewport">
          <div className="ae-stage-frame">
            {mode === "play" ? (
              <video
                ref={videoRef}
                src="/media/ae_mcb_preview.mp4"
                poster="/media/ae_mcb_poster.jpg"
                autoPlay
                loop
                muted
                playsInline
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  setVideoTimecode(formatTimecode(v.currentTime));
                  if (v.duration > 0) {
                    setDragPct((v.currentTime / v.duration) * 100);
                  }
                }}
              />
            ) : (
              <img src={currentScene.still} alt={currentScene.stillAlt} width={540} height={960} />
            )}
          </div>
          <span className="ae-viewport-note">
            {mode === "play"
              ? "Playing real 540x960 aerender clip. Click any keyframe below to scrub stills."
              : `Inspecting frame at ${currentScene.timeSec}s: ${currentScene.label}.`}
          </span>
        </div>

        <div className="ae-inspector">
          <div className="ae-kv-grid">
            <div className="ae-kv">
              <div className="ae-kv-label">Active layer</div>
              <div className="ae-kv-val">{currentScene.activeLayer}</div>
            </div>
            <div className="ae-kv">
              <div className="ae-kv-label">Permanent layerId</div>
              <div className="ae-kv-val">{currentScene.layerId}</div>
            </div>
          </div>

          <div className="ae-kv">
            <div className="ae-kv-label">Applied stack and expressions</div>
            <div className="ae-kv-val">{currentScene.effectSummary}</div>
          </div>

          <pre className="ae-rpc-box">
            <code>{currentScene.mcpCall}</code>
          </pre>
        </div>
      </div>

      <div className="ae-timeline" data-ui>
        <div className="ae-ruler-row">
          <span className="ae-ruler-label">Scrub playhead</span>
          <div
            ref={scrubberRef}
            className="ae-scrubber"
            role="slider"
            tabIndex={0}
            aria-label="Timeline playhead position"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(shownPct)}
            onKeyDown={handleScrubberKey}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              scrubFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              scrubFromClientX(e.clientX);
            }}
            onPointerUp={(e) => {
              draggingRef.current = false;
              e.currentTarget.releasePointerCapture(e.pointerId);
            }}
          >
            <div className="ae-scrubber-track">
              <div
                className="ae-scrubber-fill"
                style={{ width: "100%", transform: `scaleX(${shownPct / 100})` }}
              />
            </div>
            <div className="ae-playhead" style={{ left: `${shownPct}%` }} />
          </div>
        </div>

        <div className="ae-tracks">
          <div className="ae-track-row">
            <span className="ae-track-name">Scene keyframes</span>
            <div className="ae-track-lane">
              <div className="ae-kf-row">
                {TIMELINE_SCENES.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    className={`ae-kf-btn ${mode === "scrub" && activeIndex === idx ? "is-active" : ""}`}
                    onClick={() => selectScene(idx)}
                  >
                    {sc.label} ({sc.timeSec}s)
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ae-track-row">
            <span className="ae-track-name">CaptionPill_Karaoke</span>
            <div className="ae-track-lane">
              <div className="ae-bar-span ae-bar-gold" />
            </div>
          </div>

          <div className="ae-track-row">
            <span className="ae-track-name">6fps crinkle boil</span>
            <div className="ae-track-lane">
              <div className="ae-bar-span ae-bar-blue" />
            </div>
          </div>

          <div className="ae-track-row">
            <span className="ae-track-name">Highlighter wipes</span>
            <div className="ae-track-lane">
              <div className="ae-bar-span ae-bar-coral" />
            </div>
          </div>

          <div className="ae-track-row">
            <span className="ae-track-name">80px graph paper + WAV</span>
            <div className="ae-track-lane">
              <div className="ae-bar-span ae-bar-teal" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
