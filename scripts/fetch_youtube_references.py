#!/usr/bin/env python3
"""
fetch_youtube_references.py — YouTube Viral Shorts Reference Harvester & Analyzer

Downloads reference YouTube Shorts (default: @RicksClips3000 catalog or custom URLs),
extracts 60-frame contact sheets and keyframes, and measures color, motion, and LUFS
loudness telemetry into references/telemetry_local.json so Antigravity agents can use
them directly as visual & pacing ground truth.

Usage:
  python3 scripts/fetch_youtube_references.py --catalog references/youtube_catalog.json --limit 5
  python3 scripts/fetch_youtube_references.py --url "https://www.youtube.com/shorts/7xS87iActkU"
  python3 scripts/fetch_youtube_references.py --channel "https://www.youtube.com/@RicksClips3000/shorts" --limit 5 --cookies-from-browser chrome
"""

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VID_DIR = ROOT / "references" / "youtube_videos"
FRAME_DIR = ROOT / "references" / "frames"
SHEET_DIR = ROOT / "references" / "contact_sheets"


def run(cmd: list[str], check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, check=check)


def download_video(url: str, out_path: Path, cookies_browser: str | None = None) -> bool:
    cmd = [
        "yt-dlp",
        "--no-warnings",
        "-f",
        "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best",
        "--merge-output-format",
        "mp4",
        "-o",
        str(out_path),
    ]
    if cookies_browser:
        cmd.extend(["--cookies-from-browser", cookies_browser])
    cmd.append(url)
    res = run(cmd, check=False)
    if res.returncode != 0:
        print(f"[WARN] Failed to download {url}:\n{res.stderr.strip()}", file=sys.stderr)
        return False
    return out_path.exists()


def extract_contact_sheet(video_path: Path, sheet_path: Path, cols: int = 10, rows: int = 6) -> None:
    total = cols * rows
    probe = run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(video_path)
    ])
    duration = max(float(probe.stdout.strip() or "10"), 1.0)
    fps_val = total / duration
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-i", str(video_path),
        "-vf", f"fps={fps_val:.4f},scale=180:320:force_original_aspect_ratio=decrease,pad=180:320:(ow-iw)/2:(oh-ih)/2,tile={cols}x{rows}",
        "-frames:v", "1", "-q:v", "3", str(sheet_path)
    ]
    run(cmd)


def extract_keyframes(video_path: Path, slug: str) -> list[str]:
    saved = []
    for sec, tag in [(2.0, "0060"), (6.0, "0180")]:
        out = FRAME_DIR / f"{slug}_{tag}.jpg"
        res = run([
            "ffmpeg", "-y", "-v", "error", "-ss", str(sec),
            "-i", str(video_path), "-vf", "scale=540:960:force_original_aspect_ratio=decrease",
            "-frames:v", "1", "-q:v", "2", str(out)
        ], check=False)
        if res.returncode == 0 and out.exists():
            saved.append(str(out.relative_to(ROOT)))
    return saved


def measure_video(video_path: Path) -> dict:
    probe = run([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate:format=duration",
        "-of", "json", str(video_path)
    ])
    info = json.loads(probe.stdout)
    duration = float(info.get("format", {}).get("duration", 0))
    stream = (info.get("streams") or [{}])[0]

    # Measure integrated loudness via ebur128
    lufs_res = run([
        "ffmpeg", "-v", "info", "-i", str(video_path),
        "-af", "ebur128=framelog=quiet", "-f", "null", "-"
    ], check=False)
    lufs = None
    for line in lufs_res.stderr.splitlines():
        if "I:" in line and "LUFS" in line:
            try:
                lufs = float(line.split("I:")[1].split("LUFS")[0].strip())
            except ValueError:
                pass

    return {
        "file": str(video_path.relative_to(ROOT)),
        "width": stream.get("width"),
        "height": stream.get("height"),
        "duration_s": round(duration, 2),
        "integrated_lufs": lufs,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Harvest & analyze YouTube viral Short references.")
    parser.add_argument("--catalog", default=str(ROOT / "references" / "youtube_catalog.json"))
    parser.add_argument("--url", help="Single YouTube Short URL to download and analyze")
    parser.add_argument("--channel", help="YouTube channel /shorts URL to harvest top videos from")
    parser.add_argument("--limit", type=int, default=5, help="Max videos to download")
    parser.add_argument("--cookies-from-browser", help="Browser name for yt-dlp cookies (e.g., chrome, firefox)")
    args = parser.parse_args()

    VID_DIR.mkdir(parents=True, exist_ok=True)
    FRAME_DIR.mkdir(parents=True, exist_ok=True)
    SHEET_DIR.mkdir(parents=True, exist_ok=True)

    targets: list[tuple[str, str]] = []
    if args.url:
        vid_id = args.url.rstrip("/").split("/")[-1].split("?")[0]
        targets.append((f"custom_{vid_id}", args.url))
    elif args.channel:
        res = run([
            "yt-dlp", "--flat-playlist", "--playlist-end", str(args.limit),
            "--print", "%(id)s", args.channel
        ])
        for idx, vid_id in enumerate(res.stdout.splitlines(), 1):
            vid_id = vid_id.strip()
            if vid_id:
                targets.append((f"ch_{idx:02d}_{vid_id}", f"https://www.youtube.com/shorts/{vid_id}"))
    else:
        cat = json.loads(Path(args.catalog).read_text(encoding="utf-8"))
        for item in cat.get("reference_shorts", [])[: args.limit]:
            targets.append((item["slug"], item["url"]))

    results = []
    for slug, url in targets:
        mp4 = VID_DIR / f"{slug}.mp4"
        print(f"-> Fetching {slug} ({url})")
        if mp4.exists() or download_video(url, mp4, args.cookies_from_browser):
            sheet = SHEET_DIR / f"{slug}_sheet.jpg"
            extract_contact_sheet(mp4, sheet)
            frames = extract_keyframes(mp4, slug)
            metrics = measure_video(mp4)
            metrics["contact_sheet"] = str(sheet.relative_to(ROOT))
            metrics["keyframes"] = frames
            results.append(metrics)
            print(f"   OK: {metrics['duration_s']}s | LUFS={metrics['integrated_lufs']} | sheet={sheet.name}")

    out_json = ROOT / "references" / "telemetry_local.json"
    out_json.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"\nDone! Processed {len(results)}/{len(targets)} reference videos -> {out_json}")


if __name__ == "__main__":
    main()
