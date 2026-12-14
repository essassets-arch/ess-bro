"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";

export function MonolithCanvas() {
  const { projects } = usePortfolio();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, lx: 62, ly: 34 });
  const [coords, setCoords] = useState({ x: "42.08", y: "18.40" });

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const onPointerMove = (e: PointerEvent) => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      setTilt({
        rx: Number((-ny * 7.5).toFixed(2)),
        ry: Number((nx * 9.5).toFixed(2)),
        lx: Math.round(50 + nx * 28),
        ly: Math.round(45 + ny * 26),
      });
      setCoords({
        x: (42.08 + nx * 6.4).toFixed(2),
        y: (18.4 + ny * 4.2).toFixed(2),
      });
    };

    const onPointerLeave = () => {
      setTilt({ rx: 0, ry: 0, lx: 62, ly: 34 });
      setCoords({ x: "42.08", y: "18.40" });
    };

    const el = stageRef.current;
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    el?.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      el?.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative flex h-full w-full select-none items-center justify-center overflow-hidden bg-[#060709]"
    >
      {/* Architectural Calibration Hairline Box & Corner Crosshairs */}
      <div className="pointer-events-none absolute inset-5 border border-white/[0.08] sm:inset-8">
        <span className="crosshair absolute -left-px -top-px block h-0 w-0" />
        <span className="crosshair absolute -right-px -top-px block h-0 w-0" />
        <span className="crosshair absolute -bottom-px -left-px block h-0 w-0" />
        <span className="crosshair absolute -bottom-px -right-px block h-0 w-0" />

        {/* Subtle Precision Hairline Grid */}
        <div
          className="absolute inset-0 opacity-65"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.036) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.036) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />
      </div>

      {/* Dynamic Specular Studio Rim Glow Following Pointer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 transition-all duration-300 ease-out sm:inset-9"
        style={{
          background: `radial-gradient(420px circle at ${tilt.lx}% ${tilt.ly}%, rgba(27,139,170,0.16), rgba(199,147,75,0.05) 38%, transparent 70%)`,
        }}
      />

      {/* Interactive 3D Sculptural Monolith Prism */}
      <div
        className="relative z-10 flex h-[78%] w-[78%] max-h-[540px] max-w-[460px] items-center justify-center transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[6px]">
          <img
            src="/media/brand/monolith-poster.jpg"
            alt="Anodized aluminum and fluted smoked petrol-teal optical glass architectural monolith"
            width={960}
            height={960}
            className="h-full w-full object-contain object-center drop-shadow-[0_28px_60px_rgba(0,0,0,0.9)]"
          />
          {/* Edge Feather into Obsidian Darkroom Canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: "inset 0 0 42px 20px #060709",
            }}
          />
        </div>
      </div>

      {/* Top Subtle Reference Index */}
      <div className="pointer-events-none absolute left-7 right-7 top-7 z-20 flex items-center justify-between font-mono text-[9.5px] tracking-[0.16em] text-[#6f7888] uppercase sm:left-10 sm:right-10 sm:top-10">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1b8baa]" />
          <span>OBSIDIAN // MONOLITH 01</span>
        </span>
        <span className="hidden sm:inline tabular-nums">
          {projects.length} SHIPPED SYSTEMS
        </span>
      </div>

      {/* Bottom Live Coordinate Telemetry Footer */}
      <div className="pointer-events-none absolute bottom-7 left-7 right-7 z-20 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#8d96a6] uppercase sm:bottom-10 sm:left-10 sm:right-10">
        <span className="tabular-nums">
          X: {coords.x} · Y: {coords.y} / LIVE STAGE READY
        </span>
        <span className="hidden tabular-nums sm:inline">SYS.REF // 0042-EMP</span>
      </div>
    </div>
  );
}
