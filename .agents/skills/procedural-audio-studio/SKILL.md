---
name: procedural-audio-studio
description: >-
  Zero-cost 48 kHz procedural SFX synthesis, quirky underscore generation,
  sidechain voice ducking, and -14 LUFS / -1 dBTP broadcast mastering for viral
  Shorts. Use when generating sound effects, background music, mixing narration,
  or mastering final MP4 audio.
---

# Procedural Audio Studio — 48 kHz SFX & -14 LUFS Mastering

Sound carries 50% of viral Short retention. Never ship a silent or unmastered render.

## Step 1 — Synthesize 48 kHz Procedural SFX & Underscore
Run the zero-dependency Python synthesizer:
```bash
python3 audio/sfx_synth.py --out engine/public/audio --duration 60
```
This generates: `whoosh.wav`, `pop.wav`, `impact.wav`, `boing.wav`, `ding.wav`, `footstep.wav`, `riser.wav`, and `bed_story.wav`.

## Step 2 — Author Timed SFX Cue Sheet (`cues.json`)
Place an SFX cue on nearly every shot change, VFX pop, expression flip, and punchline:
```json
[
  { "file": "engine/public/audio/whoosh.wav", "at": 0.05, "vol": 0.75 },
  { "file": "engine/public/audio/boing.wav", "at": 3.60, "vol": 0.85 },
  { "file": "engine/public/audio/riser.wav", "at": 5.80, "vol": 0.70 },
  { "file": "engine/public/audio/impact.wav", "at": 7.50, "vol": 0.95 },
  { "file": "engine/public/audio/ding.wav", "at": 8.40, "vol": 0.80 }
]
```

## Step 3 — Voiceover Rules (If Narration Is Provided)
- Target `3.5–4.0 words/sec` (tight, energetic, zero dead air > `0.40 s`).
- Voice starts at `0.03–0.12 s` (frames 1–4).
- Video ends `0.15–0.40 s` after the final word.

## Step 4 — Sidechain Ducking & -14 LUFS Mastering + Muxing
```bash
python3 audio/master_mix.py \
  --bed engine/public/audio/bed_story.wav \
  --cues out/cues.json \
  --video engine/out/raw.mp4 \
  --out out/final_viral.mp4
```
(Add `--voice out/voice.wav` when narration audio is present; `master_mix.py` automatically ducks the music bed `-8 dB` under speech via FFmpeg `sidechaincompress` and normalizes to `-14 LUFS / -1.0 dBTP`.)
