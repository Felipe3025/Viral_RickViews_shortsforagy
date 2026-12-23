/**
 * characters.tsx — Expressive 2D-in-3D Cartoon Character System
 * Round white bean head (h/w = 0.94), thick dark plum ink (#241726),
 * 16 acted expressions, procedural outfits/hats, walk bob + lean + blinks,
 * and grounded contact shadow — standing inside the lit 3D world!
 */

import React, { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "./theme";

export type Expression =
  | "deadpan"
  | "smug"
  | "shocked"
  | "laughing"
  | "worried"
  | "angry"
  | "genius"
  | "thinking"
  | "sad"
  | "excited"
  | "skeptical"
  | "panicked"
  | "blinking"
  | "talking"
  | "shouting"
  | "proud";

export type HatStyle = "none" | "shako" | "chef" | "tophat" | "hardhat" | "beret" | "tricorn";

export interface CharacterProps {
  position: [number, number, number];
  scale?: number;
  shirtColor: string;
  accentColor?: string;
  hat?: HatStyle;
  expression: Expression;
  frame: number;
  walking?: boolean;
  walkSpeed?: number;
  facingLeft?: boolean;
  seed?: number;
  tint?: string;
}

function drawCharacterCanvas(
  shirtColor: string,
  accentColor: string,
  hat: HatStyle,
  expression: Expression,
  isBlinking: boolean,
  mouthOpen: boolean
): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);

  const ink = PALETTE.charInk;
  const cx = w * 0.5;

  // --- Legs (crisp stick limbs with slight curve) ---
  ctx.strokeStyle = ink;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 34, 575);
  ctx.lineTo(cx - 42, 725);
  ctx.moveTo(cx + 34, 575);
  ctx.lineTo(cx + 42, 725);
  ctx.stroke();

  // --- Torso (rounded pear/bean body) ---
  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(cx - 72, 390, 144, 200, [54, 54, 42, 42]);
  ctx.fill();
  ctx.stroke();

  // Subtle shadow shading along right/bottom of torso
  ctx.fillStyle = "rgba(36, 23, 38, 0.14)";
  ctx.beginPath();
  ctx.roundRect(cx + 10, 400, 56, 182, [10, 46, 36, 10]);
  ctx.fill();

  // Uniform belt / sash / collar accent
  ctx.fillStyle = accentColor;
  ctx.fillRect(cx - 66, 515, 132, 22);
  ctx.strokeRect(cx - 66, 515, 132, 22);

  // --- Arms ---
  ctx.strokeStyle = ink;
  ctx.lineWidth = 13;
  ctx.beginPath();
  if (expression === "shocked" || expression === "panicked" || expression === "excited") {
    ctx.moveTo(cx - 72, 440);
    ctx.quadraticCurveTo(cx - 140, 380, cx - 125, 310);
    ctx.moveTo(cx + 72, 440);
    ctx.quadraticCurveTo(cx + 140, 380, cx + 125, 310);
  } else if (expression === "genius" || expression === "proud") {
    ctx.moveTo(cx - 72, 440);
    ctx.lineTo(cx - 110, 530);
    ctx.moveTo(cx + 72, 440);
    ctx.quadraticCurveTo(cx + 130, 410, cx + 115, 330);
  } else {
    ctx.moveTo(cx - 72, 440);
    ctx.quadraticCurveTo(cx - 108, 500, cx - 94, 565);
    ctx.moveTo(cx + 72, 440);
    ctx.quadraticCurveTo(cx + 108, 500, cx + 94, 565);
  }
  ctx.stroke();

  // --- Bean Head (white, h/w = 0.94, plum ink thicker at chin) ---
  const headY = 278;
  const rx = 114;
  const ry = 107;
  ctx.fillStyle = PALETTE.charSkin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.ellipse(cx, headY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft bottom-right head cel-shadow crescent
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, headY, rx - 6, ry - 6, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(58, 42, 76, 0.11)";
  ctx.beginPath();
  ctx.ellipse(cx + 32, headY + 26, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // --- Eyes & Brows ---
  const eyeY = headY - 6;
  const eyeDX = 42;
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";

  if (isBlinking || expression === "blinking") {
    ctx.beginPath();
    ctx.moveTo(cx - eyeDX - 14, eyeY);
    ctx.lineTo(cx - eyeDX + 14, eyeY);
    ctx.moveTo(cx + eyeDX - 14, eyeY);
    ctx.lineTo(cx + eyeDX + 14, eyeY);
    ctx.stroke();
  } else if (expression === "laughing") {
    ctx.beginPath();
    ctx.arc(cx - eyeDX, eyeY + 4, 14, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeDX, eyeY + 4, 14, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (expression === "shocked" || expression === "panicked") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx - eyeDX, eyeY, 20, 0, Math.PI * 2);
    ctx.arc(cx + eyeDX, eyeY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx - eyeDX, eyeY, 7, 0, Math.PI * 2);
    ctx.arc(cx + eyeDX, eyeY, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic expressive dot eyes
    ctx.beginPath();
    ctx.arc(cx - eyeDX, eyeY, 10, 0, Math.PI * 2);
    ctx.arc(cx + eyeDX, eyeY, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows per expression
  ctx.lineWidth = 10;
  ctx.beginPath();
  if (expression === "angry" || expression === "shouting") {
    ctx.moveTo(cx - eyeDX - 18, eyeY - 30);
    ctx.lineTo(cx - eyeDX + 16, eyeY - 16);
    ctx.moveTo(cx + eyeDX + 18, eyeY - 30);
    ctx.lineTo(cx + eyeDX - 16, eyeY - 16);
  } else if (expression === "worried" || expression === "sad" || expression === "panicked") {
    ctx.moveTo(cx - eyeDX - 18, eyeY - 18);
    ctx.lineTo(cx - eyeDX + 16, eyeY - 32);
    ctx.moveTo(cx + eyeDX + 18, eyeY - 18);
    ctx.lineTo(cx + eyeDX - 16, eyeY - 32);
  } else if (expression === "skeptical" || expression === "smug" || expression === "genius") {
    ctx.moveTo(cx - eyeDX - 16, eyeY - 24);
    ctx.lineTo(cx - eyeDX + 16, eyeY - 22);
    ctx.moveTo(cx + eyeDX - 16, eyeY - 32);
    ctx.lineTo(cx + eyeDX + 18, eyeY - 26);
  } else {
    // Deadpan flat brows
    ctx.moveTo(cx - eyeDX - 16, eyeY - 25);
    ctx.lineTo(cx - eyeDX + 16, eyeY - 25);
    ctx.moveTo(cx + eyeDX - 16, eyeY - 25);
    ctx.lineTo(cx + eyeDX + 16, eyeY - 25);
  }
  ctx.stroke();

  // --- Mouth ---
  const mouthY = headY + 42;
  ctx.lineWidth = 9;
  ctx.beginPath();
  if (expression === "shocked" || expression === "panicked" || expression === "shouting") {
    ctx.fillStyle = "#521a28";
    ctx.ellipse(cx, mouthY + 4, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === "laughing" || expression === "excited" || expression === "proud") {
    ctx.fillStyle = "#521a28";
    ctx.arc(cx, mouthY - 4, 28, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expression === "smug" || expression === "genius") {
    ctx.moveTo(cx - 22, mouthY + 2);
    ctx.quadraticCurveTo(cx + 6, mouthY + 14, cx + 28, mouthY - 8);
    ctx.stroke();
  } else if (expression === "worried" || expression === "sad") {
    ctx.arc(cx, mouthY + 18, 20, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (mouthOpen || expression === "talking") {
    ctx.fillStyle = "#521a28";
    ctx.ellipse(cx, mouthY, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Deadpan signature flat line
    ctx.moveTo(cx - 22, mouthY);
    ctx.lineTo(cx + 22, mouthY);
    ctx.stroke();
  }

  // --- Hats (instant silhouette readability) ---
  ctx.lineWidth = 13;
  if (hat === "shako") {
    // 19th-century soldier shako hat
    ctx.fillStyle = "#262836";
    ctx.beginPath();
    ctx.roundRect(cx - 76, 78, 152, 108, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(cx, 130, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Visor
    ctx.fillStyle = "#191a24";
    ctx.beginPath();
    ctx.ellipse(cx, 184, 96, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hat === "tophat") {
    ctx.fillStyle = "#22202c";
    ctx.fillRect(cx - 64, 72, 128, 108);
    ctx.strokeRect(cx - 64, 72, 128, 108);
    ctx.fillStyle = accentColor;
    ctx.fillRect(cx - 64, 152, 128, 22);
    ctx.fillStyle = "#22202c";
    ctx.beginPath();
    ctx.ellipse(cx, 182, 114, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hat === "hardhat") {
    ctx.fillStyle = "#f4c430";
    ctx.beginPath();
    ctx.arc(cx, 185, 102, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(cx - 118, 178, 236, 20);
    ctx.strokeRect(cx - 118, 178, 236, 20);
  } else if (hat === "chef") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx - 46, 124, 42, 0, Math.PI * 2);
    ctx.arc(cx, 106, 52, 0, Math.PI * 2);
    ctx.arc(cx + 46, 124, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(cx - 66, 136, 132, 54);
    ctx.strokeRect(cx - 66, 136, 132, 54);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const CartoonCharacter: React.FC<CharacterProps> = ({
  position,
  scale = 1.85,
  shirtColor,
  accentColor = "#e8b948",
  hat = "none",
  expression,
  frame,
  walking = false,
  walkSpeed = 0.42,
  facingLeft = false,
  seed = 1,
  tint = "#ffffff",
}) => {
  // Natural periodic blinks (2 frames every ~65 frames, offset by seed)
  const blinkCycle = (frame + seed * 23) % 68;
  const isBlinking = blinkCycle >= 65;
  const mouthOpen = expression === "talking" && Math.floor(frame / 4) % 2 === 0;

  const texture = useMemo(
    () => drawCharacterCanvas(shirtColor, accentColor, hat, expression, isBlinking, mouthOpen),
    [shirtColor, accentColor, hat, expression, isBlinking, mouthOpen]
  );

  // Procedural walk bob (5% vertical bounce) + idle breathing
  const walkBob = walking ? Math.abs(Math.sin(frame * walkSpeed + seed)) * 0.14 : Math.sin(frame * 0.1 + seed) * 0.025;
  const leanZ = walking ? Math.sin(frame * walkSpeed + seed) * 0.07 : Math.sin(frame * 0.07 + seed) * 0.015;
  const flipX = facingLeft ? -1 : 1;

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Grounded soft contact shadow under feet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.42 * (scale / 1.85), 24]} />
        <meshBasicMaterial color="#1a1426" transparent opacity={0.38} depthWrite={false} />
      </mesh>

      {/* 2D Expressive Character Card */}
      <mesh position={[0, scale * 0.72 + walkBob, 0]} rotation={[0, 0, leanZ]} scale={[flipX, 1, 1]}>
        <planeGeometry args={[scale * 0.96, scale * 1.44]} />
        <meshBasicMaterial map={texture} color={tint} transparent alphaTest={0.12} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
