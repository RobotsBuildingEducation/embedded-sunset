import React, { useState, useMemo, useLayoutEffect, useRef } from "react";
import {
  FiArrowRight,
  FiCheck,
  FiChevronRight,
  FiChevronLeft,
  FiX,
  FiDelete,
  FiRefreshCw,
  FiRadio,
  FiBox,
  FiCrosshair,
} from "react-icons/fi";
import { scrambleArray, shuffleChoices } from "../../utility/questionTypes";
import { walkthrough } from "../QuestionModes/traces";
import { puzzle, terminalOutput } from "./puzzles";
import { routeTests, targets } from "./routes";
import { experiments } from "./experiments";

export function Workshop({ step, es, value = {}, change, locked, solved }) {
  const model = useMemo(() => puzzle(step, es), [step, es]);
  const racks = useMemo(() => model.slots.map(shuffleChoices), [model]);
  const [editing, edit] = useState(null);
  const open = editing ?? racks.findIndex((_, i) => !value[i]);
  const shell = step.isTerminal;
  const panel = useRef(null);
  useLayoutEffect(() => {
    const node = panel.current;
    const focus = node.querySelector("button[aria-pressed=true]");
    if (!focus) return;
    const y = focus.offsetTop - node.scrollTop;
    if (y < 14 || y + focus.offsetHeight > node.clientHeight - 14) {
      node.scrollTop = focus.offsetTop - node.clientHeight / 2;
    }
  }, [open]);
  const choose = (part) => {
    change({ ...value, [open]: part });
    edit(null);
  };
  return (
    <>
      {shell ? (
        <div className="ca-caption">
          <b>pip@cloud ~</b>
          <span>{es ? "Terminal simulada" : "Simulated terminal"}</span>
        </div>
      ) : (
        step.question.starterCode &&
        !step.isCode && (
          <details>
            <summary>
              {es ? "Ver programa original" : "View original program"}
            </summary>
            <pre>{step.question.starterCode}</pre>
          </details>
        )
      )}
      {step.gameKey === "repeat" && (
        <div className="ca-line">
          <code>console.log(i)</code>
          <b>1 → 2 → 3</b>
        </div>
      )}
      <pre ref={panel} className="play-source">
        {shell && <b>$ </b>}
        {model.segments.map((text, j) => {
          const i = model.order?.[j] ?? j;
          return (
            <React.Fragment key={j}>
              {text}
              {j < model.segments.length - 1 && (
                <button
                  type="button"
                  className="play-socket"
                  aria-pressed={i === open}
                  aria-label={
                    (es ? "Pieza " : "Part ") + (i + 1) + " " + (value[i] || "")
                  }
                  onClick={() => edit(i)}
                  disabled={locked}
                >
                  {value[i] || "✦ " + (i + 1)}
                </button>
              )}
            </React.Fragment>
          );
        })}
        {solved && shell && "\n" + terminalOutput[step.gameKey]}
      </pre>
      {open >= 0 && !locked && (
        <>
          <div className="ca-caption">
            <b>
              {es ? "Pieza" : "Part"} {open + 1} / {racks.length}
            </b>
            <span>{es ? "Toca para insertar" : "Tap to install"}</span>
          </div>
          <div className="play-rack">
            {racks[open].map((part) => (
              <button
                className="ca-option"
                key={part}
                aria-pressed={value[open] === part}
                onClick={() => choose(part)}
              >
                <code>{part}</code>
              </button>
            ))}
          </div>
        </>
      )}
      {open < 0 && !locked && (
        <p>
          {es
            ? "Toca una pieza para cambiarla."
            : "Tap an installed part to change it."}
        </p>
      )}
    </>
  );
}

