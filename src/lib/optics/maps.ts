import { capsuleVector, encodeShift } from "./refraction.ts";

export type OpticalMaps = { field: string; light: string };
export type Texture = { width: number; height: number; ratio: number; radius: number; thickness: number; curvature: number };
export const opticalScale = 36;

export function textureFor(width: number, height: number, dpr: number, thickness: number, curvature: number, radius?: number): Texture {
  const w = Math.max(4, Math.round(width / 4) * 4), h = Math.max(4, Math.round(height / 4) * 4);
  const ratio = Math.min(1.5, Math.max(1, Math.round(dpr * 2) / 2), Math.sqrt(210_000 / (w * h)));
  return {
    width: w, height: h, ratio,
    radius: radius === undefined ? Math.min(w, h) / 2 : radius,
    thickness: Math.round(thickness * 2) / 2,
    curvature: Math.round(curvature * 10) / 10,
  };
}

export function texturePixels(texture: Texture) {
  return { width: Math.ceil(texture.width * texture.ratio), height: Math.ceil(texture.height * texture.ratio) };
}

export function fillOpticalImages(texture: Texture, field: ImageData, light: ImageData) {
  const sx = texture.width / field.width, sy = texture.height / field.height;
  for (let y = 0; y < field.height; y++) {
    for (let x = 0; x < field.width; x++) {
      const v = capsuleVector((x + 0.5) * sx, (y + 0.5) * sy, texture.width, texture.height, texture);
      const i = (y * field.width + x) * 4;
      field.data[i] = encodeShift(v.x, opticalScale);
      field.data[i + 1] = encodeShift(v.y, opticalScale);
      field.data[i + 2] = 128;
      field.data[i + 3] = 255;
      const facing = Math.max(0, -v.nx * 0.43 - v.ny * 0.90);
      const reflected = Math.max(0, v.nx * 0.55 + v.ny * 0.83);
      const edge = v.distance >= 0 ? v.distance : Infinity;
      light.data[i] = light.data[i + 1] = light.data[i + 2] = 255;
      light.data[i + 3] = Math.min(255, Math.round(
        (25 + 105 * facing + 43 * reflected) * Math.exp(-edge / 1.45) +
        37 * reflected * Math.exp(-((edge - 3.6) ** 2) / 2.1)
      ));
    }
  }
}
