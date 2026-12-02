import assert from "node:assert/strict";
import test from "node:test";
import { HalftonePainter } from "../src/lib/dots/halftone.ts";
import { FrameLoop } from "../src/lib/dots/playback.ts";
import { createCamera, createProjectedMesh, project } from "../src/lib/dots/projection.ts";
import { AdaptiveQuality, backingSize } from "../src/lib/dots/quality.ts";
import { LuminanceBuffer } from "../src/lib/dots/raster.ts";
import { DEFAULT_SETTINGS } from "../src/lib/dots/types.ts";
import { waterZAt } from "../src/lib/dots/water.ts";

test("the nearest lit surface wins independent of triangle submission order", () => {
  const projected = createProjectedMesh(6);
  projected.x.set([0, 4, 0, 0, 4, 0]);
  projected.y.set([0, 0, 4, 0, 0, 4]);
  projected.depth.set([0.1, 0.1, 0.1, 0.2, 0.2, 0.2]);
  projected.light.set([0.8, 0.8, 0.8, 0.4, 0.4, 0.4]);
  projected.clearance.fill(0.5);
  const buffer = new LuminanceBuffer(4, 4, 2);
  buffer.draw(projected, Uint16Array.of(0, 1, 2, 3, 4, 5));
  const first = Array.from(buffer.light);
  assert.ok(Math.abs(first[0] - 0.4) < 1e-6);
  assert.equal(first[15], 0);
  assert.ok(first[3] < first[0] && first[3] > 0);
  buffer.draw(projected, Uint16Array.of(3, 4, 5, 0, 1, 2));
  assert.deepEqual(Array.from(buffer.light), first);
  projected.clearance.fill(-1, 3);
  buffer.draw(projected, Uint16Array.of(0, 1, 2, 3, 4, 5));
  assert.ok(Math.abs(buffer.light[0] - 0.8) < 1e-6);
  buffer.draw(projected, new Uint16Array());
  assert.ok(buffer.light.every((value) => value === 0));
});

test("water coordinates in the projected lattice are stable and invert the same camera", () => {
  const camera = createCamera(1280, 800, DEFAULT_SETTINGS, { intensity: 1, positionX: 0.5, positionY: 0.49 });
  const sample = new Float32Array(3);
  for (const z of [-10, -5, 0, 3]) {
    project(camera, 1.7, 0, z, sample);
    assert.ok(Math.abs(waterZAt(camera, sample[1]) - z) < 0.0001);
  }
});

test("halftone stamps keep the same lattice position as lighting changes", () => {
  const data = new Uint8ClampedArray(9 * 9 * 4);
  const image = { data, width: 9, height: 9 } as ImageData;
  const painter = new HalftonePainter(image, 9, 9, 3, 3, 3);
  const light = new Float32Array(9);
  const empty = new Float32Array(9);
  light[4] = 0.8;
  const pixel = (x: number, y: number) => data[(y * 9 + x) * 4 + 3];
  painter.paint(light, empty, empty, empty, empty, 1, 1, 1);
  const original = data.slice();
  assert.ok(pixel(4, 4) > 150);
  assert.equal(pixel(1, 1), 0);
  assert.equal(pixel(3, 4), pixel(5, 4));
  painter.paint(light, empty, empty, empty, empty, 0.4, 1, 1);
  assert.ok(pixel(4, 4) < original[(4 * 9 + 4) * 4 + 3]);
  assert.equal(pixel(1, 1), 0);
  painter.paint(light, empty, empty, empty, empty, 1, 1, 1);
  assert.deepEqual(data, original);
});

test("adaptive tiers respect backing-pixel budgets and use sustained timing data", () => {
  const high = backingSize(3840, 2160, 3, "high");
  const low = backingSize(3840, 2160, 3, "low");
  assert.ok(low.width * low.height <= 760_000);
  assert.ok(high.width * high.height <= 2_200_000 && high.width > low.width);
  assert.equal(backingSize(100, 100, 3, "high").width, 150);
  const adaptive = new AdaptiveQuality();
  adaptive.record(40, 40, 40);
  assert.equal(adaptive.tier, "balanced");
  for (let t = 80; t <= 1240; t += 40) adaptive.record(22, 40, t);
  assert.equal(adaptive.tier, "low");
  for (let t = 1273; t <= 13000; t += 33) adaptive.record(5, 33, t);
  assert.equal(adaptive.tier, "balanced");
});

test("the frame loop pauses out of view and disposes its pending work", () => {
  const queue = new Map<number, FrameRequestCallback>();
  const times: number[] = [];
  let sequence = 0;
  const frame = (timestamp: number) => {
    for (const [id, callback] of Array.from(queue)) {
      queue.delete(id);
      callback(timestamp);
    }
  };
  const loop = new FrameLoop({
    request: (callback) => { queue.set(++sequence, callback); return sequence; },
    cancel: (id) => { queue.delete(id); },
  }, (time) => times.push(time), 3);
  loop.setState(true, true);
  frame(0);
  frame(16);
  assert.ok(times[1] > 3);
  assert.equal(queue.size, 1);
  loop.setState(false, true);
  assert.equal(queue.size, 0);
  frame(2000);
  loop.setState(true, true);
  frame(2100);
  assert.equal(times[1], times[2]);
  loop.setState(true, false);
  assert.equal(queue.size, 0);
  loop.seek(6);
  frame(2200);
  assert.equal(times.at(-1), 6);
  assert.equal(queue.size, 0);
  loop.setState(true, true);
  loop.dispose();
  loop.invalidate();
  frame(9000);
  assert.equal(queue.size, 0);
  assert.equal(times.length, 4);
});