export function Decoder({ step, es, value = [], change, locked }) {
  const word = step.question.answer;
  const letters = word.replaceAll(" ", "");
  const pool = useMemo(
    () => scrambleArray([...letters].map((_, i) => i)),
    [letters],
  );
  let n = 0;
  return (
    <>
      <div className="play-codeword" aria-live="polite">
        {[...word].map((c, j) => {
          if (c === " ") return <span key={j}> </span>;
          const i = n++;
          return (
            <button
              key={j}
              disabled={locked || value[i] == null}
              onClick={() => change(value.filter((_, k) => k !== i))}
            >
              {letters[value[i]] || "·"}
            </button>
          );
        })}
      </div>
      <div className="play-keys">
        {pool.map((i) => (
          <button
            key={i}
            disabled={locked || value.includes(i)}
            onClick={() => change([...value, i])}
          >
            {letters[i]}
          </button>
        ))}
      </div>
      <div className="ca-caption">
        <button disabled={!value.length || locked} onClick={() => change([])}>
          <FiRefreshCw />
          {es ? "Reiniciar" : "Reset"}
        </button>
        <button
          disabled={!value.length || locked}
          onClick={() => change(value.slice(0, -1))}
        >
          <FiDelete />
          {es ? "Borrar" : "Undo"}
        </button>
      </div>
    </>
  );
}

