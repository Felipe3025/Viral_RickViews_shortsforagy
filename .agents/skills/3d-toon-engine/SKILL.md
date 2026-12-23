---
name: 3d-toon-engine
description: >-
  Technical guide for building painted 3D cel-shaded worlds, Sobel ink outlines,
  golden-angle bokeh DOF, 4 cinematic lighting moods, C1 gliding cameras, and
  16-expression 2D-in-3D cartoon characters inside engine/. Use whenever authoring
  or modifying Three.js + Remotion 3D scenes, shaders, characters, or lighting.
---

# 3D Toon Engine — Antigravity Graphics Architecture

All core primitives live in `engine/src/core/`. Never reinvent them from scratch.

## 1. World & Materials (`engine/src/core/shaders/toonMaterial.ts`)
- Never leave 3D meshes as flat untextured solid colors.
- Always generate procedural hand-painted textures via `createPaintedTexture(kind, hex, repeatX, repeatY)` (`wood`, `brick`, `stone`, `grass`, `plaster`, `water`) and attach to `<meshToonMaterial map={tex} color="#ffffff" />`.
- Build layered silhouettes: houses need roofs/plinths/chimneys; bridges need deck planks + iron rails + stone pylons; foreground needs framing props in ~1/3 of shots.

## 2. Lighting & Atmosphere (`engine/src/core/lights.ts`)
- Always pick one of the 4 calibrated presets (`LIGHTS.day`, `LIGHTS.golden`, `LIGHTS.night_reveal`, `LIGHTS.dramatic_indoor`).
- Pair `<SkyDome top={preset.skyTop} horizon={preset.skyHorizon} />` with `<fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />`.
- Change lighting mood across story beats (e.g. `day` for setup -> `golden` for climax -> `night_reveal` for science analogy).

## 3. Postprocessing Pipeline (`engine/src/core/PostStack.tsx`)
Always mount `<PostStack dofFocus={cam.dofFocus} dofBlur={cam.dofBlur} vignetteStrength={preset.vignetteStrength} />` inside `<ThreeCanvas>`:
1. `InkOutlineEffect`: Sobel depth-jump near-black `#07060a` world ink (~2.8px at 1080w), fading cleanly into fog.
2. `LensBlurEffect`: Deterministic 24-tap Golden-Angle bokeh DOF (`dofBlur: 10–14` on close-ups focused on character eyes; `0–4` on wides).
3. `ViralGradeEffect`: Rec.709 saturation boost (`1.14`), cool violet-blue shadow tint, warm highlight tint, and soft elliptical vignette.

## 4. 2D-in-3D Characters (`engine/src/core/characters.tsx`)
Use `<CartoonCharacter />`:
- 16 expressions: `deadpan`, `smug`, `shocked`, `laughing`, `worried`, `angry`, `genius`, `thinking`, `sad`, `excited`, `skeptical`, `panicked`, `blinking`, `talking`, `shouting`, `proud`.
- Hats for instant silhouette readability: `shako`, `chef`, `tophat`, `hardhat`, `beret`, `tricorn`, `none`.
- Always pass `tint={preset.charTint}` so 2D characters blend naturally into the 3D scene's time-of-day light!

## 5. Camera (`engine/src/core/camera.ts`)
Define `SHOTS: CameraShot[]` and drive the Three.js camera with `evaluateCamera(SHOTS, frame)`. Every shot must have distinct `posStart`/`posEnd` or `fovStart`/`fovEnd` so the camera never freezes.
