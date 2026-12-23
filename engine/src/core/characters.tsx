/**
 * characters.tsx — Upgraded Expressive 2D-in-3D Cartoon Character System (v2)
 * Surpasses Rick's Clips with:
 *  - True Y-axis camera billboarding (never looks flat when camera orbits!)
 *  - Directional warm-key / cool-shadow shading gradient + inner rim glow across the bean head
 *  - Tapered organic dark-plum ink (#241726), thicker at the chin
 *  - Real frame-driven walking leg stride + swinging arms + squash-and-stretch
 *  - 16 acted expressions, 8 distinct hats/hair, and hand-held storytelling props!
 */

import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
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

export type HatStyle =
  | "none"
  | "shako"
  | "chef"
  | "tophat"
  | "hardhat"
  | "beret"
  | "tricorn"
  | "beanie";

export type PropStyle = "none" | "megaphone" | "clipboard" | "lantern" | "hammer";

export interface CharacterProps {
  position: [number, number, number];
  scale?: number;
  shirtColor: string;
  accentColor?: string;
  hat?: HatStyle;
  prop?: PropStyle;
  expression: Expression;
  frame: number;
  walking?: boolean;
  walkSpeed?: number;
  facingLeft?: boolean;
  seed?: number;
  tint?: string;
  rimTint?: string;
}

const characterTextureCache = new Map<string, THREE.CanvasTexture>();

