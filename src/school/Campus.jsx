import React, { memo, useMemo } from "react";
import { WORLD } from "./campus.js";
import {
  blob,
  curve,
  ellipse,
  fillPath,
  hashSeed,
  hatch,
  line,
  polygon,
  polyline,
  random,
  rectPoints,
  scribble,
} from "./sketch.js";

// The construction site. The whole school is pencilled in faintly from the
// start, like a blueprint on paper; every part the learner earns is inked
// and colored in.

const G = WORLD.ground;

function circlePoints(cx, cy, rx, ry, count = 18) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

function drawShape(shape, rnd, language, key, drawOn) {
  const len = drawOn ? { pathLength: 1 } : null;
  const ink = (d, cls = "") => <path key={key + "i" + cls} d={d} className={"sk-ink" + (cls ? " " + cls : "")} {...len} />;
  const fill = (d, tone) => <path key={key + "f"} d={d} className={`sk-fill tone-${tone}`} />;
  const shade = (pts, tone, gap) =>
    gap ? <path key={key + "h"} d={hatch(pts, rnd, { gap })} className={`sk-hatch tone-${tone}`} {...len} /> : null;

  switch (shape.t) {
    case "rect":
    case "poly": {
      const pts = shape.t === "rect" ? rectPoints(shape.x, shape.y, shape.w, shape.h) : shape.pts;
      return [
        shape.tone !== "none" && fill(fillPath(pts, rnd, 2.2), shape.tone),
        shade(pts, shape.tone, shape.hatch),
        ink(polygon(pts, rnd)),
      ];
    }
    case "line":
      return [ink(polyline(shape.pts, rnd), `tone-${shape.tone} w${shape.weight || 1}`)];
    case "circle": {
      const pts = circlePoints(shape.cx, shape.cy, shape.r, shape.ry);
      return [
        shape.tone !== "none" && fill(blob(shape.cx + 1.5, shape.cy - 1, shape.r, shape.ry, rnd), shape.tone),
        shade(pts, shape.tone, shape.hatch),
        ink(ellipse(shape.cx, shape.cy, shape.r, shape.ry, rnd)),
      ];
    }
    case "text": {
      const value = typeof shape.value === "string" ? shape.value : shape.value[language] || shape.value.en;
      return [
        <text
          key={key + "t"}
          x={shape.x}
          y={shape.y}
          className={`sk-text tone-${shape.tone}` + (shape.size >= 40 ? " is-big" : "")}
          style={{ fontSize: shape.size * 0.84 }}
          textAnchor="middle"
        >
          {value}
        </text>,
      ];
    }
    case "glow":
      return [<circle key={key + "g"} cx={shape.cx} cy={shape.cy} r={shape.r} className={`sk-glow tone-${shape.tone}`} />];
    case "scribble":
      return [
        <path key={key + "b"} d={blob(shape.cx, shape.cy, shape.rx, shape.ry, rnd)} className={`sk-fill tone-${shape.tone}`} />,
        <path
          key={key + "s"}
          d={scribble(shape.cx, shape.cy, shape.rx * 0.9, shape.ry * 0.85, rnd, 7)}
          className={`sk-scribble tone-${shape.tone}`}
          {...len}
        />,
        ink(ellipse(shape.cx, shape.cy, shape.rx, shape.ry, rnd)),
      ];
    default:
      return [];
  }
}

export function drawPart(part, language, drawOn = false) {
  const rnd = random(hashSeed(part.id) + 7);
  return part.shapes.flatMap((shape, i) => drawShape(shape, rnd, language, `${part.id}-${i}`, drawOn)).filter(Boolean);
}

/* --------------------------------------------------------------- scenery */

const Scenery = memo(function Scenery({ dark }) {
  const rnd = random(4242);
  const W = WORLD.width;
  const tufts = [];
  for (let x = 20; x < W; x += 46 + Math.floor(rnd() * 40)) {
    tufts.push(
      <path
        key={"t" + x}
        className="sk-ink sk-grass"
        d={polyline(
          [
            [x, G + 10],
            [x + 4, G + 2],
            [x + 7, G + 10],
            [x + 11, G + 3],
            [x + 14, G + 10],
          ],
          rnd,
          { double: false },
        )}
      />,
    );
  }
  const groundPts = [
    [-400, G],
    [W + 400, G],
    [W + 400, WORLD.height + 1400],
    [-400, WORLD.height + 1400],
  ];
  return (
    <g className="sk-scenery">
      {dark ? (
        <g className="sk-moon">
          <path className="sk-fill tone-moon" d={blob(250, 160, 42, 42, rnd)} />
          <path className="sk-fill tone-sky" d={blob(272, 146, 38, 38, rnd)} />
          <path className="sk-ink" d={ellipse(250, 160, 42, 42, rnd)} />
          {[
            [140, 90],
            [420, 120],
            [560, 70],
            [880, 140],
            [1180, 90],
            [1960, 120],
            [2200, 70],
          ].map(([x, y], i) => (
            <path key={i} className="sk-ink sk-star" d={line(x - 6, y, x + 6, y, rnd) + line(x, y - 6, x, y + 6, rnd)} />
          ))}
        </g>
      ) : (
        <g className="sk-sun">
          <path className="sk-fill tone-yellow" d={blob(250, 160, 40, 40, rnd)} />
          <path className="sk-ink" d={ellipse(250, 160, 40, 40, rnd)} />
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <path
                key={i}
                className="sk-ink sk-ray"
                d={line(250 + Math.cos(a) * 54, 160 + Math.sin(a) * 54, 250 + Math.cos(a) * 72, 160 + Math.sin(a) * 72, rnd, { double: false })}
              />
            );
          })}
        </g>
      )}
      {[
        [720, 190],
        [760, 170],
        [1880, 150],
      ].map(([x, y], i) => (
        <path key={"bird" + i} className="sk-ink sk-bird" d={curve([[x - 12, y - 4], [x - 5, y + 2], [x, y]], rnd) + curve([[x, y], [x + 5, y + 2], [x + 12, y - 5]], rnd)} />
      ))}
      <path
        className="sk-ink sk-faint"
        d={curve(
          [
            [0, G - 70],
            [260, G - 120],
            [520, G - 80],
            [900, G - 130],
            [1300, G - 96],
            [1700, G - 140],
            [2100, G - 90],
            [W, G - 120],
          ],
          rnd,
        )}
      />
      <path className="sk-fill tone-dirt" d={fillPath(groundPts, rnd, 0)} />
      <path className="sk-hatch tone-dirt" d={hatch(groundPts, rnd, { gap: 22, angle: 0.5 })} />
      <path className="sk-ink sk-ground" d={line(0, G, W, G, rnd)} />
      {tufts}
    </g>
  );
});

