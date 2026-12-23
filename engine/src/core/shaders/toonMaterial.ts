/**
 * toonMaterial.ts — Upgraded Painterly Procedural Texture Factory
 * Refined brush-stroked wood planks, warm mortar brick, clean plaster with subtle
 * brushwork (no muddy blotches!), cobblestone/stone blocks, lush grass, and shimmering water.
 */

import * as THREE from "three";

export type PaintedTextureKind = "wood" | "brick" | "stone" | "grass" | "plaster" | "water" | "roof";

const textureCache = new Map<string, THREE.CanvasTexture>();

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createPaintedTexture(
  kind: PaintedTextureKind,
  baseHex: string,
  repeatX = 2,
  repeatY = 2
): THREE.CanvasTexture {
  const key = `${kind}:${baseHex}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRand(kind.length * 997 + baseHex.charCodeAt(1) * 31 + baseHex.charCodeAt(3) * 13);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (kind === "wood") {
    const planks = 6;
    const ph = size / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      const delta = (rand() - 0.5) * 0.16;
      ctx.fillStyle = delta > 0 ? `rgba(255,230,175,${delta})` : `rgba(45,24,12,${-delta})`;
      ctx.fillRect(0, y, size, ph);

      // Hand-painted subtle wood grain
      ctx.strokeStyle = "rgba(62, 34, 14, 0.24)";
      ctx.lineWidth = 2;
      for (let g = 0; g < 5; g++) {
        ctx.beginPath();
        const gy = y + 5 + rand() * (ph - 10);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(size * 0.33, gy + (rand() - 0.5) * 5, size * 0.66, gy + (rand() - 0.5) * 5, size, gy);
        ctx.stroke();
      }
      // Nail dots + plank seam
      ctx.fillStyle = "rgba(42, 24, 14, 0.72)";
      ctx.fillRect(0, y, size, 3);
      ctx.beginPath();
      ctx.arc(14, y + ph * 0.5, 2.5, 0, Math.PI * 2);
      ctx.arc(size - 14, y + ph * 0.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === "brick") {
    const rows = 8;
    const cols = 4;
    const rh = size / rows;
    const cw = size / cols;
    ctx.strokeStyle = "rgba(58, 36, 32, 0.38)";
    ctx.lineWidth = 2.5;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const y = r * rh;
        const shade = (rand() - 0.5) * 0.14;
        ctx.fillStyle = shade > 0 ? `rgba(255,226,196,${shade})` : `rgba(38,18,28,${-shade})`;
        ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        ctx.strokeRect(x, y, cw, rh);
      }
    }
  } else if (kind === "roof") {
    // Stylized overlapping roof tiles
    const rows = 8;
    const cols = 6;
    const rh = size / rows;
    const cw = size / cols;
    ctx.strokeStyle = "rgba(25, 16, 26, 0.42)";
    ctx.lineWidth = 2.5;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const v = (rand() - 0.5) * 0.14;
        ctx.fillStyle = v > 0 ? `rgba(255,220,200,${v})` : `rgba(20,12,28,${-v})`;
        ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
        ctx.strokeRect(x, y, cw, rh);
      }
    }
  } else if (kind === "stone") {
    const rows = 6;
    const rh = size / rows;
    ctx.strokeStyle = "rgba(44, 40, 54, 0.32)";
    ctx.lineWidth = 2.5;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -28;
      while (x < size) {
        const w = 44 + rand() * 34;
        const v = (rand() - 0.5) * 0.14;
        ctx.fillStyle = v > 0 ? `rgba(255,250,240,${v})` : `rgba(42,38,58,${-v})`;
        ctx.fillRect(x + 2, r * rh + 2, w - 4, rh - 4);
        ctx.strokeRect(x, r * rh, w, rh);
        x += w;
      }
    }
  } else if (kind === "grass") {
    for (let i = 0; i < 140; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.strokeStyle = rand() > 0.45 ? "rgba(195,238,118,0.28)" : "rgba(32,78,42,0.26)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 8, y - 9 - rand() * 11);
      ctx.stroke();
    }
  } else if (kind === "water") {
    // Soft painterly water ripples
    for (let i = 0; i < 22; i++) {
      const y = (i / 22) * size + rand() * 6;
      ctx.strokeStyle = i % 3 === 0 ? "rgba(235, 252, 255, 0.34)" : "rgba(20, 52, 92, 0.22)";
      ctx.lineWidth = i % 3 === 0 ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(size * 0.25, y - 5, size * 0.5, y);
      ctx.quadraticCurveTo(size * 0.75, y + 5, size, y);
      ctx.stroke();
    }
  } else {
    // Clean, refined stucco/plaster brushwork (horizontal subtle strokes, ZERO dark blotches!)
    for (let i = 0; i < 90; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 26 + rand() * 52;
      const h = 4 + rand() * 8;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,252,245,0.06)" : "rgba(120,100,90,0.045)";
      ctx.fillRect(x, y, w, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}
