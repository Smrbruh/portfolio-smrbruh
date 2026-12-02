import assert from "node:assert/strict";
import test from "node:test";
import { advanceLens, createLens, lensShape, nearestSlot, releaseTarget, spring, step } from "../src/lib/optics/spring.ts";
import { dockRoute } from "../src/lib/optics/route.ts";
import { glassDefaults } from "../src/components/glass/settings.ts";
import { textureFor, texturePixels } from "../src/lib/optics/maps.ts";

const start = { key: "home", left: 12, right: 100 };
const end = { key: "research", left: 234, right: 374 };

test("underdamped spring overshoots and comes to exact rest with irregular steps", () => {
  const value = spring(0);
  let max = 0;
  for (let i = 0; i < 180; i++) {
    step(value, 240, i % 3 ? 1 / 60 : 1 / 29, glassDefaults.stiffness, glassDefaults.damping);
    max = Math.max(max, value.value);
  }
  assert.ok(max > 242 && max < 295);
  assert.deepEqual(value, { value: 240, velocity: 0 });
});

test("interrupted motion retains momentum before turning and settles to the new slot width", () => {
  const lens = createLens(start);
  for (let i = 0; i < 5; i++) advanceLens(lens, end, 1 / 60, glassDefaults.stiffness, glassDefaults.damping, 0.61, false);
  const x = lens.left.value;
  const speed = lens.left.velocity;
  advanceLens(lens, start, 0.001, glassDefaults.stiffness, glassDefaults.damping, 0.61, false);
  assert.ok(lens.left.value > x);
  assert.ok(lens.left.velocity < speed && lens.left.velocity > 0);
  let moving = true;
  for (let i = 0; i < 150; i++) moving = advanceLens(lens, start, 1 / 60, glassDefaults.stiffness, glassDefaults.damping, .61, false);
  assert.equal(moving, false);
  assert.equal(lens.width.value, 88);
});

test("stretch gives the faster leading edge a wider lens and approximately conserves area", () => {
  const lens = createLens(start);
  advanceLens(lens, { key: "w", left: 220, right: 308 }, 0.045, glassDefaults.stiffness, glassDefaults.damping, .61, false);
  const shape = lensShape(lens, glassDefaults.stretch, 0, 580);
  assert.ok(lens.right.value - lens.left.value > 88);
  assert.ok(shape.width > 98 && shape.heightRatio < 1);
  assert.ok(Math.abs(shape.width * shape.heightRatio - lens.width.value) < 0.1);
});

test("a cancelled or sub-threshold drag restores the committed item", () => {
  const preview = nearestSlot([start, end], 305)?.key;
  assert.equal(preview, "research");
  assert.equal(releaseTarget("home", preview, true, false), "research");
  assert.equal(releaseTarget("home", preview, true, true), "home");
  assert.equal(releaseTarget("home", preview, false, false), "home");
});

test("reduced motion snaps position and width and zeroes all velocities", () => {
  const lens = createLens(start);
  advanceLens(lens, end, 0.05, glassDefaults.stiffness, glassDefaults.damping, .61, false);
  assert.equal(advanceLens(lens, end, .001, glassDefaults.stiffness, glassDefaults.damping, .61, true), false);
  assert.deepEqual(lens, createLens(end));
});

test("localized case studies, Index destinations and isolated labs resolve consistently", () => {
  assert.deepEqual(dockRoute("/kk/work/qorgau-ai"), { locale: "kk", path: "/work/qorgau-ai", active: "work", visible: true });
  assert.deepEqual(dockRoute("/ru"), { locale: "ru", path: "/", active: "home", visible: true });
  assert.equal(dockRoute("/resources").active, "index");
  assert.equal(dockRoute("/lab").visible, true);
  assert.equal(dockRoute("/lab/glass").visible, false);
  assert.equal(dockRoute("/lab/pixel-whale").visible, false);
});

test("quantized optical textures cap raster density and preserve CSS geometry", () => {
  const a = textureFor(590, 68, 3, 21, 4);
  const b = textureFor(591, 69, 3, 21.05, 4.01);
  assert.deepEqual(a, b);
  assert.equal(a.ratio, 1.5);
  assert.equal(a.height, 68);
  const large = texturePixels(textureFor(680, 430, 3, 21, 4));
  assert.ok(large.width * large.height < 211_000);
});
