"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PIPELINE_BEATS } from "../data/aeData";

export default function PipelineScrollScene() {
  const rootRef = useRef<HTMLElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const [activeBeat, setActiveBeat] = useState<number>(0);
  const [progressPct, setProgressPct] = useState<number>(25);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1100px)",
      },
      (ctx) => {
        const cond = ctx.conditions;
        if (!cond || !cond.motion || !cond.desktop) {
          root.classList.remove("is-live");
          root.classList.add("is-rest");
          root.style.removeProperty("--hold");
          setActiveBeat(3);
          setProgressPct(100);
          return () => root.classList.remove("is-rest");
        }

        root.classList.remove("is-rest");
        root.classList.add("is-live");
        root.style.setProperty("--hold", "3");

        const cards = [...root.querySelectorAll<HTMLElement>(".beat-card")];
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              root.style.setProperty("--p", p.toFixed(4));
              const beat = Math.min(3, Math.floor(p * 4));
              root.dataset.beat = String(beat);
              setActiveBeat(beat);
              setProgressPct(Math.max(12, Math.round(p * 100)));
            },
          },
        });

        if (fillRef.current) {
          tl.fromTo(fillRef.current, { scaleX: 0.08 }, { scaleX: 1, duration: 1 }, 0);
        }
        cards.forEach((card, i) => {
          tl.fromTo(
            card,
            { y: 18, opacity: i === 0 ? 1 : 0.65 },
            { y: 0, opacity: 1, duration: 0.24 },
            i * 0.22
          );
        });

        return () => {
          root.classList.remove("is-live");
          root.style.removeProperty("--hold");
          root.style.removeProperty("--p");
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="pipeline"
      className="scene is-rest"
      data-scene="ae-pipeline"
      aria-label="How one script builds a composition"
    >
      <div className="scene-stage pipeline-stage-wrap">
        <div className="wrap">
          <div className="pipeline-top">
            <div>
              <h2 className="section-heading">How one script builds a comp</h2>
              <p className="muted-copy">
                Every stage keeps native keyframes and precomps inside After Effects 2024 instead of flattening to pixels too early.
              </p>
            </div>
            <div className="pipeline-status">
              Playhead {progressPct}% · {PIPELINE_BEATS[activeBeat].toolName}
            </div>
          </div>

          <div className="pipeline-bar-track" aria-hidden="true">
            <div ref={fillRef} className="pipeline-bar-fill" />
          </div>

          <div className="pipeline-deck">
            {PIPELINE_BEATS.map((beat, idx) => (
              <article
                key={beat.id}
                className={`beat-card ${activeBeat === idx ? "is-active" : ""}`}
                data-move
              >
                <div className="beat-media">
                  <img src={beat.image} alt={beat.imageAlt} width={360} height={560} />
                </div>
                <h3 className="beat-title">{beat.heading}</h3>
                <p className="beat-desc">{beat.summary}</p>
                <div className="beat-spec">{beat.spec}</div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
