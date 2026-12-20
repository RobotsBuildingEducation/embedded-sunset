import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  FiArrowRight,
  FiAward,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiGlobe,
  FiMap,
  FiPause,
  FiPlay,
  FiVolume2,
  FiVolumeX,
  FiX,
  FiZap,
  FiHelpCircle,
} from "react-icons/fi";
import {
  initial,
  route,
  skies,
  readProgress,
  recordMission,
  runMission,
} from "./missions.js";
import { en, es as spanish } from "./story.js";
import Program from "./Program.jsx";
import Scene, { Pip } from "./Scene.jsx";
import { chime } from "./audio.js";
import "./signal.css";

const number = (i) => String(i + 1).padStart(2, "0");

function Flight({
  id,
  es,
  sound,
  onSuccess,
  advance,
  embedded,
  done,
  blocked,
  paused,
  actionTarget,
}) {
  const [values, setValues] = useState(initial[id]);
  const [investigating, investigate] = useState(id === "gate");
  const [hint, showHint] = useState(false);
  const [run, setRun] = useState(null);
  const [pos, seek] = useState(0);
  const [playing, play] = useState(false);
  const finished = Boolean(run);
  const text = (es ? spanish : en)[id];
  const index = route.indexOf(id);
  const frame = run?.frames[pos] || {};
  const end = (run?.frames.length ?? 1) - 1;
  const won = Boolean(run?.passed);
  const found = won && investigating;
  const solved = won && !investigating;
  const waiting = values.guess === "" || (investigating && !values.age);
  const last = index === route.length - 1;
  useEffect(() => {
    if (!playing || paused) return;
    if (pos >= end) {
      play(false);
      return;
    }
    const timer = setTimeout(() => {
      seek(pos + 1);
      if (sound) chime([300 + pos * 45]);
    }, 2600);
    return () => clearTimeout(timer);
  }, [playing, paused, pos, end, sound]);

  function clear() {
    setRun(null);
    seek(0);
    play(false);
    showHint(false);
  }
  function set(key, value) {
    clear();
    setValues((prev) => ({ ...prev, [key]: value }));
    if (sound) chime([520]);
  }
  function start() {
    const result = runMission(id, values, investigating);
    play(false);
    showHint(false);
    setRun(result);
    seek(result.frames.length - 1);
    if (sound) chime(result.passed ? [523, 659, 784] : [330, 262]);
    if (result.passed && !investigating) onSuccess(id, values);
  }
  function toggle() {
    if (!playing && pos === end && finished) seek(0);
    play(!playing);
  }
  const mistake =
    id === "cargo" && values.limit === "4"
      ? es
        ? "Intenté enviar la caja 3. Solo hay cajas 0, 1 y 2. Baja el límite para evitar ese envío extra."
        : "I tried to send box 3. We only have boxes 0, 1 and 2. Lower the limit to avoid the extra trip."
      : text.miss;
  const message = finished
    ? solved
      ? text.win
      : found
        ? text.repair
        : investigating
          ? text.investigate
          : mistake
    : id === "gate" && !investigating
      ? text.repair
      : text.brief;
  const trace =
    frame.trace ||
    {
      cargo: "send(0)  ·  send(1)  ·  ?",
      gate: "age " + values.op + " 21",
      charge: "count = 1",
      twins: "userA.score = 10",
      dock: "flex-direction: column",
      echo: 'latest = "B"',
      signal: "power = [21, 12, 36, 24]",
    }[id];
  function actionLabel() {
    if (found) return es ? "Reparar puerta" : "Repair gate";
    if (solved)
      return last
        ? es
          ? "Ver recorrido"
          : "Flight report"
        : es
          ? "Siguiente misión"
          : "Next mission";
    if (investigating) return es ? "Probar edad" : "Test age";
    return es ? "Comprobar" : "Check answer";
  }
  function primary() {
    if (found) {
      clear();
      investigate(false);
    } else if (solved) advance();
    else start();
  }
  const rewind = (target) => {
    play(false);
    seek(target);
  };
  const action = (
    <button
      type="button"
      className={
        "sr-primary" +
        (won ? " success" : "") +
        (actionTarget ? " sr-fixed" : "")
      }
      onClick={primary}
      disabled={waiting || blocked}
    >
      {won ? <FiArrowRight /> : <FiCheck />}
      {actionLabel()}
    </button>
  );
  return (
    <>
      <div
        className="sr-world"
        style={{ "--sky": `url(/images/signal/${skies[index]}.webp)` }}
      >
        <Scene
          id={id}
          es={es}
          values={values}
          frame={frame}
          playing={playing}
          won={solved && pos === end}
        />
        <div className="sr-caption">
          <div>
            <small>
              {!embedded && (
                <>
                  {es ? "Práctica" : "Practice"} {number(index)}{" "}
                  <span>/</span>{" "}
                </>
              )}
              {text.concept}
            </small>
            <h1>{text.name}</h1>
          </div>
          {id === "cargo" && (
            <div className="sr-meter">
              <FiZap />
              {Math.min(frame.count || 0, 3)} / 3
            </div>
          )}
        </div>
        <div className="sr-trace">
          {run && end > 0 && (
            <button
              type="button"
              disabled={!pos}
              aria-label={es ? "Paso anterior" : "Previous step"}
              onClick={() => rewind(pos - 1)}
            >
              <FiChevronLeft />
            </button>
          )}
          <code aria-live="polite">
            {trace}
            {id === "echo" &&
              frame.request &&
              "  ·  " + (es ? "Pantalla" : "Display") + " " + frame.target}
          </code>
          {run && end > 0 && (
            <button
              type="button"
              disabled={pos === end}
              aria-label={es ? "Paso siguiente" : "Next step"}
              onClick={() => rewind(pos + 1)}
            >
              <FiChevronRight />
            </button>
          )}
        </div>
      </div>
      <div className="sr-console">
        <div className="sr-brief">
          <div className="sr-speaker">
            <div>
              <Pip portrait happy={won} />
            </div>
            <b>Pip</b>
            <span>
              {solved
                ? es
                  ? "Misión cumplida"
                  : "Mission complete"
                : finished && !won
                  ? es
                    ? "Intenta de nuevo"
                    : "Try again"
                  : es
                    ? "Canal abierto"
                    : "On air"}
            </span>
          </div>
          <p role="status">{message}</p>
          {finished && values.guess && !won && (
            <div className="sr-diff">
              <span>
                {es ? "Predijiste" : "Predicted"} <b>{values.guess}</b>
              </span>
              <FiArrowRight />
              <span>
                {es ? "Salida" : "Output"} <b>{run.frames[end].count}</b>
              </span>
            </div>
          )}
          {hint && <p className="sr-advice">{text.hint}</p>}
          <div className="sr-tools">
            {!won && (
              <button
                type="button"
                aria-expanded={hint}
                onClick={() => showHint(!hint)}
              >
                <FiHelpCircle />
                {hint
                  ? es
                    ? "Ocultar pista"
                    : "Hide hint"
                  : es
                    ? "Pedir pista"
                    : "Get a hint"}
              </button>
            )}

            {solved && embedded && (
              <span>
                <FiCheck />
                {done}
              </span>
            )}
          </div>
        </div>
        <div className="sr-work">
          <Program
            {...{ id, values, set, investigating, es }}
            disabled={playing || (embedded && solved)}
            line={frame.line}
            reset={() => {
              clear();
              setValues(initial[id]);
              investigate(id === "gate");
            }}
          />
          {run && end > 0 && (
            <div className="sr-review">
              <button type="button" onClick={toggle}>
                {playing ? <FiPause /> : <FiPlay />}
                {playing
                  ? es
                    ? "Pausar"
                    : "Pause"
                  : pos === end
                    ? es
                      ? "Ver pasos"
                      : "Watch steps"
                    : es
                      ? "Seguir"
                      : "Play"}
              </button>
              <input
                className="sr-playhead"
                aria-label={es ? "Paso de ejecución" : "Execution step"}
                type="range"
                min="0"
                max={end}
                value={pos}
                onChange={(e) => rewind(Number(e.target.value))}
              />
              <span>
                {pos + 1}/{end + 1}
              </span>
            </div>
          )}
          {embedded
            ? !solved && actionTarget && createPortal(action, actionTarget)
            : action}
        </div>
      </div>
    </>
  );
}

