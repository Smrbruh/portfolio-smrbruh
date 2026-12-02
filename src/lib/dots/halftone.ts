import { clamp, smooth } from "./types.ts";

const SUBPIXELS = 4;
const TONES = 96;
const littleEndian = new Uint8Array(Uint32Array.of(1).buffer)[0] === 1;
const alphaOf = littleEndian
  ? (pixel: number) => pixel >>> 24
  : (pixel: number) => pixel & 0xff;
const pack = littleEndian
  ? (alpha: number, silver: number) => (alpha << 24) | (silver << 16) | (silver << 8) | silver
  : (alpha: number, silver: number) => (silver << 24) | (silver << 16) | (silver << 8) | alpha;

interface Stamp {
  offsets: Int32Array;
  pixels: Uint32Array;
}

interface DotAxis {
  centers: Int32Array;
  phases: Uint8Array;
}

function axis(count: number, spacing: number): DotAxis {
  const centers = new Int32Array(count);
  const phases = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const quantized = Math.round(((i + 0.5) * spacing - 0.5) * SUBPIXELS);
    const center = Math.floor(quantized / SUBPIXELS);
    centers[i] = center;
    phases[i] = quantized - center * SUBPIXELS;
  }
  return { centers, phases };
}

export class HalftonePainter {
  private readonly x: DotAxis;
  private readonly y: DotAxis;
  private readonly pixels: Uint32Array;
  private readonly stamps: Stamp[] = [];
  private readonly spacing: number;
  private readonly width: number;
  private readonly height: number;
  private knob = -1;
  private extent = 0;

  constructor(image: ImageData, cssWidth: number, cssHeight: number, spacing: number, cols: number, rows: number) {
    this.width = image.width;
    this.height = image.height;
    this.spacing = spacing * this.width / cssWidth;
    this.x = axis(cols, this.spacing);
    this.y = axis(rows, spacing * this.height / cssHeight);
    this.pixels = new Uint32Array(image.data.buffer);
  }

  private buildAtlas(knob: number) {
    this.knob = knob;
    const radius = clamp(0.21 + 0.14 * knob, 0.15, 0.48) * this.spacing;
    this.extent = Math.ceil(radius * 1.04 + 1.51);
    const width = this.width;
    this.stamps.length = 0;
    for (let py = 0; py < SUBPIXELS; py++) {
      for (let px = 0; px < SUBPIXELS; px++) {
        const cx = px / SUBPIXELS, cy = py / SUBPIXELS;
        for (let value = 0; value < TONES; value++) {
          const tone = value / (TONES - 1);
          const size = Math.sqrt(tone);
          const alpha = 255 * smooth(0.016, 0.055, tone) * clamp(size * 1.24 + tone * 0.21);
          const limit = radius * (0.21 + 0.83 * size) + 0.51;
          const silver = Math.round(163 + 81 * size);
          const offsets: number[] = [], pixels: number[] = [];
          for (let y = Math.ceil(cy - limit); y <= Math.floor(cy + limit); y++) {
            for (let x = Math.ceil(cx - limit); x <= Math.floor(cx + limit); x++) {
              const dx = x - cx, dy = y - cy;
              const coverage = Math.round(alpha * clamp(limit - Math.sqrt(dx * dx + dy * dy)));
              if (!coverage) continue;
              offsets.push(y * width + x);
              pixels.push(pack(coverage, silver));
            }
          }
          this.stamps.push({ offsets: Int32Array.from(offsets), pixels: Uint32Array.from(pixels) });
        }
      }
    }
  }

  paint(
    light: Float32Array,
    opacity: Float32Array,
    grain: Float32Array,
    water: Float32Array,
    spray: Float32Array,
    brightness: number,
    contrast: number,
    radius: number,
  ) {
    if (this.knob !== radius) this.buildAtlas(radius);
    const { pixels, stamps, extent, width, height, x, y } = this;
    const cols = x.centers.length;
    pixels.fill(0);
    for (let row = 0; row < y.centers.length; row++) {
      const cy = y.centers[row];
      if (cy < -extent || cy >= height + extent) continue;
      const rowOffset = cy * width;
      const rowPhase = y.phases[row] * SUBPIXELS;
      const verticalClip = cy < extent || cy >= height - extent;
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;
        const body = light[i] * (0.87 + 0.23 * grain[i]);
        const surface = water[i] * (1 - opacity[i] * 0.95);
        const combined = (body + surface + spray[i]) * brightness;
        if (combined < 0.017) continue;
        const tone = clamp(combined * (1 + contrast * (combined - 0.24) * 0.55));
        const level = Math.round(tone * (TONES - 1));
        const stamp = stamps[(rowPhase + x.phases[col]) * TONES + level];
        const cx = x.centers[col];
        const center = rowOffset + cx;
        const clip = verticalClip || cx < extent || cx >= width - extent;
        for (let p = 0; p < stamp.pixels.length; p++) {
          const offset = stamp.offsets[p];
          const index = center + offset;
          if (clip) {
            const dy = Math.round(offset / width);
            const realX = cx + offset - dy * width;
            if (realX < 0 || realX >= width || cy + dy < 0 || cy + dy >= height) continue;
          }
          const pixel = stamp.pixels[p];
          if (alphaOf(pixel) > alphaOf(pixels[index])) pixels[index] = pixel;
        }
      }
    }
  }
}
