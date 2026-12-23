/**
 * setBuilder.tsx — High-Craft Reusable 3D Architectural & Atmospheric World Kit
 * Eliminates plain primitive boxes so every Antigravity Short has rich silhouettes,
 * glowing HDR windows, chimneys with drifting smoke, lanterns, clouds, distant hills,
 * sun/moon discs, and floating atmospheric dust motes.
 */

import React, { useMemo } from "react";
import * as THREE from "three";
import { LightPreset, sunPositionFromPreset } from "./lights";
import { CelMaterial } from "./shaders/celMaterial";
import { createPaintedTexture, PaintedTextureKind } from "./shaders/toonMaterial";
import { PALETTE } from "./theme";

export interface PaintedHouseProps {
  position: [number, number, number];
  width?: number;
  height?: number;
  depth?: number;
  wallKind?: PaintedTextureKind;
  wallColor?: string;
  roofColor?: string;
  preset: LightPreset;
  glowWindows?: boolean;
  frame?: number;
  rotationY?: number;
}

export const PaintedHouse: React.FC<PaintedHouseProps> = ({
  position,
  width = 5.0,
  height = 8.2,
  depth = 4.6,
  wallKind = "brick",
  wallColor = PALETTE.brickWarm,
  roofColor = "#6e3838",
  preset,
  glowWindows = false,
  frame = 0,
  rotationY = 0,
}) => {
  const wallTex = useMemo(() => createPaintedTexture(wallKind, wallColor, 2, 2), [wallKind, wallColor]);
  const roofTex = useMemo(() => createPaintedTexture("roof", roofColor, 3, 2), [roofColor]);
  const stoneTex = useMemo(() => createPaintedTexture("stone", PALETTE.stoneWarm, 2, 1), []);

  const winColor = glowWindows ? "#ffcf73" : "#4b698a";
  const winEmissive = glowWindows ? "#ffaa44" : "#18283e";
  const winEmissiveInt = glowWindows ? 1.55 : 0.15;

  const smokeY1 = ((frame * 0.04) % 3.2);
  const smokeY2 = (((frame + 40) * 0.04) % 3.2);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Stone Plinth Base */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[width + 0.35, 0.9, depth + 0.35]} />
        <CelMaterial preset={preset} map={stoneTex} rimStrength={0.18} />
      </mesh>

      {/* Main Painted Facade */}
      <mesh position={[0, height * 0.5 + 0.5, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <CelMaterial preset={preset} map={wallTex} rimStrength={0.22} />
      </mesh>

      {/* Cornice Molding Under Roof */}
      <mesh position={[0, height + 0.55, 0]}>
        <boxGeometry args={[width + 0.45, 0.35, depth + 0.45]} />
        <CelMaterial preset={preset} color="#d9cdb8" rimStrength={0.25} />
      </mesh>

      {/* Overhanging Stylized Roof */}
      <mesh position={[0, height + 1.9, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[Math.max(width, depth) * 0.82, 2.7, 4]} />
        <CelMaterial preset={preset} map={roofTex} rimStrength={0.32} />
      </mesh>

      {/* Chimney + Animated Cartoon Smoke Puffs */}
      <group position={[width * 0.28, height + 2.1, -depth * 0.15]}>
        <mesh>
          <boxGeometry args={[0.75, 1.8, 0.75]} />
          <CelMaterial preset={preset} map={stoneTex} />
        </mesh>
        <mesh position={[Math.sin(frame * 0.06) * 0.25, 1.2 + smokeY1, 0]} scale={[0.55 + smokeY1 * 0.2, 0.55 + smokeY1 * 0.2, 0.55]}>
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshBasicMaterial color="#e8e2ec" transparent opacity={Math.max(0, 0.55 - smokeY1 * 0.16)} />
        </mesh>
        <mesh position={[Math.cos(frame * 0.05) * 0.22, 1.2 + smokeY2, 0]} scale={[0.5 + smokeY2 * 0.2, 0.5 + smokeY2 * 0.2, 0.5]}>
          <dodecahedronGeometry args={[0.5, 0]} />
          <meshBasicMaterial color="#e8e2ec" transparent opacity={Math.max(0, 0.55 - smokeY2 * 0.16)} />
        </mesh>
      </group>

      {/* Front Windows with Sills & Frames (2 rows x 2 cols) */}
      {[-width * 0.26, width * 0.26].map((wx, ci) =>
        [height * 0.42, height * 0.74].map((wy, ri) => (
          <group key={`${ci}-${ri}`} position={[wx, wy, depth * 0.5 + 0.06]}>
            {/* Dark Window Frame */}
            <mesh>
              <boxGeometry args={[1.18, 1.48, 0.12]} />
              <CelMaterial preset={preset} color="#2c242e" rimStrength={0.1} />
            </mesh>
            {/* Glowing / Reflective Glass Pane */}
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[0.96, 1.24, 0.06]} />
              <CelMaterial
                preset={preset}
                color={winColor}
                emissive={winEmissive}
                emissiveIntensity={winEmissiveInt}
                rimStrength={0.1}
              />
            </mesh>
            {/* Stone Window Sill */}
            <mesh position={[0, -0.78, 0.12]}>
              <boxGeometry args={[1.34, 0.18, 0.26]} />
              <CelMaterial preset={preset} color="#dfd5c2" />
            </mesh>
          </group>
        ))
      )}

      {/* Arched Wooden Doorway */}
      <group position={[0, 1.75, depth * 0.5 + 0.06]}>
        <mesh>
          <boxGeometry args={[1.45, 2.5, 0.16]} />
          <CelMaterial preset={preset} color="#4d2e1e" />
        </mesh>
        <mesh position={[0, -1.25, 0.25]}>
          <boxGeometry args={[1.8, 0.25, 0.55]} />
          <CelMaterial preset={preset} map={stoneTex} />
        </mesh>
      </group>
    </group>
  );
};

