---
name: motion-craft-pro
description: >-
  Elite Remotion motion-design craft rules: springs, bezier curves, 3-property
  entrances, staggered choreography, 2D cartoon VFX sprites, and kinetic captions.
  Use when animating overlays, text, captions, 2D VFX, transitions, or fixing
  videos that look flat, static, or generic.
---

# Motion Craft Pro — Zero-Slop Animation Rules

Code syntax is never the bottleneck — **motion craft is**. Follow these hard rules on every overlay, caption, transition, and 2D VFX element:

1. **No Linear Interpolation:** Never use raw `interpolate(frame, [0, 30], [0, 1])` without easing. Always use `spring({ frame, fps, config: SPRINGS.snappy })` or `EASINGS.smootherstep` / `easeOutExpo` with `extrapolateLeft: "clamp", extrapolateRight: "clamp"`.
2. **2–3 Property Entrances:** Every UI/VFX entrance combines at least two of `opacity + translateY + scale`. Lone opacity fades are forbidden.
3. **Stagger Everything:** Multi-element reveals offset by 3–6 frames (`index * 4`).
4. **Faster Exits:** Exits run ~2x faster than entrances (8–12 frames vs 18–22 frames).
5. **Living Micro-Motion:** Any element on screen > 2s gets subtle sinusoidal breathing or sway.
6. **2D Cartoon VFX in 3D (`engine/src/core/vfx.tsx`):** Use `<VfxSprite kind="burst" | "exclamation" | "idea" | "sweat" />` on emotional flips, mock gags, impacts, and eureka moments.
7. **Viral Captions (`engine/src/core/captions.tsx`):** Keep `<ViralCaptions />` in the 9:16 safe zone (`64%` vertical), 1–2 words per beat, bold white uppercase with `8px` dark stroke and gold accent (`#ffd84d`) on punch words.
8. **Rhythm:** Something must move within the first 10 frames. Never go > 75 frames without a visual beat, expression flip, camera shift, or VFX pop.
