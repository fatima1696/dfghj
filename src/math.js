// Deterministic math, easing, color interpolation, and 2-bone IK utilities

export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (a === b ? 0 : clamp((v - a) / (b - a), 0, 1));
export const remap = (inMin, inMax, outMin, outMax, v) =>
  lerp(outMin, outMax, invLerp(inMin, inMax, v));

export const smoothstep = (e0, e1, x) => {
  const t = invLerp(e0, e1, x);
  return t * t * (3 - 2 * t);
};

export const smootherstep = (e0, e1, x) => {
  const t = invLerp(e0, e1, x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t, s = 1.45) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
export const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t), 4);
export const easeInOutQuart = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
};

export function hash11(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToRgba(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

export function lerpColor(hexA, hexB, t) {
  const p = clamp(t, 0, 1);
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(lerp(a.r, b.r, p));
  const g = Math.round(lerp(a.g, b.g, p));
  const bl = Math.round(lerp(a.b, b.b, p));
  return `rgb(${r}, ${g}, ${bl})`;
}

// 2-bone analytic inverse kinematics for multi-joint arms and legs
export function solveTwoBoneIK(rootX, rootY, targetX, targetY, len1, len2, flip = false) {
  let dx = targetX - rootX;
  let dy = targetY - rootY;
  let dist = Math.hypot(dx, dy);
  const maxReach = Math.max(0.001, len1 + len2 - 0.5);
  const minReach = Math.abs(len1 - len2) + 0.5;
  if (dist > maxReach) {
    dx = (dx / dist) * maxReach;
    dy = (dy / dist) * maxReach;
    dist = maxReach;
  } else if (dist < minReach) {
    dx = (dx / (dist || 1)) * minReach;
    dy = (dy / (dist || 1)) * minReach;
    dist = minReach;
  }

  const baseAngle = Math.atan2(dy, dx);
  const cosAngle1 = clamp((len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist), -1, 1);
  const angleOffset = Math.acos(cosAngle1) * (flip ? -1 : 1);
  const jointAngle = baseAngle + angleOffset;

  const midX = rootX + Math.cos(jointAngle) * len1;
  const midY = rootY + Math.sin(jointAngle) * len1;
  const endX = rootX + dx;
  const endY = rootY + dy;

  return {
    midX,
    midY,
    endX,
    endY,
    angle1: jointAngle,
    angle2: Math.atan2(endY - midY, endX - midX),
  };
}
