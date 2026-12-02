import test from "node:test";
import assert from "node:assert/strict";
import { refractedAngle, rimShift, capsuleVector, encodeShift } from "../src/lib/optics/refraction.ts";
test("normal incidence does not bend", () => assert.equal(refractedAngle(0), 0));
test("air to glass bends toward normal", () => assert.ok(refractedAngle(Math.PI / 4) < Math.PI / 4));
test("flat interior has no displacement", () => assert.equal(rimShift(14, 14), 0));
test("capsule displacement is symmetric", () => { const a = capsuleVector(50, 2, 200, 50), b = capsuleVector(50, 48, 200, 50); assert.ok(Math.abs(a.y + b.y) < 1e-9); assert.ok(a.y > 0); });
test("SVG channel encoding is bounded", () => { assert.equal(encodeShift(0), 128); assert.equal(encodeShift(-18), 0); assert.equal(encodeShift(18), 255); });