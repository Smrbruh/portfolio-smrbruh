import { CONTACTS } from "./animation.ts";
import type { Camera } from "./projection.ts";
import { clamp, smooth, type DotsPose } from "./types.ts";

export function waterHeight(x: number, z: number, phase: number, gain: number, pose: DotsPose) {
  const swell = Math.sin(0.92 * x + 1.81 * z - phase * 3) * 0.044 +
    Math.sin(2.6 * z - 0.57 * x + phase * 2) * 0.029;
  const reach = 1 - smooth(0.45, 2.8, Math.abs(pose.y));
  const dx = x - (pose.x + 0.66 * Math.sin(-pose.pitch));
  const dz = z - pose.z;
  const bow = 0.12 * reach * (1 - smooth(0.25, 3.1, dx * dx + dz * dz));
  return (swell + bow) * gain;
}

export function waterZAt(camera: Camera, screenY: number) {
  const ray = (camera.oy - screenY) / camera.focal;
  const denominator = ray * camera.cos - camera.sin;
  return denominator < -1e-5
    ? (ray * (camera.distance + camera.height * camera.sin) + camera.height * camera.cos) / denominator
    : -Infinity;
}

interface WaterRow {
  index: number;
  z: number;
  x: number;
  dx: number;
  width: number;
  falloff: number;
  strandA: number;
  strandB: number;
  strandC: number;
  crossLight: number;
  curvature: number;
}

export function buildWaterRows(camera: Camera, cols: number, rows: number, spacing: number) {
  const surface: WaterRow[] = [];
  for (let row = 0; row < rows; row++) {
    const z = waterZAt(camera, (row + 0.5) * spacing);
    if (z < -18 || z > 5.5) continue;
    const depth = camera.distance + camera.height * camera.sin - z * camera.cos;
    surface.push({
      index: row * cols,
      z,
      x: (0.5 * spacing - camera.ox) * depth / camera.focal,
      dx: spacing * depth / camera.focal,
      width: 6.2 - Math.max(0, -z - 4) * 0.025,
      falloff: smooth(-18, -8.0, z) * (1 - smooth(3.2, 5.5, z)),
      strandA: z * 3.23,
      strandB: z * 6.91,
      strandC: z * 1.21,
      crossLight: z * 0.83,
      curvature: 0.95 + 0.78 * smooth(-11, 3, z),
    });
  }
  return surface;
}

export interface Ripple {
  x: number;
  z: number;
  radius: number;
  gain: number;
}

export class WaterField {
  private readonly rows: WaterRow[];
  private readonly ripples: Ripple[] = CONTACTS.map(({ x, z }) => ({ x, z, radius: 0, gain: 0 }));
  private readonly active: Ripple[] = [];
  private phase = 0;
  private gain = 0;
  private disturbance = 0;
  private bowX = 0;
  private bowZ = 0;

  constructor(camera: Camera, cols: number, rows: number, spacing: number) {
    this.rows = buildWaterRows(camera, cols, rows, spacing);
  }

  shade(out: Float32Array, grain: Float32Array, cols: number, time: number, phase: number, gain: number, pose: DotsPose) {
    const { active, ripples } = this;
    this.phase = phase;
    this.gain = gain;
    active.length = 0;
    for (let i = 0; i < CONTACTS.length; i++) {
      const contact = CONTACTS[i];
      const age = time - contact.time;
      if (age <= 0 || age >= 4.4) continue;
      const ripple = ripples[i];
      ripple.radius = 0.1 + age * (1.33 - 0.085 * age);
      ripple.gain = gain * contact.strength * smooth(0, 0.26, age) * (1 - smooth(0.38, 4.4, age));
      active.push(ripple);
    }
    this.disturbance = gain * (1 - smooth(0.05, 1.9, Math.abs(pose.y + 0.18))) * 0.14;
    this.bowX = pose.x + 1.09 * Math.cos(pose.pitch);
    this.bowZ = pose.z + 0.27;
    for (const row of this.rows) {
      // Waves change slowly horizontally. Interpolate their envelope between
      // samples while retaining independent, fixed grain on every lattice cell.
      const stride = row.dx > 0.095 ? 2 : 3;
      const crossLight = Math.sin(row.crossLight + phase);
      let start = this.shadeAt(row, row.x, crossLight);
      for (let column = 0; column < cols; column += stride) {
        const next = this.shadeAt(row, row.x + (column + stride) * row.dx, crossLight);
        const delta = (next - start) / stride;
        const end = Math.min(cols, column + stride);
        let envelope = start;
        for (let sample = column; sample < end; sample++, envelope += delta) {
          const index = row.index + sample;
          out[index] = clamp(envelope * (0.55 + 0.80 * grain[index]));
        }
        start = next;
      }
    }
  }

  private shadeAt(row: WaterRow, x: number, crossLight: number) {
    const { z, width, falloff, strandA, strandB, strandC, curvature } = row;
    const { phase, gain, active, disturbance, bowX, bowZ } = this;
    const edge = 1 - smooth(width * 0.46, width * 1.44, Math.abs(x + 0.33));
    if (edge <= 0.005) return 0;
    const drift = strandC + phase * 2;
    const interference = Math.sin(0.78 * x + drift + 0.77 * crossLight);
    const broken = 0.48 + 0.43 * Math.sin(x * 1.31 - drift + crossLight);
    const reef = Math.sin(strandA + phase * 4 + curvature * interference + 0.29 * x);
    const capillary = Math.sin(strandB - phase * 5 - 0.91 * interference + 0.81 * x);
    let light = 0.022 + gain * (
      0.104 * broken * smooth(0.31, 0.99, reef) +
      0.075 * (1 - broken) * smooth(0.55, 1.0, capillary)
    );
    for (const ripple of active) {
      const rx = x - ripple.x, rz = z - ripple.z;
      const bound = ripple.radius + 0.29;
      if (Math.abs(rx) > bound || Math.abs(rz) > bound) continue;
      const fromFront = ripple.radius - Math.sqrt(rx * rx + rz * rz);
      if (fromFront < -0.29 || fromFront > 1.65) continue;
      const wave = smooth(0.29, 1, Math.cos(15 * fromFront + 0.6 * interference));
      const train = smooth(-0.29, 0.12, fromFront) * (1 - smooth(0.5, 1.65, fromFront));
      light += ripple.gain * train * (0.042 + 0.24 * wave) *
        (0.59 + 0.37 * Math.sin(1.2 * x + z * 0.9 + phase * 2));
    }
    const bx = x - bowX, bz = z - bowZ;
    if (disturbance > 0.001 && Math.abs(bx) < 2.6 && Math.abs(bz) < 1.35) {
      const distance = bx * bx + 3.7 * bz * bz;
      light += disturbance * (1 - smooth(0.13, 4.4, distance)) * (0.45 + 0.55 * capillary ** 2);
    }
    return light * falloff * edge;
  }
}
