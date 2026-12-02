import { clamp, DURATION, smooth, TAU, type DotsPose } from "./types.ts";

// Seconds, horizontal travel, lift, lateral drift, pitch, yaw, roll.
const KEYS = [
  [0, -2.05, -4.25, -0.9, 0.19, 0.22, -0.07],
  [1.75, -1.82, -3.42, -0.8, 0.47, 0.24, -0.15],
  [3.1, -1.47, -2.35, -0.62, 0.74, 0.34, -0.18],
  [4.25, -1.06, -0.81, -0.39, 0.77, 0.43, -0.11],
  [5.25, -0.48, 0.86, -0.15, 0.58, 0.5, 0.03],
  [6.3, 0.13, 1.72, 0.07, 0.22, 0.43, 0.23],
  [6.95, 0.51, 1.66, 0.14, -0.14, 0.35, 0.36],
  [7.62, 0.92, 1.12, 0.17, -0.53, 0.27, 0.43],
  [8.36, 1.41, 0.07, 0.16, -0.79, 0.16, 0.34],
  [9.2, 1.98, -1.61, 0.04, -0.84, 0.05, 0.12],
  [10.45, 2.48, -3.95, -0.1, -0.62, -0.1, 0.01],
  [12, 1.34, -5.17, -0.53, -0.08, -0.21, -0.11],
  [14, -1.19, -4.66, -0.9, 0.11, 0.12, -0.11],
  [DURATION, -2.05, -4.25, -0.9, 0.19, 0.22, -0.07],
] as const;

export const CONTACTS = [
  { time: 3.55, x: 0.28, z: 0.03, strength: 0.62 },
  { time: 5.48, x: -2.1, z: -0.9, strength: 0.58 },
  { time: 8.1, x: 2.84, z: 0.63, strength: 1.0 },
  { time: 9.54, x: 1.0, z: -0.03, strength: 0.77 },
] as const;

export function loopTime(time: number) {
  return ((time % DURATION) + DURATION) % DURATION;
}

function track(index: number, property: number, t: number, span: number) {
  const a = KEYS[index];
  const b = KEYS[index + 1];
  const previous = index === 0 ? KEYS[KEYS.length - 2] : KEYS[index - 1];
  const next = index === KEYS.length - 2 ? KEYS[1] : KEYS[index + 2];
  const previousTime = previous[0] - (index === 0 ? DURATION : 0);
  const nextTime = next[0] + (index === KEYS.length - 2 ? DURATION : 0);
  const m0 = (b[property] - previous[property]) * span / (b[0] - previousTime);
  const m1 = (next[property] - a[property]) * span / (nextTime - a[0]);
  const delta = b[property] - a[property];
  return a[property] + t * (m0 + t * (3 * delta - 2 * m0 - m1 + t * (m0 + m1 - 2 * delta)));
}

export function createPose(): DotsPose {
  return { x: 0, y: 0, z: 0, pitch: 0, yaw: 0, roll: 0, flex: 0, kick: 0, fins: 0 };
}

export function poseAt(seconds: number, pose: DotsPose) {
  const time = loopTime(seconds);
  let index = 0;
  while (time >= KEYS[index + 1][0]) index++;
  const span = KEYS[index + 1][0] - KEYS[index][0];
  const t = (time - KEYS[index][0]) / span;
  const phase = time * TAU / DURATION;
  const envelope = smooth(0.2, 1.6, time) * (1 - smooth(11.5, 14, time));
  const effort = envelope * Math.exp(-((time - 4.55) ** 2) / 2.2);
  const tuck = envelope * Math.exp(-((time - 7.82) ** 2) / 1.01);
  pose.x = track(index, 1, t, span);
  pose.y = track(index, 2, t, span);
  pose.z = track(index, 3, t, span);
  pose.pitch = track(index, 4, t, span);
  pose.yaw = track(index, 5, t, span);
  pose.roll = track(index, 6, t, span);
  pose.flex = 0.17 * Math.sin(phase * 4 - 0.9) + effort * 0.31 - tuck * 0.48;
  pose.kick = (0.15 + 0.34 * effort + 0.11 * tuck) * Math.sin(phase * 5 - 0.3);
  pose.fins = 0.09 * Math.sin(phase * 3) + 0.44 * tuck - 0.19 * effort;
  return pose;
}

export function advanceTime(time: number, elapsedMs: number, speed: number) {
  return loopTime(time + clamp(elapsedMs, 0, 100) * 0.001 * speed);
}
