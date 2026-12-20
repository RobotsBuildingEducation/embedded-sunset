import React from "react";
import { ScreenFace, play } from "./shared.jsx";

// Account setup, told on the building site. In the classic view setup
// pages sit between the first questions; in the school the same choices
// arrive as short check-ins at the next job: the shift schedule (pace and
// daily goal), the site radio (reminders) and the scholarship fund
// (Bitcoin). Each one is a single decision, and the bar's button moves on.

export const CHECK_INS = ["shift", "radio", "fund"];

export const PACES = [1440, 2880, 4320];

export const DEFAULT_SHIFT = { interval: 2880, goals: 5 };

const COPY = {
  en: {
    setup: "Setup",
    shift: {
      title: "Shift schedule",
      line: "Good work! Crews build in shifts. How often will you clock in?",
      paces: { 1440: ["Every day", "Grind"], 2880: ["Every 2 days", "Motivated"], 4320: ["Every 3 days", "Casual"] },
      goals: "Daily goal: jobs a day",
      fewer: "Fewer jobs",
      more: "More jobs",
      estimate: "At this pace the school opens around {date}.",
      streak: "Come back before your shift ends to keep your streak.",
      action: "Clock in",
    },
    radio: {
      title: "Site radio",
      line: "Want a radio call when your next shift starts? Just a reminder, no spam.",
      button: "Turn on the radio",
      asking: "Calling…",
      on: "Radio on. We'll call you when it's time.",
      blocked: "Your browser said no. You can turn reminders on later in settings.",
      unsupported:
        "This browser can't take radio calls. Add the app to your home screen from the browser menu, then turn reminders on in settings.",
      action: "Continue",
    },
    fund: {
      title: "Scholarship fund",
      line: "Optional: pick a scholarship recipient and deposit about $0.10 in Bitcoin. As you build, it goes to them a little at a time.",
      button: "Set up the fund",
      later: "Experimental. You can also do this later from the menu.",
      action: "Continue",
    },
  },
  es: {
    setup: "Configuración",
    shift: {
      title: "Horario de turnos",
      line: "¡Buen trabajo! El equipo construye por turnos. ¿Cada cuánto vendrás a trabajar?",
      paces: { 1440: ["Cada día", "Esfuerzo"], 2880: ["Cada 2 días", "Motivado"], 4320: ["Cada 3 días", "Casual"] },
      goals: "Meta diaria: trabajos al día",
      fewer: "Menos trabajos",
      more: "Más trabajos",
      estimate: "A este ritmo la escuela abre alrededor del {date}.",
      streak: "Vuelve antes de que termine tu turno para mantener tu racha.",
      action: "Empezar turno",
    },
    radio: {
      title: "Radio de la obra",
      line: "¿Quieres una llamada por radio cuando empiece tu próximo turno? Solo un recordatorio, nada de spam.",
      button: "Encender la radio",
      asking: "Llamando…",
      on: "Radio encendida. Te avisaremos cuando sea hora.",
      blocked: "Tu navegador no lo permitió. Puedes activar los recordatorios más tarde en ajustes.",
      unsupported:
        "Este navegador no recibe llamadas de radio. Agrega la app a tu pantalla de inicio desde el menú del navegador y luego activa los recordatorios en ajustes.",
      action: "Continuar",
    },
    fund: {
      title: "Fondo de becas",
      line: "Opcional: elige a quién recibirá la beca y deposita unos $0.10 en Bitcoin. Mientras construyes, se le envía poco a poco.",
      button: "Configurar el fondo",
      later: "Experimental. También puedes hacerlo más tarde desde el menú.",
      action: "Continuar",
    },
  },
};

export const checkInCopy = (kind, language) => COPY[language === "es" ? "es" : "en"][kind];

// What the bar's button says for each check-in.
export const checkInAction = (kind, language) => `${checkInCopy(kind, language)?.action || "Continue"} →`;

