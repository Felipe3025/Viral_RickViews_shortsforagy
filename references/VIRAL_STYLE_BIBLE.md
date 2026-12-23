# Viral 2D-in-3D Style Bible — Antigravity Supreme Edition

> Synthesized from empirical frame-by-frame measurements of 20+ viral Rick's Clips Shorts (1,200+ contact-sheet frames, 13,852 analyzed frames, 164 shots, 183 behavioral patterns) + elite Remotion motion-design craft.
> **Goal:** Not merely to imitate Rick's Clips, but to **surpass it** in visual depth, lighting richness, comic timing, camera fluidity, and audio polish — using Antigravity + Gemini's native multi-agent workflow.

---

## 1. Format & Retention Engineering (Hard Numbers)

| Parameter | Empirical Target | Hard Rule |
| :--- | :--- | :--- |
| **Resolution / Aspect** | `1080×1920` (9:16 vertical) | Render at 1080p or 2K (`--scale 1.3333`) |
| **Frame Rate** | `30 fps` (true 30fps updates) | Never animate on twos; camera + bodies update every frame |
| **Duration** | `45–68 s` (sweet spot: `55–62 s`) | Zero intro, zero logo, zero outro, zero CTA |
| **Voice Onset** | `0.03–0.12 s` (frames 1–4) | Hook starts immediately on frame 1–3 |
| **Tail After Last Word** | `0.15–0.40 s` | Video ends right on the punchline / seamless loop back to frame 1 |
| **Narration Pacing** | `3.5–4.0 words/sec` | Zero pauses > `0.40 s`; tight breath cuts at punctuation only |
| **Loudness** | `-14.0 LUFS` integrated, `-1.0 dBTP` | LRA `1.7–3.5 LU`; music/SFX bed `-7 to -10 dB` below narration |
| **Shot Cadence** | `2.0–4.5 s` per shot (median `3.0 s`) | New visual beat or camera shift every sentence |
| **Camera Rest Ratio** | `< 10%` of total frames | Every hold creeps (`0.15–0.35%/f` push-in); NEVER a dead static frame |

---

## 2. The 6-Beat "Laugh at a Genius" Viral Script Formula

20 out of 20 top-performing viral science/history Shorts follow this exact narrative engine:

1. **Beat 1 — The Paradox Hook (0–4 s, ~10–16 words):**
   State an absurd or counter-intuitive action as a bold, immediate fact with real stakes.
   - *Pattern:* `"In 1831, a marching band destroyed a brand-new iron bridge without touching a single bolt."`
   - *Pattern:* `"He left a gap every 39 feet on the railroad—and everyone thought he ruined the track."`
2. **Beat 2 — Concrete Setting (4–10 s, 1–2 lines):**
   Present tense, vivid sensory detail, a named everyman or specific role, real numbers/dates (never rounded or invented!).
3. **Beat 3 — Escalation & Mockery (10–25 s, 3–5 beats):**
   Bystanders laugh, doubt, or mock in short, punchy dialogue lines. Include 1–2 visual exaggeration gags (claim vs. reality). Stakes climb visually.
4. **Beat 4 — The Mystery / Tension Beat (25–32 s):**
   A sudden twist, failure, or sharp question (`"Wait—why didn't it break?"` / `"Then the steel started to scream."`).
5. **Beat 5 — The Pivot (`"You see,"`) + Everyday Analogy (32–52 s):**
   Reveal the real physics, engineering, or psychology mechanism using a concrete everyday analogy (`"Think about pushing someone on a swing..."`). Shift lighting mood (e.g., `day` → `night_reveal` or `golden`) to visually mark the reveal!
6. **Beat 6 — Ironic Payoff / Debate Trigger (52–60 s):**
   1–2 razor-sharp sentences that land the twist and subtly invite comments/debate (or loop seamlessly into Sentence 1). Cut immediately after the last word.

---

## 3. Visual Architecture (2D Expressive Characters in a Painted 3D World)

