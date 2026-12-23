---
name: 3d-toon-engine
description: >-
  Technical guide for building painted 3D cel-shaded worlds, custom two-tone
  CelMaterial with colored shadows & Fresnel rim, pre-DOF Sobel depth+normal ink,
  golden-angle bokeh DOF, HDR Bloom, 4 cinematic lighting moods, reusable
  architectural setBuilder components, C1 gliding cameras, and Y-billboarded
  16-expression 2D-in-3D cartoon characters inside engine/. Use whenever authoring
  or modifying Three.js + Remotion 3D scenes, shaders, characters, or lighting.
---

# 3D Toon Engine (v2 Supreme) — Antigravity Graphics Architecture

All core primitives live in `engine/src/core/`. Never fall back to plain untextured boxes or flat Three.js materials.

## 1. Custom Two-Tone Cel Shader (`engine/src/core/shaders/celMaterial.tsx`)
- Always use `<CelMaterial preset={preset} map={tex} rimStrength={0.28} />` instead of stock `meshToonMaterial`.
- `CelMaterial` automatically produces warm sunlit keys, **stylized cool violet-blue shadows** (never muddy grey!), Fresnel backlight rim glow, distance fog matching the horizon, and **HDR emissive** (`emissiveIntensity > 1.0`) that triggers real Bloom!

## 2. Procedural Painted Textures (`engine/src/core/shaders/toonMaterial.ts`)
Generate textures via `createPaintedTexture(kind, hex, repeatX, repeatY)` supporting `wood`, `brick`, `roof`, `stone`, `grass`, `plaster`, and `water`.

## 3. Reusable Architectural & Atmospheric Set Builder (`engine/src/core/setBuilder.tsx`)
Compose rich worlds rapidly using:
- `<PaintedHouse />` — stone plinth, cornice trim, tiled roof, chimney with animated smoke, arched doorway, and recessed windows that glow with HDR Bloom when `glowWindows={mood !== "day"}`.
- `<StreetLantern />` — wrought-iron post with glowing HDR bulb.
- `<StylizedClouds />`, `<SunMoonDisc />`, `<DistantHills />`, and `<AtmosphericParticles />` (golden dust motes / night fireflies).

## 4. Postprocessing Pipeline (`engine/src/core/PostStack.tsx`)
Always mount `<PostStack dofFocus={cam.dofFocus} dofBlur={cam.dofBlur} vignetteStrength={preset.vignetteStrength} bloomIntensity={mood === "day" ? 0.35 : 0.72} />`:
1. `InkOutlineEffect` (dedicated pre-DOF pass: Sobel depth silhouettes + reconstructed normal creases).
2. `LensBlurEffect` (24-tap Golden-Angle bokeh DOF — blurs background ink naturally).
3. `Bloom` (HDR glow on emissives > 1.0: sun disc, warm windows, lanterns, sparks).
4. `ViralGradeEffect` (saturation boost, cool shadows, warm highlights, elliptical vignette).

## 5. Upgraded 2D-in-3D Characters (`engine/src/core/characters.tsx`)
Use `<CartoonCharacter />`:
- Automatic **Y-axis camera billboarding** so characters never look paper-thin during orbits.
- Directional warm-key/cool-shadow head gradient + inner rim glow (`rimTint={preset.sunColor}`).
- Frame-driven walking stride & swinging arms (`walking={true}`), 16 expressions, 8 hats (`shako`, `chef`, `tophat`, `hardhat`, `beret`, `tricorn`, `beanie`, `none`), and hand-held storytelling props (`megaphone`, `clipboard`, `lantern`, `hammer`, `none`).

## 6. Lighting & Camera (`lights.ts`, `camera.ts`)
Shift lighting moods across story beats (`day` -> `golden` -> `night_reveal` -> `dramatic_indoor`) and drive the camera with `evaluateCamera(SHOTS, frame)` (zero static holds!).
