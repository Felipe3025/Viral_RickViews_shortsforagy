/**
 * theme.ts — Single Source of Truth for Colors, Springs, Easings & Safe Zones
 * Rule: Never inline magic colors, easings, or frame numbers in scene components.
 */

export const FORMAT = {
  width: 1080,
  height: 1920,
  fps: 30,
  // Keep critical characters & captions inside the vertical safe zone (clear of Shorts/Reels/TikTok UI)
  safeZoneTopPct: 0.14,
  safeZoneBottomPct: 0.78,
  captionCenterYPct: 0.68,
} as const;

export const PALETTE = {
  // Character & Ink
  worldInk: "#07060a",
  charInk: "#241726", // Dark plum — warmer & richer than harsh pure black
  charSkin: "#fcf9f2", // Crisp off-white bean head
  charHighlight: "#ffffff",

  // Painted World Albedos (calibrated to stay vibrant without neon clipping)
  brickWarm: "#b85a46",
  terracotta: "#c86d4b",
  plasterCream: "#e8dcc4",
  ochreWood: "#c98b44",
  woodSeam: "#422b18",
  stoneWarm: "#a8a296",
  ironDark: "#383c44",
  grassLush: "#5c8f4b",
  riverDeep: "#2f6b99",
  riverShallow: "#56a0c8",

  // Captions & UI
  captionText: "#ffffff",
  captionAccent: "#ffd84d",
  captionStroke: "#120c18",
} as const;

export const SPRINGS = {
  snappy: { damping: 16, stiffness: 260, mass: 0.8 },
  bouncy: { damping: 11, stiffness: 220, mass: 0.9 },
  smooth: { damping: 24, stiffness: 120, mass: 1.0 },
  heavy: { damping: 20, stiffness: 180, mass: 1.4 },
} as const;

export const EASINGS = {
  smootherstep: (t: number): number => {
    const x = Math.max(0, Math.min(1, t));
    return x * x * x * (x * (x * 6 - 15) + 10);
  },
  easeOutExpo: (t: number): number => {
    const x = Math.max(0, Math.min(1, t));
    return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
  },
  easeOutBack: (t: number): number => {
    const x = Math.max(0, Math.min(1, t));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  },
} as const;
