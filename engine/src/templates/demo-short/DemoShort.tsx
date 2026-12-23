/**
 * DemoShort.tsx — Supreme v2 Viral 2D-in-3D Short ("Why Bridges Ban Marching")
 * Showcases every upgraded Antigravity studio superpower:
 *  - Custom two-tone CelMaterial with warm sunlit keys, cool violet-blue shadows & Fresnel rim light
 *  - Rich PaintedHouse architecture (stone plinths, cornices, tiled roofs, glowing HDR windows, chimneys with rising smoke)
 *  - Suspension bridge with wooden planks, catenary iron cables, guard posts, street lanterns & stone arch pylons
 *  - Stylized drifting clouds, glowing HDR sun disc, distant atmospheric hills & floating golden dust motes
 *  - Upgraded Y-billboarded 2D-in-3D CartoonCharacters with animated walking stride, directional head lighting & props
 *  - 3 lighting moods across beats: Day -> Golden Hour Impact -> Night Reveal + Beat-5 Science Resonance HUD!
 *  - Dedicated pre-DOF Sobel Depth+Normal Ink -> Golden-Angle Bokeh DOF -> HDR Bloom -> Split-Tone Color Grade
 */

import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CameraShot, evaluateCamera } from "../../core/camera";
import { CartoonCharacter } from "../../core/characters";
import { LIGHTS, LightMood } from "../../core/lights";
import { PostStack } from "../../core/PostStack";
import { CelMaterial } from "../../core/shaders/celMaterial";
import { createPaintedTexture } from "../../core/shaders/toonMaterial";
import {
  AtmosphericParticles,
  DistantHills,
  PaintedHouse,
  StreetLantern,
  StylizedClouds,
  SunMoonDisc,
} from "../../core/setBuilder";
import { PALETTE } from "../../core/theme";
import { VfxSprite } from "../../core/vfx";
import { CaptionWord, ViralCaptions } from "../../core/captions";
import { ImpactFlash, ScienceWaveCard, SpeedLinesOverlay } from "../../core/transitions";

const SHOTS: CameraShot[] = [
  {
    id: "beat1_hook_day",
    startFrame: 0,
    endFrame: 105,
    posStart: [-7.2, 3.8, 12.6],
    posEnd: [-2.4, 2.7, 7.8],
    lookStart: [0.0, 1.8, -0.5],
    lookEnd: [0.3, 1.7, 0.0],
    fovStart: 48,
    fovEnd: 43,
    dofFocus: 9.0,
    dofBlur: 4.5,
  },
  {
    id: "beat2_mockery_closeup",
    startFrame: 105,
    endFrame: 185,
    posStart: [2.8, 2.3, 5.2],
    posEnd: [1.5, 2.1, 4.1],
    lookStart: [0.4, 1.8, 0.2],
    lookEnd: [0.2, 1.75, 0.2],
    fovStart: 42,
    fovEnd: 38,
    rollDeg: -3.2,
    dofFocus: 4.4,
    dofBlur: 11.0,
  },
  {
    id: "beat3_golden_snap",
    startFrame: 185,
    endFrame: 245,
    posStart: [-5.4, 2.5, 8.8],
    posEnd: [-3.2, 3.4, 6.8],
    lookStart: [0.0, 1.6, 0.0],
    lookEnd: [0.2, 1.5, 0.0],
    fovStart: 46,
    fovEnd: 42,
    rollDeg: 4.4,
    impactFrame: 196,
    impactStrength: 0.48,
    dofFocus: 7.4,
    dofBlur: 7.0,
  },
  {
    id: "beat5_night_science_reveal",
    startFrame: 245,
    endFrame: 300,
    posStart: [-4.0, 3.0, 9.2],
    posEnd: [-1.8, 2.8, 7.2],
    lookStart: [0.0, 1.8, 0.0],
    lookEnd: [0.0, 1.8, 0.0],
    fovStart: 45,
    fovEnd: 41,
    dofFocus: 8.2,
    dofBlur: 8.5,
  },
];

