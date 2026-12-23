/**
 * toonMaterial.ts — Procedural Hand-Painted Textures & Cel-Shaded Material Factory
 * Eliminates the flat "default Three.js plastic" look by generating crisp canvas-painted
 * wood planks, brick, warm stone, grass, and water textures on the fly.
 */

import * as THREE from "three";

export type PaintedTextureKind = "wood" | "brick" | "stone" | "grass" | "plaster" | "water";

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
  const rand = seededRand(kind.length * 997 + baseHex.charCodeAt(1) * 31);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (kind === "wood") {
    const planks = 6;
    const ph = size / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      // Subtle warm/cool plank variation
      const delta = Math.floor((rand() - 0.5) * 24);
      ctx.fillStyle = `rgba(${delta > 0 ? 255 : 30}, ${delta > 0 ? 220 : 18}, 10, ${Math.abs(delta) / 140})`;
      ctx.fillRect(0, y, size, ph);

      // Painted wood grain strokes
      ctx.strokeStyle = "rgba(55, 32, 14, 0.22)";
      ctx.lineWidth = 2;
      for (let g = 0; g < 4; g++) {
        ctx.beginPath();
        const gy = y + 6 + rand() * (ph - 12);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(size * 0.33, gy + (rand() - 0.5) * 6, size * 0.66, gy + (rand() - 0.5) * 6, size, gy);
        ctx.stroke();
      }
      // Crisp dark plank seam
      ctx.fillStyle = "#362214";
      ctx.fillRect(0, y, size, 3);
    }
  } else if (kind === "brick") {
    const rows = 8;
    const cols = 4;
    const rh = size / rows;
    const cw = size / cols;
    ctx.strokeStyle = "rgba(42, 26, 22, 0.45)";
    ctx.lineWidth = 3;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const y = r * rh;
        const shade = (rand() - 0.5) * 0.18;
        ctx.fillStyle = shade > 0 ? `rgba(255,230,200,${shade})` : `rgba(30,15,25,${-shade})`;
        ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        ctx.strokeRect(x, y, cw, rh);
      }
    }
  } else if (kind === "stone") {
    for (let i = 0; i < 45; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 24 + rand() * 38;
      const h = 16 + rand() * 28;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,250,240,0.12)" : "rgba(40,38,52,0.14)";
      ctx.fillRect(x, y, w, h);
    }
  } else if (kind === "grass") {
    for (let i = 0; i < 120; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.strokeStyle = rand() > 0.45 ? "rgba(180,230,110,0.28)" : "rgba(32,74,38,0.28)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 10, y - 10 - rand() * 12);
      ctx.stroke();
    }
  } else if (kind === "water") {
    ctx.strokeStyle = "rgba(235, 250, 255, 0.32)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const y = (i / 16) * size + rand() * 8;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(size * 0.25, y - 6, size * 0.5, y);
      ctx.quadraticCurveTo(size * 0.75, y + 6, size, y);
      ctx.stroke();
    }
  } else {
    // Painterly plaster dabs
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(60,45,70,0.08)";
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 12 + rand() * 24, 0, Math.PI * 2);
      ctx.fill();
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