export default function SignalRun({
  mission,
  language,
  onComplete,
  onClose,
  done,
  blocked,
  actionTarget,
}) {
  const embedded = !!mission;
  const [progress, setProgress] = useState(readProgress);
  const [id, choose] = useState(
    mission || route.find((key) => !progress.includes(key)) || route[0],
  );
  const [es, setEs] = useState(() =>
    language ? language === "es" : navigator.language.startsWith("es"),
  );
  const [sound, setSound] = useState(false);
  const [map, setMap] = useState(false);
  const [report, setReport] = useState(false);
  const [round, restart] = useState(0);
  const ref = useRef(null);
  const story = es ? spanish : en;
  const index = route.indexOf(id);
  const complete = progress.length === route.length;
  function select(next) {
    choose(next);
    restart((r) => r + 1);
    setMap(false);
    setReport(false);
    if (sound) chime([392, 523]);
    if (!embedded) ref.current.scrollIntoView({ block: "start" });
  }
  function success(key, values) {
    setProgress(recordMission(key, progress));
    onComplete?.(key, values);
  }
  function advance() {
    if (index < route.length - 1) select(route[index + 1]);
    else {
      setReport(true);
      ref.current.scrollIntoView();
    }
  }
  const leave = es ? "Volver al curso" : "Back to course";
  const exitLabel = (
    <>
      <span>{leave}</span>
      <FiX />
    </>
  );
  return (
    <section
      lang={es ? "es" : "en"}
      ref={ref}
      className={"sr-app" + (embedded ? " sr-mini" : "")}
      aria-label="Signal Run"
    >
      <header className="sr-nav">
        <div className="sr-brand">
          <div aria-hidden="true" className="sr-orb" />
          <div>
            Robots
            <br />
            Building
            <br />
            Education
          </div>
          {!embedded && <span>Signal Run</span>}
        </div>
        {!embedded && (
          <button
            type="button"
            onClick={() => {
              setReport(false);
              setMap(!map && !report);
            }}
            className="sr-map-toggle"
            aria-label={es ? "Ruta de vuelo" : "Flight path"}
            aria-expanded={map || report}
          >
            <FiMap />
            {es ? "Ruta" : "Route"} <span>{progress.length} / 7</span>
            <div>
              {route.map((key) => (
                <i
                  key={key}
                  className={
                    progress.includes(key)
                      ? "complete"
                      : key === id
                        ? "here"
                        : ""
                  }
                />
              ))}
            </div>
          </button>
        )}
        <div className="sr-settings">
          {!embedded && (
            <button
              type="button"
              aria-label={es ? "English" : "Español"}
              onClick={() => setEs(!es)}
            >
              <FiGlobe />
              {es ? "ES" : "EN"}
            </button>
          )}
          <button
            type="button"
            aria-pressed={sound}
            aria-label={es ? "Sonido" : "Sound"}
            onClick={() => {
              if (!sound) chime([392, 523, 659]);
              setSound(!sound);
            }}
          >
            {sound ? <FiVolume2 /> : <FiVolumeX />}
          </button>
          {!embedded &&
            (onClose ? (
              <button
                type="button"
                className="sr-leave"
                aria-label={leave}
                onClick={onClose}
              >
                {exitLabel}
              </button>
            ) : (
              <a href="/" className="sr-leave" aria-label={leave}>
                {exitLabel}
              </a>
            ))}
        </div>
      </header>
      {map || report ? (
        <div className="sr-map">
          <small>
            <FiAward /> {progress.length} / 7 ·{" "}
            {es ? "Misiones completas" : "Missions complete"}
          </small>
          <h1>
            {report && complete
              ? es
                ? "¡El valle vuelve a brillar!"
                : "The valley shines again!"
              : es
                ? "Ruta de vuelo"
                : "Flight path"}
          </h1>
          {report && (
            <p>
              {complete
                ? es
                  ? "Siete misiones. Tres islas conectadas. Gracias por traer la luz a casa. — Pip"
                  : "Seven missions. Three islands connected. Thanks for bringing the light home. — Pip"
                : es
                  ? "Quedan estaciones sin conectar. Elige una para completar la ruta."
                  : "Some stations are still offline. Pick one to finish the route."}
            </p>
          )}
          {route.map((key, i) => (
            <button
              type="button"
              key={key}
              onClick={() => select(key)}
              style={{ "--sky": `url(/images/signal/${skies[i]}.webp)` }}
            >
              <span>{number(i)}</span>
              <b>{story[key].name}</b>
              <small>{story[key].concept}</small>
              {progress.includes(key) ? (
                <FiCheck aria-label={es ? "Completa" : "Complete"} />
              ) : (
                <FiChevronRight />
              )}
            </button>
          ))}
          {report &&
            (onClose ? (
              <button type="button" className="sr-primary" onClick={onClose}>
                {leave}
              </button>
            ) : (
              <a className="sr-primary" href="/">
                {leave}
              </a>
            ))}
        </div>
      ) : null}
      <div hidden={map || report}>
        <Flight
          key={round}
          {...{ id, es, sound, embedded, done, blocked, actionTarget }}
          paused={map || report}
          onSuccess={success}
          advance={advance}
        />
      </div>
    </section>
  );
}
