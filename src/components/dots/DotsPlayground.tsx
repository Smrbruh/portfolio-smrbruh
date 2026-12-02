"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { DEFAULT_SETTINGS, DURATION, STILL_TIME, type FrameStats } from "@/lib/dots/types";
import { DotsControls } from "./DotsControls";
import { DotsScene, motionQuery } from "./DotsScene";
import styles from "./playground.module.css";

const ENTRY_TIME = 4.25;

function subscribeMotion(notify: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function clock(time: number) {
  return time.toFixed(2).padStart(5, "0");
}

export function DotsPlayground() {
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });
  const [intent, setIntent] = useState<boolean | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [presentation, setPresentation] = useState(false);
  const [seek, setSeek] = useState<{ time: number; revision: number }>();
  const [stats, setStats] = useState<FrameStats>({ time: ENTRY_TIME, tier: "balanced", fps: 0, frameMs: 0 });
  const presentButton = useRef<HTMLButtonElement>(null);
  const exitButton = useRef<HTMLButtonElement>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);
  const playing = intent ?? !reduced;
  const displayedTime = seek?.time === DURATION && !playing ? DURATION : stats.time;

  function seekTo(time: number) {
    setSeek((previous) => ({ time, revision: (previous?.revision ?? 0) + 1 }));
    setStats((previous) => ({ ...previous, time }));
  }

  function exitPresentation() {
    setPresentation(false);
    requestAnimationFrame(() => presentButton.current?.focus());
  }

  useEffect(() => {
    if (!presentation) return;
    exitButton.current?.focus({ preventScroll: true });
    const exitOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") exitPresentation();
    };
    window.addEventListener("keydown", exitOnEscape);
    return () => window.removeEventListener("keydown", exitOnEscape);
  }, [presentation]);

  return (
    <main className={styles.lab} aria-labelledby="dots-title">
      <DotsScene
        className={styles.stage}
        mode="playground"
        intensity={1.08}
        settings={settings}
        playing={playing}
        allowMotion={intent === true}
        startTime={ENTRY_TIME}
        seek={seek}
        onFrameStats={setStats}
      />
      <div className={styles.interface} hidden={presentation}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}><Link href="/" prefetch={false}>SMRBRUH</Link> <span>/</span> LAB</p>
            <h1 id="dots-title">DOTS<span>.</span></h1>
            <p className={styles.caption}>A procedural orca in halftone.</p>
          </div>
          <div className={styles.actions}>
            <button type="button" aria-expanded={panelOpen} aria-controls="dots-controls" onClick={() => setPanelOpen(!panelOpen)}>
              Controls <span aria-hidden="true">{panelOpen ? "−" : "+"}</span>
            </button>
            <button type="button" ref={presentButton} onClick={() => setPresentation(true)}>Presentation</button>
          </div>
        </header>
        <aside id="dots-controls" className={styles.panel} hidden={!panelOpen} aria-label="Developer controls">
          {panelOpen && (
            <DotsControls settings={settings} setSettings={setSettings} playing={playing} stats={stats} onReset={() => {
              setIntent(null);
              seekTo(reduced ? STILL_TIME : ENTRY_TIME);
            }} />
          )}
        </aside>
        <footer className={styles.transport}>
          <div className={styles.transportActions}>
            <button type="button" onClick={() => setIntent(!playing)}>{playing ? "Pause" : "Play"}</button>
            <button type="button" onClick={() => seekTo(0)}>Restart</button>
          </div>
          <input
            className={styles.timeline}
            type="range"
            aria-label="Timeline"
            aria-valuetext={clock(displayedTime) + " seconds of " + DURATION}
            min="0"
            max={DURATION}
            step="0.01"
            value={displayedTime}
            style={{ "--played": (displayedTime / DURATION * 100) + "%" } as CSSProperties}
            onChange={(event) => {
              setIntent(false);
              seekTo(event.currentTarget.valueAsNumber);
            }}
          />
          <span className={styles.time} aria-hidden="true">{clock(displayedTime)} <span>/</span> {DURATION}s</span>
        </footer>
      </div>
      {presentation && (
        <button
          type="button"
          ref={exitButton}
          className={styles.exit}
          aria-label="Exit presentation"
          onClick={exitPresentation}
        ><span>Exit presentation · Esc</span></button>
      )}
    </main>
  );
}
