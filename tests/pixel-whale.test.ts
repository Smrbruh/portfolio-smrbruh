import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ATLAS, WHALE_ARTWORK, atlasFrame, nextTime } from "../src/components/pixel-whale/artwork.ts";

test("PixelWhale keeps the upstream atlas geometry and timing", () => {
  assert.deepEqual(ATLAS, { width: 192, height: 108, columns: 12, frames: 137 });
  assert.equal(WHALE_ARTWORK.durationMs, 5700);
  assert.equal(WHALE_ARTWORK.frameRate, 24);
  assert.deepEqual(atlasFrame(0), { index: 0, fade: 0 });
  assert.deepEqual(atlasFrame(0.35), { index: 47, fade: 1 });
  assert.equal(atlasFrame(0.97).index, 132);
  assert.ok(Math.abs(atlasFrame(0.97).fade - 0.3) < 1e-6);
  assert.deepEqual(atlasFrame(1), { index: 136, fade: 0 });
});

test("the playback clock supports a finite click and a repeating idle gap", () => {
  assert.equal(nextTime(5600, 220, 5700, 1000, false), 5700);
  assert.equal(nextTime(5600, 220, 5700, 1000, true), 5820);
  assert.equal(nextTime(6550, 250, 5700, 1000, true), 100);
  assert.equal(nextTime(5600, 200, 5700, 0, true), 100);
});

test("the vendored atlas and upstream copyright are distributed locally", () => {
  const base = new URL("../public/third-party/deepseek-harness/", import.meta.url);
  const image = readFileSync(new URL("breach-atlas.webp", base));
  assert.equal(image.length, 189208);
  assert.equal(image.toString("ascii", 8, 12), "WEBP");
  const license = readFileSync(new URL("LICENSE.txt", base), "utf8");
  assert.match(license, /Copyright \(c\) 2026 DeepSeek/);
  assert.match(license, /MIT License/);
  assert.equal(createHash("sha256").update(image).digest("hex"), "6ab7c778b7085b0248525bd5640933eee2891c836ba33129a1bd6bbae80eaf63");
});
