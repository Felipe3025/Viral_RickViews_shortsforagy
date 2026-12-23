import React from "react";
import { Composition } from "remotion";
import { FORMAT } from "./core/theme";
import { DemoShort } from "./templates/demo-short/DemoShort";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DemoShort"
        component={DemoShort}
        durationInFrames={300}
        fps={FORMAT.fps}
        width={FORMAT.width}
        height={FORMAT.height}
      />
    </>
  );
};
