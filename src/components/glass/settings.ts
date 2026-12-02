import type { GlassLook } from "./GlassSurface";

export type GlassSettings = GlassLook & {
  stiffness: number;
  damping: number;
  stretch: number;
  trail: number;
  metaball: number;
  width: number;
  height: number;
};

// Shared by the playground and the production dock.
export const glassDefaults: GlassSettings = {
  thickness: 30,
  refraction: 1.14,
  curvature: 2.4,
  specular: 0.78,
  blur: 0.30,
  stiffness: 272,
  damping: 17,
  stretch: 0.76,
  trail: 0.61,
  metaball: 0.39,
  width: 680,
  height: 82,
};
