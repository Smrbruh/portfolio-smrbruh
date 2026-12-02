import { Part, type WhaleMesh } from "./geometry.ts";
import { surfaceLight } from "./lighting.ts";
import { waterHeight } from "./water.ts";
import { clamp, type DotsPose, type DotsSettings, type ScenePlacement } from "./types.ts";

export interface Camera {
  ox: number;
  oy: number;
  focal: number;
  distance: number;
  height: number;
  sin: number;
  cos: number;
}

export function createCamera(
  width: number,
  height: number,
  settings: DotsSettings,
  placement: ScenePlacement,
): Camera {
  const elevation = settings.cameraAngle * Math.PI / 180;
  const distance = 13.6;
  const scale = Math.min(width / 9.8, height / 6.7) * settings.zoom;
  return {
    ox: width * placement.positionX,
    oy: height * placement.positionY,
    focal: scale * distance,
    distance,
    height: 0.90,
    sin: Math.sin(elevation),
    cos: Math.cos(elevation),
  };
}

export function project(camera: Camera, x: number, y: number, z: number, result: Float32Array) {
  const relativeY = y - camera.height;
  const depth = camera.distance - (z * camera.cos + relativeY * camera.sin);
  const perspective = camera.focal / depth;
  result[0] = camera.ox + x * perspective;
  result[1] = camera.oy - (relativeY * camera.cos - z * camera.sin) * perspective;
  result[2] = 1 / depth;
}

export interface ProjectedMesh {
  x: Float32Array;
  y: Float32Array;
  depth: Float32Array;
  light: Float32Array;
  clearance: Float32Array;
  skeleton: Float32Array;
}

export function createProjectedMesh(size: number, anchors = 0): ProjectedMesh {
  return {
    x: new Float32Array(size),
    y: new Float32Array(size),
    depth: new Float32Array(size),
    light: new Float32Array(size),
    clearance: new Float32Array(size),
    skeleton: new Float32Array(anchors * 3),
  };
}

export function poseMesh(
  mesh: WhaleMesh,
  out: ProjectedMesh,
  pose: DotsPose,
  camera: Camera,
  phase: number,
  rippleGain: number,
  spacing: number,
) {
  const cp = Math.cos(pose.pitch), sp = Math.sin(pose.pitch);
  const cy = Math.cos(pose.yaw), sy = Math.sin(pose.yaw);
  const cr = Math.cos(pose.roll), sr = Math.sin(pose.roll);
  const { positions, normals, albedo, anchors, anchorIndex, parts } = mesh;
  const { skeleton } = out;
  const focal = camera.focal / spacing;
  for (let i = 0; i < anchors.length; i++) {
    const t = clamp((0.85 - anchors[i]) / 4.28);
    const slope = -t * (2 * pose.flex + 3 * t * pose.kick) / 4.28;
    const invLength = 1 / Math.sqrt(1 + slope * slope);
    skeleton[i * 3] = t * t * (pose.flex + t * pose.kick);
    skeleton[i * 3 + 1] = invLength;
    skeleton[i * 3 + 2] = slope * invLength;
  }
  const nearFin = pose.fins + 0.11 * Math.sin(phase * 3 + 1);
  const farFin = -(pose.fins + 0.11 * Math.sin(phase * 3 - 1));
  const nearCos = Math.cos(nearFin), nearSin = Math.sin(nearFin);
  const farCos = Math.cos(farFin), farSin = Math.sin(farFin);
  const tailCos = Math.cos(0.22 * pose.kick), tailSin = Math.sin(0.22 * pose.kick);
  for (let i = 0; i < parts.length; i++) {
    const offset = i * 3;
    let x = positions[offset], y = positions[offset + 1], z = positions[offset + 2];
    let nx = normals[offset], ny = normals[offset + 1], nz = normals[offset + 2];
    const part = parts[i];
    const bone = anchorIndex[i];
    const anchor = anchors[bone];
    if (part === Part.NearFin || part === Part.FarFin) {
      const near = part === Part.NearFin;
      const cf = near ? nearCos : farCos, sf = near ? nearSin : farSin;
      const rootY = -0.20, rootZ = near ? 0.39 : -0.39;
      const fy = y - rootY, fz = z - rootZ;
      y = rootY + fy * cf - fz * sf;
      z = rootZ + fy * sf + fz * cf;
      const oldNy = ny;
      ny = oldNy * cf - nz * sf;
      nz = oldNy * sf + nz * cf;
    }
    const bend = skeleton[bone * 3];
    let cb = skeleton[bone * 3 + 1], sb = skeleton[bone * 3 + 2];
    if (part === Part.Fluke) {
      const unfeathered = cb;
      cb = unfeathered * tailCos - sb * tailSin;
      sb = sb * tailCos + unfeathered * tailSin;
    }
    const attachedX = x - anchor;
    x = anchor + cb * attachedX - sb * y;
    y = sb * attachedX + cb * y + bend;
    const bentNx = cb * nx - sb * ny;
    ny = sb * nx + cb * ny;
    nx = bentNx;

    const rolledY = cr * y - sr * z;
    const rolledZ = sr * y + cr * z;
    const pitchedX = cp * x - sp * rolledY;
    const worldX = pose.x + cy * pitchedX - sy * rolledZ;
    const worldY = pose.y + sp * x + cp * rolledY;
    const worldZ = pose.z + sy * pitchedX + cy * rolledZ;
    const relativeY = worldY - camera.height;
    const inverseDepth = 1 / (camera.distance - worldZ * camera.cos - relativeY * camera.sin);
    const scale = focal * inverseDepth;

    const rolledNy = cr * ny - sr * nz;
    const rolledNz = sr * ny + cr * nz;
    const pitchedNx = cp * nx - sp * rolledNy;
    const worldNx = cy * pitchedNx - sy * rolledNz;
    const worldNy = sp * nx + cp * rolledNy;
    const worldNz = sy * pitchedNx + cy * rolledNz;
    const facing = worldNz * camera.cos + worldNy * camera.sin;
    out.x[i] = camera.ox / spacing + worldX * scale;
    out.y[i] = camera.oy / spacing - (relativeY * camera.cos - worldZ * camera.sin) * scale;
    out.depth[i] = inverseDepth;
    out.light[i] = surfaceLight(worldNx, worldNy, worldNz, albedo[i], facing) * (facing < 0 ? 0.75 : 1);
    out.clearance[i] = worldY - waterHeight(worldX, worldZ, phase, rippleGain, pose);
  }
}