// A tower crane stands over the site and swings to each job.
const Crane = memo(function Crane({ hookX = 1000, hookY = 420 }) {
  const rnd = random(77);
  const mast = 1662;
  const top = 214;
  const zig = [];
  for (let y = G; y > top + 20; y -= 34) zig.push([mast - 10, y], [mast + 10, y - 17]);
  const jibZig = [];
  for (let x = 640; x < mast + 120; x += 36) jibZig.push([x, top + 18], [x + 18, top]);
  const trolley = Math.max(670, Math.min(mast - 30, hookX));
  return (
    <g className="sk-crane">
      <path className="sk-ink" d={line(mast - 10, G, mast - 10, top, rnd) + line(mast + 10, G, mast + 10, top, rnd)} />
      <path className="sk-ink sk-thin" d={polyline(zig, rnd, { double: false })} />
      <path className="sk-ink" d={line(620, top, mast + 160, top, rnd) + line(620, top + 18, mast + 160, top + 18, rnd)} />
      <path className="sk-ink sk-thin" d={polyline(jibZig, rnd, { double: false })} />
      <path className="sk-ink" d={line(mast, top, mast, top - 60, rnd) + line(mast, top - 60, 700, top, rnd) + line(mast, top - 60, mast + 150, top, rnd)} />
      <path className="sk-fill tone-steel" d={fillPath(rectPoints(mast + 110, top + 18, 50, 34), rnd)} />
      <path className="sk-ink" d={polygon(rectPoints(mast + 110, top + 18, 50, 34), rnd)} />
      <path className="sk-fill tone-yellow" d={fillPath(rectPoints(mast - 22, top + 18, 44, 30), rnd)} />
      <path className="sk-ink" d={polygon(rectPoints(mast - 22, top + 18, 44, 30), rnd)} />
      <g className="sk-trolley" style={{ transform: `translateX(${trolley}px)` }}>
        <path className="sk-ink" d={polygon(rectPoints(-12, top + 18, 24, 10), rnd)} />
        <line className="sk-hookline" x1={0} y1={top + 28} x2={0} y2={hookY} />
        <path className="sk-ink sk-bold" d={curve([[0, hookY], [-6, hookY + 8], [0, hookY + 14], [6, hookY + 8]], rnd)} />
      </g>
    </g>
  );
});

const Part = memo(function Part({ part, order, state, language, onPick, picked }) {
  const drawOn = state.includes("is-installing");
  const els = useMemo(() => drawPart(part, language, drawOn), [part, language, drawOn]);
  const pad = 10;
  return (
    <g
      className={"sk-piece " + state + (picked ? " is-picked" : "")}
      data-index={part.index}
      style={{ "--i": order }}
      onClick={onPick ? () => onPick(part.index) : undefined}
    >
      {els}
      {onPick && (
        <rect
          className="sk-hit"
          x={part.box.x - pad}
          y={part.box.y - pad}
          width={part.box.w + pad * 2}
          height={part.box.h + pad * 2}
        />
      )}
    </g>
  );
});

export default function Campus({
  campus,
  stepIndex = 0,
  solved = false,
  installing = false,
  patched,
  language = "en",
  camera = { x: 0, y: 0, k: 1 },
  dark = false,
  mode = "job",
  onPick,
  picked = null,
  smooth = true,
}) {
  const job = campus.jobs[stepIndex];
  const target = job?.box;
  const hookX = target ? target.x + target.w / 2 : 1000;
  const hookY = target ? Math.max(260, Math.min(target.y - 30, 520)) : 420;
  const isMap = mode === "map";

  return (
    <div
      className={"sk-world" + (smooth ? " is-smooth" : "") + (isMap ? " is-map" : "")}
      style={{
        width: WORLD.width,
        height: WORLD.height,
        transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.k})`,
      }}
    >
      <svg viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} width={WORLD.width} height={WORLD.height} aria-hidden={!isMap}>
        <Scenery dark={dark} />
        <Crane hookX={hookX} hookY={hookY} />
        {campus.parts.map((part, order) => {
          const built = part.index < stepIndex || (part.index === stepIndex && solved);
          const current = part.index === stepIndex;
          let state = built ? "is-built" : current ? "is-ghost" : "is-future";
          if (current && solved && installing) state += " is-installing";
          if (built && patched?.has(part.index)) state += " is-patched";
          if (current) state += " is-current";
          return (
            <Part
              key={part.id}
              part={part}
              order={order}
              state={state}
              language={language}
              onPick={isMap ? onPick : undefined}
              picked={picked === part.index}
            />
          );
        })}
      </svg>
    </div>
  );
}
