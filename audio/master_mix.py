#!/usr/bin/env python3
"""
master_mix.py — Broadcast -14 LUFS / -1 dBTP Audio Mixer & Muxer

Combines:
  - Optional narration track (voice.wav / mp3)
  - Background music bed (auto-ducked -8 dB under voice via FFmpeg sidechaincompress)
  - Optional timed SFX cue list JSON: [{"file": "whoosh.wav", "at": 1.2, "vol": 0.8}, ...]
  - Masters final audio to YouTube Shorts / TikTok / Reels standard: -14 LUFS, -1 dBTP
  - Optionally muxes directly onto a rendered Remotion MP4 (replacing silent track)

Usage:
  python3 audio/master_mix.py --bed engine/public/audio/bed_story.wav --out out/master.wav
  python3 audio/master_mix.py --voice out/voice.wav --bed engine/public/audio/bed_story.wav \
      --cues out/cues.json --video out/raw.mp4 --out out/final_viral.mp4
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path


def run(cmd: list[str]) -> None:
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(res.stderr, file=sys.stderr)
        sys.exit(res.returncode)


def main() -> None:
    parser = argparse.ArgumentParser(description="Master audio to -14 LUFS and optionally mux with video.")
    parser.add_argument("--voice", help="Narration WAV/MP3 path (optional)")
    parser.add_argument("--bed", required=True, help="Background music bed WAV/MP3")
    parser.add_argument("--cues", help="JSON list of SFX cues: [{file, at, vol}]")
    parser.add_argument("--video", help="Input Remotion MP4 to mux final audio into")
    parser.add_argument("--out", required=True, help="Output .wav or .mp4 path")
    args = parser.parse_args()

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    master_wav = out_path.with_suffix(".master.wav") if args.video else out_path

    inputs = ["-i", args.bed]
    filters = []
    mix_labels = []
    idx = 1

    if args.voice:
        inputs.extend(["-i", args.voice])
        voice_idx = idx
        idx += 1
        # Duck music bed under voiceover
        filters.append(f"[0:a]volume=0.38[bed_lvl]")
        filters.append(
            f"[bed_lvl][{voice_idx}:a]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=180[bed_ducked]"
        )
        filters.append(f"[{voice_idx}:a]volume=1.0[v_main]")
        mix_labels.extend(["[bed_ducked]", "[v_main]"])
    else:
        filters.append("[0:a]volume=0.75[bed_lvl]")
        mix_labels.append("[bed_lvl]")

    if args.cues and Path(args.cues).exists():
        cues = json.loads(Path(args.cues).read_text(encoding="utf-8"))
        for ci, cue in enumerate(cues):
            inputs.extend(["-i", cue["file"]])
            delay_ms = int(float(cue.get("at", 0.0)) * 1000)
            vol = float(cue.get("vol", 0.85))
            lbl = f"[sfx{ci}]"
            filters.append(f"[{idx}:a]volume={vol},adelay={delay_ms}|{delay_ms}{lbl}")
            mix_labels.append(lbl)
            idx += 1

    if len(mix_labels) > 1:
        filters.append(
            f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=longest:dropout_transition=0:normalize=0[mixed]"
        )
        pre_loud = "[mixed]"
    else:
        pre_loud = mix_labels[0]

    filters.append(f"{pre_loud}loudnorm=I=-14:TP=-1.0:LRA=4[outa]")

    cmd = [
        "ffmpeg", "-y", "-v", "error",
        *inputs,
        "-filter_complex", ";".join(filters),
        "-map", "[outa]", "-ar", "48000", "-ac", "2",
        str(master_wav),
    ]
    run(cmd)
    print(f"[OK] Mastered audio (-14 LUFS / -1 dBTP) -> {master_wav}")

    if args.video:
        mux_cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-i", args.video,
            "-i", str(master_wav),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-shortest", str(out_path),
        ]
        run(mux_cmd)
        master_wav.unlink(missing_ok=True)
        print(f"[OK] Final muxed viral Short -> {out_path}")


if __name__ == "__main__":
    main()
