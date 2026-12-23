/**
 * grade.ts — Cinematic Color Grade + Split-Tone + Vignette Postprocessing Effect
 * Lifts shadows into cool violet-blue, boosts midtone vibrancy, and frames with a soft vignette.
 */

import { BlendFunction, Effect } from "postprocessing";
import { Uniform, Vector3 } from "three";

const gradeFragment = /* glsl */ `
uniform float saturation;
uniform float contrast;
uniform float vignetteStrength;
uniform vec3 shadowTint;
uniform vec3 highlightTint;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = inputColor.rgb;

  // Gentle filmic S-curve contrast around mid-grey
  c = mix(vec3(0.5), c, contrast);
  c = clamp(c, 0.0, 1.0);

  // Rec.709 saturation boost
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(luma), c, saturation);

  // 3-way split tone: cool shadows, warm highlights
  float sWeight = 1.0 - smoothstep(0.0, 0.5, luma);
  float hWeight = smoothstep(0.5, 1.0, luma);
  c += shadowTint * sWeight + highlightTint * hWeight;

  // Soft elliptical vignette
  vec2 centered = (uv - 0.5) * 2.0;
  float r = length(centered * vec2(0.85, 1.0));
  float vig = 1.0 - vignetteStrength * smoothstep(0.55, 1.35, r);
  c *= vig;

  outputColor = vec4(clamp(c, 0.0, 1.0), inputColor.a);
}
`;

export interface GradeOptions {
  saturation?: number;
  contrast?: number;
  vignetteStrength?: number;
  shadowTint?: [number, number, number];
  highlightTint?: [number, number, number];
}

export class ViralGradeEffect extends Effect {
  constructor({
    saturation = 1.14,
    contrast = 1.06,
    vignetteStrength = 0.24,
    shadowTint = [-0.012, -0.008, 0.028],
    highlightTint = [0.022, 0.012, -0.008],
  }: GradeOptions = {}) {
    super("ViralGradeEffect", gradeFragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform<unknown>>([
        ["saturation", new Uniform(saturation)],
        ["contrast", new Uniform(contrast)],
        ["vignetteStrength", new Uniform(vignetteStrength)],
        ["shadowTint", new Uniform(new Vector3(...shadowTint))],
        ["highlightTint", new Uniform(new Vector3(...highlightTint))],
      ]),
    });
  }
}
