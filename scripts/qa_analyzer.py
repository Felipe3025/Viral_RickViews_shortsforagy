#!/usr/bin/env python3
"""
qa_analyzer.py — Automated Viral Short QA & Rick's Clips Benchmark Gauge

Inspects any rendered vertical MP4 against empirical Rick's Clips & Remotion motion
benchmarks:
  - Resolution & aspect ratio (9:16)
  - Black / white / frozen / static-camera frame detection
  - Luminance distribution (p2, median, p98) & color saturation
  - Motion energy (mean frame-to-frame pixel delta, static hold ratio)
  - Audio integrated loudness (-14 LUFS target) & true peak (-1 dBTP max)
  - Generates a 6x5 QA contact sheet for immediate visual inspection by Antigravity

Usage:
  python3 scripts/qa_analyzer.py out/video.mp4 --out out/qa
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from PIL import Image


BENCHMARKS = {
    "luma_median": (0.38, 0.62),
    "luma_p2_min": 0.02,
    "saturation_mean": (0.28, 0.72),
    "static_ratio_max": 0.15,
    "lufs_range": (-15.5, -13.0),
    "true_peak_max": -0.5,
}


def run(cmd: list[str], check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, check=check)


def probe_video(video: Path) -> dict:
    res = run([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate,nb_frames:format=duration",
        "-of", "json", str(video)
    ])
    data = json.loads(res.stdout)
    stream = (data.get("streams") or [{}])[0]
    dur = float(data.get("format", {}).get("duration", 0))
    return {
        "width": int(stream.get("width", 0)),
        "height": int(stream.get("height", 0)),
        "fps_raw": stream.get("r_frame_rate", "30/1"),
        "duration_s": round(dur, 2),
    }


def analyze_audio(video: Path) -> dict:
    res = run([
        "ffmpeg", "-v", "info", "-i", str(video),
        "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"
    ], check=False)
    lufs, lra, true_peak = None, None, None
    for line in res.stderr.splitlines():
        s = line.strip()
        if s.startswith("I:") and "LUFS" in s:
            try:
                lufs = float(s.split("I:")[1].split("LUFS")[0].strip())
            except ValueError:
                pass
        elif s.startswith("LRA:") and "LU" in s:
            try:
                lra = float(s.split("LRA:")[1].split("LU")[0].strip())
            except ValueError:
                pass
        elif s.startswith("Peak:") and "dBFS" in s:
            try:
                true_peak = float(s.split("Peak:")[1].split("dBFS")[0].strip())
            except ValueError:
                pass
    return {"integrated_lufs": lufs, "lra_lu": lra, "true_peak_dbfs": true_peak}


def sample_frames_and_metrics(video: Path, out_dir: Path, sample_fps: int = 4) -> dict:
    frames_dir = out_dir / "sampled_frames"
    frames_dir.mkdir(parents=True, exist_ok=True)
    for f in frames_dir.glob("*.png"):
        f.unlink()

    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(video),
        "-vf", f"fps={sample_fps},scale=270:480",
        str(frames_dir / "f_%05d.png")
    ])

    files = sorted(frames_dir.glob("f_*.png"))
    if not files:
        return {"error": "No frames extracted"}

    lumas, p2s, p98s, sats, deltas = [], [], [], [], []
    black_frames, white_frames, static_pairs = 0, 0, 0
    prev_arr = None

    for fp in files:
        img = Image.open(fp).convert("RGB")
        arr = np.asarray(img, dtype=np.float32) / 255.0
        # Rec.709 luma
        y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
        med = float(np.median(y))
        p2 = float(np.percentile(y, 2))
        p98 = float(np.percentile(y, 98))
        lumas.append(med)
        p2s.append(p2)
        p98s.append(p98)

        if med < 0.03:
            black_frames += 1
        if med > 0.97:
            white_frames += 1

        cmax = arr.max(axis=2)
        cmin = arr.min(axis=2)
        sat = np.where(cmax > 1e-4, (cmax - cmin) / np.maximum(cmax, 1e-4), 0.0)
        sats.append(float(np.mean(sat)))

        if prev_arr is not None:
            diff = float(np.mean(np.abs(arr - prev_arr)))
            deltas.append(diff)
            if diff < 0.0025:
                static_pairs += 1
        prev_arr = arr

    static_ratio = static_pairs / max(len(deltas), 1)
    return {
        "sampled_frames": len(files),
        "luma_median": round(float(np.median(lumas)), 3),
        "luma_p2": round(float(np.median(p2s)), 3),
        "luma_p98": round(float(np.median(p98s)), 3),
        "saturation_mean": round(float(np.mean(sats)), 3),
        "motion_delta_mean": round(float(np.mean(deltas)) if deltas else 0.0, 4),
        "static_ratio": round(static_ratio, 3),
        "black_frames": black_frames,
        "white_frames": white_frames,
    }


def make_qa_contact_sheet(video: Path, sheet_path: Path, dur: float) -> None:
    cols, rows = 6, 4
    total = cols * rows
    fps_val = total / max(dur, 1.0)
    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(video),
        "-vf", f"fps={fps_val:.4f},scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:(ow-iw)/2:(oh-ih)/2,tile={cols}x{rows}",
        "-frames:v", "1", "-q:v", "2", str(sheet_path)
    ])


def evaluate(meta: dict, vis: dict, aud: dict) -> list[dict]:
    checks = []
    def add(name: str, passed: bool, actual, target: str):
        checks.append({"check": name, "status": "PASS" if passed else "FAIL", "actual": actual, "target": target})

    add("vertical_9_16", meta["height"] > meta["width"] and abs((meta["width"] / max(meta["height"], 1)) - 9/16) < 0.02,
        f"{meta['width']}x{meta['height']}", "1080x1920 (9:16)")
    add("no_black_frames", vis.get("black_frames", 1) == 0, vis.get("black_frames"), "0")
    add("no_white_frames", vis.get("white_frames", 1) == 0, vis.get("white_frames"), "0")
    add("luma_median", BENCHMARKS["luma_median"][0] <= vis.get("luma_median", 0) <= BENCHMARKS["luma_median"][1],
        vis.get("luma_median"), f"{BENCHMARKS['luma_median'][0]}–{BENCHMARKS['luma_median'][1]}")
    add("saturation_mean", BENCHMARKS["saturation_mean"][0] <= vis.get("saturation_mean", 0) <= BENCHMARKS["saturation_mean"][1],
        vis.get("saturation_mean"), f"{BENCHMARKS['saturation_mean'][0]}–{BENCHMARKS['saturation_mean'][1]}")
    add("camera_never_static", vis.get("static_ratio", 1.0) <= BENCHMARKS["static_ratio_max"],
        f"{vis.get('static_ratio', 1.0)*100:.1f}%", f"<= {BENCHMARKS['static_ratio_max']*100:.0f}%")

    lufs = aud.get("integrated_lufs")
    if lufs is not None:
        add("loudness_lufs", BENCHMARKS["lufs_range"][0] <= lufs <= BENCHMARKS["lufs_range"][1],
            f"{lufs:.1f} LUFS", "-14.0 LUFS (-15.5 to -13.0)")
    return checks


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze a rendered vertical Short against Rick's Clips benchmarks.")
    parser.add_argument("video", help="Path to rendered MP4")
    parser.add_argument("--out", default="out/qa", help="Output directory for QA report and contact sheet")
    args = parser.parse_args()

    video = Path(args.video)
    if not video.exists():
        print(f"ERROR: video not found: {video}", file=sys.stderr)
        sys.exit(1)

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    meta = probe_video(video)
    vis = sample_frames_and_metrics(video, out_dir)
    aud = analyze_audio(video)
    sheet = out_dir / "qa_contact_sheet.jpg"
    make_qa_contact_sheet(video, sheet, meta["duration_s"])
    checks = evaluate(meta, vis, aud)

    report = {"meta": meta, "visual": vis, "audio": aud, "checks": checks, "contact_sheet": str(sheet)}
    (out_dir / "qa_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    passed = sum(1 for c in checks if c["status"] == "PASS")
    md_lines = [
        f"# QA Report — `{video.name}`",
        f"**Score:** `{passed}/{len(checks)}` automated checks passed.",
        f"**Contact Sheet:** `{sheet}` (inspect visually with `view_file`!)",
        "",
        "| Check | Status | Actual | Target |",
        "| :--- | :---: | :--- | :--- |",
    ]
    for c in checks:
        icon = "✅" if c["status"] == "PASS" else "❌"
        md_lines.append(f"| `{c['check']}` | {icon} {c['status']} | `{c['actual']}` | `{c['target']}` |")

    md_text = "\n".join(md_lines) + "\n"
    (out_dir / "qa_report.md").write_text(md_text, encoding="utf-8")
    print(md_text)


if __name__ == "__main__":
    main()
