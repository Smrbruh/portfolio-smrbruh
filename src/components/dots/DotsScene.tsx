"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { FrameLoop } from "@/lib/dots/playback";
import { AdaptiveQuality, QUALITY } from "@/lib/dots/quality";
import { DotsRenderer } from "@/lib/dots/renderer";
import { clamp, DEFAULT_SETTINGS, STILL_TIME, type DotsSettings, type FrameStats } from "@/lib/dots/types";
import styles from "./scene.module.css";

type Seek = { time: number; revision: number };

export interface DotsSceneProps {
  className?: string;
  background?: string;
  intensity?: number;
  subjectPosition?: { x: number; y: number };
  mode?: "background" | "playground";
  settings?: Partial<DotsSettings>;
  playing?: boolean;
  allowMotion?: boolean;
  startTime?: number;
  seek?: Seek;
  onFrameStats?: (stats: FrameStats) => void;
}

interface SceneOptions {
  settings: DotsSettings;
  intensity: number;
  x: number;
  y: number;
  playing: boolean;
  allowMotion: boolean;
  seek?: Seek;
  onFrameStats?: DotsSceneProps["onFrameStats"];
}

export const motionQuery = "(prefers-reduced-motion: reduce)";

export function DotsScene({
  className,
  background = "#151515",
  intensity = 0.78,
  subjectPosition,
  mode = "background",
  settings,
  playing = true,
  allowMotion = false,
  startTime = 0,
  seek,
  onFrameStats,
}: DotsSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const updateRef = useRef<((options: SceneOptions) => void) | null>(null);
  const options = useRef<SceneOptions | undefined>(undefined);
  const positionX = clamp(subjectPosition?.x ?? 0.5);
  const positionY = clamp(subjectPosition?.y ?? 0.49);

  useEffect(() => {
    const next = {
      settings: { ...DEFAULT_SETTINGS, ...settings },
      intensity: clamp(intensity, 0, 2),
      x: positionX,
      y: positionY,
      playing,
      allowMotion,
      seek,
      onFrameStats,
    };
    options.current = next;
    updateRef.current?.(next);
  }, [settings, intensity, positionX, positionY, playing, allowMotion, seek, onFrameStats]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const initial = options.current;
    if (!canvas || !host || !initial) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let current: SceneOptions = initial;

    const media = window.matchMedia(motionQuery);
    const adaptive = new AdaptiveQuality();
    let renderer = new DotsRenderer(canvas, context);
    let visible = false;
    let available = true;
    let ready = false;
    let width = 0, height = 0;
    let measuredFrames = 0, measuredTime = 0, renderTime = 0;
    let revision = current.seek?.revision;
    const placement = { intensity: current.intensity, positionX: current.x, positionY: current.y };
    const tier = () => current.settings.quality === "auto" ? adaptive.tier : current.settings.quality;
    const loop = new FrameLoop({
      request: (callback) => window.requestAnimationFrame(callback),
      cancel: (handle) => window.cancelAnimationFrame(handle),
    }, (time, timestamp, cadence) => {
      const actualTier = tier();
      const started = performance.now();
      renderer.layout(width, height, window.devicePixelRatio, actualTier, current.settings, placement);
      renderer.render(time, current.settings, placement.intensity);
      const work = performance.now() - started;
      if (!ready) {
        ready = true;
        host.dataset.rendered = "true";
      }
      if (cadence > 0) {
        measuredTime += cadence;
        renderTime += work;
        measuredFrames++;
      }
      if (measuredTime >= 250 || cadence === 0) {
        current.onFrameStats?.({
          time,
          frameMs: measuredFrames ? renderTime / measuredFrames : work,
          fps: measuredTime ? 1000 * measuredFrames / measuredTime : 0,
          tier: actualTier,
        });
        measuredFrames = measuredTime = renderTime = 0;
      }
      if (cadence > 0 && current.settings.quality === "auto" && adaptive.record(work, cadence, timestamp)) {
        loop.interval = QUALITY[adaptive.tier].interval;
      }
    }, current.seek?.time ?? (media.matches && !current.allowMotion ? STILL_TIME : startTime));

    function visibility() {
      const running = current.playing && (!media.matches || current.allowMotion);
      const onScreen = available && visible && !document.hidden && width > 0 && height > 0;
      if (!onScreen || !running) {
        measuredFrames = measuredTime = renderTime = 0;
        adaptive.reset();
      }
      loop.setState(onScreen, running);
    }

    function resize() {
      const rect = host!.getBoundingClientRect();
      width = Math.round(rect.width);
      height = Math.round(rect.height);
      visibility();
      loop.invalidate();
    }

    function motionChange() {
      if (media.matches && !current.allowMotion) loop.seek(STILL_TIME);
      visibility();
    }

    function loseContext() {
      available = false;
      ready = false;
      delete host!.dataset.rendered;
      visibility();
    }

    function restoreContext() {
      renderer = new DotsRenderer(canvas!, context!);
      available = true;
      visibility();
      loop.invalidate();
    }

    function refresh(next: SceneOptions) {
      if (current.settings.quality !== next.settings.quality) adaptive.reset();
      current = next;
      placement.intensity = next.intensity;
      placement.positionX = next.x;
      placement.positionY = next.y;
      loop.speed = clamp(next.settings.speed, 0.1, 3);
      loop.interval = QUALITY[tier()].interval;
      if (next.seek && revision !== next.seek.revision) loop.seek(next.seek.time);
      revision = next.seek?.revision;
      visibility();
      loop.invalidate();
    }

    const resizeObserver = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibility();
    });
    resizeObserver.observe(host);
    intersection.observe(host);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", motionChange);
    canvas.addEventListener("contextlost", loseContext);
    canvas.addEventListener("contextrestored", restoreContext);
    updateRef.current = refresh;
    resize();
    refresh(current);

    return () => {
      updateRef.current = null;
      loop.dispose();
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", motionChange);
      canvas.removeEventListener("contextlost", loseContext);
      canvas.removeEventListener("contextrestored", restoreContext);
      delete host.dataset.rendered;
    };
  }, [startTime]);

  return (
    <div
      ref={hostRef}
      className={[styles.scene, mode === "background" ? styles.background : "", className].filter(Boolean).join(" ")}
      style={{
        background,
        "--dots-x": positionX * 100 + "%",
        "--dots-y": (positionY * 100 + 9) + "%",
        "--dots-fallback-opacity": clamp(intensity * 0.55),
      } as CSSProperties}
      aria-hidden="true"
    >
      <div className={styles.fallback} />
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
