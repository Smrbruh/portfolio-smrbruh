import type { Quality } from "./types.ts";

export type Tier = Exclude<Quality, "auto">;

export const QUALITY = {
  high: { rowTaps: 2, maxDpr: 1.5, maxPixels: 2_200_000, spacing: 1, interval: 0 },
  balanced: { rowTaps: 2, maxDpr: 1, maxPixels: 1_210_000, spacing: 1.14, interval: 0 },
  low: { rowTaps: 1, maxDpr: 0.9, maxPixels: 760_000, spacing: 1.35, interval: 1000 / 30 },
} as const;

export function backingSize(width: number, height: number, dpr: number, tier: Tier) {
  const budget = QUALITY[tier];
  const scale = Math.min(dpr, budget.maxDpr, Math.sqrt(budget.maxPixels / (width * height)));
  return {
    width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)),
  };
}

export class AdaptiveQuality {
  tier: Tier = "balanced";
  private elapsed = 0;
  private samples = 0;
  private work = 0;
  private cadence = 0;
  private stableWindows = 0;
  private cooldownUntil = 0;

  reset() {
    this.elapsed = this.samples = this.work = this.cadence = this.stableWindows = 0;
  }

  record(renderMs: number, intervalMs: number, timestamp: number) {
    this.elapsed += intervalMs;
    this.samples++;
    this.work += renderMs;
    this.cadence += intervalMs;
    if (this.elapsed < 1200) return false;
    const mean = this.work / this.samples;
    const interval = this.cadence / this.samples;
    const previous = this.tier;
    if (timestamp >= this.cooldownUntil) {
      if (this.tier === "high" && (mean > 10.5 || interval > 21)) this.tier = "balanced";
      else if (this.tier === "balanced" && (mean > 14 || interval > 24)) this.tier = "low";
      else if ((this.tier === "low" && mean < 7.5) ||
        (this.tier === "balanced" && mean < 5.4 && interval < 18.4)) {
        if (++this.stableWindows >= 4) this.tier = this.tier === "low" ? "balanced" : "high";
      } else this.stableWindows = 0;
    }
    this.elapsed = this.samples = this.work = this.cadence = 0;
    if (previous === this.tier) return false;
    this.cooldownUntil = timestamp + (this.tier === "low" || previous === "high" ? 6000 : 3600);
    this.stableWindows = 0;
    return true;
  }
}
