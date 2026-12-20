import React, { useMemo } from "react";
import {
  blob,
  curve,
  ellipse,
  fillPath,
  hatch,
  line,
  polygon,
  polyline,
  random,
  rectPoints,
  scribble as scribblePath,
} from "./sketch.js";

// Small drawing kit on top of sketch.js. Every helper returns SVG elements
// styled by school.css: `sk-fill tone-*` for marker color, `sk-hatch` for
// pencil shading and `sk-ink` for pen lines.

let keyCounter = 0;
const k = () => (keyCounter = (keyCounter + 1) % 1e9);

export const inkPath = (d, extra = "") => <path key={k()} d={d} className={"sk-ink" + (extra ? " " + extra : "")} />;
export const fillEl = (d, tone, extra = "") => (
  <path key={k()} d={d} className={`sk-fill tone-${tone}` + (extra ? " " + extra : "")} />
);
export const hatchEl = (d, tone) => <path key={k()} d={d} className={`sk-hatch tone-${tone}`} />;

export function roundedPoints(x, y, w, h, r = 8) {
  const pts = [];
  const corner = (cx, cy, start) => {
    for (let i = 0; i <= 2; i += 1) {
      const a = start + (Math.PI / 2) * (i / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  corner(x + w - r, y + r, -Math.PI / 2);
  corner(x + w - r, y + h - r, 0);
  corner(x + r, y + h - r, Math.PI / 2);
  corner(x + r, y + r, Math.PI);
  return pts;
}

// A filled, outlined box. `round` draws a rounded, hand-drawn outline.
export function box(rnd, x, y, w, h, tone, { gap = 0, round = 0, cls = "" } = {}) {
  const pts = round ? roundedPoints(x, y, w, h, round) : rectPoints(x, y, w, h);
  const out = [];
  if (tone && tone !== "none") out.push(fillEl(fillPath(pts, rnd, 1.6), tone));
  if (gap) out.push(hatchEl(hatch(pts, rnd, { gap }), tone));
  out.push(inkPath(round ? curve(pts, rnd, { closed: true, rough: 0.5 }) + curve(pts, rnd, { closed: true, rough: 0.7 }) : polygon(pts, rnd), cls));
  return out;
}

export function shape(rnd, pts, tone, { gap = 0, cls = "" } = {}) {
  const out = [];
  if (tone && tone !== "none") out.push(fillEl(fillPath(pts, rnd, 1.6), tone));
  if (gap) out.push(hatchEl(hatch(pts, rnd, { gap }), tone));
  out.push(inkPath(polygon(pts, rnd), cls));
  return out;
}

export function oval(rnd, cx, cy, rx, ry, tone, { cls = "", gap = 0 } = {}) {
  const out = [];
  if (tone && tone !== "none") out.push(fillEl(blob(cx + (rnd() - 0.5) * 2, cy + (rnd() - 0.5) * 2, rx, ry, rnd), tone));
  if (gap) {
    const pts = Array.from({ length: 16 }, (_, i) => [cx + Math.cos((i / 16) * Math.PI * 2) * rx, cy + Math.sin((i / 16) * Math.PI * 2) * ry]);
    out.push(hatchEl(hatch(pts, rnd, { gap }), tone));
  }
  out.push(inkPath(ellipse(cx, cy, rx, ry, rnd), cls));
  return out;
}

export const pen = (rnd, pts, cls = "") => inkPath(polyline(pts, rnd), cls);
export const penCurve = (rnd, pts, cls = "") => inkPath(curve(pts, rnd) + curve(pts, rnd, { rough: 0.6 }), cls);
export const penLine = (rnd, x1, y1, x2, y2, cls = "") => inkPath(line(x1, y1, x2, y2, rnd), cls);
export const dot = (cx, cy, r, cls = "sk-dot") => <ellipse key={k()} cx={cx} cy={cy} rx={r} ry={r} className={cls} />;
export const scribbleEl = (rnd, cx, cy, rx, ry, tone, turns) => (
  <path key={k()} d={scribblePath(cx, cy, rx, ry, rnd, turns)} className={`sk-scribble tone-${tone}`} />
);

// Hand-drawn animation: the same drawing with a few different wobbles,
// shown one after another so the lines "boil".
export function Boil({ art, seed = 1, frames = 3, depKey = "" }) {
  const variants = useMemo(
    () => Array.from({ length: frames }, (_, i) => art(random(seed * 131 + i * 7919 + 17))),
    [seed, frames, depKey], // eslint-disable-line react-hooks/exhaustive-deps
  );
  if (frames === 1) return <g>{variants[0]}</g>;
  return (
    <g className="ink-boil">
      {variants.map((node, i) => (
        <g key={i} className={"b b" + i}>
          {node}
        </g>
      ))}
    </g>
  );
}