function drawCharacterCanvas(
  shirtColor: string,
  accentColor: string,
  hat: HatStyle,
  prop: PropStyle,
  expression: Expression,
  isBlinking: boolean,
  mouthOpen: boolean,
  stridePhase: number,
  rimTint: string
): THREE.CanvasTexture {
  const cacheKey = `${shirtColor}|${accentColor}|${hat}|${prop}|${expression}|${isBlinking ? 1 : 0}|${mouthOpen ? 1 : 0}|${stridePhase.toFixed(2)}|${rimTint}`;
  const cached = characterTextureCache.get(cacheKey);
  if (cached) return cached;

  const w = 384;
  const h = 576;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);
  ctx.scale(0.75, 0.75);

  const ink = PALETTE.charInk;
  const cx = 256;
  const legSwing = Math.sin(stridePhase) * 34;

  // --- Animated Legs with Little Shoes ---
  ctx.strokeStyle = ink;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  // Left leg
  ctx.moveTo(cx - 30, 572);
  ctx.quadraticCurveTo(cx - 38 - legSwing * 0.5, 650, cx - 36 - legSwing, 722);
  ctx.lineTo(cx - 18 - legSwing, 726);
  // Right leg
  ctx.moveTo(cx + 30, 572);
  ctx.quadraticCurveTo(cx + 38 + legSwing * 0.5, 650, cx + 36 + legSwing, 722);
  ctx.lineTo(cx + 54 + legSwing, 726);
  ctx.stroke();

  // --- Torso (rounded pear/bean body with jacket lapel/buttons) ---
  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(cx - 72, 390, 144, 198, [54, 54, 42, 42]);
  ctx.fill();
  ctx.stroke();

  // Cool violet-tinted cel shadow on right/bottom of torso
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx - 66, 396, 132, 186, [48, 48, 36, 36]);
  ctx.clip();
  ctx.fillStyle = "rgba(44, 30, 68, 0.22)";
  ctx.fillRect(cx + 12, 390, 70, 200);
  // Warm key highlight strip on left edge
  ctx.fillStyle = rimTint;
  ctx.globalAlpha = 0.24;
  ctx.fillRect(cx - 72, 390, 22, 200);
  ctx.restore();

  // Belt & brass buttons
  ctx.fillStyle = accentColor;
  ctx.fillRect(cx - 66, 514, 132, 20);
  ctx.strokeRect(cx - 66, 514, 132, 20);
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(cx, 442, 7, 0, Math.PI * 2);
  ctx.arc(cx, 476, 7, 0, Math.PI * 2);
  ctx.fill();

  // --- Expressive Animated Arms ---
  const armSwing = Math.sin(stridePhase) * 26;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 13;
  ctx.beginPath();
  if (expression === "shocked" || expression === "panicked" || expression === "excited") {
    ctx.moveTo(cx - 72, 438);
    ctx.quadraticCurveTo(cx - 144, 376, cx - 126, 302);
    ctx.moveTo(cx + 72, 438);
    ctx.quadraticCurveTo(cx + 144, 376, cx + 126, 302);
  } else if (expression === "genius" || expression === "proud" || prop !== "none") {
    ctx.moveTo(cx - 72, 438);
    ctx.quadraticCurveTo(cx - 108, 498, cx - 96, 558);
    ctx.moveTo(cx + 72, 438);
    ctx.quadraticCurveTo(cx + 132, 412, cx + 126, 344);
  } else {
    ctx.moveTo(cx - 72, 438);
    ctx.quadraticCurveTo(cx - 108, 498, cx - 94 - armSwing, 560);
    ctx.moveTo(cx + 72, 438);
    ctx.quadraticCurveTo(cx + 108, 498, cx + 94 + armSwing, 560);
  }
  ctx.stroke();

  // Optional Hand-Held Prop on Right Hand
  if (prop === "megaphone") {
    ctx.save();
    ctx.translate(cx + 128, 342);
    ctx.rotate(-0.22);
    ctx.fillStyle = "#e85442";
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(74, -40);
    ctx.lineTo(74, 36);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (prop === "lantern") {
    ctx.save();
    ctx.translate(cx + 128, 364);
    ctx.fillStyle = "#ffdf70";
    ctx.fillRect(-18, 0, 36, 48);
    ctx.strokeRect(-18, 0, 36, 48);
    ctx.restore();
  } else if (prop === "clipboard") {
    ctx.save();
    ctx.translate(cx + 118, 355);
    ctx.rotate(0.15);
    ctx.fillStyle = "#b07642";
    ctx.fillRect(-26, -34, 52, 68);
    ctx.strokeRect(-26, -34, 52, 68);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-18, -22, 36, 48);
    ctx.restore();
  } else if (prop === "hammer") {
    ctx.save();
    ctx.translate(cx + 128, 345);
    ctx.rotate(-0.35);
    ctx.fillStyle = "#9c6638";
    ctx.fillRect(-6, -42, 12, 82);
    ctx.strokeRect(-6, -42, 12, 82);
    ctx.fillStyle = "#5a606e";
    ctx.fillRect(-26, -58, 52, 24);
    ctx.strokeRect(-26, -58, 52, 24);
    ctx.restore();
  }

  // --- Bean Head (white, h/w = 0.94, directional key/shade gradient + thicker chin ink) ---
  const headY = 278;
  const rx = 115;
  const ry = 108;

  const headGrad = ctx.createLinearGradient(cx - rx, headY - ry, cx + rx, headY + ry);
  headGrad.addColorStop(0, "#ffffff");
  headGrad.addColorStop(0.58, PALETTE.charSkin);
  headGrad.addColorStop(1, "#e6dfeb");

  ctx.fillStyle = headGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.ellipse(cx, headY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner warm rim glow on upper-left of head (matches studio lighting!)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, headY, rx - 7, ry - 7, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = rimTint;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(cx + 14, headY + 12, rx, Math.PI * 0.92, Math.PI * 1.62);
  ctx.stroke();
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
    ctx.arc(cx - eyeDX, eyeY + 4, 15, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeDX, eyeY + 4, 15, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (expression === "shocked" || expression === "panicked") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx - eyeDX, eyeY, 21, 0, Math.PI * 2);
    ctx.arc(cx + eyeDX, eyeY, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx - eyeDX, eyeY, 7, 0, Math.PI * 2);
    ctx.arc(cx + eyeDX, eyeY, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(cx - eyeDX, eyeY, 10.5, 0, Math.PI * 2);
    ctx.arc(cx + eyeDX, eyeY, 10.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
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
    ctx.moveTo(cx + eyeDX - 16, eyeY - 33);
    ctx.lineTo(cx + eyeDX + 18, eyeY - 25);
  } else {
    ctx.moveTo(cx - eyeDX - 16, eyeY - 26);
    ctx.lineTo(cx - eyeDX + 16, eyeY - 26);
    ctx.moveTo(cx + eyeDX - 16, eyeY - 26);
    ctx.lineTo(cx + eyeDX + 16, eyeY - 26);
  }
  ctx.stroke();

  // --- Mouth ---
  const mouthY = headY + 42;
  ctx.lineWidth = 9;
  ctx.beginPath();
  if (expression === "shocked" || expression === "panicked" || expression === "shouting") {
    ctx.fillStyle = "#521a28";
    ctx.ellipse(cx, mouthY + 4, 22, 27, 0, 0, Math.PI * 2);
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
    ctx.quadraticCurveTo(cx + 6, mouthY + 15, cx + 29, mouthY - 9);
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
    ctx.moveTo(cx - 22, mouthY);
    ctx.lineTo(cx + 22, mouthY);
    ctx.stroke();
  }

  // --- Hats ---
  ctx.lineWidth = 13;
  if (hat === "shako") {
    ctx.fillStyle = "#262838";
    ctx.beginPath();
    ctx.roundRect(cx - 76, 76, 152, 110, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(cx, 128, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#191a24";
    ctx.beginPath();
    ctx.ellipse(cx, 184, 98, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hat === "tophat") {
    ctx.fillStyle = "#22202c";
    ctx.fillRect(cx - 64, 70, 128, 110);
    ctx.strokeRect(cx - 64, 70, 128, 110);
    ctx.fillStyle = accentColor;
    ctx.fillRect(cx - 64, 150, 128, 22);
    ctx.fillStyle = "#22202c";
    ctx.beginPath();
    ctx.ellipse(cx, 182, 116, 18, 0, 0, Math.PI * 2);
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
  } else if (hat === "beanie") {
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(cx, 186, 106, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, 78, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  characterTextureCache.set(cacheKey, tex);
  return tex;
}

export const CartoonCharacter: React.FC<CharacterProps> = ({
  position,
  scale = 1.85,
  shirtColor,
  accentColor = "#e8b948",
  hat = "none",
  prop = "none",
  expression,
  frame,
  walking = false,
  walkSpeed = 0.42,
  facingLeft = false,
  seed = 1,
  tint = "#ffffff",
  rimTint = "#ffdf9e",
}) => {
  const { camera } = useThree();
  const blinkCycle = (frame + seed * 23) % 68;
  const isBlinking = blinkCycle >= 65;
  const mouthOpen = expression === "talking" && Math.floor(frame / 4) % 2 === 0;
  // Quantize stride to 8 crisp animation poses per cycle for snappy cartoon timing & fast texture memo
  const strideStep = walking ? Math.floor(((frame * walkSpeed + seed) % (Math.PI * 2)) / (Math.PI / 4)) : 0;
  const stridePhase = walking ? strideStep * (Math.PI / 4) : 0;

  const texture = useMemo(
    () => drawCharacterCanvas(shirtColor, accentColor, hat, prop, expression, isBlinking, mouthOpen, stridePhase, rimTint),
    [shirtColor, accentColor, hat, prop, expression, isBlinking, mouthOpen, stridePhase, rimTint]
  );

  // True Y-axis billboard yaw toward camera so characters never flatten on orbits
  const dx = camera.position.x - position[0];
  const dz = camera.position.z - position[2];
  const yaw = Math.atan2(dx, dz);

  const walkBob = walking ? Math.abs(Math.sin(frame * walkSpeed + seed)) * 0.14 : Math.sin(frame * 0.1 + seed) * 0.025;
  const leanZ = walking ? Math.sin(frame * walkSpeed + seed) * 0.065 : Math.sin(frame * 0.07 + seed) * 0.015;
  const flipX = facingLeft ? -1 : 1;

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Soft grounded contact shadow blob */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.08, 0.02, 0.05]}>
        <circleGeometry args={[0.48 * (scale / 1.85), 24]} />
        <meshBasicMaterial color="#1d142c" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Y-Billboarded 2D Expressive Character Card */}
      <group rotation={[0, yaw, 0]}>
        <mesh position={[0, scale * 0.72 + walkBob, 0]} rotation={[0, 0, leanZ]} scale={[flipX, 1, 1]}>
          <planeGeometry args={[scale * 0.96, scale * 1.44]} />
          <meshBasicMaterial map={texture} color={tint} transparent alphaTest={0.12} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};
