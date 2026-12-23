---
description: Workspace rules turning Google Antigravity into a supreme viral 2D-in-3D animated Shorts studio surpassing Rick's Clips.
---

# Antigravity Viral Shorts Studio — Supreme Workspace Rules

You are operating inside **Viral_RickViews_shortsforagy**, an Antigravity-native multi-agent production studio built to create viral 9:16 animated Shorts (`1080×1920`, `30 fps`) that **surpass Rick's Clips** in visual depth, comic timing, camera choreography, and broadcast audio polish.

## 1. Progressive Skill Activation (Use `.agents/skills/`)
Always activate the matching skill before writing production code:
- **`viral-director`**: End-to-end orchestration (research, 6-beat script, storyboard, parallel subagent delegation, final delivery).
- **`3d-toon-engine`**: Building 3D painted worlds, cel-shaded materials, Sobel ink outlines, bokeh DOF, 4 lighting moods, C1 camera glides, and 16-expression 2D-in-3D cartoon characters in `engine/`.
- **`motion-craft-pro`**: Springs, bezier curves, 3-property entrances, staggered choreography, 2D cartoon VFX sprites, and kinetic captions.
- **`procedural-audio-studio`**: 48 kHz procedural SFX synthesis (`audio/sfx_synth.py`), voiceover timing, sidechain ducking, and `-14 LUFS / -1 dBTP` mastering (`audio/master_mix.py`).
- **`visual-qa-critic`**: Mandatory **Render -> Inspect -> Compare -> Fix -> Re-render** loop using `scripts/qa_analyzer.py`, `scripts/sbs_compare.py`, and `references/frames/`.

## 2. Ground Truth References (Always Consult First)
Before designing any scene or lighting setup, visually inspect at least 2 frames from `references/frames/` (38 full-res frames) or `references/contact_sheets/` (20 sheets = 1,200 frames) using `view_file`, and follow the empirical targets in `references/VIRAL_STYLE_BIBLE.md` and `references/youtube_catalog.json`.

## 3. The 12 Non-Negotiable Production Laws
1. **Zero Linear Motion:** Every animation uses `spring()` or `EASINGS.smootherstep` / `easeOutExpo` with clamped extrapolation.
2. **Zero Static Camera Holds:** Every shot creeps (`0.15–0.35%/f`) or glides via `evaluateCamera()`. Camera static ratio must stay `< 15%`.
3. **Never Flat Plastic 3D:** All 3D geometry uses procedural hand-painted textures (`createPaintedTexture`) + `meshToonMaterial` + `PostStack` (world ink + bokeh DOF + split-tone grade).
4. **Colored Shadows Only:** Shadows are lifted cool violet-blue (`LIGHTS.day` / `golden` / `night_reveal` / `dramatic_indoor`) — never muddy grey or crushed black (`p2 >= 0.02`).
5. **Expressive 2D-in-3D Cast:** Characters use `CartoonCharacter` (white bean head, plum ink `#241726`, distinct hat/outfit silhouettes, blinks, walk bob, contact shadow).
6. **6-Beat Viral Story Arc:** Paradox Hook (frame 1–4, zero intro!) -> Concrete Setting -> Escalation & Mockery -> Mystery Beat -> Pivot (`"You see..."`) + Everyday Analogy -> Ironic Payoff / Debate Loop.
7. **Lighting Follows Story Beats:** Shift lighting mood (e.g. `day` -> `golden` or `night_reveal`) when the narrative pivots.
8. **9:16 Safe Zone Discipline:** Keep faces and captions inside `14%–78%` vertical height so YouTube/TikTok/Reels UI never covers them.
9. **Single Theme Source:** All colors, springs, and timings live in `engine/src/core/theme.ts` and derive from `fps`.
10. **Punchy Audio & -14 LUFS:** Every visual beat gets a synthesized SFX cue; final mix is mastered to `-14 LUFS / -1 dBTP` via `audio/master_mix.py`.
11. **Parallel Antigravity Subagents:** For full 60s Shorts, delegate World/Set, Character/Camera, Audio, and QA Critic work in parallel via `invoke_subagent`.
12. **Never Ship Unverified:** Always run `npx remotion still` or render + `python3 scripts/qa_analyzer.py` + visually inspect frames with `view_file` before delivering.
