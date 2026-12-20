import React, { useMemo, useState } from "react";
import {
  FiCheck,
  FiChevronRight,
  FiX,
  FiPlus,
  FiArrowRight,
  FiCloud,
  FiServer,
  FiSmartphone,
  FiRotateCcw,
  FiZap,
} from "react-icons/fi";
import { Pip } from "../../signal/Scene";
import { scrambleArray } from "../../utility/questionTypes";
import { matchChoices } from "./activity";
import { gameKind, gameProgress, gameReady } from "./games";
import {
  Workshop,
  Sorter,
  Decoder,
  Routes,
  Scanner,
  Telemetry,
  Experiment,
} from "./Play";
import Sky from "./Sky";
import FirebaseLab from "./FirebaseLab";
import "./activity.css";

const skies = {
  tutorial: "dusk",
  1: "dusk",
  2: "night",
  3: "day",
  4: "day",
  5: "night",
};
const chapters = {
  tutorial: ["First flight", "Primer vuelo"],
  1: ["Logic", "Lógica"],
  2: ["Memory", "Memoria"],
  3: ["Interface", "Interfaz"],
  4: ["Network", "Red"],
  5: ["Launch", "Lanzamiento"],
};
function Guide({ step, es, children, solved }) {
  return (
    <div
      className="ca-guide"
      style={{ "--sky": `url(/images/signal/${skies[step.group]}.webp)` }}
    >
      <Pip portrait happy={solved} />
      <div>
        <small>
          {step.group === "tutorial"
            ? "Tutorial"
            : (es ? "Capítulo " : "Chapter ") + step.group}{" "}
          · {chapters[step.group]?.[es ? 1 : 0]}
        </small>
        <strong>
          {solved ? (es ? "¡Lo lograste!" : "You got it!") : children}
        </strong>
      </div>
    </div>
  );
}

export function LessonGuide(props) {
  return (
    <div className="ca-shell ca-banner">
      <Guide {...props} />
    </div>
  );
}

function Matching({ step, es, value = {}, change, locked }) {
  const { pairs } = step.question;
  const pool = useMemo(
    () => scrambleArray(matchChoices(step.question)),
    [step.question],
  );
  const [editing, edit] = useState(null);
  const picked = Object.keys(value);
  const active = editing || pairs.find((x) => !value[x.left])?.left;
  const http = step.lab === "http";
  function link(choice) {
    const next = { ...value };
    const previous = picked.find((k) => next[k] === choice);
    if (previous) delete next[previous];
    next[active] = choice;
    change(next);
    edit(null);
  }
  return (
    <>
      <div className="ca-caption">
        <b>{es ? "Conexiones" : "Connections"}</b>
        <span>
          {picked.length} / {pairs.length}
        </span>
      </div>
      {picked.length > 0 && (
        <div className="ca-stack">
          {pairs
            .filter(({ left }) => value[left])
            .map(({ left }) => (
              <button
                className="ca-link"
                key={left}
                disabled={locked}
                aria-pressed={active === left}
                onClick={() => edit(left === active ? null : left)}
              >
                <b>{left}</b>
                <FiArrowRight />
                <span>{value[left]}</span>
                <FiChevronRight />
              </button>
            ))}
        </div>
      )}
      {active && (
        <>
          <div className="ca-focus" aria-live="polite">
            {http ? (
              <>
                <FiServer />
                <code>
                  {active} /notes
                  {active === "DELETE" || active === "PUT / PATCH" ? "/7" : ""}
                </code>
              </>
            ) : (
              <b>{active}</b>
            )}
            <FiArrowRight />
            <span>?</span>
          </div>
          <div className="ca-stack">
            {pool
              .filter(
                (choice) => !Object.values(value).includes(choice) || editing,
              )
              .map((choice) => (
                <button
                  key={choice}
                  disabled={locked}
                  className="ca-option"
                  aria-pressed={value[active] === choice}
                  onClick={() => link(choice)}
                >
                  <FiPlus />
                  {choice}
                </button>
              ))}
          </div>
        </>
      )}
      {!active && !locked && (
        <p>
          {es
            ? "Toca una conexión para cambiarla."
            : "Tap a pair to change it."}
        </p>
      )}
    </>
  );
}

