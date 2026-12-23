/**
 * DemoShort.tsx — Starter Viral 2D-in-3D Short ("Why Bridges Ban Marching")
 * Demonstrates the full Antigravity Supreme graphics engine:
 *  - Hand-painted procedural 3D world (wood bridge deck, iron suspension towers, painted brick town, river)
 *  - Dynamic sky gradient + fog + lighting mood shift (day -> golden on Beat 2!)
 *  - Expressive 2D-in-3D cartoon characters with hats, walk bob, blinks & expression flips
 *  - C1 smootherstep gliding camera with zero static holds + impact shake kick
 *  - Sobel world ink outlines + bokeh DOF + split-tone color grade
 *  - 2D cartoon VFX burst + viral word-by-word captions
 */

import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CameraShot, evaluateCamera } from "../../core/camera";
import { CartoonCharacter } from "../../core/characters";
import { LIGHTS, LightMood, sunPositionFromPreset } from "../../core/lights";
import { PostStack } from "../../core/PostStack";
import { createPaintedTexture } from "../../core/shaders/toonMaterial";
import { FORMAT, PALETTE } from "../../core/theme";
import { VfxSprite } from "../../core/vfx";
import { CaptionWord, ViralCaptions } from "../../core/captions";

const SHOTS: CameraShot[] = [
  {
    id: "hook_wide_glide",
    startFrame: 0,
    endFrame: 110,
    posStart: [-7.5, 4.2, 13.5],
    posEnd: [-2.8, 3.1, 8.8],
    lookStart: [0, 1.5, 0],
    lookEnd: [0.5, 1.6, 0],
    fovStart: 48,
    fovEnd: 44,
    dofFocus: 9.5,
    dofBlur: 4.0,
  },
  {
    id: "mockery_closeup",
    startFrame: 110,
    endFrame: 205,
    posStart: [2.4, 2.3, 5.2],
    posEnd: [1.6, 2.1, 4.2],
    lookStart: [-0.2, 1.7, 0.2],
    lookEnd: [-0.2, 1.65, 0.2],
    fovStart: 42,
    fovEnd: 38,
    rollDeg: -3.5,
    dofFocus: 4.5,
    dofBlur: 11.5,
  },
  {
    id: "impact_golden_reveal",
    startFrame: 205,
    endFrame: 300,
    posStart: [-5.8, 2.6, 9.6],
    posEnd: [-3.4, 3.8, 7.2],
    lookStart: [0.2, 1.4, 0],
    lookEnd: [0.2, 1.2, 0],
    fovStart: 46,
    fovEnd: 42,
    rollDeg: 4.2,
    impactFrame: 225,
    impactStrength: 0.42,
    dofFocus: 7.5,
    dofBlur: 6.5,
  },
];

const CAPTIONS: CaptionWord[] = [
  { word: "IN 1831,", startFrame: 2, endFrame: 24 },
  { word: "MARCHING", startFrame: 24, endFrame: 46, accent: true },
  { word: "SOLDIERS", startFrame: 46, endFrame: 68 },
  { word: "SNAPPED", startFrame: 68, endFrame: 92, accent: true },
  { word: "THIS", startFrame: 92, endFrame: 110 },
  { word: "ENTIRE", startFrame: 110, endFrame: 132 },
  { word: "IRON", startFrame: 132, endFrame: 152 },
  { word: "BRIDGE", startFrame: 152, endFrame: 178, accent: true },
  { word: "WITHOUT", startFrame: 178, endFrame: 205 },
  { word: "TOUCHING", startFrame: 205, endFrame: 228 },
  { word: "A SINGLE", startFrame: 228, endFrame: 255 },
  { word: "BOLT.", startFrame: 255, endFrame: 296, accent: true },
];

const SkyDome: React.FC<{ top: string; horizon: string }> = ({ top, horizon }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color(top) },
          uHorizon: { value: new THREE.Color(horizon) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uHorizon;
          varying vec3 vPos;
          void main() {
            float h = clamp(normalize(vPos).y * 1.4, 0.0, 1.0);
            vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.78, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [top, horizon]
  );

  return (
    <mesh material={mat}>
      <sphereGeometry args={[180, 24, 16]} />
    </mesh>
  );
};

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const state = evaluateCamera(SHOTS, frame);

  camera.position.set(...state.position);
  camera.lookAt(...state.lookAt);
  camera.rotation.z += state.rollRad;
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

