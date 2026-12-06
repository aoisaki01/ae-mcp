"use client";

import { useRef, useState } from "react";

interface ComparePair {
  id: string;
  label: string;
  leftSrc: string;
  leftTitle: string;
  rightSrc: string;
  rightTitle: string;
}

const COMPARE_PAIRS: ComparePair[] = [
  {
    id: "v15-v2",
    label: "v1.5 parenting bug vs v2.0 macros",
    leftSrc: "/media/before_v1_5_bugs.png",
    leftTitle: "Before (v1.5 offset null, tiny grid, Times fallback)",
    rightSrc: "/media/after_v2_scene1_hook.png",
    rightTitle: "After (v2.0 zero-offset null, 80px grid, SegoeUIBlack)",
  },
  {
    id: "v10-v2",
    label: "v1.0 raw calls vs v2.0 macros",
    leftSrc: "/media/before_v1_flat_caption.png",
    leftTitle: "Before (v1.0 static caption, plain sans boxes)",
    rightSrc: "/media/after_v2_scene1_hook.png",
    rightTitle: "After (v2.0 per-word karaoke + 6fps crinkly ink)",
  },
  {
    id: "remotion-ae",
    label: "Remotion code vs native AE 2024",
    leftSrc: "/media/ref_remotion_scene4.png",
    leftTitle: "Remotion React/SVG reference frame",
    rightSrc: "/media/after_v2_scene4_rules.png",
    rightTitle: "Native After Effects 2024 render via ae-mcp",
  },
];

export default function BeforeAfterCompare() {
  const [pairId, setPairId] = useState<string>(COMPARE_PAIRS[0].id);
  const [splitPct, setSplitPct] = useState<number>(52);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);

  const pair = COMPARE_PAIRS.find((p) => p.id === pairId) || COMPARE_PAIRS[0];

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplitPct(Math.max(4, Math.min(96, next)));
  };

  return (
    <div className="ba-shell" data-ui>
      <div className="ba-tabs" role="tablist" aria-label="Render comparison pairs">
        {COMPARE_PAIRS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={pair.id === item.id}
            className={`ae-mode-btn ${pair.id === item.id ? "is-active" : ""}`}
            onClick={() => setPairId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        ref={stageRef}
        className="ba-stage"
        role="slider"
        tabIndex={0}
        aria-label="Drag handle to compare before and after frames"
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(splitPct)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setSplitPct((v) => Math.max(4, v - 6));
          if (e.key === "ArrowRight") setSplitPct((v) => Math.min(96, v + 6));
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
      >
        <div className="ba-layer">
          <img src={pair.rightSrc} alt={pair.rightTitle} width={420} height={747} />
        </div>
        <div
          className="ba-layer"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <img src={pair.leftSrc} alt={pair.leftTitle} width={420} height={747} />
        </div>
        <div className="ba-divider" style={{ left: `${splitPct}%` }}>
          <div className="ba-knob" aria-hidden="true">
            &lt;&gt;
          </div>
        </div>
      </div>

      <div className="ba-meta">
        <span>Left: {pair.leftTitle}</span>
        <span>Right: {pair.rightTitle}</span>
      </div>
    </div>
  );
}
