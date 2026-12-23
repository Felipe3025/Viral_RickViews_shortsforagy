---
name: visual-qa-critic
description: >-
  Mandatory visual and quantitative QA loop comparing rendered Shorts against
  measured Rick's Clips telemetry and 1,200 reference frames. Use after rendering
  stills or final MP4s to verify luminance, saturation, ink outlines, DOF, camera
  motion, safe zones, and -14 LUFS audio before delivery.
---

# Visual QA Critic — Mandatory Render -> Inspect -> Fix Loop

NEVER deliver a video without running this QA protocol.

## Step 1 — Automated Telemetry Gauge
Run the analyzer on the rendered MP4:
```bash
python3 scripts/qa_analyzer.py out/final_viral.mp4 --out out/qa
```
Verify every check in `out/qa/qa_report.md`:
- `vertical_9_16`: `1080×1920` (9:16)
- `no_black_frames` & `no_white_frames`: `0`
- `luma_median`: `0.38–0.62` (bright, punchy, readable)
- `saturation_mean`: `0.28–0.72` (vibrant painted world)
- `camera_never_static`: `<= 15%` static frames
- `loudness_lufs`: `-15.5` to `-13.0 LUFS`

## Step 2 — Side-by-Side Visual Comparison Against Reference Frames
Build a comparison sheet pairing our stills with real Rick's Clips frames from `references/frames/`:
```bash
python3 scripts/sbs_compare.py out/qa/sbs_check.jpg \
  --ours engine/out/still_hook.png \
  --ref references/frames/short01_0060.jpg
```

## Step 3 — Direct Visual Inspection (Using `view_file`)
Open both `out/qa/qa_contact_sheet.jpg` and `out/qa/sbs_check.jpg` with `view_file` and audit:
1. **Ink & Silhouettes:** Are 3D objects cleanly outlined and characters instantly readable?
2. **Color & Shadows:** Are shadows cool violet-blue (not muddy grey/black)?
3. **Depth & Framing:** Is there foreground/background separation and bokeh on close-ups?
4. **Safe Zones:** Are captions and faces well inside `14%–78%` height with zero edge clipping?
5. **Pacing:** Does every contact-sheet cell show visible motion, expression change, or angle change?

If ANY check fails, fix the root cause in `engine/src/`, re-render, and re-verify!
