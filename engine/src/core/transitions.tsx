/**
 * transitions.tsx — Viral Transitions, Impact Flashes, Speed Lines & Beat-5 Science Cutaway HUD
 * Elevates our Shorts ABOVE standard Rick's Clips with crisp animated physics/explainer cards.
 */

import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, SPRINGS } from "./theme";

export const ImpactFlash: React.FC<{
  triggerFrame: number;
  durationFrames?: number;
  color?: string;
}> = ({ triggerFrame, durationFrames = 5, color = "#fff6d6" }) => {
  const frame = useCurrentFrame();
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > durationFrames) return null;
  const opacity = (1 - dt / durationFrames) * 0.72;
  return <AbsoluteFill style={{ backgroundColor: color, opacity, pointerEvents: "none" }} />;
};

export const SpeedLinesOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
  intensity?: number;
}> = ({ startFrame, endFrame, intensity = 0.55 }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;

  const lines = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * 360 + (frame % 2) * 3.5;
    const len = 280 + ((i * 53 + frame * 17) % 190);
    return { angle, len };
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", opacity: intensity }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <g transform="translate(540, 920)">
          {lines.map((l, i) => (
            <line
              key={i}
              x1={Math.cos((l.angle * Math.PI) / 180) * 520}
              y1={Math.sin((l.angle * Math.PI) / 180) * 520}
              x2={Math.cos((l.angle * Math.PI) / 180) * (520 + l.len)}
              y2={Math.sin((l.angle * Math.PI) / 180) * (520 + l.len)}
              stroke="#ffffff"
              strokeWidth={i % 3 === 0 ? 5 : 2.5}
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const ScienceWaveCard: React.FC<{
  title: string;
  subtitle: string;
  startFrame: number;
  endFrame: number;
}> = ({ title, subtitle, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame > endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: SPRINGS.snappy });
  const exitT = Math.max(0, Math.min(1, (endFrame - frame) / 8));
  const scale = (0.82 + enter * 0.18) * (0.9 + exitT * 0.1);
  const opacity = Math.min(1, enter * 1.4) * exitT;
  const translateY = (1 - enter) * -36;

  // Live animated resonance wave growing in amplitude
  const local = frame - startFrame;
  const amp = Math.min(48, 12 + local * 0.9);
  const pts: string[] = [];
  for (let x = 0; x <= 680; x += 12) {
    const y = 64 + Math.sin(x * 0.032 - local * 0.35) * amp;
    pts.push(`${x},${y.toFixed(1)}`);
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "50%",
          width: 780,
          transform: `translateX(-50%) translateY(${translateY}px) scale(${scale})`,
          opacity,
          background: "rgba(18, 22, 42, 0.86)",
          border: `4px solid ${PALETTE.captionAccent}`,
          borderRadius: 28,
          padding: "24px 36px",
          boxShadow: "0 18px 48px rgba(8, 10, 24, 0.65)",
          backdropFilter: "blur(8px)",
        }}
      >
        <div
          style={{
            fontFamily: "'Inter', 'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: 34,
            color: PALETTE.captionAccent,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: 24,
            color: "#e6ecff",
            marginTop: 4,
            marginBottom: 12,
          }}
        >
          {subtitle}
        </div>
        <svg width="680" height="128" viewBox="0 0 680 128">
          <line x1="0" y1="64" x2="680" y2="64" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="8 8" />
          <polyline
            fill="none"
            stroke="#ffd84d"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={pts.join(" ")}
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
