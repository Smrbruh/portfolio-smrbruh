import assert from "node:assert/strict";
import test from "node:test";
import { advanceTime, createPose, loopTime, poseAt } from "../src/lib/dots/animation.ts";
import { createSpray, dropHeight } from "../src/lib/dots/particles.ts";
import { DURATION, TAU } from "../src/lib/dots/types.ts";
import { waterHeight } from "../src/lib/dots/water.ts";

test("the authored motion joins with matching values and velocity", () => {
  const delta = 1e-4;
  const at = (time: number) => Object.values(poseAt(time, createPose()));
  const start = at(0);
  const end = at(DURATION);
  assert.deepEqual(end, start);
  const before = at(DURATION - delta);
  const after = at(delta);
  for (let i = 0; i < start.length; i++) {
    assert.ok(Math.abs((start[i] - before[i]) / delta - (after[i] - start[i]) / delta) < 0.002);
  }
  assert.equal(loopTime(-1), DURATION - 1);
  assert.ok(Math.abs(advanceTime(DURATION - 0.01, 16, 2) - 0.022) < 1e-8);
});

test("the orca pitches through ascent and descent, then clears the visible water", () => {
  const approach = poseAt(3.6, createPose());
  const apex = poseAt(6.35, createPose());
  const dive = poseAt(8.8, createPose());
  assert.ok(approach.pitch > 0.6 && approach.y < 0);
  assert.ok(apex.y > 1.65 && Math.abs(apex.pitch) < 0.3);
  assert.ok(dive.pitch < -0.7 && dive.y < 0);
  assert.ok(poseAt(12, createPose()).y < -4.5);
});

test("waves are periodic and the bow displacement is local", () => {
  const pose = poseAt(4.5, createPose());
  const distant = { ...pose, y: -9 };
  const local = (phase: number) => waterHeight(pose.x, pose.z, phase, 1, pose);
  assert.ok(Math.abs(local(0) - local(TAU)) < 1e-9);
  assert.ok(local(0) - waterHeight(pose.x, pose.z, 0, 1, distant) > 0.05);
  assert.equal(waterHeight(13, 8, 1.2, 1, pose), waterHeight(13, 8, 1.2, 1, distant));
});

test("spray repeats deterministically and returns to the surface before the seam", () => {
  const drops = createSpray();
  assert.deepEqual(drops, createSpray());
  for (const drop of drops) {
    const apex = drop.vy / 4.8;
    assert.ok(dropHeight(drop, apex) > dropHeight(drop, 0));
    assert.ok(dropHeight(drop, drop.lifetime) < 0);
    assert.ok(drop.time + drop.lifetime < DURATION);
    assert.ok(drop.rank >= 0 && drop.rank < 1);
  }
});
