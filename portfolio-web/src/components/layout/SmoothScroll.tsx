"use client";

import { useEffect } from "react";
import Lenis from "lenis";

declare global {
  interface Window {
    __essLenis?: Lenis;
  }
}

export function SmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.0,
      autoResize: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node) => Boolean(node.closest("[data-lenis-prevent]")),
    });

    window.__essLenis = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      if (window.__essLenis === lenis) {
        delete window.__essLenis;
      }
      lenis.destroy();
    };
  }, []);

  return null;
}
