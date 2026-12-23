/**
 * ink.ts — Upgraded Sobel Depth-Jump + Normal-Crease World Ink Outline Effect
 * Reconstructs view-space surface normals directly from depth derivatives (dFdx/dFdy)
 * so BOTH object silhouettes AND convex architectural creases (>35 deg: roofs, cornices,
 * window frames, bridge beams) receive crisp near-black cartoon ink lines (~3px @ 1080w).
 * Marked CONVOLUTION so EffectComposer runs Ink in its OWN pass BEFORE Bokeh DOF
 * (preventing DOF from erasing ink lines!).
 */

import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
import { Color, Uniform } from "three";

const inkFragment = /* glsl */ `
uniform vec3 inkColor;
uniform float lineWidth;
uniform float depthThreshold;
uniform float creaseThreshold;
uniform float fogFadeDist;

float viewDist(vec2 uv) {
  float d = readDepth(uv);
  return -getViewZ(d);
}

vec3 viewPosAt(vec2 uv) {
  float d = viewDist(uv);
  vec2 ndc = uv * 2.0 - 1.0;
  return vec3(ndc * d, -d);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  float d0 = -getViewZ(depth);
  // Skip sky dome / far horizon
  if (depth >= 0.9998 || d0 > fogFadeDist * 1.35) {
    outputColor = inputColor;
    return;
  }

  float scale = resolution.x / 1080.0;
  // Slightly thin ink with distance (3.2px near -> 2.1px far, matching empirical outlines.md)
  float distScale = mix(1.0, 0.68, clamp((d0 - 6.0) / 80.0, 0.0, 1.0));
  vec2 px = texelSize * max(1.0, lineWidth * scale * distScale);

  float dL = viewDist(uv + vec2(-px.x, 0.0));
  float dR = viewDist(uv + vec2( px.x, 0.0));
  float dU = viewDist(uv + vec2(0.0,  px.y));
  float dD = viewDist(uv + vec2(0.0, -px.y));

  // 1. Depth-jump silhouette edge (only draw on the NEARER side to avoid haloing sky)
  float jumpL = max(0.0, dL - d0);
  float jumpR = max(0.0, dR - d0);
  float jumpU = max(0.0, dU - d0);
  float jumpD = max(0.0, dD - d0);
  float maxJump = max(max(jumpL, jumpR), max(jumpU, jumpD));
  float relDepth = maxJump / max(d0, 0.35);
  float depthEdge = smoothstep(depthThreshold, depthThreshold * 2.2, relDepth);

  // 2. Convex normal-crease edge (reconstructed from depth gradient: catches box corners, roofs, beams!)
  vec3 p0 = viewPosAt(uv);
  vec3 nC = normalize(cross(dFdx(p0), dFdy(p0)));
  vec3 pR = viewPosAt(uv + vec2(px.x, 0.0));
  vec3 pU = viewPosAt(uv + vec2(0.0, px.y));
  vec3 nR = normalize(cross(dFdx(pR), dFdy(pR)));
  vec3 nU = normalize(cross(dFdx(pU), dFdy(pU)));

  float crease = max(1.0 - abs(dot(nC, nR)), 1.0 - abs(dot(nC, nU)));
  // Gate crease by distance so very far geometry stays clean
  float creaseEdge = smoothstep(creaseThreshold, creaseThreshold + 0.16, crease) * (1.0 - smoothstep(25.0, 75.0, d0));

  float edge = max(depthEdge, creaseEdge * 0.72);
  float distFade = 1.0 - smoothstep(fogFadeDist * 0.45, fogFadeDist, d0);
  float alpha = clamp(edge * distFade * 0.90, 0.0, 1.0);

  outputColor = vec4(mix(inputColor.rgb, inkColor, alpha), inputColor.a);
}
`;

export interface InkOptions {
  color?: string;
  lineWidth?: number;
  depthThreshold?: number;
  creaseThreshold?: number;
  fogFadeDist?: number;
}

export class InkOutlineEffect extends Effect {
  constructor({
    color = "#0b0a0c",
    lineWidth = 2.8,
    depthThreshold = 0.028,
    creaseThreshold = 0.24,
    fogFadeDist = 140.0,
  }: InkOptions = {}) {
    super("InkOutlineEffect", inkFragment, {
      blendFunction: BlendFunction.NORMAL,
      // CONVOLUTION forces EffectComposer to run Ink in its own pass BEFORE LensBlur!
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform<unknown>>([
        ["inkColor", new Uniform(new Color(color))],
        ["lineWidth", new Uniform(lineWidth)],
        ["depthThreshold", new Uniform(depthThreshold)],
        ["creaseThreshold", new Uniform(creaseThreshold)],
        ["fogFadeDist", new Uniform(fogFadeDist)],
      ]),
    });
  }
}
