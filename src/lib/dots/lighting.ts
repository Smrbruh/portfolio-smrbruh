import { clamp } from "./types.ts";

export function surfaceLight(nx: number, ny: number, nz: number, albedo: number, facing: number) {
  const key = Math.max(0, -0.34 * nx + 0.81 * ny + 0.477 * nz);
  const bounce = Math.max(0, 0.51 * nx - 0.53 * ny + 0.67 * nz);
  const rim = (1 - clamp(facing)) ** 3 * Math.max(0, ny + 0.25);
  return 0.04 + albedo * (0.19 + 0.63 * key + 0.16 * bounce) + 0.16 * rim + 0.22 * key ** 5;
}