export function Sorter({ step, options, es, value = {}, change, locked }) {
  const source = step.question.options;
  const [editing, edit] = useState(null);
  const current =
    editing ?? options.findIndex((o) => value[source.indexOf(o)] == null);
  const mark = (yn) => {
    change({ ...value, [source.indexOf(options[current])]: yn });
    edit(null);
  };
  const names = options.some((o) => o === "NaN")
    ? ["Falsy", "Truthy"]
    : es
      ? ["Sí", "No"]
      : ["Yes", "No"];
  return (
    <>
      {current >= 0 && !locked && (
        <>
          <div className="play-card" aria-live="polite">
            <FiBox />
            {options[current]}
          </div>
          <div className="ca-grid">
            {names.map((name, i) => (
              <button
                className="ca-option"
                key={i}
                onClick={() => mark(i === 0)}
              >
                {i === 0 ? <FiCheck /> : <FiX />}
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="play-bins">
        {[true, false].map((yn, i) => (
          <div key={i}>
            <b>{names[i]}</b>
            {options.map(
              (o, j) =>
                value[source.indexOf(o)] === yn && (
                  <button disabled={locked} key={j} onClick={() => edit(j)}>
                    {o}
                  </button>
                ),
            )}
          </div>
        ))}
      </div>
      {!locked && Object.keys(value).length > 0 && (
        <p>
          {es
            ? "Toca una tarjeta para moverla."
            : "Tap a sorted card to move it."}
        </p>
      )}
    </>
  );
}

export function Routes({ step, options, es, value, change, locked }) {
  const [test, setTest] = useState(0);
  const probes = routeTests(step.gameKey, es);
  const row = probes[test];
  const id = step.question.options.indexOf(value);
  const claim = step.isMultipleChoice;
  return (
    <>
      <div className="ca-caption">
        <b>{targets[step.gameKey][es ? 1 : 0]}</b>
        <span>
          {claim
            ? es
              ? "Hipótesis"
              : "Hypothesis"
            : es
              ? "Simulación"
              : "Simulation"}
        </span>
      </div>
      <div className="play-meter" aria-live="polite">
        <code>{row[0]}</code>
        <FiArrowRight />
        <b>{id < 0 ? "?" : row[id + 1]}</b>
      </div>
      {probes.length > 1 && (
        <div className="ca-switch">
          {probes.map((r, j) => (
            <button
              key={j}
              aria-pressed={j === test}
              onClick={() => setTest(j)}
            >
              {es ? "Prueba" : "Test"} {j + 1}
            </button>
          ))}
        </div>
      )}
      <div className="play-routes">
        {options.map((o, i) => (
          <button
            key={o}
            disabled={locked}
            aria-pressed={o === value}
            onClick={() => change(o)}
          >
            <FiRadio />
            {String.fromCharCode(65 + i)}
          </button>
        ))}
      </div>
      {value ? (
        claim ? (
          <div className="play-card">{value}</div>
        ) : (
          <pre>{value}</pre>
        )
      ) : (
        <p>
          {es
            ? "Toca una ruta para ver su contenido. Puedes comparar todas antes de comprobar."
            : "Tap a route to inspect it. Compare as many as you like before checking."}
        </p>
      )}
    </>
  );
}

export function Scanner({ step, es, value = [], change, locked }) {
  const lines = step.question.code.split("\n");
  const at = value[0];
  const distance = Math.abs(Number(step.question.answer) - at);
  const signal = at ? Math.max(1, 5 - distance) : 0;
  return (
    <>
      <div className="play-meter" aria-live="polite">
        <FiCrosshair />
        <b>{at ? "L" + at : "—"}</b>
        <span className="play-signal" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <i
              key={n}
              data-active={n <= signal}
              style={{ height: 5 + n * 4 }}
            />
          ))}
        </span>
        <span>
          {!at
            ? es
              ? "Escanea el código"
              : "Scan the code"
            : signal === 5
              ? es
                ? "Señal fijada"
                : "Signal locked"
              : signal >= 3
                ? es
                  ? "Cerca"
                  : "Close"
                : es
                  ? "Señal débil"
                  : "Weak signal"}
        </span>
      </div>
      <div className="play-lines">
        {lines.map((line, i) => (
          <button
            key={i}
            disabled={locked || !line.trim()}
            aria-pressed={at === i + 1}
            onClick={() => change([i + 1])}
          >
            <b>{at === i + 1 ? <FiCrosshair /> : i + 1}</b>
            <code>{line || " "}</code>
          </button>
        ))}
      </div>
    </>
  );
}

export function Telemetry({ step, es, value, change, options, locked }) {
  const [frame, seek] = useState(-1);
  const trace = walkthrough(step.traceKey, es);
  const active = trace[frame];
  const panel = useRef(null);
  useLayoutEffect(() => {
    const node = panel.current;
    const focus = node.querySelector("[data-live=true]");
    if (focus) node.scrollTop = focus.offsetTop - node.clientHeight / 2;
  }, [frame]);
  return (
    <>
      <div className="play-lines" ref={panel}>
        {step.question.code.split("\n").map((line, i) => (
          <div key={i} data-live={active?.line === i + 1}>
            <b>{i + 1}</b>
            <code>{line}</code>
          </div>
        ))}
      </div>
      <div className="ca-caption">
        <b>{es ? "Tu predicción" : "Your prediction"}</b>
        <span>
          <FiRadio />
        </span>
      </div>
      <div className="play-rack">
        {options.map((o) => (
          <button
            key={o}
            className="ca-option"
            disabled={locked}
            aria-pressed={value === o}
            onClick={() => change(o)}
          >
            <code>{o}</code>
          </button>
        ))}
      </div>
      {value && (
        <>
          <div className="ca-switch">
            <button
              disabled={frame <= 0}
              aria-label={es ? "Atrás" : "Back"}
              onClick={() => seek(frame - 1)}
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={() => seek(frame === trace.length - 1 ? 0 : frame + 1)}
            >
              {frame < 0
                ? es
                  ? "Seguir señal"
                  : "Trace signal"
                : frame === trace.length - 1
                  ? es
                    ? "Repetir"
                    : "Replay"
                  : es
                    ? "Paso siguiente"
                    : "Next step"}{" "}
              <FiChevronRight />
            </button>
          </div>
          {active && (
            <div className="ca-inspector" aria-live="polite">
              <small>
                {frame + 1}/{trace.length} · L{active.line}
              </small>
              <code>{active.watch}</code>
              <p>{active.note}</p>
            </div>
          )}
        </>
      )}
    </>
  );
}

export function Experiment({ step, es, value = {}, change, locked }) {
  const experiment = experiments(step.gameKey, es);
  return (
    <>
      <div className="ca-caption">
        <b>{experiment.name}</b>
        <FiRadio />
      </div>
      <div className="ca-switch">
        {experiment.tests.map(([label], i) => (
          <button
            key={i}
            disabled={locked}
            aria-pressed={value.test === i}
            onClick={() => change({ ...value, test: i })}
          >
            {label}
          </button>
        ))}
      </div>
      {value.test != null && (
        <>
          <div className="ca-inspector" aria-live="polite">
            <small>{es ? "Registro" : "Event log"}</small>
            <code>{experiment.tests[value.test][1]}</code>
          </div>
          <label className="play-message">
            {es ? "Explícaselo a Pip" : "Explain it to Pip"}
            <textarea
              disabled={locked}
              rows={4}
              placeholder={experiment.hint}
              value={value.message || ""}
              onChange={(e) => change({ ...value, message: e.target.value })}
            />
          </label>
        </>
      )}
    </>
  );
}
