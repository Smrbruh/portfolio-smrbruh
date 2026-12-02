"use client";

import { useId, type Dispatch, type SetStateAction } from "react";
import { DEFAULT_SETTINGS, type DotsSettings, type FrameStats, type Quality } from "@/lib/dots/types";
import styles from "./playground.module.css";

type NumericSetting = Exclude<keyof DotsSettings, "quality">;
type Range = [key: NumericSetting, label: string, min: number, max: number, step: number, unit?: string];

const RENDERING: Range[] = [
  ["spacing", "Dot spacing", 2.2, 6, 0.1, " px"],
  ["radius", "Dot radius", 0.45, 1.6, 0.05, "×"],
  ["brightness", "Brightness", 0.2, 1.75, 0.05, "×"],
  ["contrast", "Contrast", 0, 2.5, 0.05, "×"],
];

const SCENE: Range[] = [
  ["speed", "Animation speed", 0.25, 2, 0.05, "×"],
  ["cameraAngle", "Camera angle", 4, 27, 0.5, "°"],
  ["zoom", "Zoom", 0.7, 1.35, 0.01, "×"],
  ["density", "Particle density", 0, 1, 0.01, "×"],
  ["ripples", "Water ripple intensity", 0, 2, 0.05, "×"],
];

interface Props {
  settings: DotsSettings;
  setSettings: Dispatch<SetStateAction<DotsSettings>>;
  stats: FrameStats;
  playing: boolean;
  onReset: () => void;
}

export function DotsControls({ settings, setSettings, stats, playing, onReset }: Props) {
  const id = useId();

  function field([name, label, min, max, step, unit]: Range) {
    const value = settings[name];
    return (
      <div className={styles.field} key={name}>
        <label htmlFor={id + name}>{label}</label>
        <span aria-hidden="true">{value.toFixed(step < 0.1 ? 2 : 1)}{unit}</span>
        <input
          id={id + name}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={value + (unit ?? "")}
          onChange={(event) => {
            const next = event.currentTarget.valueAsNumber;
            setSettings((old) => ({ ...old, [name]: next }));
          }}
        />
      </div>
    );
  }

  return (
    <>
      <header className={styles.panelHeader}>
        <h2>Scene controls</h2>
        <button type="button" onClick={() => { setSettings({ ...DEFAULT_SETTINGS }); onReset(); }}>
          Reset to defaults
        </button>
      </header>
      <div className={styles.metrics}>
        <div><span>FPS</span><output aria-live="off" aria-label="Frames per second">{playing && stats.fps ? stats.fps.toFixed(1) : "—"}</output></div>
        <div><span>Frame time</span><output aria-live="off" aria-label="Frame time">{stats.frameMs ? stats.frameMs.toFixed(1) + " ms" : "—"}</output></div>
        <div><span>Active tier</span><output aria-live="off" aria-label="Active quality tier">{stats.tier}</output></div>
      </div>
      <fieldset className={styles.fields}>
        <legend>Halftone</legend>
        {RENDERING.map(field)}
        <div className={styles.quality}>
          <label htmlFor={id + "quality"}>Rendering quality</label>
          <select
            id={id + "quality"}
            value={settings.quality}
            onChange={(event) => {
              const quality = event.currentTarget.value as Quality;
              setSettings((old) => ({ ...old, quality }));
            }}
          >
            <option value="auto">Adaptive</option>
            <option value="high">High</option>
            <option value="balanced">Balanced</option>
            <option value="low">Low · 30 FPS</option>
          </select>
        </div>
      </fieldset>
      <fieldset className={styles.fields}>
        <legend>Motion & water</legend>
        {SCENE.map(field)}
      </fieldset>
    </>
  );
}