const paths = {
  iteration: ["let i = 0", "i < 3", "send(i)", "i++"],
  token: ["POST /login", "sign()", "token", "Bearer"],
  deploy: ["GitHub", "Test", "Build", "CDN"],
  git: ["status", "add", "commit", "push"],
};
function Path({ step, items, es }) {
  const source = step.question.lines || step.question.options;
  const tags = paths[step.lab];
  if (step.lab === "layers") {
    const labels = es
      ? ["Contenido", "Padding", "Borde", "Margen"]
      : ["Content", "Padding", "Border", "Margin"];
    return (
      <div className="ca-layers">
        {[3, 2, 1, 0].reduceRight(
          (child, n) => (
            <div key={n} data-layer={source.indexOf(items[n])}>
              {labels[source.indexOf(items[n])] || "·"}
              {child}
            </div>
          ),
          null,
        )}
      </div>
    );
  }
  if (!tags) return null;
  return (
    <div className="ca-path" aria-live="polite">
      {source.map((_, i) => (
        <React.Fragment key={i}>
          {i > 0 && <FiChevronRight />}
          <b data-filled={!!items[i]}>
            {tags[source.indexOf(items[i])] || "·"}
          </b>
        </React.Fragment>
      ))}
    </div>
  );
}
function Sequence({ step, es, value = [], change, locked }) {
  const source = step.question.lines || step.question.options;
  const pool = useMemo(() => scrambleArray(source), [source]);
  const Line = step.isParsonsProblem ? "code" : "span";
  const done = value.length === pool.length;
  return (
    <>
      <Path step={step} items={value} es={es} />
      <div className="ca-caption">
        <b>
          {es ? "Tu secuencia" : "Your sequence"} · {value.length}/{pool.length}
        </b>
        <button disabled={!value.length || locked} onClick={() => change([])}>
          <FiRotateCcw />
          {es ? "Reiniciar" : "Reset"}
        </button>
      </div>
      <div className="ca-stack ca-sequence">
        {value.map((v, i) => (
          <button
            key={v}
            disabled={locked}
            className="ca-link"
            onClick={() => change(value.filter((x) => x !== v))}
          >
            <b>{i + 1}</b>
            <Line>{v}</Line>
            {!locked && <FiX />}
          </button>
        ))}
        {!done && (
          <div className="ca-slot">
            {value.length + 1} ·{" "}
            {es ? "Elige el siguiente paso abajo" : "Pick the next step below"}
          </div>
        )}
      </div>
      {!done && (
        <div className="ca-stack">
          {pool
            .filter((v) => !value.includes(v))
            .map((v) => (
              <button
                className="ca-option"
                key={v}
                disabled={locked}
                onClick={() => change([...value, v])}
              >
                <FiPlus />
                <Line>{v}</Line>
              </button>
            ))}
        </div>
      )}
    </>
  );
}

function Starter({ step, es, value, change, locked, options, solved }) {
  const multi = step.lab === "declare";
  const selected = multi ? value || [] : value ? [value] : [];
  const types = {
    42: "number",
    "'42'": "string",
    true: "boolean",
    null: "object",
  };
  return (
    <>
      <div className="ca-inspector" aria-live="polite">
        <small>
          {multi ? (es ? "Declaraciones" : "Declarations") : "JavaScript"}
        </small>
        {multi ? (
          (selected.length ? selected : ["___"]).map((v) => (
            <code key={v}>
              <b>{v}</b> power = 42;
            </code>
          ))
        ) : (
          <code>
            typeof <b>{value || "___"}</b> → <em>{types[value] || "?"}</em>
          </code>
        )}
      </div>
      <div className="ca-grid">
        {options.map((v) => {
          const active = selected.includes(v);
          return (
            <button
              className="ca-option"
              key={v}
              disabled={locked}
              aria-pressed={active}
              onClick={() =>
                change(
                  multi
                    ? active
                      ? selected.filter((x) => x !== v)
                      : [...selected, v]
                    : v,
                )
              }
            >
              <span className={multi ? "ca-box" : "ca-radio"}>
                {active && <FiCheck />}
              </span>
              <code>{v}</code>
            </button>
          );
        })}
      </div>
      <p>
        {solved
          ? es
            ? "Pulsa Siguiente pregunta cuando quieras."
            : "Press Next Question when you’re ready."
          : es
            ? "Al terminar, pulsa «Comprobar»."
            : "When you’re ready, press Check answer."}
      </p>
    </>
  );
}

