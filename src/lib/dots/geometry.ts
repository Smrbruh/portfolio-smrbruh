import { clamp, smooth, TAU } from "./types.ts";

export const Part = { Body: 0, Dorsal: 1, NearFin: 2, FarFin: 3, Fluke: 4 } as const;
type Part = (typeof Part)[keyof typeof Part];

type Point = [x: number, y: number, z: number];
type Surface = (u: number, angle: number) => Point;

export interface WhaleMesh {
  positions: Float32Array;
  normals: Float32Array;
  albedo: Float32Array;
  anchors: Float32Array;
  anchorIndex: Uint8Array;
  parts: Uint8Array;
  triangles: Uint16Array;
}

// x, vertical radius, transverse radius, centre-line height.
const STATIONS = [
  [-3.55, 0.035, 0.058, -0.145],
  [-3.24, 0.093, 0.104, -0.127],
  [-2.85, 0.158, 0.13, -0.106],
  [-2.36, 0.247, 0.192, -0.073],
  [-1.8, 0.391, 0.314, -0.042],
  [-1.21, 0.558, 0.449, -0.004],
  [-0.5, 0.722, 0.594, 0.024],
  [0.24, 0.781, 0.665, 0.048],
  [0.82, 0.746, 0.641, 0.047],
  [1.27, 0.65, 0.579, 0.04],
  [1.65, 0.529, 0.496, 0.027],
  [1.97, 0.401, 0.407, 0.002],
  [2.19, 0.259, 0.293, -0.026],
  [2.32, 0.12, 0.16, -0.041],
  [2.38, 0.004, 0.004, -0.045],
] as const;

function profile(x: number, dimension: 1 | 2 | 3) {
  let i = 0;
  while (i < STATIONS.length - 2 && x > STATIONS[i + 1][0]) i++;
  const a = STATIONS[i];
  const b = STATIONS[i + 1];
  const prev = STATIONS[Math.max(0, i - 1)];
  const next = STATIONS[Math.min(STATIONS.length - 1, i + 2)];
  const dx = b[0] - a[0];
  const t = clamp((x - a[0]) / dx);
  const difference = b[dimension] - a[dimension];
  const m0 = (b[dimension] - prev[dimension]) * dx / (b[0] - prev[0]);
  const m1 = (next[dimension] - a[dimension]) * dx / (next[0] - a[0]);
  return a[dimension] + t * (m0 + t * (3 * difference - 2 * m0 - m1 + t * (m0 + m1 - 2 * difference)));
}

function skin(u: number, angle: number): Point {
  const x = -3.55 + 5.93 * u;
  const side = Math.sin(angle);
  const up = Math.cos(angle);
  const head = smooth(0.92, 2.19, x);
  // The jaw has a flatter underside and a slightly tucked chin.
  const contour = up < 0 ? up * (1 - 0.15 * head * up * up) : up;
  return [
    x,
    profile(x, 3) + contour * profile(x, 1),
    side * profile(x, 2) * (1 - 0.10 * up),
  ];
}

function skinTone(u: number, angle: number) {
  const x = -3.55 + 5.93 * u;
  const sideAngle = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
  const eyeU = (x - 1.09) / 0.51;
  const eyeV = (sideAngle - 1.29 + 0.21 * eyeU + 0.10 * eyeU * eyeU) / 0.35;
  const eyePatch = 1 - smooth(0.80, 1.06, eyeU * eyeU + eyeV * eyeV);
  const flank = Math.exp(-((x + 1.24) ** 2) / 0.51);
  const bellyEdge = 2.17 - 0.62 * flank + 0.13 * smooth(1.27, 2.26, x);
  const belly = smooth(bellyEdge - 0.07, bellyEdge + 0.07, sideAngle) *
    smooth(-3.16, -2.25, x) * (1 - 0.55 * smooth(1.75, 2.34, x));
  const saddle = 0.08 * Math.exp(-((x + 0.97) ** 2) / 0.25 - (sideAngle - 0.49) ** 2 / 0.16);
  const mouthAngle = 1.84 + 0.17 * Math.sin((x - 0.95) * 1.6);
  const mouth = Math.exp(-((sideAngle - mouthAngle) ** 2) / 0.004) *
    smooth(0.94, 1.31, x) * (1 - smooth(2.11, 2.34, x));
  const eye = Math.exp(-((x - 1.66) ** 2) / 0.007 - (sideAngle - 1.35) ** 2 / 0.009);
  return clamp(0.28 + 0.53 * eyePatch + 0.57 * belly + saddle - 0.12 * mouth - 0.18 * eye, 0.1, 0.96);
}

