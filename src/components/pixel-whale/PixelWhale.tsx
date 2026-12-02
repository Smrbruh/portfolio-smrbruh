"use client";

/**
 * Standalone adaptation of DeepSeek Harness PixelWhale.
 * Copyright (c) 2026 DeepSeek. MIT. See THIRD_PARTY_NOTICES.md.
 */
import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { WHALE_ARTWORK } from "./artwork";
import { attachPixelWhale, type PixelWhaleFrame, type PixelWhaleHandle } from "./renderer";
import styles from "./PixelWhale.module.css";

export type PixelWhaleProps = {
  className?: string;
  trigger?: "loop" | "click";
  paused?: boolean;
  allowMotion?: boolean;
  idleDelayMs?: number;
  durationMs?: number;
  opacity?: number;
  position?: { x: number; y: number };
  scale?: number;
  ink?: string;
  maxDpr?: number;
  seek?: { time: number; revision: number };
  playRequest?: number;
  onFrame?: (frame: PixelWhaleFrame) => void;
};

const center = { x: 0.5, y: 0.43 };
const controls = "button, a, input, textarea, select, label, [contenteditable], [role='button'], [role='dialog']";
const bounded = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function PixelWhale({
  className = "",
  trigger = "loop",
  paused = false,
  allowMotion = false,
  idleDelayMs = 0,
  durationMs = WHALE_ARTWORK.durationMs,
  opacity = 0.18,
  position = center,
  scale = 1,
  ink = "#e5e5e2",
  maxDpr = 2,
  seek,
  playRequest,
  onFrame,
}: PixelWhaleProps) {
  const node = useRef<HTMLCanvasElement>(null);
  const render = useRef<PixelWhaleHandle | undefined>(undefined);
  const { x, y } = position;
  useEffect(() => {
    if (!node.current) return;
    render.current = attachPixelWhale(node.current, {
      trigger: "click", paused: true, allowMotion: false, idleDelayMs: 0,
      durationMs: WHALE_ARTWORK.durationMs, position: center, scale: 1, maxDpr: 2,
    });
    return () => {
      render.current?.dispose();
      render.current = undefined;
    };
  }, []);
  useEffect(() => {
    render.current?.update({
      trigger, paused, allowMotion,
      idleDelayMs: bounded(idleDelayMs, 0, 60_000),
      durationMs: bounded(durationMs, 600, 30_000),
      position: { x: bounded(x, 0, 1), y: bounded(y, 0, 1) },
      scale: bounded(scale, 0.2, 2),
      maxDpr: bounded(maxDpr, 0.5, 2),
      seek, onFrame,
    });
  }, [trigger, paused, allowMotion, idleDelayMs, durationMs, x, y, scale, maxDpr, seek, onFrame]);
  useEffect(() => {
    if (playRequest) render.current?.play();
  }, [playRequest]);

  function onClick(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || !(event.target instanceof Element) || event.target.closest(controls)) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && event.currentTarget.contains(selection.anchorNode)) return;
    render.current?.play();
  }

  return <div className={styles.frame + " " + className} data-trigger={trigger}
    onClick={trigger === "click" ? onClick : undefined} aria-hidden="true">
    <canvas ref={node} className={styles.canvas} style={{ color: ink, opacity: bounded(opacity, 0, 1) } as CSSProperties}
      data-pixel-whale="" />
  </div>;
}