function Counter({ step, value, change, locked, es }) {
  const ops = useMemo(
    () => scrambleArray(["i++;", "i--;", "i += 2;", "i = 0;"]),
    [],
  );
  const [head, tail] = step.question.starterCode.split("console.log(i);");
  const patch = (line) => head + "console.log(i);\n    " + line + tail;
  const op = ops.find((line) => patch(line) === value);
  const readings = [];
  if (op)
    for (let i = 0; i < 3 && readings.length < 4; ) {
      readings.push(i);
      i =
        op === "i++;"
          ? i + 1
          : op === "i--;"
            ? i - 1
            : op === "i += 2;"
              ? i + 2
              : 0;
    }
  return (
    <>
      <pre>
        {head}console.log(i);{"\n    "}
        <b>{op || "_____ "}</b>
        {tail}
      </pre>
      <div className="ca-grid">
        {ops.map((o) => (
          <button
            key={o}
            className="ca-option"
            aria-pressed={o === op}
            disabled={locked}
            onClick={() => change(patch(o))}
          >
            <code>{o}</code>
          </button>
        ))}
      </div>
      <div className="ca-caption">
        <b>console.log(i)</b>
        {readings.length === 4
          ? es
            ? "Sigue…"
            : "Still running…"
          : op
            ? es
              ? "Fin"
              : "Stopped"
            : ""}
      </div>
      <div className="ca-path" aria-live="polite">
        {[0, 1, 2, 3].map((n) => (
          <b key={n} data-filled={n < readings.length}>
            {readings[n] ?? "·"}
          </b>
        ))}
      </div>
    </>
  );
}

