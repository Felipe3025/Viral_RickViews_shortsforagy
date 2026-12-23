/**
 * lights.ts — 4 Empirical Lighting Presets (Day, Golden Hour, Night Reveal, Dramatic Indoor)
 * Key insight from Rick's Clips study: Shadows are ALWAYS cool violet-blue, never muddy grey/brown!
 */

export type LightMood = "day" | "golden" | "night_reveal" | "dramatic_indoor";

export interface LightPreset {
  sunAzimuthDeg: number;
  sunElevationDeg: number;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  // Two-tone cel-shader linear RGB multipliers
  litColor: [number, number, number];
  shadeColor: [number, number, number];
  shadeLift: [number, number, number];
  // Character lighting tint
  charTint: string;
  vignetteStrength: number;
}

export const LIGHTS: Record<LightMood, LightPreset> = {
  day: {
    sunAzimuthDeg: 68,
    sunElevationDeg: 48,
    sunColor: "#fff4df",
    sunIntensity: 2.6,
    hemiSky: "#cce4ff",
    hemiGround: "#9e8a72",
    hemiIntensity: 0.72,
    skyTop: "#3878cf",
    skyHorizon: "#bad4f0",
    fogColor: "#bad4f0",
    fogNear: 28,
    fogFar: 260,
    litColor: [1.38, 1.32, 1.18],
    shadeColor: [0.34, 0.35, 0.48],
    shadeLift: [0.06, 0.07, 0.14],
    charTint: "#fff8f2",
    vignetteStrength: 0.22,
  },
  golden: {
    sunAzimuthDeg: 18,
    sunElevationDeg: 12,
    sunColor: "#ffb56b",
    sunIntensity: 3.4,
    hemiSky: "#d8a8b8",
    hemiGround: "#6f5568",
    hemiIntensity: 0.62,
    skyTop: "#5e4684",
    skyHorizon: "#ffd08a",
    fogColor: "#f0b68a",
    fogNear: 35,
    fogFar: 240,
    litColor: [1.52, 0.98, 0.62],
    shadeColor: [0.30, 0.30, 0.52],
    shadeLift: [0.08, 0.09, 0.22],
    charTint: "#ffe6cc",
    vignetteStrength: 0.26,
  },
  night_reveal: {
    // Used on Beat 5 ("You see...") to visually punctuate the science explanation!
    sunAzimuthDeg: 120,
    sunElevationDeg: 35,
    sunColor: "#a8d2ff",
    sunIntensity: 2.2,
    hemiSky: "#4c6eb2",
    hemiGround: "#282c4f",
    hemiIntensity: 0.65,
    skyTop: "#1c2852",
    skyHorizon: "#4968a8",
    fogColor: "#364d85",
    fogNear: 24,
    fogFar: 210,
    litColor: [1.08, 1.24, 1.56],
    shadeColor: [0.24, 0.28, 0.48],
    shadeLift: [0.08, 0.10, 0.22],
    charTint: "#e2f0ff",
    vignetteStrength: 0.30,
  },
  dramatic_indoor: {
    sunAzimuthDeg: 45,
    sunElevationDeg: 30,
    sunColor: "#ffe0a8",
    sunIntensity: 2.3,
    hemiSky: "#8f8ab8",
    hemiGround: "#4f3e3b",
    hemiIntensity: 0.58,
    skyTop: "#2b2840",
    skyHorizon: "#574d69",
    fogColor: "#3d364d",
    fogNear: 18,
    fogFar: 120,
    litColor: [1.32, 1.15, 0.92],
    shadeColor: [0.25, 0.23, 0.36],
    shadeLift: [0.05, 0.05, 0.12],
    charTint: "#fff0da",
    vignetteStrength: 0.34,
  },
};

export function sunPositionFromPreset(preset: LightPreset, radius = 60): [number, number, number] {
  const az = (preset.sunAzimuthDeg * Math.PI) / 180;
  const el = (preset.sunElevationDeg * Math.PI) / 180;
  return [
    Math.sin(az) * Math.cos(el) * radius,
    Math.sin(el) * radius,
    Math.cos(az) * Math.cos(el) * radius,
  ];
}
