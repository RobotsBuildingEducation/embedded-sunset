import React from "react";
import { Boil, oval, pen, penCurve, scribbleEl } from "./Ink.jsx";
import { BitBlock } from "./Robots.jsx";

// The green cloud from the original drawing. It holds the adaptive
// learning notes: it thinks while they are written, glows when they are
// ready, and sleeps when adaptive learning is off.

const cloudArt = (state) => (rnd) => {
  const asleep = state === "off";
  const tone = asleep ? "cloudoff" : "cloud";
  return [
    ...oval(rnd, 60, 54, 44, 30, tone),
    scribbleEl(rnd, 60, 54, 34, 20, asleep ? "faint" : "green", 11),
    ...oval(rnd, 38, 60, 17, 15, "none"),
    ...oval(rnd, 60, 44, 22, 20, "none"),
    ...oval(rnd, 84, 58, 17, 15, "none"),
    ...(asleep
      ? [pen(rnd, [[92, 22], [100, 22], [92, 30], [100, 30]], "sk-thin"), pen(rnd, [[102, 10], [108, 10], [102, 16], [108, 16]], "sk-thin")]
      : []),
    ...(state === "thinking"
      ? [penCurve(rnd, [[24, 92], [34, 98], [46, 94]], "sk-thin sk-dash"), penCurve(rnd, [[74, 96], [86, 100], [96, 92]], "sk-thin sk-dash")]
      : []),
  ];
};

export default function IdeaCloud({ state = "idle", onClick, label, size = 96, className = "" }) {
  return (
    <button
      type="button"
      className={`sk-cloud is-${state}` + (className ? " " + className : "")}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <span className="sk-cloud-halo" aria-hidden="true" />
      <svg viewBox="0 0 120 110" width={size} height={(size * 110) / 120} aria-hidden="true">
        <Boil seed={state === "off" ? 5 : 9} depKey={state} art={cloudArt(state)} />
      </svg>
      {state === "ready" && <BitBlock className="sk-cloud-bit" shape="circle" tone="pink" size={30} mood="happy" />}
      {state === "ready" && (
        <span className="sk-cloud-badge" aria-hidden="true">
          !
        </span>
      )}
    </button>
  );
}