### A. 3D World & Cel-Shading (`engine/src/core/shaders/`)
- **Hand-Painted Procedural Textures:** Muted brick, cream plaster, warm ochre wood planks with dark seams, warm grey/beige stone, brushed dark iron. Never flat untextured plastic primitives.
- **Two-Tone Cel-Shading (`toonMaterial.ts`):** Warm sunlit key + **cool violet-blue shadows** (never muddy grey or brown!). Shadows stay lifted (`p2 >= 0.03`, non-ink `p5 >= 0.20`) so nothing crushes to muddy black.
- **World Ink Outlines (`ink.ts`):** Crisp near-black `#08070a` Sobel depth + normal-crease lines (`~3–4.5 px` at 1080w). Outlines silhouettes, depth jumps, and creases `> 35°` — NEVER wall/floor joins or the horizon. Character billboards sit on layer `NOINK` so world ink never double-outlines them.
- **Depth of Field (`lensblur.ts`):** Golden-angle bokeh disc blur on close-ups and medium shots (`cInf = 10–15 px` at 1080w), focused strictly on the front character's eyes. Wide/establishing shots stay sharp (`cInf = 0`).
- **Atmospheric Fog & Sky:** 5-stop sky gradient matching horizon fog (`25 m → 320 m`), creating effortless foreground/midground/background separation.

### B. 2D Cartoon Characters (`engine/src/core/characters.ts`)
- **Proportions:** Slightly squashed round white bean head (`h/w = 0.94`), total adult height `~3.5` head-heights, distinct silhouette hats/outfits/props so every role reads instantly in 0.2 seconds.
- **Plum Ink Outlines:** Dark plum `#241726` (warmer & softer than harsh pure black), slightly thicker on the lower/shadow side.
- **16 Acted Expressions:** `deadpan`, `smug`, `shocked`, `laughing`, `worried`, `angry`, `genius`, `thinking`, `sad`, `excited`, `skeptical`, `panicked`, `blinking`, `talking`, `shouting`, `proud`.
- **Living Motion:** Walk bob (`5%` vertical bounce), forward lean (`2–7°`), natural blinks every `1.2–2.8 s`, breathing idle oscillation (`sin` wave), and grounded contact shadows under the feet.

### C. Camera & Transitions (`engine/src/core/camera.ts`)
- **Zero Static Holds:** Every hold pushes in subtly (`0.15–0.35%/frame`, `0.6%/frame` on punch words).
- **Ease-Out Bursts & C1 Splines:** Camera moves use smootherstep / ease-out bursts (`18–40 frames`), never linear glides.
- **Impact Kicks & Dutch Tilts:** `4–5°` dutch tilts for drama/chaos; damped 7-frame shake kicks on impacts/explosions.
- **Foreground Framing:** Place blurred foreground props (railings, lampposts, leaves, barrels) in ~1/3 of shots for cinematic parallax depth.
- **Transitions:** Prefer continuous camera glides, whip-pans, or **6-frame crossfade dissolves** over jarring jump cuts.

### D. 2D VFX & Captions (`engine/src/core/vfx.ts`, `captions.tsx`)
- **2D Cartoon Sprites in 3D Space:** Impact bursts, speed lines, dust puffs, sweat drops, exclamation marks, lightbulb pops, muzzle flashes.
- **Captions (Toggleable):** Single-word (or 2-word punch) bold sans-serif (`Montserrat Black` / `Inter Black`), pure white with thick dark outline + subtle spring pop-in, centered in the 9:16 safe zone (`y = 58–68%` from top, clear of YouTube/TikTok UI).

---

## 4. Reference Library Included in This Repo

All agents MUST visually inspect the references before designing a new scene:
- `references/frames/` — 38 full-size (`540×960`) reference frames from real viral Shorts.
- `references/contact_sheets/` — 20 full 60-frame contact sheets (**1,200 frames**) showing pacing, dissolves, and lighting arcs.
- `references/reports/` — 7 empirical measurement reports (`characters.md`, `depth.md`, `grade.md`, `lighting.md`, `motion.md`, `outlines.md`, `textures.md`).
- `references/youtube_catalog.json` — Verified `@RicksClips3000` Shorts URLs & telemetry ranges.
