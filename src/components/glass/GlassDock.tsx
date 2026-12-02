"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { releaseTarget } from "@/lib/optics/spring";
import { GlassSurface } from "./GlassSurface";
import { attachDockMotion, type DockMotion } from "./motion";
import { glassDefaults, type GlassSettings } from "./settings";

export type GlassItem = { key: string; label: string; href?: string; icon?: ReactNode; current?: "page" | "location" };
type Selection = { key: string; path: string; superseded: Set<string> };
type Pointer = { id: number; x: number; y: number; eligible: boolean; dragging: boolean; preview?: string };

export function GlassDock({
  items, active, route, select, menuLabel, indexLabel, navigationLabel, language, menu, settings = glassDefaults,
}: {
  items: GlassItem[];
  active: string;
  route: string;
  select: (item: GlassItem) => void;
  indexLabel: string;
  menuLabel: string;
  navigationLabel: string;
  language?: string;
  menu: ReactNode;
  settings?: GlassSettings;
}) {
  const [open, setOpen] = useState(false);
  const [openedOnce, setOpenedOnce] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const indexButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const motion = useRef<DockMotion | undefined>(undefined);
  const pending = useRef<Selection | undefined>(undefined);
  const gesture = useRef<Pointer | undefined>(undefined);
  const ignoreClickBefore = useRef(0);
  const panelId = useId();
  const focusFrame = useRef(0);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const driver = attachDockMotion(element);
    motion.current = driver;
    return () => { cancelAnimationFrame(focusFrame.current); driver.dispose(); motion.current = undefined; };
  }, []);

  useLayoutEffect(() => { motion.current?.configure(settings); }, [settings]);
  useLayoutEffect(() => {
    const wanted = pending.current;
    if (wanted?.path === route || (wanted && !wanted.superseded.has(route))) pending.current = undefined;
    motion.current?.go(pending.current?.key ?? active);
    motion.current?.measure();
  }, [active, route]);

  useEffect(() => {
    const back = () => { pending.current = undefined; motion.current?.show(false); setOpen(false); };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  function remember(key: string, path?: string) {
    if (!path || path === route) { pending.current = undefined; return; }
    const superseded = new Set(pending.current?.superseded);
    if (pending.current) superseded.add(pending.current.path);
    superseded.add(route);
    pending.current = { key, path, superseded };
  }

  function dismiss(destination?: string, key?: string) {
    if (destination) remember(key ?? "index", destination);
    motion.current?.go(key ?? pending.current?.key ?? active);
    motion.current?.show(false);
    setOpen(false);
  }

  function launch(key: string, keyboard = false) {
    if (key === "index") {
      if (open) dismiss();
      else {
        setOpenedOnce(true);
        setOpen(true);
        motion.current?.go("index");
        motion.current?.show(true);
        if (keyboard) focusFrame.current = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true }));
      }
      return;
    }
    const item = items.find((entry) => entry.key === key);
    if (!item) return;
    remember(key, item.href);
    motion.current?.go(key);
    motion.current?.show(false);
    setOpen(false);
    select(item);
  }

  useEffect(() => {
    if (!open) return;
    const close = () => {
      motion.current?.go(pending.current?.key ?? active);
      motion.current?.show(false);
      setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      indexButton.current?.focus({ preventScroll: true });
    };
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open, active]);

  function start(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const item = event.target instanceof Element ? event.target.closest("[data-eg-item]") : null;
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false,
      eligible: Boolean(item && motion.current?.covers(event.clientX)),
    };
    motion.current?.press(true);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const pointer = gesture.current;
    if (!pointer || pointer.id !== event.pointerId) {
      if (event.pointerType !== "touch") motion.current?.attract(event.clientX);
      return;
    }
    if (!pointer.eligible) return;
    const dx = Math.abs(event.clientX - pointer.x), dy = Math.abs(event.clientY - pointer.y);
    if (!pointer.dragging) {
      if (dy > 7 && dy > dx) { pointer.eligible = false; return; }
      if (dx < 7 || dx < dy * 1.1) return;
      pointer.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    pointer.preview = motion.current?.drag(event.clientX);
  }

  function finish(event: PointerEvent<HTMLElement>, cancelled = false) {
    const pointer = gesture.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    gesture.current = undefined;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    motion.current?.release();
    if (!pointer.dragging) return;
    ignoreClickBefore.current = event.timeStamp + 360;
    const current = open ? "index" : pending.current?.key ?? active;
    const destination = releaseTarget(current, pointer.preview, pointer.dragging, cancelled);
    if (cancelled || destination === current) motion.current?.go(current);
    else launch(destination);
  }

  return <div className="eg-dock" ref={root} data-glass-dock="" lang={language}
    style={{ "--eg-width": settings.width + "px", "--eg-height": settings.height + "px" } as CSSProperties}>
    <svg className="eg-neck" aria-hidden="true" preserveAspectRatio="none"><path /></svg>
    <GlassSurface className="eg-outer" look={settings} />
    <svg className="eg-trail" aria-hidden="true" preserveAspectRatio="none"><path /></svg>
    <div className="eg-lens-body" aria-hidden="true">
      <GlassSurface className="eg-lens" look={{ ...settings, thickness: settings.thickness * .87, refraction: settings.refraction * 1.07, blur: settings.blur * .57, specular: settings.specular * 1.17 }} />
      <div className="eg-lens-reflection" />
    </div>
    <nav className="eg-nav" aria-label={navigationLabel}
      onPointerDown={start} onPointerMove={move}
      onPointerUp={(event) => finish(event)} onPointerCancel={(event) => finish(event, true)}
      onLostPointerCapture={(event) => { if (event.target === event.currentTarget) finish(event, true); }}
      onPointerLeave={() => {
        if (!gesture.current?.dragging) {
          gesture.current = undefined;
          motion.current?.press(false);
          motion.current?.attract();
        }
      }}
      onClickCapture={(event) => {
        if (event.detail && event.timeStamp < ignoreClickBefore.current) { event.preventDefault(); event.stopPropagation(); }
      }}>
      {items.map((item) => {
        const content = item.icon ? <><span className="eg-home-label">{item.label}</span>{item.icon}</> : item.label;
        const attributes = { "data-eg-item": item.key, "aria-current": item.current, "aria-label": item.icon ? item.label : undefined };
        return item.href ? <Link key={item.key} href={item.href} prefetch={false} {...attributes}
          onNavigate={(event) => { event.preventDefault(); launch(item.key); }}>{content}</Link> :
          <button key={item.key} type="button" {...attributes} onClick={() => launch(item.key)}>{content}</button>;
      })}
      <button type="button" data-eg-item="index" ref={indexButton} aria-expanded={open} aria-controls={panelId}
        aria-current={active === "index" ? "location" : undefined} onClick={(event) => launch("index", event.detail === 0)}>
        {indexLabel} <span aria-hidden="true" className="eg-index-sign">{open ? "−" : "+"}</span>
      </button>
    </nav>
    <div className="eg-menu" aria-hidden={!open} inert={!open} ref={panel} id={panelId}>
      <div className="eg-menu-material"><GlassSurface className="eg-menu-glass" look={settings} radius={27} enabled={openedOnce} /></div>
      <nav className="eg-menu-content" aria-label={menuLabel} onClick={(event) => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const item = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-eg-menu-target]") : null;
        if (item) dismiss(item.dataset.egDestination, item.dataset.egMenuTarget);
      }}>{menu}</nav>
    </div>
  </div>;
}
