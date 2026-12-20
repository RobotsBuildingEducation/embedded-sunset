import React from "react";
import Markdown from "react-markdown";
import { ScreenFace } from "./shared.jsx";

// Adaptive learning on the whiteboard. It works as it does in the classic
// view: with adaptive learning on, the tutor writes a note for each question
// and the note appears below the question, in full, without a tap. While the
// tutor writes, Sprout scribbles; with adaptive learning off there is no
// note. `notes` is the app's own rendering of the tutor's markdown (the
// same renderer as the classic view); `text` is the fallback.

const COPY = {
  en: { writing: "Sprout is writing you a note for this question…", note: "Sprout's note" },
  es: { writing: "Sprout te está escribiendo una nota para esta pregunta…", note: "Nota de Sprout" },
};

export default function SproutNote({ state, notes = null, text = "", language = "en", nudge = false }) {
  const copy = COPY[language === "es" ? "es" : "en"];
  if (state === "thinking") {
    return (
      <div className="sk-note is-writing" role="status" aria-live="polite">
        <i className="sk-note-tape" aria-hidden="true" />
        <span className="sk-note-face" aria-hidden="true">
          <ScreenFace mood="think" />
        </span>
        <span className="sk-note-line">{copy.writing}</span>
        <span className="sk-note-scribble" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    );
  }
  if (state !== "ready" || (!notes && !text)) return null;
  return (
    <aside className={"sk-note is-ready" + (nudge ? " is-nudge" : "")} aria-label={copy.note}>
      <i className="sk-note-tape" aria-hidden="true" />
      <header>
        <span className="sk-note-face" aria-hidden="true">
          <ScreenFace mood="happy" />
        </span>
        <strong>{copy.note}</strong>
      </header>
      <div className="sk-note-body">{notes || <Markdown>{text}</Markdown>}</div>
    </aside>
  );
}
