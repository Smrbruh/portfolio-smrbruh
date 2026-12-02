import { createPose, loopTime, poseAt } from "./animation.ts";
import { createWhaleMesh, type WhaleMesh } from "./geometry.ts";
import { HalftonePainter } from "./halftone.ts";
import { hashUnit, SprayField } from "./particles.ts";
import { createCamera, createProjectedMesh, poseMesh, type Camera } from "./projection.ts";
import { backingSize, QUALITY, type Tier } from "./quality.ts";
import { LuminanceBuffer } from "./raster.ts";
import { DURATION, TAU, type DotsSettings, type ScenePlacement } from "./types.ts";
import { WaterField } from "./water.ts";

const NO_TRIANGLES = new Uint16Array(0);
let whaleMesh: WhaleMesh | undefined;

interface View {
  width: number;
  height: number;
  dpr: number;
  tier: Tier;
  spacing: number;
  angle: number;
  zoom: number;
  x: number;
  y: number;
}

export class DotsRenderer {
  private readonly mesh = whaleMesh ??= createWhaleMesh();
  private readonly projected = createProjectedMesh(this.mesh.parts.length, this.mesh.anchors.length);
  private readonly spray = new SprayField();
  private readonly pose = createPose();
  private view?: View;
  private camera!: Camera;
  private buffer!: LuminanceBuffer;
  private water!: WaterField;
  private waterLight!: Float32Array;
  private sprayLight!: Float32Array;
  private grain!: Float32Array;
  private image!: ImageData;
  private painter!: HalftonePainter;
  private spacing = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly context: CanvasRenderingContext2D) {}

  layout(width: number, height: number, dpr: number, tier: Tier, settings: DotsSettings, placement: ScenePlacement) {
    const previous = this.view;
    if (previous && previous.width === width && previous.height === height && previous.dpr === dpr &&
      previous.tier === tier && previous.spacing === settings.spacing && previous.angle === settings.cameraAngle &&
      previous.zoom === settings.zoom && previous.x === placement.positionX && previous.y === placement.positionY) return;

    this.view = {
      width, height, dpr, tier, spacing: settings.spacing, angle: settings.cameraAngle, zoom: settings.zoom,
      x: placement.positionX, y: placement.positionY,
    };
    const quality = QUALITY[tier];
    const size = backingSize(width, height, dpr, tier);
    const spacing = Math.max(settings.spacing * quality.spacing, Math.sqrt(width * height / 210_000));
    const cols = Math.ceil(width / spacing), rows = Math.ceil(height / spacing);
    const gridChanged = !previous || width !== previous.width || height !== previous.height ||
      spacing !== this.spacing || size.width !== this.canvas.width || size.height !== this.canvas.height;
    this.spacing = spacing;
    this.camera = createCamera(width, height, settings, placement);
    this.water = new WaterField(this.camera, cols, rows, spacing);

    if (!previous || this.buffer.cols !== cols || this.buffer.rows !== rows ||
      QUALITY[previous.tier].rowTaps !== quality.rowTaps) {
      this.buffer = new LuminanceBuffer(cols, rows, quality.rowTaps);
      this.waterLight = new Float32Array(cols * rows);
      this.sprayLight = new Float32Array(cols * rows);
      this.grain = new Float32Array(cols * rows);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) this.grain[row * cols + col] = hashUnit(row * 3079 + col);
      }
    }
    if (!previous || size.width !== this.canvas.width || size.height !== this.canvas.height) {
      this.canvas.width = size.width;
      this.canvas.height = size.height;
      this.image = this.context.createImageData(size.width, size.height);
    }
    if (gridChanged) this.painter = new HalftonePainter(this.image, width, height, spacing, cols, rows);
  }

  render(seconds: number, settings: DotsSettings, intensity: number) {
    if (!this.view) return;
    const time = loopTime(seconds);
    const phase = time / DURATION * TAU;
    const pose = poseAt(time, this.pose);
    const { buffer, spacing, camera, grain, waterLight, sprayLight } = this;
    const { cols, rows } = buffer;

    const canSurface = pose.y + 4.1 * Math.abs(Math.sin(pose.pitch)) + 1.82 > -0.78;
    if (canSurface) poseMesh(this.mesh, this.projected, pose, camera, phase, settings.ripples, spacing);
    buffer.draw(this.projected, canSurface ? this.mesh.triangles : NO_TRIANGLES, true);
    waterLight.fill(0);
    sprayLight.fill(0);
    this.water.shade(waterLight, grain, cols, time, phase, settings.ripples, pose);
    this.spray.shade(sprayLight, buffer.depth, cols, rows, spacing, camera, time, phase,
      settings.density, settings.ripples, pose);
    this.painter.paint(buffer.light, buffer.opacity, grain, waterLight, sprayLight,
      settings.brightness * intensity, settings.contrast, settings.radius);
    this.context.putImageData(this.image, 0, 0);
  }
}
