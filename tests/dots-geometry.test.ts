import assert from "node:assert/strict";
import test from "node:test";
import { createPose, poseAt } from "../src/lib/dots/animation.ts";
import { createWhaleMesh, Part } from "../src/lib/dots/geometry.ts";
import { createCamera, createProjectedMesh, poseMesh } from "../src/lib/dots/projection.ts";
import { DEFAULT_SETTINGS } from "../src/lib/dots/types.ts";

test("the orca loft has normalized normals, valid indices and closed angular seams", () => {
  const { positions, normals, albedo, anchors, anchorIndex, parts, triangles } = createWhaleMesh();
  assert.equal(positions.length, parts.length * 3);
  assert.equal(albedo.length, parts.length);
  assert.equal(anchorIndex.length, parts.length);
  assert.ok(anchorIndex.every((index) => index < anchors.length));
  assert.equal(triangles.length % 3, 0);
  assert.ok(triangles.every((index) => index < parts.length));
  assert.ok(Array.from({ length: parts.length }, (_, i) => {
    const n = Math.hypot(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
    return Math.abs(n - 1) < 1e-6;
  }).every(Boolean));
  assert.ok(positions.every(Number.isFinite));
  assert.deepEqual(Array.from(triangles.slice(47 * 6, 48 * 6)), [47, 0, 95, 0, 48, 95]);
  assert.ok(normals[30 * 48 * 3 + 1] > 0.9);
  assert.ok(normals[(30 * 48 + 24) * 3 + 1] < -0.9);
});

test("the mesh includes the characteristic silhouette and flank markings", () => {
  const { positions, parts, albedo } = createWhaleMesh();
  const values = (part: number, coordinate: number) =>
    Array.from(parts).flatMap((p, i) => p === part ? [positions[3 * i + coordinate]] : []);
  const flukes = values(Part.Fluke, 2);
  assert.ok(Math.min(...flukes) < -1.4 && Math.max(...flukes) > 1.4);
  assert.ok(Math.max(...values(Part.Dorsal, 1)) > 1.7);
  assert.ok(Math.max(...values(Part.NearFin, 2)) > 1.3);
  assert.ok(Math.min(...values(Part.FarFin, 2)) < -1.3);
  assert.ok(Math.min(...values(Part.Body, 0)) < -3.5 && Math.max(...values(Part.Body, 0)) > 2.37);
  assert.ok(albedo.some((value) => value > 0.79));
  assert.ok(albedo.some((value) => value < 0.25));
});

test("the fins and tail articulate without translating the entire mesh", () => {
  const mesh = createWhaleMesh();
  const camera = createCamera(1100, 720, DEFAULT_SETTINGS, { intensity: 1, positionX: 0.5, positionY: 0.49 });
  const original = poseAt(6.35, createPose());
  const a = createProjectedMesh(mesh.parts.length, mesh.anchors.length);
  const b = createProjectedMesh(mesh.parts.length, mesh.anchors.length);
  poseMesh(mesh, a, original, camera, 1.2, 1, 3);
  poseMesh(mesh, b, { ...original, fins: original.fins + 0.45, kick: original.kick + 0.5 }, camera, 1.2, 1, 3);
  const nose = mesh.parts.findLastIndex((part) => part === Part.Body);
  assert.equal(a.x[nose], b.x[nose]);
  assert.equal(a.y[nose], b.y[nose]);
  for (const part of [Part.NearFin, Part.Fluke]) {
    const tip = mesh.parts.findLastIndex((tag) => tag === part);
    assert.ok(Math.abs(a.y[tip] - b.y[tip]) > 2);
  }
});
