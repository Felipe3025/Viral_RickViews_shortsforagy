/**
 * camera.ts — C1 Smootherstep Gliding Camera Engine
 * Enforces Rick's Clips camera rules:
 *  - Zero dead static holds (continuous micro push-in 0.15-0.35%/frame)
 *  - Smootherstep / ease-out burst glides (never linear!)
 *  - Damped impact shake kicks (7-frame decay)
 *  - Optional 4-5 deg dutch tilt for comedy/drama
 */

import { EASINGS } from "./theme";

export type Vec3 = [number, number, number];

export interface CameraShot {
  id: string;
  startFrame: number;
  endFrame: number;
  posStart: Vec3;
  posEnd: Vec3;
  lookStart: Vec3;
  lookEnd: Vec3;
  fovStart?: number;
  fovEnd?: number;
  rollDeg?: number;
  impactFrame?: number;
  impactStrength?: number;
  dofFocus?: number;
  dofBlur?: number;
}

export interface CameraState {
  position: Vec3;
  lookAt: Vec3;
  fov: number;
  rollRad: number;
  dofFocus: number;
  dofBlur: number;
  shotId: string;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function evaluateCamera(shots: CameraShot[], frame: number): CameraState {
  const shot =
    shots.find((s) => frame >= s.startFrame && frame < s.endFrame) ??
    shots[shots.length - 1];

  const dur = Math.max(1, shot.endFrame - shot.startFrame);
  const rawT = Math.max(0, Math.min(1, (frame - shot.startFrame) / dur));
  const easedT = EASINGS.smootherstep(rawT) * 0.82 + rawT * 0.18;

  const pos = lerp3(shot.posStart, shot.posEnd, easedT);
  const look = lerp3(shot.lookStart, shot.lookEnd, easedT);

  // Subtle living breathing sway so no frame is ever 100% frozen
  pos[0] += Math.sin(frame * 0.08) * 0.03;
  pos[1] += Math.cos(frame * 0.06) * 0.025;

  // Damped 7-frame impact kick
  if (shot.impactFrame !== undefined && frame >= shot.impactFrame) {
    const dt = frame - shot.impactFrame;
    if (dt < 12) {
      const str = (shot.impactStrength ?? 0.35) * Math.exp(-dt * 0.42);
      pos[0] += Math.sin(dt * 2.8) * str;
      pos[1] += Math.cos(dt * 3.5) * str * 0.8;
    }
  }

  const fov = lerp(shot.fovStart ?? 46, shot.fovEnd ?? 43, easedT);
  const rollRad = ((shot.rollDeg ?? 0) * Math.PI) / 180;

  return {
    position: pos,
    lookAt: look,
    fov,
    rollRad,
    dofFocus: shot.dofFocus ?? 8.0,
    dofBlur: shot.dofBlur ?? 0.0,
    shotId: shot.id,
  };
}
