#!/usr/bin/env python3
"""
doctor.py — Antigravity Viral Shorts Studio Environment Health Check
"""

import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def check_cmd(name: str, args: list[str]) -> tuple[bool, str]:
    path = shutil.which(name)
    if not path:
        return False, "NOT FOUND"
    try:
        res = subprocess.run([name] + args, capture_output=True, text=True, timeout=5)
        line = (res.stdout or res.stderr).splitlines()[0].strip() if (res.stdout or res.stderr) else "OK"
        return True, line[:70]
    except Exception as e:
        return False, str(e)


def check_py_mod(mod: str) -> tuple[bool, str]:
    try:
        __import__(mod)
        return True, "installed"
    except ImportError:
        return False, "missing (pip install pillow numpy scipy yt-dlp)"


def main() -> None:
    print("=== Antigravity Viral Shorts Studio — Doctor ===\n")
    ok_all = True

    checks = [
        ("node", check_cmd("node", ["-v"])),
        ("npm", check_cmd("npm", ["-v"])),
        ("python3", check_cmd("python3", ["--version"])),
        ("ffmpeg", check_cmd("ffmpeg", ["-version"])),
        ("ffprobe", check_cmd("ffprobe", ["-version"])),
        ("yt-dlp", check_cmd("yt-dlp", ["--version"])),
        ("python:PIL", check_py_mod("PIL")),
        ("python:numpy", check_py_mod("numpy")),
        ("python:scipy", check_py_mod("scipy")),
    ]

    for label, (ok, detail) in checks:
        icon = "OK  " if ok else "FAIL"
        print(f"  [{icon}] {label:14s} -> {detail}")
        if not ok and label not in ("yt-dlp",):
            ok_all = False

    ref_frames = len(list((ROOT / "references" / "frames").glob("*.jpg")))
    ref_sheets = len(list((ROOT / "references" / "contact_sheets").glob("*.jpg")))
    engine_mods = (ROOT / "engine" / "node_modules").exists()

    print(f"\n  [INFO] Reference frames: {ref_frames} | Contact sheets: {ref_sheets}")
    print(f"  [{'OK  ' if engine_mods else 'WARN'}] engine/node_modules -> {'installed' if engine_mods else 'run: cd engine && npm install'}")
    print("\nStatus:", "READY TO PRODUCE VIRAL SHORTS!" if ok_all else "MISSING REQUIRED DEPENDENCIES")
    sys.exit(0 if ok_all else 1)


if __name__ == "__main__":
    main()
