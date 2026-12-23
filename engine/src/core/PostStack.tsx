/**
 * PostStack.tsx — Rock-Solid Zero-Rebuild Postprocessing Pipeline
 * Creates Ink, Bokeh DOF, and Color Grade effects ONCE and updates uniforms
 * imperatively so EffectComposer NEVER tears down WebGL depth buffers across shots!
 */

import React, { useMemo } from "react";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { InkOutlineEffect } from "./shaders/ink";
import { LensBlurEffect } from "./shaders/lensblur";
import { ViralGradeEffect } from "./shaders/grade";
import { PALETTE } from "./theme";

export interface PostStackProps {
  dofFocus: number;
  dofBlur: number;
  vignetteStrength?: number;
  saturation?: number;
  bloomIntensity?: number;
}

export const PostStack: React.FC<PostStackProps> = ({
  dofFocus,
  dofBlur,
  vignetteStrength = 0.24,
  saturation = 1.16,
  bloomIntensity = 0.55,
}) => {
  const ink = useMemo(
    () =>
      new InkOutlineEffect({
        color: PALETTE.worldInk,
        lineWidth: 2.8,
        depthThreshold: 0.028,
        creaseThreshold: 0.24,
        fogFadeDist: 140,
      }),
    []
  );

  const dof = useMemo(
    () =>
      new LensBlurEffect({
        focusDist: 8.0,
        blurInfinity: 6.0,
        maxCoC: 15.0,
      }),
    []
  );

  const grade = useMemo(
    () =>
      new ViralGradeEffect({
        saturation: 1.16,
        contrast: 1.07,
        vignetteStrength: 0.24,
      }),
    []
  );

  // Update uniforms in-place (zero framebuffer teardown / zero blank frames!)
  const uFocus = dof.uniforms.get("focusDist");
  if (uFocus) uFocus.value = dofFocus;
  const uBlur = dof.uniforms.get("blurInfinity");
  if (uBlur) uBlur.value = dofBlur;
  const uSat = grade.uniforms.get("saturation");
  if (uSat) uSat.value = saturation;
  const uVig = grade.uniforms.get("vignetteStrength");
  if (uVig) uVig.value = vignetteStrength;

  return (
    <EffectComposer depthBuffer={true} multisampling={4}>
      <primitive object={ink} />
      <primitive object={dof} />
      <Bloom
        mipmapBlur
        luminanceThreshold={1.0}
        luminanceSmoothing={0.25}
        intensity={bloomIntensity}
        radius={0.62}
      />
      <primitive object={grade} />
    </EffectComposer>
  );
};
