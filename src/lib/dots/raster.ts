import type { ProjectedMesh } from "./projection.ts";
import { smooth } from "./types.ts";

export class LuminanceBuffer {
  readonly light: Float32Array;
  readonly opacity: Float32Array;
  readonly depth: Float32Array;
  private readonly sampleWidth: number;
  private readonly sampleHeight: number;
  private readonly sampleDepth: Float32Array;
  private readonly sampleLight: Float32Array;
  private readonly sampleOpacity: Float32Array;
  readonly cols: number;
  readonly rows: number;
  private readonly taps: number;
  private occupied = false;

  constructor(cols: number, rows: number, taps: number) {
    this.cols = cols;
    this.rows = rows;
    this.taps = taps;
    this.sampleWidth = cols * taps;
    this.sampleHeight = rows * taps;
    const length = this.sampleWidth * this.sampleHeight;
    this.sampleDepth = new Float32Array(length);
    this.sampleLight = new Float32Array(length);
    this.sampleOpacity = new Float32Array(length);
    this.light = new Float32Array(cols * rows);
    this.opacity = new Float32Array(cols * rows);
    this.depth = new Float32Array(cols * rows);
  }

  draw(mesh: ProjectedMesh, triangles: Uint16Array, cullBackFaces = false) {
    if (triangles.length === 0) {
      if (this.occupied) {
        this.light.fill(0);
        this.opacity.fill(0);
        this.depth.fill(0);
      }
      this.occupied = false;
      return;
    }
    this.occupied = true;
    const { x, y, depth, light, clearance } = mesh;
    const { taps, sampleWidth, sampleHeight, sampleDepth, sampleLight, sampleOpacity } = this;
    sampleDepth.fill(0);
    let minX = sampleWidth, minY = sampleHeight, maxX = -1, maxY = -1;

    for (let i = 0; i < triangles.length; i += 3) {
      const a = triangles[i], b = triangles[i + 1], c = triangles[i + 2];
      if (Math.max(clearance[a], clearance[b], clearance[c]) < -0.78) continue;

      const ax = x[a] * taps, ay = y[a] * taps;
      const abx = x[b] * taps - ax, aby = y[b] * taps - ay;
      const acx = x[c] * taps - ax, acy = y[c] * taps - ay;
      const determinant = abx * acy - acx * aby;
      if (Math.abs(determinant) < 1e-6) continue;
      if (cullBackFaces && determinant > 0 && Math.min(clearance[a], clearance[b], clearance[c]) > 0.14) continue;
      const startX = Math.max(0, Math.ceil(ax + Math.min(0, abx, acx) - 0.5));
      const endX = Math.min(sampleWidth - 1, Math.floor(ax + Math.max(0, abx, acx) - 0.5));
      const startY = Math.max(0, Math.ceil(ay + Math.min(0, aby, acy) - 0.5));
      const endY = Math.min(sampleHeight - 1, Math.floor(ay + Math.max(0, aby, acy) - 0.5));
      if (startX > endX || startY > endY) continue;
      minX = Math.min(minX, startX);
      minY = Math.min(minY, startY);
      maxX = Math.max(maxX, endX);
      maxY = Math.max(maxY, endY);

      const dbdx = acy / determinant, dcDx = -aby / determinant;
      const dbdy = -acx / determinant, dcDy = abx / determinant;
      const az = depth[a], bz = depth[b], cz = depth[c];
      for (let row = startY; row <= endY; row++) {
        let cell = row * sampleWidth + startX;
        const dx = startX + 0.5 - ax, dy = row + 0.5 - ay;
        let wb = dx * dbdx + dy * dbdy, wc = dx * dcDx + dy * dcDy;
        for (let column = startX; column <= endX; column++, cell++, wb += dbdx, wc += dcDx) {
          const wa = 1 - wb - wc;
          if (wa < -1e-6 || wb < -1e-6 || wc < -1e-6) continue;
          const aWeight = wa * az, bWeight = wb * bz, cWeight = wc * cz;
          const z = aWeight + bWeight + cWeight;
          if (z <= sampleDepth[cell]) continue;
          const height = (aWeight * clearance[a] + bWeight * clearance[b] + cWeight * clearance[c]) / z;
          if (height < -0.78) continue;
          const above = smooth(-0.07, 0.14, height);
          const below = smooth(-0.78, 0.02, height) * 0.31;
          const opacity = below + (1 - below) * above;
          const atMeniscus = 1 - smooth(0.012, 0.21, Math.abs(height));
          const shaded = (aWeight * light[a] + bWeight * light[b] + cWeight * light[c]) / z;
          sampleDepth[cell] = z;
          sampleLight[cell] = opacity * (
            shaded * (0.48 + 0.52 * above) + 0.11 * atMeniscus
          );
          sampleOpacity[cell] = opacity;
        }
      }
    }
    this.light.fill(0);
    this.opacity.fill(0);
    this.depth.fill(0);
    const weight = 1 / (taps * taps);
    for (let row = Math.floor(minY / taps); row <= Math.floor(maxY / taps); row++) {
      for (let col = Math.floor(minX / taps); col <= Math.floor(maxX / taps); col++) {
        let light = 0, opacity = 0, solid = 0;
        for (let dy = 0; dy < taps; dy++) {
          let sample = (row * taps + dy) * sampleWidth + col * taps;
          for (let dx = 0; dx < taps; dx++, sample++) {
            const z = sampleDepth[sample];
            if (z === 0) continue;
            if (sampleOpacity[sample] > 0.52) solid = Math.max(solid, z);
            light += sampleLight[sample];
            opacity += sampleOpacity[sample];
          }
        }
        const index = row * this.cols + col;
        this.light[index] = weight * light;
        this.opacity[index] = weight * opacity;
        this.depth[index] = solid;
      }
    }
  }
}
