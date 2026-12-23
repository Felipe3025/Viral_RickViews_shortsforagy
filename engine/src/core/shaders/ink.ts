/**
 * ink.ts — Postprocessing Sobel Depth-Jump World Ink Outline Effect
 * Gives 3D cel-shaded geometry the crisp hand-inked Rick's Clips cartoon outline (~3px at 1080w).
 * Automatically fades softly into horizon fog so distant skylines stay clean.
 */

import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
import { Color, Uniform } from "three";

const inkFragment = /* glsl */ `
uniform vec3 inkColor;
uniform float lineWidth;
uniform float depthThreshold;
uniform float fogFadeDist;

float viewDist(vec2 uv) {
  float d = readDepth(uv);
  return -getViewZ(d);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  float d0 = -getViewZ(depth);
  // Skip sky / far horizon
  if (depth >= 0.9999 || d0 > fogFadeDist * 1.4) {
    outputColor = inputColor;
    return;
  }

  float scale = resolution.x / 1080.0;
  vec2 px = texelSize * max(1.0, lineWidth * scale);

  float dL = viewDist(uv + vec2(-px.x, 0.0));
  float dR = viewDist(uv + vec2( px.x, 0.0));
  float dU = viewDist(uv + vec2(0.0,  px.y));
  float dD = viewDist(uv + vec2(0.0, -px.y));
  float dUL = viewDist(uv + vec2(-px.x,  px.y));
  float dUR = viewDist(uv + vec2( px.x,  px.y));
  float dDL = viewDist(uv + vec2(-px.x, -px.y));
  float dDR = viewDist(uv + vec2( px.x, -px.y));

  // Relative depth discontinuity (silhouette + object separation)
  float maxDiff = max(
    max(abs(dL - d0), abs(dR - d0)),
    max(abs(dU - d0), abs(dD - d0))
  );
  float diagDiff = max(
    max(abs(dUL - d0), abs(dUR - d0)),
    max(abs(dDL - d0), abs(dDR - d0))
  );
  float relEdge = max(maxDiff, diagDiff * 0.85) / max(d0, 0.25);

  float edge = smoothstep(depthThreshold, depthThreshold * 2.4, relEdge);
  // Gentle distance fade so distant towns don't turn black
  float distFade = 1.0 - smoothstep(fogFadeDist * 0.45, fogFadeDist, d0);
  float alpha = clamp(edge * distFade * 0.92, 0.0, 1.0);

  outputColor = vec4(mix(inputColor.rgb, inkColor, alpha), inputColor.a);
}
`;

export interface InkOptions {
  color?: string;
  lineWidth?: number;
  depthThreshold?: number;
  fogFadeDist?: number;
}

export class InkOutlineEffect extends Effect {
  constructor({
    color = "#07060a",
    lineWidth = 2.6,
    depthThreshold = 0.032,
    fogFadeDist = 140.0,
  }: InkOptions = {}) {
    super("InkOutlineEffect", inkFragment, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform<unknown>>([
        ["inkColor", new Uniform(new Color(color))],
        ["lineWidth", new Uniform(lineWidth)],
        ["depthThreshold", new Uniform(depthThreshold)],
        ["fogFadeDist", new Uniform(fogFadeDist)],
      ]),
    });
  }
}