const ICONS = {
  // A punch clock.
  shift: (
    <>
      <circle cx="24" cy="24" r="17" />
      <path d="M24 13v11l8 5" />
      <path d="M12 6l-5 5M36 6l5 5" />
    </>
  ),
  // A walkie-talkie.
  radio: (
    <>
      <rect x="14" y="13" width="20" height="30" rx="4" />
      <path d="M20 13V4M19 21h10M19 27h10M19 33h6" />
      <path d="M38 9c3 3 3 9 0 12M41 5c5 5 5 15 0 20" />
    </>
  ),
  // A jar of coins.
  fund: (
    <>
      <path d="M13 14h22M15 14c-3 4-4 10-4 15 0 8 5 13 13 13s13-5 13-13c0-5-1-11-4-15" />
      <path d="M15 8h18v6H15z" />
      <circle cx="21" cy="30" r="4" />
      <circle cx="29" cy="25" r="4" />
    </>
  ),
};

export default function CheckIn({ kind, language = "en", choice, onChoice, total = 141, radio = "idle", onRadio, onFund }) {
  const l = language === "es" ? "es" : "en";
  const copy = checkInCopy(kind, l);
  if (!copy) return null;
  const index = CHECK_INS.indexOf(kind);
  const shift = { ...DEFAULT_SHIFT, ...(choice || {}) };
  const setShift = (next) => onChoice?.({ ...shift, ...next });

  let body = null;
  if (kind === "shift") {
    const days = Math.max(1, Math.ceil(total / shift.goals));
    const opening = new Date(Date.now() + days * 86400000).toLocaleDateString(l === "es" ? "es" : "en", {
      month: "long",
      day: "numeric",
    });
    body = (
      <>
        <div className="sk-checkin-choices" role="radiogroup" aria-label={copy.title}>
          {PACES.map((pace) => (
            <button
              key={pace}
              type="button"
              role="radio"
              aria-checked={shift.interval === pace}
              className="sk-chip"
              onClick={() => {
                play("select");
                setShift({ interval: pace });
              }}
            >
              <strong>{copy.paces[pace][0]}</strong>
              <span>{copy.paces[pace][1]}</span>
            </button>
          ))}
        </div>
        <div className="sk-checkin-goals">
          <span>{copy.goals}</span>
          <button
            type="button"
            className="sk-chip"
            aria-label={copy.fewer}
            disabled={shift.goals <= 1}
            onClick={() => {
              play("click");
              setShift({ goals: Math.max(1, shift.goals - 1) });
            }}
          >
            −
          </button>
          <output aria-live="polite">{shift.goals}</output>
          <button
            type="button"
            className="sk-chip"
            aria-label={copy.more}
            disabled={shift.goals >= 30}
            onClick={() => {
              play("click");
              setShift({ goals: Math.min(30, shift.goals + 1) });
            }}
          >
            +
          </button>
        </div>
        <p className="sk-checkin-note">
          {copy.estimate.replace("{date}", opening)} {copy.streak}
        </p>
      </>
    );
  } else if (kind === "radio") {
    const message = radio === "on" ? copy.on : radio === "blocked" ? copy.blocked : radio === "unsupported" ? copy.unsupported : "";
    body = (
      <>
        {radio !== "on" && radio !== "unsupported" && (
          <button type="button" className="sk-chip sk-checkin-do" disabled={radio === "asking"} onClick={onRadio}>
            {radio === "asking" ? copy.asking : copy.button}
          </button>
        )}
        {message && (
          <p className={"sk-checkin-note" + (radio === "on" ? " is-good" : "")} role="status">
            {radio === "on" ? "✓ " : ""}
            {message}
          </p>
        )}
      </>
    );
  } else if (kind === "fund") {
    body = (
      <>
        <button type="button" className="sk-chip sk-checkin-do" onClick={onFund}>
          {copy.button}
        </button>
        <p className="sk-checkin-note">{copy.later}</p>
      </>
    );
  }

  return (
    <div className={"sk-checkin is-" + kind}>
      <div className="sk-checkin-head">
        <svg className="sk-checkin-icon" viewBox="0 0 48 48" aria-hidden="true">
          {ICONS[kind]}
        </svg>
        <div>
          <span className="sk-checkin-step">
            {COPY[l].setup} {index + 1}/{CHECK_INS.length}
          </span>
          <strong>{copy.title}</strong>
        </div>
        <span className="sk-checkin-face" aria-hidden="true">
          <ScreenFace mood="talk" />
        </span>
      </div>
      <p className="sk-checkin-line">{copy.line}</p>
      {body}
    </div>
  );
}
