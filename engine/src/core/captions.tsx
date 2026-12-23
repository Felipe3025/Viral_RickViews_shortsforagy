/**
 * captions.tsx — Viral Word-by-Word Kinetic Captions Overlay
 * Positioned in the 9:16 safe zone (64% height), pure white bold typography
 * with thick dark outline, spring pop-in, and optional gold accent on punch words.
 */

import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FORMAT, PALETTE, SPRINGS } from "./theme";

export interface CaptionWord {
  word: string;
  startFrame: number;
  endFrame: number;
  accent?: boolean;
}

export const ViralCaptions: React.FC<{ words: CaptionWord[]; enabled?: boolean }> = ({
  words,
  enabled = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled) return null;
  const active = words.find((w) => frame >= w.startFrame && frame < w.endFrame);
  if (!active) return null;

  const localFrame = frame - active.startFrame;
  const pop = spring({ frame: localFrame, fps, config: SPRINGS.snappy });
  const scale = 0.72 + pop * 0.28;
  const translateY = (1 - pop) * 16;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: `${Math.round(FORMAT.captionCenterYPct * 100)}%`,
          left: 0,
          right: 0,
          transform: `translateY(${translateY}px) scale(${scale})`,
          fontFamily: "'Inter', 'Montserrat', 'Arial Black', sans-serif",
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1.05,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          color: active.accent ? PALETTE.captionAccent : PALETTE.captionText,
          WebkitTextStroke: `8px ${PALETTE.captionStroke}`,
          paintOrder: "stroke fill",
          textShadow: "0 10px 26px rgba(10, 6, 18, 0.72)",
          textAlign: "center",
          padding: "0 48px",
        }}
      >
        {active.word}
      </div>
    </AbsoluteFill>
  );
};
