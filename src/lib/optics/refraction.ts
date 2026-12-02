export function refractedAngle(angle: number, index = 1.5): number {
  return Math.asin(Math.sin(angle) / index);
}

export function rimShift(distance: number, bezel: number, thickness = 14, curvature = 4): number {
  if (distance < 0 || distance >= bezel || bezel <= 0) return 0;
  const u = 1 - Math.max(0.002, distance / bezel);
  // Analytic derivative of h = thickness * (1 - u^p)^(1/p).
  const slope = (thickness / bezel) * u ** (curvature - 1) /
    Math.max(1e-8, 1 - u ** curvature) ** (1 - 1 / curvature);
  const normalTilt = Math.atan(slope);
  return Math.min(18, thickness * Math.tan(normalTilt - refractedAngle(normalTilt)));
}

export type RimProfile = { radius?: number; thickness?: number; curvature?: number };

export function capsuleVector(x: number, y: number, width: number, height: number, profile: RimProfile = {}) {
  const halfWidth = width / 2, halfHeight = height / 2;
  const radius = Math.min(halfWidth, halfHeight, profile.radius ?? Infinity);
  const offsetX = x - halfWidth, offsetY = y - halfHeight;
  const qx = Math.abs(offsetX) - (halfWidth - radius), qy = Math.abs(offsetY) - (halfHeight - radius);
  const dx = Math.max(qx, 0), dy = Math.max(qy, 0);
  const length = Math.hypot(dx, dy);
  const distance = radius - length - Math.min(Math.max(qx, qy), 0);
  const nx = Math.sign(offsetX) * (length ? dx / length : Number(qx > qy));
  const ny = Math.sign(offsetY) * (length ? dy / length : Number(qy >= qx));
  const shift = rimShift(distance, Math.min(16, radius * 0.58), profile.thickness, profile.curvature);
  return { x: -nx * shift, y: -ny * shift, nx, ny, distance };
}

export function encodeShift(value: number, scale = 36) {
  return Math.round(255 * Math.max(0, Math.min(1, 0.5 + value / scale)));
}
