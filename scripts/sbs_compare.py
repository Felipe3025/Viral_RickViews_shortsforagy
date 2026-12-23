#!/usr/bin/env python3
"""
sbs_compare.py — Side-by-Side Visual Benchmark Generator

Places our rendered still frames side-by-side with reference frames from
references/frames/ so Antigravity's visual critic can judge lighting, ink outline
weight, DOF bokeh, color saturation, and character readability directly.

Usage:
  python3 scripts/sbs_compare.py out/compare.jpg \
    --ours out/still_0030.png out/still_0120.png \
    --ref references/frames/short01_0060.jpg references/frames/short05_0060.jpg
"""

import argparse
from pathlib import Path
from PIL import Image, ImageDraw


def main() -> None:
    parser = argparse.ArgumentParser(description="Create side-by-side comparison sheet (ours vs reference).")
    parser.add_argument("output", help="Output JPG path")
    parser.add_argument("--ours", nargs="+", required=True, help="Our rendered frame paths")
    parser.add_argument("--ref", nargs="+", required=True, help="Reference frame paths")
    parser.add_argument("--height", type=int, default=960, help="Target frame height")
    args = parser.parse_args()

    pairs = list(zip(args.ours, args.ref))
    w = int(args.height * 9 / 16)
    h = args.height
    pad = 16
    header = 44

    canvas = Image.new("RGB", (w * 2 + pad * 3, (h + header + pad) * len(pairs) + pad), (18, 18, 22))
    draw = ImageDraw.Draw(canvas)

    for i, (ours_p, ref_p) in enumerate(pairs):
        y0 = pad + i * (h + header + pad)
        ours_img = Image.open(ours_p).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
        ref_img = Image.open(ref_p).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)

        draw.text((pad, y0 + 12), f"OURS: {Path(ours_p).name}", fill=(120, 240, 180))
        draw.text((w + pad * 2, y0 + 12), f"REF: {Path(ref_p).name}", fill=(255, 200, 120))
        canvas.paste(ours_img, (pad, y0 + header))
        canvas.paste(ref_img, (w + pad * 2, y0 + header))

    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=92)
    print(f"Saved side-by-side comparison -> {out}")


if __name__ == "__main__":
    main()
