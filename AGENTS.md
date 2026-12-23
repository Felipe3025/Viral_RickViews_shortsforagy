# AGENTS.md — Multi-Agent Studio Operating Protocol

This repository is engineered natively for **Google Antigravity / Gemini** (and compatible coding agents).

## Quickstart for Any Agent
1. Verify environment: `python3 scripts/doctor.py`
2. Read the master visual & narrative targets: `references/VIRAL_STYLE_BIBLE.md`
3. Visually inspect 2–3 benchmark frames in `references/frames/` before building a new Short.
4. Load the appropriate skill from `.agents/skills/`:
   - `viral-director`
   - `3d-toon-engine`
   - `motion-craft-pro`
   - `procedural-audio-studio`
   - `visual-qa-critic`

## Recommended Multi-Agent Division (for 45–65s Shorts)
When producing a complete viral Short, split execution cleanly:
- **Lead Director (Main Agent):** Researches verified facts, writes the 6-beat script, locks `story.ts` shot timings and `captions.ts`.
- **World & Lighting Subagent:** Builds the 3D set (`world.tsx`) with `createPaintedTexture` and tuned `LIGHTS` presets.
- **Audio & SFX Subagent:** Generates 48 kHz procedural SFX & underscore via `audio/sfx_synth.py`, syncs `cues.json`, and masters to `-14 LUFS`.
- **Visual QA Critic Subagent:** Runs `scripts/qa_analyzer.py` and `scripts/sbs_compare.py`, visually inspects rendered stills vs `references/frames/`, and files actionable fixes before final render.
