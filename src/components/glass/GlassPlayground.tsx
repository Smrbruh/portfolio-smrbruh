"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PixelWhale } from "@/components/pixel-whale/PixelWhale";
import { GlassDock, type GlassItem } from "./GlassDock";
import { homeIcon } from "./GlassNavigation";
import { glassDefaults, type GlassSettings } from "./settings";

const material = [
  ["thickness", "Thickness", 6, 30, .5], ["refraction", "Refraction", 0, 1.65, .01],
  ["curvature", "Curvature", 2, 6, .1], ["specular", "Specular", 0, 1.7, .01],
  ["blur", "Blur", 0, 2.5, .05],
] as const;
const motion = [
  ["stiffness", "Stiffness", 100, 420, 1], ["damping", "Damping", 12, 42, 1],
  ["stretch", "Stretch", 0, 1.5, .01], ["trail", "Trailing delay", 0, 1, .01],
  ["metaball", "Metaball", 0, 1, .01],
] as const;
const dimensions = [["width", "Width", 420, 680, 2], ["height", "Height", 54, 82, 1]] as const;
type Control = readonly [keyof GlassSettings, string, number, number, number];

const items: GlassItem[] = [
  { key: "home", label: "Home", icon: homeIcon }, { key: "work", label: "Work" },
  { key: "research", label: "Research" }, { key: "about", label: "About" },
];

export function GlassPlayground() {
  const [active, setActive] = useState("home");
  const [settings, setSettings] = useState(glassDefaults);
  const [presentation, setPresentation] = useState(false);
  const [whalePaused, setWhalePaused] = useState(false);
  const present = useRef<HTMLButtonElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (panel.current && matchMedia("(max-width: 740px)").matches) panel.current.open = false;
  }, []);

  useEffect(() => {
    if (!presentation) return;
    returnButton.current?.focus({ preventScroll: true });
    const handle = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector(".eg-menu[aria-hidden=false]")) {
        setPresentation(false);
        requestAnimationFrame(() => present.current?.focus());
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [presentation]);

  function fieldset(legend: string, fields: readonly Control[]) {
    return <fieldset><legend>{legend}</legend><div className="eg-lab-controls">
      {fields.map(([key, label, min, max, step]) => <label key={key}>
        <span>{label}</span><output aria-hidden="true">{settings[key]}</output>
        <input type="range" aria-label={label} min={min} max={max} step={step} value={settings[key]}
          onChange={(event) => setSettings({ ...settings, [key]: event.currentTarget.valueAsNumber })} />
      </label>)}
    </div></fieldset>;
  }

  return <main className="eg-lab">
    <PixelWhale opacity={1} scale={.98} position={{ x: .5, y: .78 }} ink="#ededed" idleDelayMs={650} paused={whalePaused} />
    <div className="eg-lab-fabric" aria-hidden="true" />
    <header className="eg-lab-header" hidden={presentation}>
      <Link href="/lab" prefetch={false}>SMRBRUH / LAB</Link>
      <h1>Liquid Glass</h1>
      <p>Drag the active lens, switch tabs, or open Index. The dots beneath the dock make the refraction visible.</p>
    </header>
    <details ref={panel} open className="eg-lab-panel" hidden={presentation}>
      <summary>Glass controls</summary>
      {fieldset("Material", material)}{fieldset("Motion", motion)}{fieldset("Dimensions", dimensions)}
      <div className="eg-lab-actions">
        <button type="button" onClick={() => { setSettings(glassDefaults); setActive("home"); setWhalePaused(false); }}>Reset</button>
        <button type="button" onClick={() => setWhalePaused(!whalePaused)}>{whalePaused ? "Play whale" : "Pause whale"}</button>
        <button ref={present} type="button" onClick={() => setPresentation(true)}>Presentation</button>
      </div>
    </details>
    {presentation && <button className="eg-lab-exit" ref={returnButton} type="button"
      onClick={() => { setPresentation(false); requestAnimationFrame(() => present.current?.focus()); }}>Exit presentation</button>}
    <GlassDock items={items.map((item) => ({ ...item, current: item.key === active ? "page" : undefined }))}
      active={active} route={active} select={(item) => setActive(item.key)} settings={settings}
      indexLabel="Index" navigationLabel="Demo navigation" menuLabel="Demo index"
      menu={<>
        <div className="eg-directory">{["Resources", "Lab", "Now", "Music", "Notes", "Contact"].map((item) =>
          <button key={item} type="button" data-eg-menu-target="index" onClick={() => setActive("index")}>{item}</button>)}</div>
        <div className="eg-languages"><span>Selection</span><span data-eg-marker>{active}</span></div>
      </>} />
  </main>;
}