const CAPTIONS: CaptionWord[] = [
  { word: "IN 1831,", startFrame: 2, endFrame: 24 },
  { word: "MARCHING", startFrame: 24, endFrame: 46, accent: true },
  { word: "SOLDIERS", startFrame: 46, endFrame: 68 },
  { word: "SNAPPED", startFrame: 68, endFrame: 92, accent: true },
  { word: "AN IRON", startFrame: 92, endFrame: 112 },
  { word: "BRIDGE", startFrame: 112, endFrame: 138, accent: true },
  { word: "WITHOUT", startFrame: 138, endFrame: 162 },
  { word: "TOUCHING", startFrame: 162, endFrame: 185 },
  { word: "A BOLT!", startFrame: 185, endFrame: 218, accent: true },
  { word: "YOU SEE,", startFrame: 218, endFrame: 245 },
  { word: "RESONANCE", startFrame: 245, endFrame: 274, accent: true },
  { word: "AMPLIFIES!", startFrame: 274, endFrame: 298, accent: true },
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
            float h = clamp(normalize(vPos).y * 1.45, 0.0, 1.0);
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
  const glowWindows = mood !== "day";

  const woodTex = useMemo(() => createPaintedTexture("wood", PALETTE.ochreWood, 4, 2), []);
  const stoneTex = useMemo(() => createPaintedTexture("stone", PALETTE.stoneWarm, 2, 2), []);
  const grassTex = useMemo(() => createPaintedTexture("grass", PALETTE.grassLush, 6, 6), []);
  const waterTex = useMemo(() => createPaintedTexture("water", PALETTE.riverDeep, 6, 6), []);

  // Bridge resonance oscillation builds sharply on Beat 3 & 4
  const sway = frame > 175 ? Math.sin(frame * 0.58) * Math.min(0.32, (frame - 175) * 0.012) : 0;
  const marchX = -3.4 + (Math.min(frame, 195) / 195) * 3.8;
  const shocked = frame >= 190;

  // Suspension cable posts along bridge
  const posts = [-6, -3.5, -1, 1.5, 4, 6.2];

  return (
    <>
      <SkyDome top={preset.skyTop} horizon={preset.skyHorizon} />
      <SunMoonDisc preset={preset} show={mood !== "day"} />
      <StylizedClouds frame={frame} preset={preset} />
      <DistantHills preset={preset} />
      <AtmosphericParticles
        frame={frame}
        color={mood === "night_reveal" ? "#9ce4ff" : "#ffe49e"}
        count={26}
      />

      {/* Shimmering River & Lush Banks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, -5 + Math.sin(frame * 0.04) * 0.35]}>
        <planeGeometry args={[180, 180]} />
        <CelMaterial preset={preset} map={waterTex} rimStrength={0.35} />
      </mesh>
      <mesh position={[-17, -1.5, 0]}>
        <boxGeometry args={[20, 2.6, 56]} />
        <CelMaterial preset={preset} map={grassTex} rimStrength={0.18} />
      </mesh>
      <mesh position={[17, -1.5, 0]}>
        <boxGeometry args={[20, 2.6, 56]} />
        <CelMaterial preset={preset} map={grassTex} rimStrength={0.18} />
      </mesh>

      {/* Rich Painted Town Skyline with Plinths, Windows, Cornices & Chimneys */}
      <PaintedHouse
        position={[-12.5, -0.5, -13]}
        width={5.2}
        height={7.6}
        wallKind="brick"
        wallColor={PALETTE.brickWarm}
        roofColor="#5b343d"
        preset={preset}
        glowWindows={glowWindows}
        frame={frame}
        rotationY={0.08}
      />
      <PaintedHouse
        position={[-6.0, -0.5, -15.5]}
        width={5.6}
        height={9.4}
        wallKind="plaster"
        wallColor={PALETTE.plasterCream}
        roofColor="#8a4436"
        preset={preset}
        glowWindows={glowWindows}
        frame={frame + 18}
      />
      <PaintedHouse
        position={[1.2, -0.5, -16.2]}
        width={5.4}
        height={8.4}
        wallKind="brick"
        wallColor={PALETTE.terracotta}
        roofColor="#41485c"
        preset={preset}
        glowWindows={glowWindows}
        frame={frame + 35}
        rotationY={-0.06}
      />
      <PaintedHouse
        position={[8.2, -0.5, -14.2]}
        width={5.2}
        height={8.8}
        wallKind="plaster"
        wallColor="#e2d1b2"
        roofColor="#7a3e34"
        preset={preset}
        glowWindows={glowWindows}
        frame={frame + 52}
        rotationY={-0.12}
      />

      {/* Suspension Bridge Deck + Guard Rails + Vertical Cables */}
      <group position={[0, sway, 0]} rotation={[0, 0, sway * 0.14]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[16.2, 0.58, 4.5]} />
          <CelMaterial preset={preset} map={woodTex} rimStrength={0.28} />
        </mesh>

        {/* Guard Rails & Vertical Suspension Rods */}
        {[-2.1, 2.1].map((rz, idx) => (
          <group key={idx}>
            <mesh position={[0, 0.98, rz]}>
              <boxGeometry args={[16.2, 0.14, 0.14]} />
              <CelMaterial preset={preset} color={PALETTE.ironDark} rimStrength={0.38} />
            </mesh>
            {posts.map((px, pi) => {
              const tall = rz < 0;
              return (
                <mesh key={pi} position={[px, tall ? 2.1 : 0.56, rz]}>
                  <cylinderGeometry args={[0.045, 0.045, tall ? 3.8 : 0.96, 6]} />
                  <CelMaterial preset={preset} color={PALETTE.ironDark} rimStrength={0.3} />
                </mesh>
              );
            })}
          </group>
        ))}

        {/* Warm Glowing Street Lanterns on Bridge */}
        <StreetLantern position={[-5.6, 0.28, -1.9]} preset={preset} lit={glowWindows} />
        <StreetLantern position={[5.6, 0.28, -1.9]} preset={preset} lit={glowWindows} />

        {/* Expressive Y-Billboarded 2D-in-3D Cast */}
        <CartoonCharacter
          position={[marchX, 0.28, 0.5]}
          shirtColor="#c93b3b"
          accentColor="#f0c84b"
          hat="shako"
          prop="megaphone"
          expression={shocked ? "panicked" : frame > 105 ? "smug" : "proud"}
          frame={frame}
          walking={!shocked}
          seed={1}
          tint={preset.charTint}
          rimTint={preset.sunColor}
        />
        <CartoonCharacter
          position={[marchX - 1.8, 0.28, -0.35]}
          shirtColor="#c93b3b"
          accentColor="#f0c84b"
          hat="shako"
          expression={shocked ? "shocked" : "deadpan"}
          frame={frame}
          walking={!shocked}
          seed={2}
          tint={preset.charTint}
          rimTint={preset.sunColor}
        />
        <CartoonCharacter
          position={[2.4, 0.28, 0.25]}
          shirtColor="#365c8c"
          accentColor="#ebd5a0"
          hat="tophat"
          prop="clipboard"
          expression={frame >= 245 ? "genius" : shocked ? "shocked" : frame > 115 ? "laughing" : "skeptical"}
          frame={frame}
          facingLeft
          seed={3}
          tint={preset.charTint}
          rimTint={preset.sunColor}
        />

        {/* 2D Cartoon VFX Sprites */}
        <VfxSprite kind="exclamation" position={[2.4, 3.7, 0.4]} frame={frame} startFrame={190} durationFrames={30} scale={1.15} />
        <VfxSprite kind="burst" position={[0.4, 1.0, 1.5]} frame={frame} startFrame={195} durationFrames={26} scale={2.4} />
        <VfxSprite kind="idea" position={[2.4, 3.8, 0.4]} frame={frame} startFrame={248} durationFrames={46} scale={1.1} />
      </group>

      {/* Monumental Stone Bridge Pylons */}
      {[-7.8, 7.8].map((px, i) => (
        <group key={i} position={[px, 2.3, 0]}>
          <mesh position={[0, 0, -2.1]}>
            <boxGeometry args={[1.4, 7.2, 1.4]} />
            <CelMaterial preset={preset} map={stoneTex} rimStrength={0.28} />
          </mesh>
          <mesh position={[0, 0, 2.1]}>
            <boxGeometry args={[1.4, 7.2, 1.4]} />
            <CelMaterial preset={preset} map={stoneTex} rimStrength={0.28} />
          </mesh>
          <mesh position={[0, 3.3, 0]}>
            <boxGeometry args={[1.5, 1.0, 5.8]} />
            <CelMaterial preset={preset} map={stoneTex} rimStrength={0.32} />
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
  const mood: LightMood =
    frame >= 245 ? "night_reveal" : frame >= 185 ? "golden" : "day";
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
          bloomIntensity={mood === "day" ? 0.35 : 0.72}
        />
      </ThreeCanvas>

      {/* Dynamic Transitions, Speed Lines & Beat-5 Science Cutaway HUD */}
      <ImpactFlash triggerFrame={195} durationFrames={5} />
      <SpeedLinesOverlay startFrame={193} endFrame={224} intensity={0.48} />
      <ScienceWaveCard
        title="Mechanical Resonance"
        subtitle="Synchronized footsteps match the bridge's natural frequency"
        startFrame={246}
        endFrame={298}
      />

      <ViralCaptions words={CAPTIONS} enabled={true} />
    </AbsoluteFill>
  );
};
