/**
 * Adapted from DeepSeek Harness PixelWhale, revision 841f76d3c51966375ebed9b25512ebce4ac02079.
 * Copyright (c) 2026 DeepSeek. MIT. See THIRD_PARTY_NOTICES.md.
 */
import { ATLAS, ATLAS_URL, WHALE_ARTWORK, atlasFrame, nextTime } from "./artwork.ts";

export type PixelWhaleFrame = { elapsedMs: number; frameMs: number; index: number };
export type PlaybackOptions = {
  trigger: "loop" | "click";
  paused: boolean;
  allowMotion: boolean;
  idleDelayMs: number;
  durationMs: number;
  position: { x: number; y: number };
  scale: number;
  maxDpr: number;
  seek?: { time: number; revision: number };
  onFrame?: (frame: PixelWhaleFrame) => void;
};
export type PixelWhaleHandle = {
  play: () => void;
  update: (options: PlaybackOptions) => void;
  dispose: () => void;
};

export function attachPixelWhale(canvas: HTMLCanvasElement, initial: PlaybackOptions): PixelWhaleHandle | undefined {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const context = ctx;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const image = new Image();
  let options = initial;
  let channels: Uint8Array | undefined;
  let atlasWorker: Worker | undefined;
  let loading = false;
  let failed = false;
  let disposed = false;
  let visible = false;
  let manual = false;
  let elapsed = initial.seek?.time ?? 0;
  let previous: number | undefined;
  let last = -Infinity;
  let frame = 0, layoutFrame = 0;
  let sleep = 0, idleSince = 0;
  let width = 0, height = 0, sceneWidth = 0, left = 0, top = 0;

  const reduced = () => media.matches && !options.allowMotion;
  const drawable = () => !disposed && !failed && !document.hidden && visible && width > 0 && height > 0;
  const repeat = () => options.trigger === "loop";
  const advancing = () => !options.paused && !reduced() && (repeat() || manual);
  const clear = () => context.clearRect(0, 0, width, height);

  function paint(): void {
    const start = performance.now();
    clear();
    if (!channels) return;
    const renderTime = reduced() && !options.seek ? options.durationMs * 0.35 : elapsed;
    const progress = renderTime / options.durationMs;
    if (progress < 0 || progress >= 1) return;
    const { index, fade } = atlasFrame(progress);
    const offsetX = (index % ATLAS.columns) * ATLAS.width;
    const offsetY = Math.floor(index / ATLAS.columns) * ATLAS.height;
    const stride = ATLAS.width * ATLAS.columns;
    const cell = sceneWidth / ATLAS.width;
    // Keep upstream pixel sampling, opacity, radii, cell centers and compositing.
    for (let y = 0; y < ATLAS.height; y++) {
      for (let x = 0; x < ATLAS.width; x++) {
        const offset = ((offsetY + y) * stride + offsetX + x) * 2;
        const alpha = channels[offset + 1] / 255;
        if (alpha < 0.015) continue;
        context.globalAlpha = alpha * WHALE_ARTWORK.activeOpacity * fade * 0.8;
        context.beginPath();
        context.arc(left + (x + 0.5) * cell, top + (y + 0.5) * cell, channels[offset] / 255 * cell, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
    canvas.dataset.pixelWhaleFrame = String(index);
    options.onFrame?.({ elapsedMs: renderTime, frameMs: performance.now() - start, index });
  }

  function stopScheduling() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (sleep) {
      clearTimeout(sleep);
      elapsed = nextTime(elapsed, performance.now() - idleSince, options.durationMs, options.idleDelayMs, repeat());
      sleep = 0;
    }
    previous = undefined;
  }

  function schedule() {
    if (!drawable() || !channels || !advancing()) return;
    if (repeat() && elapsed >= options.durationMs && options.idleDelayMs > 0) {
      idleSince = performance.now();
      const remaining = options.durationMs + options.idleDelayMs - elapsed;
      sleep = window.setTimeout(() => {
        const waited = Math.max(remaining, performance.now() - idleSince);
        sleep = 0;
        elapsed = nextTime(elapsed, waited, options.durationMs, options.idleDelayMs, true);
        last = -Infinity;
        schedule();
      }, remaining);
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    if (!drawable() || !advancing()) return;
    const wasInBreach = elapsed < options.durationMs;
    elapsed = nextTime(elapsed, previous === undefined ? 0 : now - previous, options.durationMs, options.idleDelayMs, repeat());
    previous = now;
    if (elapsed >= options.durationMs) {
      if (wasInBreach) clear();
      if (!repeat()) manual = false;
      previous = undefined;
    } else if (now - last + 0.5 >= 1000 / WHALE_ARTWORK.frameRate) {
      paint();
      last = now;
    }
    schedule();
  }

  function sync() {
    stopScheduling();
    if (!drawable()) return;
    if (!channels && !loading && (repeat() || manual || !!options.seek || reduced())) {
      loading = true;
      loadAtlas();
      return;
    }
    if (channels) {
      paint();
      last = -Infinity;
      schedule();
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, options.maxDpr, Math.sqrt(2_600_000 / (width * height)));
    const backingWidth = Math.round(width * dpr);
    const backingHeight = Math.round(height * dpr);
    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.fillStyle = getComputedStyle(canvas).color;
    sceneWidth = Math.min(Math.max(width * 0.94, 720), height * 1.6, 1120) * 1.12 * options.scale;
    const sceneHeight = sceneWidth * ATLAS.height / ATLAS.width;
    left = width * options.position.x - sceneWidth / 2;
    top = height * options.position.y - sceneHeight / 2;
    sync();
  }

  function resizeSoon() {
    if (disposed || layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      resize();
    });
  }

  function fail(reason: unknown) {
    if (disposed) return;
    failed = true;
    stopScheduling();
    clear();
    console.warn("PixelWhale is unavailable.", reason);
  }

  function ready() {
    canvas.dataset.rendered = "true";
    sync();
  }

  function loadAtlas() {
    const fallback = () => { if (!disposed) image.src = ATLAS_URL; };
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") { fallback(); return; }
    try {
      const pending = new Worker(new URL("./atlas.worker.ts", import.meta.url), { type: "module" });
      atlasWorker = pending;
      pending.onmessage = (event: MessageEvent<{ channels?: ArrayBuffer }>) => {
        if (disposed || atlasWorker !== pending) return;
        pending.terminate();
        atlasWorker = undefined;
        if (!event.data.channels) { fallback(); return; }
        channels = new Uint8Array(event.data.channels);
        ready();
      };
      pending.onerror = (event) => {
        event.preventDefault();
        if (disposed || atlasWorker !== pending) return;
        pending.terminate();
        atlasWorker = undefined;
        fallback();
      };
      pending.postMessage({ url: ATLAS_URL, width: ATLAS.width * ATLAS.columns,
        height: ATLAS.height * Math.ceil(ATLAS.frames / ATLAS.columns) });
    } catch { fallback(); }
  }

  image.onload = () => {
    if (disposed) return;
    const source = document.createElement("canvas");
    source.width = image.naturalWidth;
    source.height = image.naturalHeight;
    try {
      if (source.width !== ATLAS.width * ATLAS.columns ||
          source.height !== ATLAS.height * Math.ceil(ATLAS.frames / ATLAS.columns)) {
        throw new Error("PixelWhale atlas dimensions do not match");
      }
      const reader = source.getContext("2d", { willReadFrequently: true });
      if (!reader) throw new Error("PixelWhale atlas Canvas 2D is unavailable");
      reader.drawImage(image, 0, 0);
      const rgba = reader.getImageData(0, 0, source.width, source.height).data;
      channels = new Uint8Array(rgba.length / 2);
      for (let from = 0, to = 0; from < rgba.length; from += 4, to += 2) {
        channels[to] = rgba[from];
        channels[to + 1] = rgba[from + 1];
      }
    } catch (error) {
      fail(error);
      return;
    } finally {
      source.width = source.height = 0;
      image.removeAttribute("src");
    }
    ready();
  };
  image.onerror = () => fail(new Error("PixelWhale atlas could not be decoded"));

  const size = new ResizeObserver(resizeSoon);
  size.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    sync();
  });
  intersection.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("resize", resizeSoon);
  media.addEventListener("change", sync);
  resize();

  return {
    play() {
      if (!drawable() || reduced() || repeat() || manual) return;
      elapsed = 0;
      manual = true;
      sync();
    },
    update(next) {
      const old = options;
      stopScheduling();
      options = next;
      if (old.trigger !== next.trigger) {
        manual = false;
        elapsed = 0;
      }
      if (next.seek && next.seek.revision !== old.seek?.revision) {
        elapsed = Math.max(0, Math.min(next.durationMs, next.seek.time));
      } else if (old.durationMs !== next.durationMs) {
        elapsed = Math.min(next.durationMs, elapsed * next.durationMs / old.durationMs);
      }
      if (elapsed >= next.durationMs + next.idleDelayMs && repeat()) elapsed = 0;
      if (old.position.x !== next.position.x || old.position.y !== next.position.y ||
          old.scale !== next.scale || old.maxDpr !== next.maxDpr) resize();
      else sync();
    },
    dispose() {
      disposed = true;
      stopScheduling();
      cancelAnimationFrame(layoutFrame);
      atlasWorker?.terminate();
      atlasWorker = undefined;
      image.onload = image.onerror = null;
      image.removeAttribute("src");
      channels = undefined;
      clear();
      size.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("resize", resizeSoon);
      media.removeEventListener("change", sync);
      delete canvas.dataset.rendered;
      delete canvas.dataset.pixelWhaleFrame;
      canvas.width = canvas.height = 1;
    },
  };
}
