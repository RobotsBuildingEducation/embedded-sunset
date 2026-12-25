import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  ChakraProvider,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Input,
  Link,
  List,
  ListItem,
  Select,
  Text,
  Textarea,
  UnorderedList,
  VStack,
  useToast,
} from "@chakra-ui/react";
import { LiveError, LivePreview, LiveProvider } from "react-live";
import { ScreenFace, play } from "./shared.jsx";
import CodeSlab from "./Code.jsx";
import { normalizeGeneratedReactCode } from "../utility/generatedReactCode.js";
import { ideaVoice } from "../components/QuestionModes/lineVoice.js";

const stripCodeFences = (input = "") =>
  String(input).replace(/```(?:jsx|javascript|js|html)?\s*\n?([\s\S]*?)\n?```/gi, "$1");

const isReactCode = (txt) => /render\s*\(\s*<\w/.test(txt);
const isHTMLCode = (txt) => /<[^>]+>/.test(txt);

const LIVE_SCOPE = {
  React,
  useState: React.useState,
  useEffect: React.useEffect,
  useToast,
  Button,
  Input,
  Text,
  Box,
  Link,
  Heading,
  UnorderedList,
  FormControl,
  FormLabel,
  List,
  ListItem,
  Flex,
  VStack,
  HStack,
  Textarea,
  Select,
};

// Account setup inside the school. In the classic view setup pages sit
// between the first questions; in the school the same choices arrive as
// short cards before the next question: your app idea, your daily goal,
// notifications and the scholarship fund (Bitcoin). The words stay the
// familiar ones (goal, streak, questions, notifications), not site jargon.
// Each card is a single decision, and the bar's button moves on.

export const CHECK_INS = ["idea", "shift", "radio", "fund"];

export const PACES = [1440, 2880, 4320];

export const DEFAULT_SHIFT = { interval: 1440, goals: 5 };

const COPY = {
  en: {
    setup: "Setup",
    idea: {
      title: "Your app idea",
      line: "What would you like to build? Name a small app idea and watch AI write a live starter sketch.",
      label: "Your app idea",
      placeholder: "For example: a study timer or a recipe box",
      build: "Build my idea",
      rebuild: "Try another idea",
      generating: "Writing your app…",
      preview: "Preview",
      code: "Code",
      ready: "Here’s a live sketch of your idea! Tap Continue when you’re ready.",
      error: "Couldn’t generate code just now. Try again or tap Continue.",
      note: "You can skip this and decide later.",
      action: "Continue",
    },
    shift: {
      title: "Daily goal",
      line: "Nice start! How often do you want to practice?",
      paces: { 1440: ["Every day", "Grind"], 2880: ["Every 2 days", "Motivated"], 4320: ["Every 3 days", "Casual"] },
      goals: "Questions per day",
      fewer: "Fewer questions",
      more: "More questions",
      estimate: "At this pace you’ll finish the course around {date} - {days} {dayWord} from now.",
      day: "day",
      days: "days",
      streak: "Practice again before your time runs out to keep your streak.",
      action: "Save my goal",
    },
    radio: {
      title: "Notifications",
      line: "Want a reminder when it’s time to practice? We’ll only notify you to help keep your streak.",
      button: "Turn on notifications",
      asking: "Asking…",
      on: "Notifications are on. We’ll remind you when it’s time to practice.",
      blocked: "Your browser blocked notifications. You can turn them on later in Settings.",
      unsupported:
        "This browser can’t show notifications. Add the app to your home screen from the browser menu, then turn on reminders in Settings.",
      action: "Continue",
    },
    fund: {
      title: "Create Scholarships With Learning",
      line: "Optional: pick a scholarship recipient and deposit about $0.10 in Bitcoin. As you answer questions, it goes to them a little at a time.",
      button: "Set up the fund",
      later: "Experimental. You can also do this later from the menu.",
      action: "Continue",
    },
  },
  es: {
    setup: "Configuración",
    idea: {
      title: "Tu idea de app",
      line: "¿Qué te gustaría construir? Nombra una idea pequeña de app y mira cómo la IA escribe un boceto en vivo.",
      label: "Tu idea de app",
      placeholder: "Por ejemplo: un temporizador de estudio o un recetario",
      build: "Construir mi idea",
      rebuild: "Probar otra idea",
      generating: "Escribiendo tu app…",
      preview: "Vista previa",
      code: "Código",
      ready: "¡Aquí tienes un boceto en vivo de tu idea! Toca Continuar cuando estés listo.",
      error: "No se pudo generar código ahora mismo. Inténtalo de nuevo o toca Continuar.",
      note: "Puedes saltarte esto y decidir más tarde.",
      action: "Continuar",
    },
    shift: {
      title: "Meta diaria",
      line: "¡Buen comienzo! ¿Cada cuánto quieres practicar?",
      paces: { 1440: ["Cada día", "Esfuerzo"], 2880: ["Cada 2 días", "Motivado"], 4320: ["Cada 3 días", "Casual"] },
      goals: "Preguntas por día",
      fewer: "Menos preguntas",
      more: "Más preguntas",
      estimate: "A este ritmo terminarás el curso alrededor del {date} - en {days} {dayWord}.",
      day: "día",
      days: "días",
      streak: "Vuelve a practicar antes de que se acabe tu tiempo para mantener tu racha.",
      action: "Guardar mi meta",
    },
    radio: {
      title: "Notificaciones",
      line: "¿Quieres un recordatorio cuando sea hora de practicar? Solo te avisaremos para ayudarte a mantener tu racha.",
      button: "Activar notificaciones",
      asking: "Preguntando…",
      on: "Las notificaciones están activadas. Te recordaremos cuando sea hora de practicar.",
      blocked: "Tu navegador bloqueó las notificaciones. Puedes activarlas más tarde en Ajustes.",
      unsupported:
        "Este navegador no puede mostrar notificaciones. Agrega la app a tu pantalla de inicio desde el menú del navegador y luego activa los recordatorios en Ajustes.",
      action: "Continuar",
    },
    fund: {
      title: "Crea becas aprendiendo",
      line: "Opcional: elige a quién recibirá la beca y deposita unos $0.10 en Bitcoin. Mientras respondes preguntas, se le envía poco a poco.",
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
  // A light bulb.
  idea: (
    <>
      <path d="M17 30c-3-3-5-6-5-11a12 12 0 0 1 24 0c0 5-2 8-5 11v4H17z" />
      <path d="M18 39h12M20 44h8M24 34v-9l-4-4M24 25l4-4" />
    </>
  ),
  // A target.
  shift: (
    <>
      <circle cx="24" cy="24" r="18" />
      <circle cx="24" cy="24" r="11" />
      <circle cx="24" cy="24" r="4" />
    </>
  ),
  // A bell.
  radio: (
    <>
      <path d="M12 35c3-3 4-6 4-12a8 8 0 0 1 16 0c0 6 1 9 4 12z" />
      <path d="M20 39a4 4 0 0 0 8 0M24 11v4" />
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

export default function CheckIn({ kind, language = "en", choice, onChoice, total = 141, radio = "idle", onRadio, onFund, ideaGen, renderTypedInput }) {
  const l = language === "es" ? "es" : "en";
  const copy = checkInCopy(kind, l);
  const [ideaView, setIdeaView] = useState("code");

  const rawCode = ideaGen?.code || "";
  const isGenerating = Boolean(ideaGen?.loading);

  useEffect(() => {
    if (isGenerating) {
      setIdeaView("code");
    } else if (rawCode) {
      setIdeaView("preview");
    }
  }, [isGenerating, Boolean(rawCode)]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!copy) return null;
  const index = CHECK_INS.indexOf(kind);
  const shift = { ...DEFAULT_SHIFT, ...(choice || {}) };
  const setShift = (next) => onChoice?.({ ...shift, ...next });

  let body = null;
  if (kind === "idea") {
    const saved = typeof localStorage === "undefined" ? "" : localStorage.getItem("userBuild") || "";
    const currentIdea = choice?.idea ?? saved;
    const trimmedIdea = currentIdea.trim();
    const cleanedCode = rawCode ? normalizeGeneratedReactCode(stripCodeFences(rawCode)) : "";
    const reactPreview = cleanedCode ? isReactCode(cleanedCode) : false;
    const htmlPreview = cleanedCode && !reactPreview ? isHTMLCode(cleanedCode) : false;
    const canPreview = reactPreview || htmlPreview;
    const triggerBuild = () => {
      if (!trimmedIdea || isGenerating || !ideaGen?.onBuild) return;
      play("click");
      ideaGen.onBuild(trimmedIdea);
    };
    const setIdea = (idea) => onChoice?.({ ...(choice || {}), idea });
    const ideaRow = (
      <div className="sk-idea-row">
        <input
          className="sk-checkin-input"
          type="text"
          aria-label={copy.label}
          placeholder={copy.placeholder}
          maxLength={160}
          value={currentIdea}
          onChange={(event) => setIdea(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && ideaGen?.onBuild) {
              event.preventDefault();
              triggerBuild();
            }
          }}
        />
        {ideaGen?.onBuild && (
          <button
            type="button"
            className="sk-chip sk-checkin-do sk-idea-build"
            disabled={!trimmedIdea || isGenerating}
            onClick={triggerBuild}
          >
            {isGenerating ? copy.generating : cleanedCode ? copy.rebuild : copy.build}
          </button>
        )}
      </div>
    );
    body = (
      <>
        {renderTypedInput
          ? renderTypedInput({ kind: "line", value: currentIdea, onChange: setIdea, input: ideaRow, voice: ideaVoice })
          : ideaRow}
        {isGenerating && !cleanedCode && (
          <p className="sk-idea-status" role="status" aria-live="polite">
            <span className="sk-idea-pulse" aria-hidden="true" />
            {copy.generating}
          </p>
        )}
        {ideaGen?.error && (
          <p className="sk-checkin-note is-error" role="alert">
            {copy.error}
          </p>
        )}
        {cleanedCode && (
          <div className="sk-idea-output">
            <div className="sk-idea-tabs" role="tablist" aria-label={copy.title}>
              {canPreview && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={ideaView === "preview"}
                  className={"sk-chip" + (ideaView === "preview" ? " is-active" : "")}
                  onClick={() => {
                    play("select");
                    setIdeaView("preview");
                  }}
                >
                  {copy.preview}
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={ideaView === "code" || !canPreview}
                className={"sk-chip" + (ideaView === "code" || !canPreview ? " is-active" : "")}
                onClick={() => {
                  play("select");
                  setIdeaView("code");
                }}
              >
                {copy.code}
              </button>
              {isGenerating && (
                <span className="sk-idea-status is-inline" role="status">
                  <span className="sk-idea-pulse" aria-hidden="true" />
                  {copy.generating}
                </span>
              )}
            </div>
            {ideaView === "preview" && canPreview && !isGenerating ? (
              <div className="sk-idea-preview">
                {reactPreview ? (
                  <ChakraProvider>
                    <LiveProvider code={cleanedCode} noInline scope={LIVE_SCOPE}>
                      <LivePreview />
                      <LiveError className="sk-idea-live-error" />
                    </LiveProvider>
                  </ChakraProvider>
                ) : (
                  <iframe
                    title={copy.preview}
                    srcDoc={cleanedCode}
                    sandbox="allow-scripts"
                    className="sk-idea-iframe"
                  />
                )}
              </div>
            ) : (
              <div className="sk-idea-code">
                <CodeSlab code={cleanedCode} title="my-app.jsx" scanning={isGenerating} />
              </div>
            )}
          </div>
        )}
        <p className={"sk-checkin-note" + (cleanedCode && !isGenerating ? " is-good" : "")}>
          {cleanedCode && !isGenerating ? `✓ ${copy.ready}` : copy.note}
        </p>
      </>
    );
  } else if (kind === "shift") {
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
          {copy.estimate
            .replace("{date}", opening)
            .replace("{days}", String(days))
            .replace("{dayWord}", days === 1 ? copy.day : copy.days)}{" "}
          {copy.streak}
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
