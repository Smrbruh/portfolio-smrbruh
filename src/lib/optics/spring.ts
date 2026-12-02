export type Spring = { value: number; velocity: number };
export type Slot = { key: string; left: number; right: number };
export type Lens = { left: Spring; right: Spring; width: Spring };
export const spring = (value: number): Spring => ({ value, velocity: 0 });
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function rest(channel: Spring, position: number) {
  channel.value = position;
  channel.velocity = 0;
}

// Substepped semi-implicit Euler keeps the integration stable at irregular RAF rates.
export function step(channel: Spring, target: number, dt: number, stiffness: number, damping: number, reduced = false) {
  if (reduced) {
    rest(channel, target);
    return;
  }
  const elapsed = clamp(dt, 0, 0.05);
  const count = Math.max(1, Math.ceil(elapsed * 240));
  const h = elapsed / count;
  for (let i = 0; i < count; i++) {
    channel.velocity += (stiffness * (target - channel.value) - damping * channel.velocity) * h;
    channel.value += channel.velocity * h;
  }
  if (Math.abs(target - channel.value) < 0.075 && Math.abs(channel.velocity) < 0.7) rest(channel, target);
}

export function createLens(slot: Slot): Lens {
  return { left: spring(slot.left), right: spring(slot.right), width: spring(slot.right - slot.left) };
}

export function settleLens(lens: Lens, slot: Slot) {
  rest(lens.left, slot.left);
  rest(lens.right, slot.right);
  rest(lens.width, slot.right - slot.left);
}

export function advanceLens(lens: Lens, slot: Slot, dt: number, stiffness: number, damping: number, lag: number, reduced: boolean) {
  if (reduced) {
    settleLens(lens, slot);
    return false;
  }
  const drive = (slot.left + slot.right - lens.left.value - lens.right.value) / 2 +
    (lens.left.velocity + lens.right.velocity) * 0.012;
  const follow = clamp(drive / 52, -1, 1) * lag;
  step(lens.left, slot.left, dt, stiffness * (1 - follow * 0.46), damping);
  step(lens.right, slot.right, dt, stiffness * (1 + follow * 0.46), damping);
  step(lens.width, slot.right - slot.left, dt, stiffness, damping);
  return lens.left.value !== slot.left || lens.right.value !== slot.right || lens.width.value !== slot.right - slot.left;
}

export function lensShape(lens: Lens, stretch: number, press: number, bounds: number) {
  const speed = (lens.left.velocity + lens.right.velocity) / 2;
  const restingWidth = Math.max(30, lens.width.value);
  const edgeStretch = Math.max(0, lens.right.value - lens.left.value - restingWidth);
  const extension = clamp((edgeStretch + Math.abs(speed) * 0.030) * stretch, 0, restingWidth * 0.72);
  const width = Math.min(bounds, restingWidth + extension + restingWidth * press * 0.075);
  const center = clamp((lens.left.value + lens.right.value) / 2, width / 2, bounds - width / 2);
  return { center, width, heightRatio: Math.max(0.55, restingWidth / width) * (1 - press * 0.045), speed, extension };
}

export function nearestSlot(slots: Slot[], x: number): Slot | undefined {
  return slots.reduce<Slot | undefined>((best, slot) =>
    !best || Math.abs((slot.left + slot.right) / 2 - x) < Math.abs((best.left + best.right) / 2 - x) ? slot : best, undefined);
}

export function releaseTarget(active: string, preview: string | undefined, dragged: boolean, cancelled: boolean) {
  return dragged && !cancelled && preview ? preview : active;
}
