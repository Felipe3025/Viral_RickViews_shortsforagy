/**
 * vfx.tsx — 2D Cartoon VFX Sprites Composited in 3D Space
 * Supports: impact burst, exclamation pop, lightbulb idea, sweat drop, dust puff.
 */

import React, { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "./theme";

export type VfxKind = "burst" | "exclamation" | "idea" | "sweat";

export interface VfxSpriteProps {
  kind: VfxKind;
  position: [number, number, number];
  frame: number;
  startFrame: number;
  durationFrames?: number;
  scale?: number;
}

function drawVfx(kind: VfxKind): THREE.CanvasTexture {
  const s = 256;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d")!;
  const cx = s / 2;
  const cy = s / 2;

  ctx.strokeStyle = PALETTE.charInk;
  ctx.lineWidth = 10;
  ctx.lineJoin = "round";

  if (kind === "burst") {
    ctx.fillStyle = "#ffdf4d";
    ctx.beginPath();
    const spikes = 10;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 112 : 52;
      const a = (i * Math.PI) / spikes;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === "exclamation") {
    ctx.fillStyle = "#ff4b4b";
    ctx.beginPath();
    ctx.roundRect(cx - 22, 30, 44, 128, 18);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, 204, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "idea") {
    ctx.fillStyle = "#ffe55c";
    ctx.beginPath();
    ctx.arc(cx, 110, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8a92a6";
    ctx.fillRect(cx - 24, 164, 48, 34);
    ctx.strokeRect(cx - 24, 164, 48, 34);
  } else {
    ctx.fillStyle = "#6bd0ff";
    ctx.beginPath();
    ctx.moveTo(cx, 32);
    ctx.bezierCurveTo(cx + 68, 126, cx + 52, 212, cx, 212);
    ctx.bezierCurveTo(cx - 52, 212, cx - 68, 126, cx, 32);
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const VfxSprite: React.FC<VfxSpriteProps> = ({
  kind,
  position,
  frame,
  startFrame,
  durationFrames = 24,
  scale = 1.2,
}) => {
  const local = frame - startFrame;
  const tex = useMemo(() => drawVfx(kind), [kind]);
  if (local < 0 || local > durationFrames) return null;

  const progress = local / durationFrames;
  // Snappy pop-in + quick scale-down exit
  const pop =
    progress < 0.25
      ? (progress / 0.25) * 1.18
      : progress > 0.78
      ? (1 - (progress - 0.78) / 0.22) * 1.0
      : 1.0;

  return (
    <mesh position={position} scale={[scale * pop, scale * pop, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.1} depthTest={false} />
    </mesh>
  );
};
