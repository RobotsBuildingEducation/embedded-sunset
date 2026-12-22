import React, { useMemo } from "react";
import LiveReactEditorModal from "../LiveCodeEditor/LiveCodeEditor.jsx";
import { themeExample } from "./exampleTheme.js";
import "../Code/code.css";
import "./playExample.css";

// A live widget for the lesson's idea, shown under the question (and in the
// landing page's demo). Its inline styles are rewritten to the app's tokens
// by exampleTheme.js; playExample.css sets those tokens for each surface.
export function PlayExample({ es, code }) {
  const themed = useMemo(() => themeExample(code), [code]);
  const label = es ? "Juega con el ejemplo" : "Play with example";
  return (
    <section className="ex-play" aria-label={label}>
      <header className="ex-play-head">
        <h3>{label}</h3>
      </header>
      <div className="ex-play-card">
        <LiveReactEditorModal
          code={themed}
          mode="preview"
          autoRun
          hideRunButton
          previewHeight="auto"
        />
      </div>
    </section>
  );
}

export default PlayExample;