// Each foil is a swept, closed chord section. The overlapped first ring is
// concealed under the body; taper and curvature carry through to the tip.
const dorsal: Surface = (u, theta) => {
  const chord = 0.79 * (1 - u) ** 1.23 + 0.005;
  const thickness = 0.145 * (1 - u) ** 1.18 + 0.003;
  return [
    -0.26 - 0.43 * u - 0.42 * u ** 3 + chord * Math.cos(theta),
    0.45 + 1.30 * u,
    0.045 * u ** 2 + thickness * Math.sin(theta),
  ];
};

function pectoral(side: number): Surface {
  return (u, theta) => {
    const chord = (0.25 + 0.48 * Math.sin(Math.PI * u ** 0.84)) * (1 - u) ** 0.52 + 0.008;
    const thickness = 0.095 * (1 - u) ** 0.65 + 0.003;
    return [
      0.53 - 0.96 * u - 0.64 * u * u + chord * Math.cos(theta),
      -0.2 - 0.35 * u - 0.48 * u * u + thickness * Math.sin(theta),
      side * (0.39 + 0.97 * u),
    ];
  };
}

function fluke(side: number): Surface {
  return (u, theta) => {
    const chord = (0.315 + 0.31 * Math.sin(Math.PI * u)) * (1 - u) ** 0.58 + 0.007;
    const wave = Math.sin(Math.PI * u);
    return [
      -3.35 - 0.42 * u - 0.26 * u ** 3 + 0.14 * wave + chord * Math.cos(theta),
      -0.145 + 0.096 * u ** 2 + (0.065 * (1 - u) + 0.003) * Math.sin(theta),
      side * (0.012 + 1.43 * u),
    ];
  };
}

export function createWhaleMesh(): WhaleMesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const albedo: number[] = [];
  const anchors: number[] = [];
  const anchorIndex: number[] = [];
  const anchorSlots = new Map<number, number>();
  const parts: number[] = [];
  const triangles: number[] = [];

  function loft(surface: Surface, rows: number, sides: number, part: Part, anchor: number, flip: boolean) {
    const start = parts.length;
    for (let row = 0; row <= rows; row++) {
      // Denser longitudinal sampling on the head carries the eye and lip markings.
      const step = row / rows;
      const u = part === Part.Body ? 1 - (1 - step) ** 1.38 : step;
      const boneX = part === Part.Body ? -3.55 + 5.93 * u : anchor;
      let bone = anchorSlots.get(boneX);
      if (bone === undefined) {
        bone = anchors.length;
        anchors.push(boneX);
        anchorSlots.set(boneX, bone);
      }
      for (let column = 0; column < sides; column++) {
        const angle = TAU * column / sides;
        const p = surface(u, angle);
        const a = surface(clamp(u - 0.001), angle);
        const b = surface(clamp(u + 0.001), angle);
        const c = surface(u, angle - 0.001);
        const d = surface(u, angle + 0.001);
        const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2];
        const bx = d[0] - c[0], by = d[1] - c[1], bz = d[2] - c[2];
        const nx = ay * bz - az * by;
        const ny = az * bx - ax * bz;
        const nz = ax * by - ay * bx;
        const length = Math.hypot(nx, ny, nz) * (flip ? -1 : 1);
        positions.push(...p);
        normals.push(nx / length, ny / length, nz / length);
        parts.push(part);
        anchorIndex.push(bone);
        albedo.push(part === Part.Body ? skinTone(u, angle) : 0.29 + 0.06 * Math.cos(angle) ** 2);
        if (row === rows) continue;
        const v = start + row * sides;
        const j = (column + 1) % sides;
        if (flip) triangles.push(v + column, v + j, v + column + sides, v + j, v + j + sides, v + column + sides);
        else triangles.push(v + column, v + column + sides, v + j, v + j, v + column + sides, v + j + sides);
      }
    }
  }

  loft(skin, 60, 48, Part.Body, 0, true);
  loft(dorsal, 20, 16, Part.Dorsal, -0.23, false);
  loft(pectoral(1), 19, 16, Part.NearFin, 0.53, true);
  loft(pectoral(-1), 19, 16, Part.FarFin, 0.53, false);
  loft(fluke(1), 18, 16, Part.Fluke, -3.36, true);
  loft(fluke(-1), 18, 16, Part.Fluke, -3.36, false);
  return {
    positions: Float32Array.from(positions),
    normals: Float32Array.from(normals),
    albedo: Float32Array.from(albedo),
    anchors: Float32Array.from(anchors),
    anchorIndex: Uint8Array.from(anchorIndex),
    parts: Uint8Array.from(parts),
    triangles: Uint16Array.from(triangles),
  };
}
