---
name: viral-director
description: >-
  End-to-end director skill for creating viral 9:16 animated story Shorts in the
  2D-in-3D Rick's Clips style (and better) using Google Antigravity. Use when the
  user asks to create a new viral Short, YouTube Short, TikTok, or Reel from a
  topic, historical fact, science curiosity, or story prompt.
---

# Viral Director — End-to-End Antigravity Production Pipeline

Use this runbook whenever creating a new viral animated Short from scratch.

## Phase 1 — Research & Fact Verification
1. Verify every date, number, location, and physical/historical mechanism via web search. Never invent or round key numbers (viewers fact-check in comments!).
2. Pick a story with a **counter-intuitive action**, **public mockery**, and a **satisfying real-world science/engineering twist**.

## Phase 2 — The 6-Beat Viral Script (Target: 180–235 words for 55–62s)
Follow `references/VIRAL_STYLE_BIBLE.md` strictly:
1. **Paradox Hook (0–4s, 10–16 words):** Starts at frame 1–3. Zero intro, zero greeting.
2. **Concrete Setting (4–10s):** Present tense, named everyman, vivid props.
3. **Escalation & Mockery (10–25s):** 3–5 beats of laughter/doubt + 1–2 visual exaggeration gags.
4. **Mystery / Tension Beat (25–32s):** Sharp question or sudden disaster.
5. **Pivot (`"You see,"`) + Analogy (32–52s):** Everyday analogy + lighting mood shift (`day` -> `golden` or `night_reveal`).
6. **Ironic Payoff / Loop (52–60s):** Punchy twist ending immediately after the last word.

## Phase 3 — Shot Plan & Scaffolding
1. Copy `engine/src/templates/demo-short/DemoShort.tsx` into `engine/src/videos/<slug>/<Slug>Short.tsx` and register it in `engine/src/Root.tsx`.
2. Map each sentence to a `CameraShot` (2.0–4.5s each) in `SHOTS`, specifying:
   - `posStart`/`posEnd`, `lookStart`/`lookEnd`, `fovStart`/`fovEnd` (zero static holds!)
   - `dofFocus` & `dofBlur` (`10–14` for close-ups, `0–4` for wides)
   - `impactFrame` on physical hits/reveals
   - Lighting mood per beat (`day`, `golden`, `night_reveal`, `dramatic_indoor`).
3. Map word timings to `CAPTIONS` (if captions are enabled).

## Phase 4 — Parallel Build (Antigravity Subagents)
- Activate `3d-toon-engine` and `motion-craft-pro` to build the 3D painted set, characters, and 2D VFX sprites.
- Activate `procedural-audio-studio` to synthesize SFX + score (`audio/sfx_synth.py`) and prepare `cues.json`.

## Phase 5 — Mandatory Visual QA & Delivery
1. Render 3–5 key stills first:
   ```bash
   cd engine && npx remotion still src/index.ts <CompId> out/<slug>_f30.png --frame 30 --gl=angle --overwrite
   ```
2. Visually inspect stills with `view_file` and compare against `references/frames/` using `scripts/sbs_compare.py`.
3. Render full MP4:
   ```bash
   cd engine && npx remotion render src/index.ts <CompId> out/<slug>_raw.mp4 --codec h264 --crf 16 --gl=angle
   ```
4. Master & mux audio (`-14 LUFS / -1 dBTP`) via `audio/master_mix.py`.
5. Run `python3 scripts/qa_analyzer.py out/<slug>_final.mp4 --out out/<slug>_qa` and inspect `qa_contact_sheet.jpg` before delivering!
