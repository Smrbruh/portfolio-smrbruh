"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import { fillOpticalImages, opticalScale, textureFor, texturePixels, type OpticalMaps, type Texture } from "@/lib/optics/maps";

export type GlassLook = { thickness: number; refraction: number; curvature: number; specular: number; blur: number };
const cache = new Map<string, OpticalMaps>();

function remember(key: string, maps: OpticalMaps) {
  cache.delete(key);
  cache.set(key, maps);
  const oldest = cache.keys().next().value;
  if (cache.size > 32 && oldest) cache.delete(oldest);
}

function canvasMaps(texture: Texture): OpticalMaps | undefined {
  const canvas = document.createElement("canvas");
  const { width, height } = texturePixels(texture);
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;
  const field = context.createImageData(width, height), light = context.createImageData(width, height);
  fillOpticalImages(texture, field, light);
  context.putImageData(field, 0, 0);
  const fieldUrl = canvas.toDataURL();
  context.putImageData(light, 0, 0);
  return { field: fieldUrl, light: canvas.toDataURL() };
}

export function GlassSurface({ className, look, radius, enabled = true }: {
  className: string; look: GlassLook; radius?: number; enabled?: boolean;
}) {
  const id = "eg-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const root = useRef<HTMLDivElement>(null);
  const filter = useRef<SVGFilterElement>(null);
  const field = useRef<SVGFEImageElement>(null);
  const light = useRef<SVGFEImageElement>(null);
  const { thickness, curvature } = look;

  useEffect(() => {
    const element = root.current;
    if (!element || !enabled || !/Chrom(?:e|ium)\//.test(navigator.userAgent) ||
        !CSS.supports("backdrop-filter", `url(#${id})`)) return;
    const reduced = matchMedia("(prefers-reduced-transparency: reduce)");
    let timeout = 0, job: Worker | undefined;
    let active = "", requested = "";
    let done = false;

    const cancel = () => { job?.terminate(); job = undefined; };
    const clear = () => {
      element.style.removeProperty("--eg-filter");
      delete element.dataset.optical;
    };
    const draw = () => {
      if (done) return;
      if (reduced.matches) {
        cancel();
        clear();
        active = requested = "";
        return;
      }
      const width = element.offsetWidth, height = element.offsetHeight;
      if (!width || !height) return;
      for (const node of [filter.current, field.current, light.current]) {
        node?.setAttribute("width", String(width));
        node?.setAttribute("height", String(height));
      }
      const texture = textureFor(width, height, window.devicePixelRatio, thickness, curvature, radius);
      const key = JSON.stringify(texture);
      if (key === active || key === requested) return;
      cancel();
      requested = key;
      const apply = (maps: OpticalMaps | undefined) => {
        if (done || requested !== key) return;
        requested = "";
        if (!maps) { clear(); return; }
        remember(key, maps);
        field.current?.setAttribute("href", maps.field);
        light.current?.setAttribute("href", maps.light);
        element.style.setProperty("--eg-filter", `url(#${id})`);
        element.dataset.optical = "true";
        active = key;
      };
      const existing = cache.get(key);
      if (existing) { apply(existing); return; }
      const fallback = () => apply(canvasMaps(texture));
      if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") { fallback(); return; }
      try {
        const pending = new Worker(new URL("./optical.worker.ts", import.meta.url), { type: "module" });
        job = pending;
        pending.onmessage = ({ data }: MessageEvent<{ maps?: OpticalMaps }>) => {
          if (job !== pending) return;
          cancel();
          if (data.maps) apply(data.maps);
          else fallback();
        };
        pending.onerror = (event) => {
          event.preventDefault();
          if (job !== pending) return;
          cancel();
          fallback();
        };
        pending.postMessage(texture);
      } catch {
        cancel();
        fallback();
      }
    };

    const schedule = () => { clearTimeout(timeout); timeout = window.setTimeout(draw, 48); };
    let density = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    const densityChanged = () => {
      density.removeEventListener("change", densityChanged);
      density = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
      density.addEventListener("change", densityChanged);
      schedule();
    };
    density.addEventListener("change", densityChanged);
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", draw);
    draw();
    return () => {
      done = true;
      observer.disconnect();
      density.removeEventListener("change", densityChanged);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", draw);
      clearTimeout(timeout);
      cancel();
    };
  }, [id, thickness, curvature, radius, enabled]);

  return <>
    <svg className="eg-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter ref={filter} id={id} x="0" y="0" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={look.blur} result="softened" />
          <feImage ref={field} x="0" y="0" preserveAspectRatio="none" result="field" />
          <feDisplacementMap in="softened" in2="field" scale={opticalScale * look.refraction}
            xChannelSelector="R" yChannelSelector="G" result="refracted" />
          <feImage ref={light} x="0" y="0" preserveAspectRatio="none" result="specular" />
          <feComponentTransfer in="specular" result="rim">
            <feFuncA type="linear" slope={look.specular} />
          </feComponentTransfer>
          <feBlend in="refracted" in2="rim" mode="screen" />
        </filter>
      </defs>
    </svg>
    <div ref={root} className={"eg-glass " + className} aria-hidden="true"
      style={{ "--eg-blur": look.blur + 1 + "px", "--eg-sheen": Math.min(.85, look.specular * .48) } as CSSProperties} />
  </>;
}
