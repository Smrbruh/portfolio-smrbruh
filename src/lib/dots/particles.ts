import { CONTACTS } from "./animation.ts";
import { project, type Camera } from "./projection.ts";
import { clamp, smooth, TAU, type DotsPose } from "./types.ts";
import { waterHeight } from "./water.ts";

export function hashUnit(index: number) {
  let bits = Math.imul(index ^ 0x57ce27a1, 0x85ebca6b);
  bits = Math.imul(bits ^ (bits >>> 13), 0xc2b2ae35);
  return ((bits ^ (bits >>> 16)) >>> 0) / 0x100000000;
}

export interface Drop {
  time: number;
  x: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  strength: number;
  lifetime: number;
  rank: number;
}

export function createSpray(): Drop[] {
  return CONTACTS.flatMap((contact, group) => Array.from({ length: 208 }, (_, i) => {
    const seed = group * 2048 + i * 9;
    const theta = TAU * hashUnit(seed);
    const magnitude = 0.26 + 1.92 * hashUnit(seed + 1) ** 1.15;
    const vx = Math.cos(theta) * magnitude;
    const vz = Math.sin(theta) * magnitude;
    const vy = 0.72 + 2.98 * hashUnit(seed + 2) ** 1.95 * contact.strength;
    return {
      time: contact.time + 0.58 * hashUnit(seed + 3) ** 1.65,
      x: contact.x + vx * 0.22 + (hashUnit(seed + 4) - 0.5) * (group === 2 ? 1.60 : 0.77),
      z: contact.z + vz * 0.19,
      vx: vx + (group === 2 ? 0.46 : 0.1),
      vy,
      vz,
      strength: contact.strength * (0.27 + 0.63 * hashUnit(seed + 5)),
      lifetime: 0.07 + 2 * vy / 4.8,
      rank: hashUnit(seed + 6),
    };
  }));
}

export function dropHeight(drop: Drop, age: number) {
  return 0.035 + age * (drop.vy - 2.4 * age);
}

export class SprayField {
  private readonly drops = createSpray();
  private readonly projected = new Float32Array(3);

  shade(
    out: Float32Array,
    solidDepth: Float32Array,
    cols: number,
    rows: number,
    spacing: number,
    camera: Camera,
    time: number,
    phase: number,
    density: number,
    gain: number,
    pose: DotsPose,
  ) {
    for (const drop of this.drops) {
      const age = time - drop.time;
      if (age < 0 || age > drop.lifetime || drop.rank > density) continue;
      const drag = age * (1 - 0.16 * age);
      const x = drop.x + drag * drop.vx;
      const z = drop.z + drag * drop.vz;
      const y = dropHeight(drop, age);
      const clearance = y - waterHeight(x, z, phase, gain, pose);
      if (clearance <= -0.015) continue;
      project(camera, x, y, z, this.projected);
      const px = this.projected[0] / spacing - 0.5;
      const py = this.projected[1] / spacing - 0.5;
      const depth = this.projected[2];
      const col = Math.floor(px), row = Math.floor(py);
      if (col < 0 || row < 0 || col >= cols - 1 || row >= rows - 1) continue;
      const fade = smooth(-0.015, 0.15, clearance) * smooth(0, 0.15, age) *
        (1 - smooth(drop.lifetime * 0.52, drop.lifetime, age));
      for (let dy = 0; dy <= 1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          const index = (row + dy) * cols + col + dx;
          if (depth < solidDepth[index]) continue;
          const weight = (1 - Math.abs(col + dx - px)) * (1 - Math.abs(row + dy - py));
          out[index] = clamp(out[index] + weight * drop.strength * fade);
        }
      }
    }
  }
}