function Batch({ options, value, change, es, locked }) {
  const [n, setN] = useState(2);
  return (
    <>
      <div className="ca-caption">
        <b>{es ? "Actualizaciones por clic" : "Updates per click"}</b>
        <div className="ca-switch">
          {[1, 2, 3].map((x) => (
            <button key={x} aria-pressed={n === x} onClick={() => setN(x)}>
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="ca-stack">
        {["count + 1", "c => c + 1"].map((s, i) => (
          <div key={s} className="ca-line">
            <code>setCount({s})</code>
            <b>
              0 →{" "}
              {Array.from({ length: n }, (_, j) => (i ? j + 1 : 1)).join(" → ")}
            </b>
          </div>
        ))}
      </div>
      <div className="ca-stack">
        {options.map((o) => (
          <button
            className="ca-option"
            key={o}
            aria-pressed={o === value}
            disabled={locked}
            onClick={() => change(o)}
          >
            <span className="ca-radio">{o === value && <FiCheck />}</span>
            {o}
          </button>
        ))}
      </div>
    </>
  );
}

function Status({ value, change, locked, es }) {
  return (
    <>
      <div className="ca-focus">
        <FiSmartphone />
        <code>GET /notes/7</code>
        <FiArrowRight />
        <FiCloud />
      </div>
      <div className="ca-line">
        <code>notes/7</code>
        <b>{es ? "Sin resultados" : "No results"}</b>
      </div>
      <label className="ca-status">
        <code>HTTP/1.1</code>
        <input
          disabled={locked}
          aria-label={es ? "Código de estado" : "Status code"}
          value={value || ""}
          inputMode="numeric"
          maxLength={3}
          placeholder="___"
          onChange={(e) => change(e.target.value.replace(/\D/g, ""))}
        />
      </label>
    </>
  );
}

const prompts = {
  workshop: [
    "Pick a part for each glowing slot.",
    "Elige una pieza para cada espacio iluminado.",
  ],
  shell: [
    "Build the command, one part at a time.",
    "Arma el comando pieza por pieza.",
  ],
  telemetry: [
    "Predict the signal. Trace it if you need a clue.",
    "Predice la señal. Sigue los pasos si necesitas una pista.",
  ],
  decoder: [
    "Tap the symbols to unlock the code.",
    "Toca los símbolos para descifrar el código.",
  ],
  routes: [
    "Try the routes. Leave your answer connected.",
    "Prueba las rutas. Deja tu respuesta conectada.",
  ],
  sorter: [
    "Sort each card into one of the two bins.",
    "Clasifica cada tarjeta en una de las dos cajas.",
  ],
  scanner: [
    "Scan lines until all five bars light up.",
    "Explora las líneas hasta encender las cinco barras.",
  ],
  experiment: [
    "Run an experiment, then explain the result.",
    "Prueba un escenario y explica el resultado.",
  ],
  type: ["Tap a value to inspect its type.", "Toca un valor para ver su tipo."],
  declare: ["Select every valid keyword.", "Elige todas las palabras válidas."],
  counter: [
    "Choose an update that prints 0, 1, 2 and stops.",
    "Elige el cambio que imprime 0, 1, 2 y se detiene.",
  ],
  batch: [
    "Compare the counters, then choose why.",
    "Compara los contadores y elige la razón.",
  ],
  status: [
    "Type the missing response code.",
    "Escribe el código de respuesta.",
  ],
  auth: [
    "Fill both slots to connect Pip’s profile.",
    "Completa ambos espacios para conectar el perfil de Pip.",
  ],
  stream: [
    "Choose how Pip’s inbox receives messages.",
    "Elige cómo recibe mensajes el buzón de Pip.",
  ],
  rules: [
    "Pick a rule that protects Pip’s profile.",
    "Elige una regla que proteja el perfil de Pip.",
  ],
  cleanup: [
    "Choose a line to disconnect on exit.",
    "Elige una línea para desconectar al salir.",
  ],
  pairs: [
    "Choose a definition for each term.",
    "Elige una definición para cada término.",
  ],
  http: ["Match the request to its effect.", "Une la solicitud con su efecto."],
  sequence: [
    "Tap steps in order. Tap again to remove.",
    "Toca los pasos en orden. Toca de nuevo para quitar.",
  ],
  layers: [
    "Build the box from the center out.",
    "Arma la caja del centro hacia afuera.",
  ],
};
const views = {
  workshop: Workshop,
  shell: Workshop,
  telemetry: Telemetry,
  decoder: Decoder,
  routes: Routes,
  sorter: Sorter,
  scanner: Scanner,
  experiment: Experiment,
  pairs: Matching,
  http: Matching,
  sequence: Sequence,
  layers: Sequence,
  git: Sequence,
  iteration: Sequence,
  deploy: Sequence,
  navbar: Sequence,
  token: Sequence,
  type: Starter,
  declare: Starter,
  counter: Counter,
  batch: Batch,
  status: Status,
  auth: FirebaseLab,
  stream: FirebaseLab,
  rules: FirebaseLab,
  cleanup: FirebaseLab,
};
export default function CourseActivity(props) {
  const { step, es, solved, value } = props;
  const kind = gameKind(step);
  const View = views[kind];
  return (
    <section className="ca-shell" data-game={kind} aria-label={step.title}>
      <Sky {...props} progress={gameProgress(step, value, es)}>
        {(prompts[kind] || prompts.sequence)[es ? 1 : 0]}
      </Sky>
      <div className="ca-body">
        <View {...props} value={value ?? undefined} />
        {gameReady(step, value, es) &&
          !solved &&
          kind !== "type" &&
          kind !== "declare" && (
            <div className="ca-ready" role="status">
              <FiZap />
              {es ? "Respuesta lista para comprobar" : "Ready to check"}
            </div>
          )}
      </div>
    </section>
  );
}

const dispatches = {
  tutorial: [
    ["Meet Pip", "Conoce a Pip"],
    [
      "The islands lost contact. I’m Pip, your courier. Help me read our first signal. Pick an answer, then press Check answer.",
      "Las islas perdieron contacto. Soy Pip, tu mensajero. Ayúdame a leer la primera señal. Elige una respuesta y pulsa Comprobar.",
    ],
  ],
  1: [
    ["Power the beacon", "Enciende el faro"],
    [
      "The northern beacon is dark. Write functions to check who can enter, then use a loop to charge the light.",
      "El faro del norte se apagó. Escribe funciones para controlar la entrada y usa un bucle para cargar la luz.",
    ],
  ],
  2: [
    ["One memory, two pilots", "Una memoria, dos pilotos"],
    [
      "Both pilots see the same score. Follow their objects through memory to find out what happens when one pilot changes it.",
      "Dos pilotos ven el mismo puntaje. Sigue sus objetos en la memoria para descubrir qué pasa cuando uno lo cambia.",
    ],
  ],
  3: [
    ["Build the flight deck", "Construye la cabina"],
    [
      "We need a screen that responds to the crew. Build the layout, line up the cargo and keep React in sync with the controls.",
      "La tripulación necesita una pantalla interactiva. Diseña la interfaz, alinea la carga y conecta los controles con React.",
    ],
  ],
  4: [
    ["Across the clouds", "Entre las nubes"],
    [
      "A message needs to reach the next island. Route the request, check its token and send back the right response.",
      "Un mensaje debe llegar a la siguiente isla. Dirige la solicitud, comprueba el token y envía la respuesta correcta.",
    ],
  ],
  5: [
    ["The last connection", "La última conexión"],
    [
      "Our inbox is ready for a live signal. Connect Firebase, protect each pilot’s profile and ship your app to the islands.",
      "El buzón espera una señal en vivo. Conecta Firebase, protege el perfil de cada piloto y lanza tu aplicación.",
    ],
  ],
};
export function ChapterScene({ group, es }) {
  const story = dispatches[group];
  if (!story) return null;
  return (
    <div
      className="ca-shell ca-chapter"
      style={{ "--sky": `url(/images/signal/${skies[group]}.webp)` }}
    >
      <Pip happy />
      <div>
        <small>Robots Building Education</small>
        <h2>{story[0][es ? 1 : 0]}</h2>
        <p>{story[1][es ? 1 : 0]}</p>
      </div>
    </div>
  );
}
