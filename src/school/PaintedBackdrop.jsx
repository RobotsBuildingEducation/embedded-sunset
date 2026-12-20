import React, { memo, useId, useMemo } from "react";
import { WORLD } from "./campus.js";
import { random } from "./sketch.js";

// The non-WebGL stage keeps its blueprint and hit targets. Batch strips
// of paint into a handful of SVG paths behind the interactive drawing.
const ground = WORLD.ground;
const width = WORLD.width;
const day = ["#eeb470", "#b34146", "#3d5297", "#247d73", "#efd879", "#1c3654", "#ed7852", "#5a8eb9"];
const night = ["#564367", "#632e59", "#253573", "#135465", "#feb957", "#0c1b42", "#a9464f", "#385ea1"];

function landscape() {
  const rand = random(713);
  const layers = [];
  const brush = (color, x, y, w, h, angle) => {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const point = (u, v) => `${Math.round(x + u * w * c - v * h * s)} ${Math.round(y + u * w * s + v * h * c)}`;
    const sweep = rand() - 0.5;
    const path = `M${point(-0.51, 0)} Q${point(0, -0.65 + sweep)} ${point(0.5, -0.35)} L${point(0.38, 0)} ${point(0.48, 0.21)} Q${point(0.06, 0.73 + sweep)} ${point(-0.45, 0.36)}Z`;
    layers[color] = (layers[color] || "") + path;
  };
  for (let i = 0; i < 900; i++) {
    const x = rand() * (width + 1200) - 600;
    const y = rand() * 1120 - 320;
    brush([0, 2, 6, 7][i % 4], x, y, 100 + rand() * 230, rand() * 70 + 14, -0.26 + 0.22 * Math.sin(x / 170));
  }
  const sky = layers.splice(0);
  for (let x = -600; x < width + 600; x += 12) {
    const peak = ground - 240 + Math.sin(x / 81) * 48 + Math.cos(x / 151) * 105;
    for (let i = 0; i < 9; i++) {
      const y = peak + (ground - peak) * rand();
      brush([2, 3, 5, 7][i % 4], x, y, 36 + rand() * 157, 20 + rand() * 67, -1.12 + rand() * 0.92);
    }
  }
  const ridges = layers.splice(0);
  for (let i = 0; i < 2600; i++) {
    const x = rand() * (width + 1200) - 600;
    const y = ground - rand() * Math.max(32, 128 + 68 * Math.sin(x / 46));
    brush(i % 8, x, y, 13 + rand() * 64, 5 + rand() * 23, rand() * 3.14);
  }
  const blooms = layers.splice(0);
  for (let i = 0; i < 1850; i++) {
    const x = rand() * (width + 1200) - 600,
      y = ground + rand() ** 2 * 720;
    const a = 0.31 * Math.sin(x / 146) + rand() * 0.21;
    brush(i % 8, x, y, 32 + rand() * 182, 4 + rand() * 35, a);
    brush(i % 8, x, y + rand() * 21, 57 + rand() * 138, 2, a);
  }
  const yard = layers.splice(0);
  // The phone map looks out across much more meadow than a close-up.
  // Lay down wider strokes towards the bottom of that view.
  for (let i = 0; i < 1600; i++) {
    const x = rand() * (width + 1200) - 600;
    const y = 160 + rand() ** 2 * 3100;
    const scale = Math.sqrt(y / 220);
    const a = 0.18 * Math.sin(x / 123 + y / 196) + rand() * 0.27;
    brush(i % 5, x, ground + y, scale * (58 + rand() * 142), scale * (3 + rand() * 22), a);
  }
  return { sky, ridges, blooms, yard, meadow: layers };
}

export default memo(function PaintedBackdrop({ dark }) {
  const strokes = useMemo(landscape, []);
  const field = useId();
  const colors = dark ? night : day;
  const greens = dark
    ? ["#101e43", "#132f5c", "#11486b", "#25437a", "#19606c"]
    : ["#13505b", "#168470", "#236076", "#66a566", "#babb5b"];
  const layer = (paths, palette = colors) => paths.map((d, i) => <path key={i} d={d} fill={palette[i]} />);
  return (
    <g pointerEvents="none">
      <g opacity=".38">{layer(strokes.sky)}</g>
      <g opacity=".43">{layer(strokes.ridges)}</g>
      <g opacity=".84">{layer(strokes.blooms)}</g>
      <rect x={-1800} y={ground} width={width + 3600} height={7000} fill={dark ? "#252856" : "#df9c6b"} />
      <g opacity=".48">{layer(strokes.yard)}</g>
      <defs>
        <linearGradient id={field} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={greens[1]} stopOpacity="0" />
          <stop offset=".045" stopColor={greens[1]} />
          <stop offset=".48" stopColor={greens[0]} />
        </linearGradient>
      </defs>
      <rect x={-1800} y={ground + 80} width={width + 3600} height={7000} fill={`url(#${field})`} />
      <g opacity=".54">{layer(strokes.meadow, greens)}</g>
    </g>
  );
});
