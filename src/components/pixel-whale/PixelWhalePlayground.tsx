"use client";

import Link from "next/link";
import { useState } from "react";
import { PixelWhale } from "./PixelWhale";
import { WHALE_ARTWORK } from "./artwork";

const revision = "841f76d3c51966375ebed9b25512ebce4ac02079";

export function PixelWhalePlayground() {
  const [paused, setPaused] = useState(false);
  const [trigger, setTrigger] = useState<"loop" | "click">("loop");
  const [delay, setDelay] = useState(1400);
  const [opacity, setOpacity] = useState(0.82);
  const [playRequest, setPlayRequest] = useState(0);
  const [seek, setSeek] = useState<{ time: number; revision: number }>();
  const [position, setPosition] = useState(0);
  const [grantMotion, setGrantMotion] = useState(false);

  const go = (time: number) => {
    setPosition(time);
    setSeek((old) => ({ time, revision: (old?.revision ?? 0) + 1 }));
  };

  return <main className="pixel-lab site-shell">
    <PixelWhale opacity={opacity} trigger={trigger} paused={paused} idleDelayMs={delay}
      allowMotion={grantMotion} seek={seek} playRequest={playRequest} />
    <header>
      <Link href="/lab" prefetch={false}>SMRBRUH / Lab</Link>
      <h1>PixelWhale</h1>
      <p>Original DeepSeek Harness artwork, adapted for this site.</p>
    </header>
    <div className="pixel-lab-controls">
      <div className="inline-links">
        <button className="plain-button" type="button" onClick={() => { setPaused(!paused); if (paused) setGrantMotion(true); }}>{paused ? "Resume" : "Pause"}</button>
        <button className="plain-button" type="button" onClick={() => { setPaused(false); setGrantMotion(true); go(0); setPlayRequest((value) => value + 1); }}>Play from start</button>
        <button className="plain-button" type="button" onClick={() => setOpacity(0.18)}>Upstream opacity</button>
      </div>
      <div className="pixel-lab-fields">
        <label>Trigger
          <select value={trigger} onChange={(event) => setTrigger(event.currentTarget.value === "click" ? "click" : "loop")}>
            <option value="loop">Repeat</option><option value="click">Click</option>
          </select>
        </label>
        <label>Frame time
          <input type="range" aria-label="Frame time" min="0" max={WHALE_ARTWORK.durationMs - 1} step="1" value={position}
            onChange={(event) => { setPaused(true); go(event.currentTarget.valueAsNumber); }} />
        </label>
        <label>Opacity
          <input type="range" min="0.12" max="1" step="0.01" value={opacity} onChange={(event) => setOpacity(event.currentTarget.valueAsNumber)} />
        </label>
        <label>Idle delay
          <input type="range" min="0" max="5000" step="100" value={delay} onChange={(event) => setDelay(event.currentTarget.valueAsNumber)} />
        </label>
      </div>
      <p className="pixel-lab-credit">
        © 2026 DeepSeek. <a href={"/third-party/deepseek-harness/LICENSE.txt"}>MIT license</a>{" · "}
        <a href={"https://github.com/deepseek-ai/deepseek-harness/tree/" + revision + "/packages/client/ui-brand-official"}>Pinned upstream</a>{" · "}
        Independent adaptation. No affiliation or endorsement.
      </p>
    </div>
  </main>;
}
