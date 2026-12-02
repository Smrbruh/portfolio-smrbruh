export const DURATION = 16;
export const STILL_TIME = 6.35;

export type Quality = "auto" | "high" | "balanced" | "low";

export interface DotsSettings {
  speed: number;
  spacing: number;
  radius: number;
  brightness: number;
  contrast: number;
  density: number;
  cameraAngle: number;
  zoom: number;
  ripples: number;
  quality: Quality;
}

export const DEFAULT_SETTINGS: Readonly<DotsSettings> = {
  speed: 1,
  spacing: 3.1,
  radius: 1,
  brightness: 1,
  contrast: 1,
  density: 1,
  cameraAngle: 11,
  zoom: 1,
  ripples: 1,
  quality: "auto",
};

export interface FrameStats {
  time: number;
  fps: number;
  frameMs: number;
  tier: Exclude<Quality, "auto">;
}

export interface ScenePlacement {
  intensity: number;
  positionX: number;
  positionY: number;
}

export interface DotsPose {
  x: number;
  y: number;
  z: number;
  pitch: number;
  yaw: number;
  roll: number;
  flex: number;
  kick: number;
  fins: number;
}

export const TAU = 2 * Math.PI;
export const clamp = (value: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, value));

export function smooth(lo: number, hi: number, value: number) {
  const t = clamp((value - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
}
