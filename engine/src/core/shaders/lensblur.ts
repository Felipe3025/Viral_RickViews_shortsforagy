/**
 * lensblur.ts — Golden-Angle Bokeh Depth of Field Effect
 * Deterministic fixed-angle Vogel spiral sampling (zero flicker, zero grain noise).
 * Foreground/background separation without bleeding blurred background over sharp subjects.
 */

import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
import { Uniform } from "three";

const dofFragment = /* glsl */ `
uniform float focusDist;
uniform float blurInfinity;
uniform float maxCoC;

#define GOLDEN_ANGLE 2.39996323
#define TAPS 24

float cocAt(float d, float s) {
  float c = blurInfinity * s * (1.0 - focusDist / max(d, 0.05));
  return clamp(abs(c), 0.0, maxCoC * s);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (blurInfinity < 0.3) {
    outputColor = inputColor;
    return;
  }

  float s = resolution.y / 1920.0;
  float d0 = -getViewZ(depth);
  float r0 = cocAt(d0, s);

  if (r0 < 0.6) {
    outputColor = inputColor;
    return;
  }

  vec3 acc = inputColor.rgb;
  float wsum = 1.0;

  for (int i = 0; i < TAPS; i++) {
    float rr = sqrt((float(i) + 0.5) / float(TAPS)) * r0;
    float a = float(i) * GOLDEN_ANGLE;
    vec2 suv = uv + vec2(cos(a), sin(a)) * rr * texelSize;
    float ds = -getViewZ(readDepth(suv));
    float rs = cocAt(ds, s);
    // Prevent far background from bleeding onto a nearer sharp foreground character
    if (ds > d0) rs = min(rs, r0);
    float w = clamp(rs - rr + 0.5, 0.0, 1.0);
    acc += texture2D(inputBuffer, suv).rgb * w;
    wsum += w;
  }

  outputColor = vec4(acc / wsum, inputColor.a);
}
`;

export interface LensBlurOptions {
  focusDist?: number;
  blurInfinity?: number;
  maxCoC?: number;
}

export class LensBlurEffect extends Effect {
  constructor({
    focusDist = 8.0,
    blurInfinity = 10.0,
    maxCoC = 16.0,
  }: LensBlurOptions = {}) {
    super("LensBlurEffect", dofFragment, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform<unknown>>([
        ["focusDist", new Uniform(focusDist)],
        ["blurInfinity", new Uniform(blurInfinity)],
        ["maxCoC", new Uniform(maxCoC)],
      ]),
    });
  }
}
