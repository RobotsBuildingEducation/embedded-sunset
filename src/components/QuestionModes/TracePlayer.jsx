import React, { useEffect, useMemo, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiPause,
  FiPlay,
  FiRotateCcw,
} from "react-icons/fi";
import { walkthrough } from "./traces.js";
import "./trace.css";

export default function TracePlayer({
  traceKey,
  language,
  prediction,
  children,
}) {
  const es = language === "es";
  const steps = useMemo(
    () => (traceKey ? walkthrough(traceKey, es) : null),
    [traceKey, es],
  );
  const [index, seek] = useState(-1);
  const [playing, play] = useState(false);
  const active = steps?.[index];
  const end = index === steps?.length - 1;

  useEffect(() => {
    if (!playing || end) return;
    const timer = setTimeout(() => seek((i) => i + 1), 2600);
    return () => clearTimeout(timer);
  }, [index, playing, end]);

  if (!steps) return children(null);
  const go = (i) => {
    play(false);
    seek(i);
  };
  function toggle() {
    if (!active) {
      go(0);
    } else if (end) {
      seek(0);
      play(true);
    } else play(!playing);
  }
  return (
    <div className="course-trace">
      {children(active?.line)}
      <section aria-label={es ? "Recorrido del código" : "Code walkthrough"}>
        {active && (
          <div aria-live="polite">
            <strong>
              <span>
                {es ? "Línea" : "Line"} {active.line}
              </span>
              <code>{active.watch}</code>
            </strong>
            <p>{active.note}</p>
          </div>
        )}
        {!active && (
          <p>
            {es
              ? "Predice la salida y sigue la ejecución paso a paso."
              : "Predict the output, then follow the program step by step."}
          </p>
        )}
        <div className="trace-controls">
          <button type="button" disabled={!prediction} onClick={toggle}>
            {end ? <FiRotateCcw /> : playing ? <FiPause /> : <FiPlay />}
            {end
              ? es
                ? "Repetir"
                : "Replay"
              : playing
                ? es
                  ? "Pausar"
                  : "Pause"
                : !active
                  ? es
                    ? "Ver pasos"
                    : "See steps"
                  : es
                    ? "Reproducir"
                    : "Play"}
          </button>
          <button
            type="button"
            disabled={index <= 0}
            aria-label={es ? "Atrás" : "Back"}
            onClick={() => go(index - 1)}
          >
            <FiChevronLeft />
          </button>
          <input
            type="range"
            aria-label={es ? "Paso" : "Step"}
            min="0"
            max={steps.length - 1}
            disabled={!prediction}
            value={Math.max(index, 0)}
            onChange={(e) => go(Number(e.target.value))}
          />
          <button
            type="button"
            disabled={!prediction || end}
            aria-label={es ? "Adelante" : "Forward"}
            onClick={() => go(index + 1)}
          >
            <FiChevronRight />
          </button>
          <span>
            {index + 1}/{steps.length}
          </span>
        </div>
      </section>
    </div>
  );
}
