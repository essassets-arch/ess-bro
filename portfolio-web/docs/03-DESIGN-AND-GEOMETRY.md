# 03 — Design & Visual Contract

## Theme: Obsidian Darkroom & Smoked Petrol-Teal
- Canvas: `#060709` (pure pitch-obsidian — zero `#0F172A` blue-navy slop)
- Surfaces: `#0C0E12` → `#12151C` → `#181C25`
- Hairline Gridlines: `1px solid rgba(255, 255, 255, 0.065)` with architectural calibration crosshairs (`+`)
- Primary Brand Accent: ESS Smoked Petrol-Teal (`#0E3B4D`, `#146B84`, `#1B8BAA`)
- Precision Secondary Marker: Brushed Brass (`#C7934B`) used strictly for micro-diamonds, index rails, and subtle specular rim on the 3D monolith
- Typography: `Space Grotesk` (Display) + `Plus Jakarta Sans` (UI Body) + `IBM Plex Mono` (Coordinates, Viewport Widths, `tabular-nums`)
- Motion Guardrails: GPU-composited `transform`/`opacity` only, `dpr <= 1.75` on Three.js canvas, `IntersectionObserver` render pause offscreen, full `prefers-reduced-motion` static fallback.
