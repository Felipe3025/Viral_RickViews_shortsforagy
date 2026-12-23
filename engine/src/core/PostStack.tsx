/**
 * PostStack.tsx — Unified Postprocessing Pipeline (Ink -> Bokeh DOF -> Color Grade)
 */

import React, { useMemo } from "react";
import { EffectComposer } from "@react-three/postprocessing";
import { InkOutlineEffect } from "./shaders/ink";
import { LensBlurEffect } from "./shaders/lensblur";
import { ViralGradeEffect } from "./shaders/grade";
import { PALETTE } from "./theme";

export interface PostStackProps {
  dofFocus: number;
  dofBlur: number;
  vignetteStrength?: number;
  saturation?: number;
}

export const PostStack: React.FC<PostStackProps> = ({
  dofFocus,
  dofBlur,
  vignetteStrength = 0.24,
  saturation = 1.15,
}) => {
  const ink = useMemo(
    () =>
      new InkOutlineEffect({
        color: PALETTE.worldInk,
        lineWidth: 2.8,
        depthThreshold: 0.03,
        fogFadeDist: 140,
      }),
    []
  );

  const dof = useMemo(
    () =>
      new LensBlurEffect({
        focusDist: dofFocus,
        blurInfinity: dofBlur,
        maxCoC: 15.0,
      }),
    [dofFocus, dofBlur]
  );

  const grade = useMemo(
    () =>
      new ViralGradeEffect({
        saturation,
        contrast: 1.07,
        vignetteStrength,
      }),
    [saturation, vignetteStrength]
  );

  return (
    <EffectComposer multisampling={4}>
      <primitive object={ink} />
      <primitive object={dof} />
      <primitive object={grade} />
    </EffectComposer>
  );
};
