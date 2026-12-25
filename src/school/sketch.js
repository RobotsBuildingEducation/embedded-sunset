// Hand-drawn ink. Every shape in the school is drawn with these helpers so
// it looks sketched with a pen, like a page from a notebook. Pure and
// deterministic: the same seed always draws the same wobble, and a second
// seed draws the same shape again with a different wobble, which is how
// characters "boil" like hand-drawn animation.

export function random(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  const value = String(text);
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const n = (value) => Math.round(value * 10) / 10;
const jitter = (rnd, amount) => (rnd() - 0.5) * 2 * amount;

// One pen stroke from a to b: slightly bowed, slightly off at the ends.
export function stroke(x1, y1, x2, y2, rnd, rough = 1) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const wobble = Math.min(length * 0.012, 1.8) * rough;
  const bow = Math.min(length * 0.03, 5) * rough;
  const nx = -(y2 - y1) / length;
  const ny = (x2 - x1) / length;
  const sx = x1 + jitter(rnd, wobble);
  const sy = y1 + jitter(rnd, wobble);
  const ex = x2 + jitter(rnd, wobble);
  const ey = y2 + jitter(rnd, wobble);
  const b1 = jitter(rnd, bow);
  const b2 = b1 * 0.6 + jitter(rnd, bow * 0.4);
  const c1x = sx + (ex - sx) * 0.33 + nx * b1;
  const c1y = sy + (ey - sy) * 0.33 + ny * b1;
  const c2x = sx + (ex - sx) * 0.68 + nx * b2;
  const c2y = sy + (ey - sy) * 0.68 + ny * b2;
  return `M${n(sx)} ${n(sy)}C${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(ex)} ${n(ey)}`;
}

// A pen line is drawn twice, the way people sketch.
export function line(x1, y1, x2, y2, rnd, { rough = 1, double = true } = {}) {
  const first = stroke(x1, y1, x2, y2, rnd, rough);
  return double ? first + stroke(x1, y1, x2, y2, rnd, rough * 0.8) : first;
}

export function polyline(points, rnd, options = {}) {
  let d = "";
  for (let i = 0; i < points.length - 1; i += 1) {
    d += line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], rnd, options);
  }
  return d;
}

export function polygon(points, rnd, options = {}) {
  return polyline([...points, points[0]], rnd, options);
}

export const rectPoints = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export function rect(x, y, w, h, rnd, options = {}) {
  return polygon(rectPoints(x, y, w, h), rnd, options);
}

// A smooth curve through points (Catmull-Rom as cubic Béziers).
export function curve(points, rnd, { rough = 1, closed = false } = {}) {
  if (points.length < 2) return "";
  const pts = points.map(([x, y]) => [x + jitter(rnd, 0.9 * rough), y + jitter(rnd, 0.9 * rough)]);
  const at = (i) => (closed ? pts[(i + pts.length) % pts.length] : pts[Math.max(0, Math.min(pts.length - 1, i))]);
  const count = closed ? pts.length : pts.length - 1;
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < count; i += 1) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(
      p2[1] - (p3[1] - p1[1]) / 6,
    )} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}

// A hand-drawn ellipse: the pen overshoots where it started.
export function ellipse(cx, cy, rx, ry, rnd, { rough = 1, loops = 1 } = {}) {
  const steps = Math.max(8, Math.round((rx + ry) / 6));
  const start = rnd() * Math.PI * 2;
  const overshoot = 0.35 + rnd() * 0.25;
  const total = Math.PI * 2 * loops + overshoot;
  const points = [];
  for (let i = 0; i <= steps * loops + 2; i += 1) {
    const angle = start + (total * i) / (steps * loops + 2);
    const grow = 1 + jitter(rnd, 0.05 * rough);
    points.push([cx + Math.cos(angle) * rx * grow, cy + Math.sin(angle) * ry * grow]);
  }
  return curve(points, rnd, { rough: rough * 0.4 });
}

// Closed outline for fills (no overshoot), so color sits inside the ink.
export function blob(cx, cy, rx, ry, rnd, rough = 1) {
  const steps = Math.max(8, Math.round((rx + ry) / 7));
  const points = [];
  for (let i = 0; i < steps; i += 1) {
    const angle = (Math.PI * 2 * i) / steps;
    const grow = 1 + jitter(rnd, 0.06 * rough);
    points.push([cx + Math.cos(angle) * rx * grow, cy + Math.sin(angle) * ry * grow]);
  }
  return curve(points, rnd, { rough: rough * 0.3, closed: true }) + "Z";
}

// A filled region drawn slightly off its outline, like marker color.
export function fillPath(points, rnd, offset = 2) {
  const dx = jitter(rnd, offset);
  const dy = jitter(rnd, offset);
  return (
    points.map(([x, y], i) => `${i ? "L" : "M"}${n(x + dx + jitter(rnd, 1))} ${n(y + dy + jitter(rnd, 1))}`).join("") + "Z"
  );
}

const rotate = ([x, y], angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c - y * s, x * s + y * c];
};

// Pencil hatching inside any polygon.
export function hatchSegments(points, { gap = 9, angle = -0.72 } = {}) {
  const turned = points.map((p) => rotate(p, -angle));
  const ys = turned.map((p) => p[1]);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const segments = [];
  for (let y = top + gap / 2; y < bottom; y += gap) {
    const xs = [];
    for (let i = 0; i < turned.length; i += 1) {
      const [ax, ay] = turned[i];
      const [bx, by] = turned[(i + 1) % turned.length];
      if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      if (xs[i + 1] - xs[i] < 2) continue;
      segments.push([rotate([xs[i] + 1, y], angle), rotate([xs[i + 1] - 1, y], angle)]);
    }
  }
  return segments;
}

export function hatch(points, rnd, options = {}) {
  return hatchSegments(points, options)
    .map(([a, b]) => stroke(a[0], a[1], b[0], b[1], rnd, 0.5))
    .join("");
}

// The scribble inside the idea cloud: loops that wander inside an ellipse.
export function scribble(cx, cy, rx, ry, rnd, turns = 9) {
  const points = [];
  const count = turns * 6;
  for (let i = 0; i < count; i += 1) {
    const angle = i * 2.35 + jitter(rnd, 0.4);
    const reach = 0.35 + rnd() * 0.65;
    points.push([cx + Math.cos(angle) * rx * reach, cy + Math.sin(angle) * ry * reach]);
  }
  return curve(points, rnd, { rough: 0.6 });
}

// Approximate length of a path made by these helpers (for draw-on timing).
export function roughLength(points) {
  let total = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    total += Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
  }
  return total;
}
