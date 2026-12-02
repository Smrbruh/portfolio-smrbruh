"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { say, type Locale } from "@/lib/portfolio/locale";
import type { PixelWhaleFrame } from "@/components/pixel-whale/renderer";

const Scene = dynamic(() => import("@/components/pixel-whale/PixelWhale").then((module) => module.PixelWhale), { ssr: false });
const motion = "(prefers-reduced-motion: reduce)";
const narrow = "(max-width: 710px)";
const desktop = { x: 0.64, y: 0.49 };
const mobile = { x: 0.51, y: 0.72 };

function subscribe(query: string) {
  return (notify: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", notify);
    return () => media.removeEventListener("change", notify);
  };
}
const subscribeMotion = subscribe(motion);
const subscribeNarrow = subscribe(narrow);
const defaultMatch = () => false;

export function HomeAtmosphere({ locale }: { locale: Locale }) {
  const [intent, setIntent] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => matchMedia(motion).matches, defaultMatch);
  const compact = useSyncExternalStore(subscribeNarrow, () => matchMedia(narrow).matches, defaultMatch);
  const playing = intent ?? !reduced;
  const stage = useRef<HTMLDivElement>(null);
  const observe = useCallback((frame: PixelWhaleFrame) => {
    const element = stage.current;
    if (element?.hasAttribute("data-measuring")) {
      element.dataset.dotsFrameMs = frame.frameMs.toFixed(2);
      element.dataset.dotsTime = (frame.elapsedMs / 1000).toFixed(3);
    }
    if (element && element.hasAttribute("data-count-frames")) {
      element.dataset.frameCount = String(Number(element.dataset.frameCount || 0) + 1);
    }
  }, []);

  return <>
    <div className="home-atmosphere" data-home-atmosphere ref={stage} aria-hidden="true">
      <Scene opacity={compact ? 0.94 : 0.9} scale={compact ? 0.71 : 0.94} position={compact ? mobile : desktop}
        paused={!playing} allowMotion={reduced && intent === true} idleDelayMs={2800} maxDpr={1.5} onFrame={observe} />
    </div>
    <div className="atmosphere-tools">
      <button type="button" className="motion-button" aria-label={playing ? say(["Pause motion", "Пауза", "Кідірту"], locale) : say(["Play motion", "Воспроизвести", "Ойнату"], locale)} onClick={() => setIntent(!playing)}>
        <span className={playing ? "pause-icon" : "play-icon"} aria-hidden="true" />
      </button>
    </div>
  </>;
}
