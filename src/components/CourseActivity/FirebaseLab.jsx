import React, { useMemo, useState } from "react";
import {
  FiCheck,
  FiLock,
  FiUnlock,
  FiArrowRight,
  FiCloud,
  FiMail,
  FiUser,
  FiRadio,
  FiX,
} from "react-icons/fi";
import { scrambleArray } from "../../utility/questionTypes";
import {
  streamMode,
  accessMode,
  profileAccess,
  authPatch,
  authSlots,
} from "./firebase";

function Snippets({ options, value, change, locked, label, es }) {
  return (
    <>
      <div className="ca-stack">
        {options.map((option) => (
          <button
            className="ca-option"
            key={option}
            disabled={locked}
            aria-pressed={option === value}
            onClick={() => change(option)}
          >
            <span className="ca-radio">{option === value && <FiCheck />}</span>
            <code>{label(option)}</code>
          </button>
        ))}
      </div>
      {value && (
        <details>
          <summary>
            {es ? "Ver código seleccionado" : "View selected code"}
          </summary>
          <pre>{value}</pre>
        </details>
      )}
    </>
  );
}
function Auth({ step, es, value = {}, change, locked }) {
  const q = step.question;
  const [signed, setSigned] = useState(true);
  const slots = useMemo(
    () =>
      authSlots(q, es).map((s) => ({
        ...s,
        options: scrambleArray(s.options),
      })),
    [q, es],
  );
  const listening = value[slots[0].key] === q.answer[slots[0].key];
  const synced = listening && value[slots[1].key] === q.answer[slots[1].key];
  return (
    <>
      <pre>
        {q.template.split(/(\{\{[^}]+\}\})/).map((s, i) => {
          const slot = slots.find((x) => s === "{{" + x.key + "}}");
          if (!slot) return s;
          return (
            <select
              key={i}
              disabled={locked}
              aria-label={slot.label}
              value={value[slot.key] || ""}
              onChange={(e) => change({ ...value, [slot.key]: e.target.value })}
            >
              <option value="">{es ? "Elegir…" : "Choose…"}</option>
              {slot.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          );
        })}
      </pre>
      <div className="ca-switch">
        {[true, false].map((x) => (
          <button
            key={String(x)}
            aria-pressed={x === signed}
            onClick={() => setSigned(x)}
          >
            {x
              ? es
                ? "Con sesión"
                : "Signed in"
              : es
                ? "Sin sesión"
                : "Signed out"}
          </button>
        ))}
      </div>
      <div className="ca-devices" aria-live="polite">
        <div>
          <FiCloud />
          Auth<b>{signed ? "Pip" : "null"}</b>
        </div>
        <FiArrowRight />
        <div>
          <FiRadio />
          {es ? "Observador" : "Listener"}
          <b>{listening ? "1" : "0"}</b>
        </div>
        <FiArrowRight />
        <div>
          <FiUser />
          React<b>{synced ? (signed ? "Pip" : "null") : "—"}</b>
        </div>
      </div>
    </>
  );
}
function Rules(props) {
  const { es, value } = props;
  const mode = accessMode(value);
  const labels = {
    owner:
      "request.auth != null && request.auth.uid == " +
      (es ? "usuarioId" : "userId"),
    time: "request.time > 0",
    open: "true",
    closed: "false",
  };
  const people = [
    es ? "Pip · titular" : "Pip · owner",
    "Nova",
    es ? "Visitante" : "Guest",
  ];
  const access = profileAccess(value);
  return (
    <>
      <div className="ca-caption">
        <code>/{es ? "usuarios" : "users"}/pip</code>
        <FiLock />
      </div>
      <div className="ca-devices" aria-live="polite">
        {people.map((name, i) => (
          <div key={name} data-ok={mode ? access[i] : undefined}>
            {!mode ? <FiUser /> : access[i] ? <FiUnlock /> : <FiLock />}
            {name}
            <b>
              {!mode
                ? "—"
                : access[i]
                  ? es
                    ? "Permitir"
                    : "Allow"
                  : es
                    ? "Denegar"
                    : "Deny"}
            </b>
          </div>
        ))}
      </div>
      {mode === "time" && (
        <p>
          {es
            ? "No se puede comparar una marca de tiempo con un número."
            : "A timestamp cannot be compared to a number."}
        </p>
      )}
      <div className="ca-caption">
        <b>
          {es ? "Condición de lectura y escritura" : "Read and write condition"}
        </b>
      </div>
      <Snippets {...props} label={(o) => labels[accessMode(o)]} />
    </>
  );
}
function Stream(props) {
  const { value, es } = props;
  const mode = streamMode(value);
  const [closed, close] = useState(false);
  const [sent, send] = useState(1);
  const live = mode === "clean" || mode === "leak";
  const connected = live && (!closed || mode === "leak");
  const labels = {
    timer: "setInterval(…onSnapshot, 1000)",
    once: "getDocs(…)",
    leak: "onSnapshot(…)",
    clean: "onSnapshot(…)\nreturn () => unsubscribe()",
  };
  return (
    <>
      <div className="ca-devices" aria-live="polite">
        <div>
          <FiCloud />
          Firestore<b>#{sent}</b>
        </div>
        <FiArrowRight />
        <div>
          <FiRadio />
          {es ? "Escuchas" : "Listeners"}
          <b>{mode ? Number(connected) : "—"}</b>
        </div>
        <FiArrowRight />
        <div>
          <FiMail />
          {es ? "Buzón" : "Inbox"}
          <b>
            {closed ? (es ? "Cerrado" : "Closed") : live ? "#" + sent : "—"}
          </b>
        </div>
      </div>
      <div className="ca-switch">
        <button disabled={!mode || closed} onClick={() => send((n) => n + 1)}>
          {es ? "Nuevo mensaje" : "New message"}
        </button>
        <button disabled={!mode} onClick={() => close(!closed)}>
          {closed
            ? es
              ? "Abrir buzón"
              : "Open inbox"
            : es
              ? "Cerrar buzón"
              : "Close inbox"}
        </button>
      </div>
      {mode === "timer" && (
        <p>
          {es
            ? "El temporizador sigue activo y db no es una consulta válida."
            : "The timer keeps running and db is not a valid query."}
        </p>
      )}
      {mode === "once" && (
        <p>
          {es
            ? "getDocs devuelve una promesa. No hay una suscripción."
            : "getDocs returns a promise. There’s no subscription."}
        </p>
      )}
      {closed && connected && (
        <p>
          {es
            ? "Pip cerró el buzón, pero la escucha sigue activa."
            : "Pip closed the inbox. The listener is still running."}
        </p>
      )}
      <Snippets
        {...props}
        change={(o) => {
          close(false);
          send(1);
          props.change(o);
        }}
        label={(o) => labels[streamMode(o)]}
      />
    </>
  );
}
function Cleanup({ step, value, change, locked, es }) {
  const options = useMemo(
    () =>
      scrambleArray([
        "return () => unsubscribe();",
        "return unsubscribe();",
        "return () => unsubscribe;",
        "unsubscribe();",
      ]),
    [],
  );
  const line = options.find((o) => value?.includes(o));
  const active = line?.startsWith("return ()");
  const leak = active && line?.endsWith("unsubscribe;");
  return (
    <>
      <div className="ca-devices" aria-live="polite">
        {[active, leak].map((on, i) => (
          <div key={i}>
            {on ? <FiRadio /> : <FiX />}
            {i
              ? es
                ? "Al cerrar"
                : "After close"
              : es
                ? "Al abrir"
                : "While open"}
            <b>
              {!line
                ? "—"
                : on
                  ? es
                    ? "Activo"
                    : "Listening"
                  : es
                    ? "Inactivo"
                    : "Offline"}
            </b>
          </div>
        ))}
      </div>
      <pre>{authPatch(step.question.starterCode, line || "_____")}</pre>
      <div className="ca-stack">
        {options.map((o) => (
          <button
            className="ca-option"
            key={o}
            aria-pressed={o === line}
            disabled={locked}
            onClick={() => change(authPatch(step.question.starterCode, o))}
          >
            <code>{o}</code>
          </button>
        ))}
      </div>
    </>
  );
}
export default function FirebaseLab(props) {
  const View = { auth: Auth, rules: Rules, stream: Stream, cleanup: Cleanup }[
    props.step.lab
  ];
  return (
    <>
      <div className="ca-sim">
        <FiCloud />
        Firebase · {props.es ? "Simulación local" : "Local simulation"}
      </div>
      <View {...props} />
    </>
  );
}