export const StreetLantern: React.FC<{
  position: [number, number, number];
  preset: LightPreset;
  lit?: boolean;
}> = ({ position, preset, lit = true }) => (
  <group position={position}>
    {/* Post */}
    <mesh position={[0, 1.7, 0]}>
      <cylinderGeometry args={[0.07, 0.11, 3.4, 8]} />
      <CelMaterial preset={preset} color={PALETTE.ironDark} rimStrength={0.35} />
    </mesh>
    {/* Lantern Head */}
    <mesh position={[0, 3.55, 0]}>
      <cylinderGeometry args={[0.26, 0.18, 0.48, 6]} />
      <CelMaterial
        preset={preset}
        color={lit ? "#ffe296" : "#a8b8c8"}
        emissive={lit ? "#ffae42" : "#000000"}
        emissiveIntensity={lit ? 2.1 : 0.0}
      />
    </mesh>
    {/* Cap */}
    <mesh position={[0, 3.92, 0]}>
      <coneGeometry args={[0.34, 0.28, 6]} />
      <CelMaterial preset={preset} color={PALETTE.ironDark} />
    </mesh>
  </group>
);

export const StylizedClouds: React.FC<{ frame: number; preset: LightPreset }> = ({ frame, preset }) => {
  const clouds = [
    { x: -18, y: 18, z: -48, s: 3.4, spd: 0.025 },
    { x: 6, y: 22, z: -56, s: 4.2, spd: 0.018 },
    { x: 24, y: 16, z: -44, s: 3.0, spd: 0.03 },
    { x: -6, y: 14, z: -62, s: 4.8, spd: 0.015 },
  ];
  return (
    <group>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x + frame * c.spd, c.y, c.z]} scale={c.s}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[1.0, 12, 10]} />
            <CelMaterial preset={preset} color="#fff7f0" rimStrength={0.4} terminator={0.35} />
          </mesh>
          <mesh position={[-0.95, -0.22, 0.1]} scale={0.76}>
            <sphereGeometry args={[1.0, 12, 10]} />
            <CelMaterial preset={preset} color="#fff7f0" rimStrength={0.4} terminator={0.35} />
          </mesh>
          <mesh position={[0.95, -0.18, -0.05]} scale={0.82}>
            <sphereGeometry args={[1.0, 12, 10]} />
            <CelMaterial preset={preset} color="#fff7f0" rimStrength={0.4} terminator={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const SunMoonDisc: React.FC<{ preset: LightPreset; show?: boolean }> = ({ preset, show = true }) => {
  if (!show) return null;
  const [sx, sy, sz] = sunPositionFromPreset(preset, 95);
  return (
    <mesh position={[sx * 0.45, Math.max(8, sy * 0.65), -Math.abs(sz) - 35]}>
      <circleGeometry args={[7.5, 32]} />
      <meshBasicMaterial color={preset.sunColor} toneMapped={false} />
    </mesh>
  );
};

export const DistantHills: React.FC<{ preset: LightPreset }> = ({ preset }) => (
  <group position={[0, -2.5, -52]}>
    {[
      { x: -26, r: 22, h: 16, col: "#4c7278" },
      { x: 4, r: 28, h: 20, col: "#446575" },
      { x: 32, r: 24, h: 15, col: "#52787a" },
    ].map((h, i) => (
      <mesh key={i} position={[h.x, h.h * 0.35, -i * 6]} scale={[1.4, 1, 0.7]}>
        <coneGeometry args={[h.r, h.h, 7]} />
        <CelMaterial preset={preset} color={h.col} rimStrength={0.18} />
      </mesh>
    ))}
  </group>
);

export const AtmosphericParticles: React.FC<{
  frame: number;
  color?: string;
  count?: number;
}> = ({ frame, color = "#ffe59e", count = 24 }) => {
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 73) % 24) - 12,
        y: ((i * 41) % 10) + 0.5,
        z: ((i * 29) % 14) - 4,
        speed: 0.018 + (i % 5) * 0.006,
        phase: i * 1.7,
        size: 0.055 + (i % 3) * 0.025,
      })),
    [count]
  );

  return (
    <group>
      {seeds.map((p, i) => (
        <mesh
          key={i}
          position={[
            p.x + Math.sin(frame * 0.03 + p.phase) * 0.6,
            p.y + Math.cos(frame * p.speed + p.phase) * 0.45,
            p.z,
          ]}
        >
          <sphereGeometry args={[p.size, 6, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.75} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};
