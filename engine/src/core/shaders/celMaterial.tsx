/**
 * celMaterial.ts — Custom Stylized Two-Tone Cel Shader with Colored Shadows & Fresnel Rim
 * Solves the #1 flaw of default Three.js materials (muddy grey/brown shadows):
 *  - Explicit sunlit key color vs stylized cool violet-blue shadow color + shadow lift
 *  - Crisp-yet-painterly cel terminator band
 *  - Fresnel backlight rim kiss (makes 3D sets pop like Arcane / modern Rick's Clips)
 *  - Full fog + painted texture + HDR emissive support (triggers real Bloom!)
 */

import React, { useMemo } from "react";
import * as THREE from "three";
import { LightPreset, sunPositionFromPreset } from "../lights";

export interface CelMaterialProps {
  preset: LightPreset;
  map?: THREE.Texture;
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  rimStrength?: number;
  terminator?: number;
  side?: THREE.Side;
}

const celVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying float vFogDepth;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vec4 mvPos = viewMatrix * worldPos;
  vFogDepth = -mvPos.z;
  gl_Position = projectionMatrix * mvPos;
}
`;

const celFragment = /* glsl */ `
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec3 uColor;
uniform vec3 uSunDir;
uniform vec3 uLitColor;
uniform vec3 uShadeColor;
uniform vec3 uShadeLift;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform float uTerminator;
uniform vec3 uEmissive;
uniform float uEmissiveIntensity;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform vec2 uMapRepeat;

varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying float vFogDepth;

void main() {
  vec3 albedo = uColor;
  if (uHasMap > 0.5) {
    vec4 tex = texture2D(uMap, vUv * uMapRepeat);
    albedo *= tex.rgb;
  }

  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // Two-tone stylized cel band with soft painterly penumbra
  float ndl = dot(N, L);
  float litFactor = smoothstep(-uTerminator, uTerminator, ndl);

  // Subtle sky-facing upward bounce so shaded roofs/tops keep gentle form
  float upBounce = 0.88 + 0.12 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);

  vec3 shaded = albedo * uShadeColor * upBounce + uShadeLift;
  vec3 lit = albedo * uLitColor * upBounce;
  vec3 col = mix(shaded, lit, litFactor);

  // Fresnel backlight rim kiss (stronger near sun-facing edges)
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
  float rimMask = smoothstep(-0.2, 0.7, ndl) * 0.65 + 0.35;
  col += uRimColor * fresnel * rimMask * uRimStrength;

  // HDR emissive (values > 1.0 trigger real Bloom!)
  col += uEmissive * uEmissiveIntensity;

  // Distance atmospheric fog matching sky horizon
  float fogFactor = smoothstep(uFogNear, uFogFar, vFogDepth);
  col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
}
`;

export function createCelMaterial(props: CelMaterialProps): THREE.ShaderMaterial {
  const {
    preset,
    map,
    color = "#ffffff",
    emissive = "#000000",
    emissiveIntensity = 0.0,
    rimStrength = 0.28,
    terminator = 0.14,
    side = THREE.FrontSide,
  } = props;

  const sunPos = sunPositionFromPreset(preset, 1.0);
  const sunDir = new THREE.Vector3(...sunPos).normalize();
  const repeat = map ? new THREE.Vector2(map.repeat.x, map.repeat.y) : new THREE.Vector2(1, 1);

  return new THREE.ShaderMaterial({
    vertexShader: celVertex,
    fragmentShader: celFragment,
    side,
    toneMapped: true,
    uniforms: {
      uMap: { value: map ?? null },
      uHasMap: { value: map ? 1.0 : 0.0 },
      uMapRepeat: { value: repeat },
      uColor: { value: new THREE.Color(color) },
      uSunDir: { value: sunDir },
      uLitColor: { value: new THREE.Vector3(...preset.litColor) },
      uShadeColor: { value: new THREE.Vector3(...preset.shadeColor) },
      uShadeLift: { value: new THREE.Vector3(...preset.shadeLift) },
      uRimColor: { value: new THREE.Color(preset.sunColor) },
      uRimStrength: { value: rimStrength },
      uTerminator: { value: terminator },
      uEmissive: { value: new THREE.Color(emissive) },
      uEmissiveIntensity: { value: emissiveIntensity },
      uFogColor: { value: new THREE.Color(preset.fogColor) },
      uFogNear: { value: preset.fogNear },
      uFogFar: { value: preset.fogFar },
    },
  });
}

export const CelMaterial: React.FC<CelMaterialProps> = (props) => {
  const mat = useMemo(
    () => createCelMaterial(props),
    [
      props.preset,
      props.map,
      props.color,
      props.emissive,
      props.emissiveIntensity,
      props.rimStrength,
      props.terminator,
      props.side,
    ]
  );
  return <primitive object={mat} attach="material" />;
};
