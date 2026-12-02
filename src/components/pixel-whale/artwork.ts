/**
 * Adapted from DeepSeek Harness PixelWhale, revision 841f76d3c51966375ebed9b25512ebce4ac02079.
 * Copyright (c) 2026 DeepSeek. MIT. See THIRD_PARTY_NOTICES.md.
 */

export const ATLAS = { width: 192, height: 108, columns: 12, frames: 137 } as const;

export const WHALE_ARTWORK = {
  activeOpacity: 0.65,
  frameRate: 24,
  durationMs: 5700,
} as const;

export const ATLAS_URL = "/third-party/deepseek-harness/breach-atlas.webp";

export function atlasFrame(progress: number) {
  const index = Math.max(0, Math.min(ATLAS.frames - 1, Math.floor(progress * ATLAS.frames)));
  const fade = Math.max(0, Math.min(1, progress * 15, (1 - progress) * 10));
  return { index, fade };
}

export function nextTime(time: number, delta: number, duration: number, delay: number, repeat: boolean) {
  const advanced = time + Math.max(0, delta);
  return repeat ? advanced % (duration + delay) : Math.min(duration, advanced);
}
