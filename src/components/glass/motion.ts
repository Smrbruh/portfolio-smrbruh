import { advanceLens, createLens, lensShape, nearestSlot, rest, spring, step, type Lens, type Slot } from "@/lib/optics/spring";
import { glassDefaults, type GlassSettings } from "./settings";

export function attachDockMotion(root: HTMLDivElement) {
  const nav = root.querySelector<HTMLElement>(".eg-nav")!;
  const body = root.querySelector<HTMLElement>(".eg-lens-body")!;
  const trail = root.querySelector<SVGPathElement>(".eg-trail path")!;
  const neck = root.querySelector<SVGPathElement>(".eg-neck path")!;
  const menu = root.querySelector<HTMLElement>(".eg-menu")!;
  const menuMaterial = root.querySelector<HTMLElement>(".eg-menu-material")!;
  const menuContent = root.querySelector<HTMLElement>(".eg-menu-content")!;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const opening = spring(0), pressure = spring(0);
  let settings = glassDefaults;
  let slots: Slot[] = [];
  let lens: Lens | undefined;
  let key = "home";
  let pull: number | undefined;
  let menuOpen = false, pressed = false, hover = 0;
  let id = 0, last = 0, width = 1, height = 1, lensWidth = 108, lensHeight = 50;
  let reduced = media.matches;
  let trace = false;
  let dockLeft = 0, lastMenu = -1;
  let previousPreview: HTMLElement | null = null;

  const inset = 4, itemGap = 5;
  const slot = (name: string) => slots.find((item) => item.key === name);

  function paint(timestamp: number) {
    id = 0;
    const selected = slot(key);
    if (!lens || !selected || document.hidden) { delete root.dataset.moving; return; }
    const start = trace ? performance.now() : 0;
    const dt = last ? (timestamp - last) / 1000 : 1 / 60;
    last = timestamp;
    const half = (selected.right - selected.left) / 2;
    const center = pull === undefined ? (selected.left + selected.right) / 2 + hover :
      Math.max(half + 5, Math.min(width - half - 5, pull));
    const target = { key, left: center - half, right: center + half };
    const moving = advanceLens(lens, target, dt, settings.stiffness, settings.damping, settings.trail, reduced);
    const openTarget = menuOpen ? 1 : 0, pressTarget = pressed ? 1 : 0;
    step(opening, openTarget, dt, settings.stiffness * .86, settings.damping, reduced);
    step(pressure, pressTarget, dt, 390, 26, reduced);
    const shape = lensShape(lens, reduced ? 0 : settings.stretch, pressure.value, width - inset * 2);
    const lensX = shape.center - lensWidth / 2 + inset;
    body.style.transform = `translate3d(${lensX.toFixed(2)}px,-50%,0) scale(${(shape.width / lensWidth).toFixed(4)},${shape.heightRatio.toFixed(4)})`;
    body.style.setProperty("--eg-press", pressure.value.toFixed(3));

    if (!reduced && settings.metaball && Math.abs(shape.speed) > 55) {
      const direction = Math.sign(shape.speed);
      const rim = lensX + lensWidth / 2 - direction * shape.width * .36;
      const tail = Math.max(7, Math.min(width - 7, rim - direction * Math.min(105, Math.abs(shape.speed) * .072) * settings.metaball));
      const mid = height / 2, radius = lensHeight * shape.heightRatio * .32;
      const join = rim + direction * shape.width * .18, neckX = tail + (rim - tail) * .65;
      trail.setAttribute("d", `M${tail},${mid} C${neckX},${mid - 3} ${rim},${mid - radius} ${join},${mid - radius}
        L${join},${mid + radius} C${rim},${mid + radius} ${neckX},${mid + 3} ${tail},${mid}Z`);
      trail.style.opacity = String(Math.min(.86, Math.abs(shape.speed) / 1250) * settings.metaball);
    } else if (trail.hasAttribute("d")) trail.removeAttribute("d");

    const p = opening.value;
    const reveal = Math.max(0, Math.min(1, p));
    if (lastMenu !== p) {
      lastMenu = p;
      menu.style.visibility = reveal > .002 || menuOpen ? "visible" : "hidden";
      menuMaterial.style.transform = `translate3d(0,${((1 - p) * 19).toFixed(2)}px,0) scale(${(.83 + p * .17).toFixed(4)},${(.64 + p * .36).toFixed(4)})`;
      menuMaterial.style.setProperty("--eg-menu-opacity", String(reveal));
      menuContent.style.transform = `translate3d(0,${((1 - p) * 11).toFixed(2)}px,0)`;
      menuContent.style.opacity = String(reveal ** 1.3);
      if (!reduced && reveal > .035 && settings.metaball) {
        const join = slot("index") ?? selected;
        const x = (join.left + join.right) / 2;
        const grip = (11 + 16 * Math.sin(reveal * Math.PI)) * settings.metaball;
        const top = 19 - 15 * reveal;
        neck.setAttribute("d", `M${x - grip * 1.9},${top} C${x - grip * .5},${top + 8} ${x - grip * .42},40 ${x - grip * 1.7},50
          L${x + grip * 1.7},50 C${x + grip * .42},40 ${x + grip * .5},${top + 8} ${x + grip * 1.9},${top}Z`);
        neck.style.opacity = String(reveal * (.27 + .64 * Math.sin(reveal * Math.PI)));
      } else if (neck.hasAttribute("d")) neck.removeAttribute("d");
    }

    if (trace) root.dispatchEvent(new CustomEvent("glassframe", { detail: {
      time: timestamp, work: performance.now() - start, width: shape.width, heightRatio: shape.heightRatio,
      x: lensX, speed: shape.speed, menu: p,
    } }));
    if (moving || opening.value !== openTarget || pressure.value !== pressTarget) {
      root.dataset.moving = "true";
      id = requestAnimationFrame(paint);
    } else {
      last = 0;
      delete root.dataset.moving;
    }
  }

  function wake() {
    if (document.hidden) return;
    if (reduced) {
      cancelAnimationFrame(id);
      id = 0;
      rest(opening, menuOpen ? 1 : 0);
      rest(pressure, pressed ? 1 : 0);
      paint(performance.now());
    } else if (!id) {
      trace = root.hasAttribute("data-measure-glass");
      last = 0;
      id = requestAnimationFrame(paint);
    }
  }

  function measure() {
    const box = root.getBoundingClientRect();
    dockLeft = box.left;
    width = box.width;
    height = box.height;
    lastMenu = -1;
    lensWidth = body.offsetWidth;
    lensHeight = body.offsetHeight;
    slots = Array.from(nav.querySelectorAll<HTMLElement>("[data-eg-item]")).map((element) => {
      const frame = element.getBoundingClientRect();
      return { key: element.dataset.egItem!, left: frame.left - dockLeft - inset + itemGap, right: frame.right - dockLeft - inset - itemGap };
    });
    root.querySelector(".eg-trail")?.setAttribute("viewBox", `0 0 ${width} ${height}`);
    root.querySelector(".eg-neck")?.setAttribute("viewBox", `0 0 ${width} 50`);
    const initial = slot(key);
    if (!lens && initial) lens = createLens(initial);
    if (lens) {
      root.dataset.ready = "true";
      wake();
    }
  }

  function preview(next?: string) {
    if (previousPreview?.dataset.egItem === next) return;
    if (previousPreview) delete previousPreview.dataset.preview;
    previousPreview = next ? nav.querySelector(`[data-eg-item="${next}"]`) : null;
    if (previousPreview) previousPreview.dataset.preview = "true";
  }

  const motionChange = () => { reduced = media.matches; wake(); };
  const visibility = () => {
    if (document.hidden) { cancelAnimationFrame(id); id = 0; last = 0; delete root.dataset.moving; }
    else wake();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  for (const node of nav.children) if (node instanceof HTMLElement) observer.observe(node);
  media.addEventListener("change", motionChange);
  document.addEventListener("visibilitychange", visibility);

  return {
    configure(next: GlassSettings) { settings = next; lastMenu = -1; wake(); },
    go(next: string, snap = false) {
      key = next;
      hover = 0;
      if (snap) {
        const destination = slot(key);
        if (destination) lens = createLens(destination);
      }
      wake();
    },
    measure,
    show(open: boolean) { menuOpen = open; wake(); },
    press(down: boolean) { pressed = down; wake(); },
    attract(clientX?: number) {
      const anchor = slot(key);
      hover = clientX === undefined || !anchor || reduced ? 0 :
        Math.min(6.5, Math.max(-6.5, (clientX - dockLeft - (anchor.left + anchor.right) / 2) * .043));
      body.style.setProperty("--eg-shine-x", (50 + hover * 3.5) + "%");
      wake();
    },
    drag(clientX: number) {
      pull = clientX - dockLeft;
      const result = nearestSlot(slots, pull);
      if (result) key = result.key;
      preview(result?.key);
      root.dataset.dragging = "true";
      wake();
      return result?.key;
    },
    release() { pull = undefined; preview(); delete root.dataset.dragging; pressed = false; wake(); },
    covers(clientX: number) {
      const region = body.getBoundingClientRect();
      return clientX >= region.left && clientX <= region.right;
    },
    dispose() {
      observer.disconnect();
      media.removeEventListener("change", motionChange);
      document.removeEventListener("visibilitychange", visibility);
      cancelAnimationFrame(id);
    },
  };
}

export type DockMotion = ReturnType<typeof attachDockMotion>;
