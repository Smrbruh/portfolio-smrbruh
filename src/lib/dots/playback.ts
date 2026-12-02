import { advanceTime, loopTime } from "./animation.ts";

interface AnimationClock {
  request(callback: FrameRequestCallback): number;
  cancel(handle: number): void;
}

export class FrameLoop {
  private handle?: number;
  private previous?: number;
  private lastPaint?: number;
  private budget = 0;
  private dirty = true;
  private running = false;
  private visible = false;
  private disposed = false;
  time: number;
  speed = 1;
  interval = 0;

  private readonly clock: AnimationClock;
  private readonly paint: (time: number, timestamp: number, cadence: number) => void;

  constructor(clock: AnimationClock, paint: FrameLoop["paint"], start: number) {
    this.clock = clock;
    this.paint = paint;
    this.time = loopTime(start);
  }

  setState(visible: boolean, running: boolean) {
    if (this.visible !== visible || this.running !== running) {
      this.previous = this.lastPaint = undefined;
      this.budget = 0;
      this.visible = visible;
      this.running = running;
    }
    this.schedule();
  }

  seek(time: number) {
    this.time = loopTime(time);
    this.previous = undefined;
    this.invalidate();
  }

  invalidate() {
    this.dirty = true;
    this.schedule();
  }

  dispose() {
    this.disposed = true;
    this.schedule();
  }

  private schedule() {
    if (this.disposed || !this.visible || (!this.running && !this.dirty)) {
      if (this.handle !== undefined) this.clock.cancel(this.handle);
      this.handle = undefined;
    } else if (this.handle === undefined) {
      this.handle = this.clock.request(this.tick);
    }
  }

  private readonly tick = (timestamp: number) => {
    this.handle = undefined;
    if (this.disposed || !this.visible) return;
    const elapsed = this.previous === undefined ? 0 : timestamp - this.previous;
    this.previous = timestamp;
    if (this.running) this.time = advanceTime(this.time, elapsed, this.speed);
    this.budget += elapsed;
    if (this.dirty || this.interval === 0 || this.budget >= this.interval - 0.5) {
      this.dirty = false;
      this.budget = this.interval ? Math.max(0, this.budget - this.interval) % this.interval : 0;
      const cadence = this.running && this.lastPaint !== undefined ? timestamp - this.lastPaint : 0;
      this.lastPaint = timestamp;
      this.paint(this.time, timestamp, cadence);
    }
    this.schedule();
  };
}
