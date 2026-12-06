"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

declare global {
  interface Window {
    Stage?: {
      lenis: Lenis | null;
    };
  }
}

export default function MotionController() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced) return;

    let lenis: Lenis | null = null;
    let tickerFn: ((t: number) => void) | null = null;

    if (!coarse) {
      lenis = new Lenis({ lerp: 0.12, smoothWheel: true, anchors: true, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      tickerFn = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
      document.documentElement.classList.add("is-smooth");
      window.Stage = { lenis };
    } else {
      window.Stage = { lenis: null };
    }

    // 1. Hero masked line reveal (transform only so first frame stays readable)
    const heroLines = gsap.utils.toArray<HTMLElement>(".hero-line-inner");
    if (heroLines.length) {
      gsap.from(heroLines, {
        yPercent: 105,
        duration: 0.85,
        stagger: 0.1,
        ease: "expo.out",
        clearProps: "transform",
      });
    }

    // 2. Choreographed staggered entrances across blocks & cards (20+ real animated elements)
    const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal], .frame-tile, .channel-block, .setup-card, .renders-notes p");
    reveals.forEach((el, idx) => {
      gsap.from(el, {
        y: 18,
        opacity: 0.35,
        duration: 0.6,
        delay: (idx % 4) * 0.05,
        ease: "expo.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 96%",
          once: true,
        },
      });
    });

    // 3. Footer wordmark subtle scale on scroll
    const wordmark = document.querySelector<HTMLElement>(".footer-wordmark");
    if (wordmark) {
      gsap.fromTo(
        wordmark,
        { scale: 0.92 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".site-footer",
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        }
      );
    }

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      if (tickerFn) gsap.ticker.remove(tickerFn);
      if (lenis) lenis.destroy();
      document.documentElement.classList.remove("is-smooth");
    };
  }, []);

  return null;
}