const BridgeWorld: React.FC<{ frame: number; mood: LightMood }> = ({ frame, mood }) => {
  const preset = LIGHTS[mood];
  const sunPos = sunPositionFromPreset(preset);

  const woodTex = useMemo(() => createPaintedTexture("wood", PALETTE.ochreWood, 4, 2), []);
  const brickTex = useMemo(() => createPaintedTexture("brick", PALETTE.brickWarm, 2, 2), []);
  const plasterTex = useMemo(() => createPaintedTexture("plaster", PALETTE.plasterCream, 2, 2), []);
  const stoneTex = useMemo(() => createPaintedTexture("stone", PALETTE.stoneWarm, 2, 2), []);
  const grassTex = useMemo(() => createPaintedTexture("grass", PALETTE.grassLush, 6, 6), []);
  const waterTex = useMemo(() => createPaintedTexture("water", PALETTE.riverDeep, 5, 5), []);

  // Bridge resonance bounce starts right before impact!
  const sway = frame > 190 ? Math.sin(frame * 0.55) * Math.min(0.28, (frame - 190) * 0.008) : 0;
  const marchX = -3.8 + (frame / 300) * 4.4;
  const shocked = frame >= 215;

  return (
    <>
      <SkyDome top={preset.skyTop} horizon={preset.skyHorizon} />
      <fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />

      <hemisphereLight args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]} />
      <directionalLight position={sunPos} color={preset.sunColor} intensity={preset.sunIntensity} castShadow />

      {/* River & Banks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshToonMaterial map={waterTex} color="#ffffff" />
      </mesh>
      <mesh position={[-16, -1.6, 0]}>
        <boxGeometry args={[18, 2.4, 50]} />
        <meshToonMaterial map={grassTex} color="#ffffff" />
      </mesh>
      <mesh position={[16, -1.6, 0]}>
        <boxGeometry args={[18, 2.4, 50]} />
        <meshToonMaterial map={grassTex} color="#ffffff" />
      </mesh>

      {/* Painted Background Town Houses */}
      {[
        { x: -12, z: -12, h: 7.4, w: 4.8, tex: brickTex, roof: "#5b3b42" },
        { x: -6.5, z: -15, h: 9.2, w: 5.2, tex: plasterTex, roof: "#8d493a" },
        { x: 0.5, z: -16, h: 8.1, w: 5.0, tex: brickTex, roof: "#464d5e" },
        { x: 7.2, z: -14, h: 8.8, w: 5.2, tex: plasterTex, roof: "#7c4036" },
        { x: 13.5, z: -11, h: 6.8, w: 4.6, tex: brickTex, roof: "#59433d" },
      ].map((b, idx) => (
        <group key={idx} position={[b.x, b.h * 0.5 - 1.2, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, 4.4]} />
            <meshToonMaterial map={b.tex} color="#ffffff" />
          </mesh>
          <mesh position={[0, b.h * 0.5 + 1.1, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[b.w * 0.78, 2.4, 4]} />
            <meshToonMaterial color={b.roof} />
          </mesh>
        </group>
      ))}

      {/* Suspension Bridge Deck + Stone Pylons */}
      <group position={[0, sway, 0]} rotation={[0, 0, sway * 0.14]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[16, 0.55, 4.4]} />
          <meshToonMaterial map={woodTex} color="#ffffff" />
        </mesh>
        {/* Dark Iron Guard Rails */}
        {[-2.05, 2.05].map((rz, idx) => (
          <mesh key={idx} position={[0, 0.95, rz]}>
            <boxGeometry args={[16, 0.14, 0.14]} />
            <meshToonMaterial color={PALETTE.ironDark} />
          </mesh>
        ))}

        {/* Expressive 2D-in-3D Marching Soldiers */}
        <CartoonCharacter
          position={[marchX, 0.28, 0.4]}
          shirtColor="#c93b3b"
          accentColor="#f0c84b"
          hat="shako"
          expression={shocked ? "panicked" : frame > 110 ? "smug" : "proud"}
          frame={frame}
          walking={!shocked}
          seed={1}
          tint={preset.charTint}
        />
        <CartoonCharacter
          position={[marchX - 1.7, 0.28, -0.35]}
          shirtColor="#c93b3b"
          accentColor="#f0c84b"
          hat="shako"
          expression={shocked ? "shocked" : "deadpan"}
          frame={frame}
          walking={!shocked}
          seed={2}
          tint={preset.charTint}
        />
        <CartoonCharacter
          position={[2.5, 0.28, 0.25]}
          shirtColor="#3c5e8c"
          accentColor="#e8d8b0"
          hat="tophat"
          expression={shocked ? "shocked" : frame > 120 ? "laughing" : "skeptical"}
          frame={frame}
          facingLeft
          seed={3}
          tint={preset.charTint}
        />

        {/* 2D Cartoon Impact VFX on Beat 3 */}
        <VfxSprite kind="exclamation" position={[2.5, 3.6, 0.4]} frame={frame} startFrame={216} durationFrames={32} scale={1.1} />
        <VfxSprite kind="burst" position={[0.4, 0.8, 1.4]} frame={frame} startFrame={224} durationFrames={26} scale={2.2} />
      </group>

      {/* Stone Bridge Pylons */}
      {[-7.8, 7.8].map((px, i) => (
        <group key={i} position={[px, 2.2, 0]}>
          <mesh position={[0, 0, -2.1]}>
            <boxGeometry args={[1.3, 6.8, 1.3]} />
            <meshToonMaterial map={stoneTex} color="#ffffff" />
          </mesh>
          <mesh position={[0, 0, 2.1]}>
            <boxGeometry args={[1.3, 6.8, 1.3]} />
            <meshToonMaterial map={stoneTex} color="#ffffff" />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <boxGeometry args={[1.3, 0.9, 5.4]} />
            <meshToonMaterial map={stoneTex} color="#ffffff" />
          </mesh>
        </group>
      ))}
    </>
  );
};

export const DemoShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = evaluateCamera(SHOTS, frame);
  const mood: LightMood = frame >= 205 ? "golden" : "day";
  const preset = LIGHTS[mood];

  return (
    <AbsoluteFill style={{ backgroundColor: preset.skyTop }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: cam.fov, near: 0.1, far: 300 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <CameraRig frame={frame} />
        <BridgeWorld frame={frame} mood={mood} />
        <PostStack
          dofFocus={cam.dofFocus}
          dofBlur={cam.dofBlur}
          vignetteStrength={preset.vignetteStrength}
        />
      </ThreeCanvas>
      <ViralCaptions words={CAPTIONS} enabled={true} />
    </AbsoluteFill>
  );
};
