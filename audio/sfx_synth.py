#!/usr/bin/env python3
"""
sfx_synth.py — 48kHz Procedural SFX & Tension Score Synthesizer

Zero external paid sound packs required. Generates broadcast-ready 48 kHz mono/stereo
WAV files for viral animated Shorts:
  - whoosh (camera whip / transition)
  - pop (caption / prop / idea appearance)
  - impact (dramatic hit / collapse / punchline)
  - boing (comic mockery / exaggeration gag)
  - ding (eureka / science pivot "You see...")
  - creak (wooden bridge / tension)
  - footstep (rhythmic march)
  - riser (pre-twist tension build)
  - bed_story (quirky pizzicato / rhythmic background underscore)

Usage:
  python3 audio/sfx_synth.py --out engine/public/audio --duration 12
"""

import argparse
import math
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, lfilter

SR = 48000


def write_wav(path: Path, samples: np.ndarray, sr: int = SR) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = float(np.max(np.abs(samples))) if len(samples) else 1.0
    if peak > 0.98:
        samples = samples / peak * 0.95
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def bandpass(x: np.ndarray, low: float, high: float, sr: int = SR, order: int = 3) -> np.ndarray:
    nyq = 0.5 * sr
    b, a = butter(order, [max(low / nyq, 0.001), min(high / nyq, 0.99)], btype="band")
    return lfilter(b, a, x)


def synth_whoosh(dur: float = 0.35) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.default_rng(42).normal(0, 1, n)
    env = np.sin(np.pi * (t / dur)) ** 1.6
    # Sweep filtered noise via two blended bands
    low_band = bandpass(noise, 250, 1200) * (1.0 - t / dur)
    high_band = bandpass(noise, 1000, 4200) * (t / dur)
    return (low_band + high_band) * env * 0.85


def synth_pop(dur: float = 0.14) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 280.0 + 720.0 * np.exp(-t * 36.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 28.0) * (1.0 - np.exp(-t * 400.0))
    return np.sin(phase) * env * 0.9


def synth_impact(dur: float = 0.65) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Sub drop + transient crack
    sub_freq = 130.0 * np.exp(-t * 8.0) + 36.0
    sub = np.sin(2.0 * np.pi * np.cumsum(sub_freq) / SR) * np.exp(-t * 6.0)
    crack = bandpass(np.random.default_rng(7).normal(0, 1, n), 600, 5000) * np.exp(-t * 40.0)
    return (sub * 0.9 + crack * 0.55)


def synth_boing(dur: float = 0.45) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 180.0 + 260.0 * (1.0 - np.exp(-t * 10.0)) + 45.0 * np.sin(2.0 * np.pi * 16.0 * t)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 5.5) * (1.0 - np.exp(-t * 180.0))
    return (np.sin(phase) + 0.25 * np.sin(2.0 * phase)) * env * 0.8


def synth_ding(dur: float = 0.8) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Bright harmonic chime (C6 + G6)
    s = (
        0.65 * np.sin(2.0 * np.pi * 1046.5 * t) * np.exp(-t * 4.5)
        + 0.35 * np.sin(2.0 * np.pi * 1567.98 * t) * np.exp(-t * 6.0)
        + 0.15 * np.sin(2.0 * np.pi * 2093.0 * t) * np.exp(-t * 9.0)
    )
    return s * (1.0 - np.exp(-t * 300.0))


def synth_footstep(dur: float = 0.12) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thump = np.sin(2.0 * np.pi * 95.0 * t) * np.exp(-t * 35.0)
    grit = bandpass(np.random.default_rng(13).normal(0, 1, n), 400, 2600) * np.exp(-t * 45.0)
    return (thump * 0.8 + grit * 0.45)


def synth_riser(dur: float = 1.6) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    p = t / dur
    freq = 160.0 * (2.0 ** (2.5 * p))
    tone = np.sin(2.0 * np.pi * np.cumsum(freq) / SR)
    shimmer = bandpass(np.random.default_rng(99).normal(0, 1, n), 1200, 6000) * (p ** 2)
    env = (p ** 1.8) * np.minimum(1.0, (dur - t) * 20.0)
    return (tone * 0.4 + shimmer * 0.6) * env * 0.75


def synth_story_bed(dur: float = 12.0, bpm: float = 116.0) -> np.ndarray:
    """Quirky pizzicato + marimba rhythmic underscore bed (Rick's Clips energy)."""
    n = int(SR * dur)
    out = np.zeros(n, dtype=np.float64)
    beat_s = 60.0 / bpm
    # Playful minor/curiosity progression (Dm -> Bb -> C -> A7)
    notes_hz = [146.83, 220.0, 293.66, 261.63, 116.54, 174.61, 233.08, 220.0,
                130.81, 196.0, 261.63, 220.0, 110.00, 164.81, 220.0, 277.18]
    step_s = beat_s * 0.5
    steps = int(dur / step_s)
    for i in range(steps):
        start = int(i * step_s * SR)
        f = notes_hz[i % len(notes_hz)]
        note_len = min(int(0.28 * SR), n - start)
        if note_len <= 0:
            break
        t = np.linspace(0, note_len / SR, note_len, endpoint=False)
        pluck = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 14.0)
        out[start:start + note_len] += pluck * (0.32 if i % 2 == 0 else 0.20)
        # Subtle pulse kick on downbeats
        if i % 4 == 0:
            klen = min(int(0.11 * SR), n - start)
            kt = np.linspace(0, klen / SR, klen, endpoint=False)
            kick = np.sin(2 * np.pi * (85 * np.exp(-kt * 25) + 42) * kt) * np.exp(-kt * 24)
            out[start:start + klen] += kick * 0.35

    # Gentle fade in/out
    fade = int(0.15 * SR)
    if fade > 0 and n > fade * 2:
        out[:fade] *= np.linspace(0, 1, fade)
        out[-fade:] *= np.linspace(1, 0, fade)
    return out * 0.6


def main() -> None:
    parser = argparse.ArgumentParser(description="Synthesize procedural 48kHz SFX & underscore WAVs.")
    parser.add_argument("--out", default="engine/public/audio", help="Output folder")
    parser.add_argument("--duration", type=float, default=12.0, help="Underscore bed duration in seconds")
    args = parser.parse_args()

    out = Path(args.out)
    packs = {
        "whoosh.wav": synth_whoosh(),
        "pop.wav": synth_pop(),
        "impact.wav": synth_impact(),
        "boing.wav": synth_boing(),
        "ding.wav": synth_ding(),
        "footstep.wav": synth_footstep(),
        "riser.wav": synth_riser(),
        "bed_story.wav": synth_story_bed(args.duration),
    }
    for name, wav in packs.items():
        write_wav(out / name, wav)
        print(f"  [WAV] {out / name} ({len(wav)/SR:.2f}s)")
    print("Procedural audio pack generated successfully.")


if __name__ == "__main__":
    main()
