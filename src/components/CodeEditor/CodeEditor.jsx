// CodeEditor.jsx
import React, { useMemo, useRef } from "react";
import Editor from "react-simple-code-editor";
import { highlightHtml, useCodeColumns } from "../Code/Code.jsx";
import { shapeCode } from "../../utility/shapeCode.js";
import "./editor-scroll-fix.css";

const LANGUAGES = { "swift-en": "swift", "android-en": "java", "py-en": "python", "compsci-en": "python" };

const PADDING = "var(--editor-pad)";

// Code to edit, laid out for the width it has like the rest of a question's
// code. Only what arrives from outside is laid out: once the learner types,
// every line stays where they put it. Until then the answer is still the
// starting code as it was given, however it looks here.
export const CodeEditor = ({ value, onChange, height = 400, userLanguage }) => {
  const given = typeof value === "string" ? value : "";
  const language = LANGUAGES[userLanguage] || "jsx";
  const [cols, ruler] = useCodeColumns();
  // The last text the learner typed, and the starting code it came from.
  const typed = useRef(null);
  const start = useRef(given);
  const isTyped = typed.current !== null && typed.current === given;
  if (!isTyped) {
    typed.current = null;
    start.current = given;
  }
  const shaped = useMemo(
    () => (language === "jsx" ? shapeCode(start.current, cols, { strict: true }).flat().join("\n") : start.current),
    [given, isTyped, language, cols], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const edit = (next) => {
    const text = String(next ?? "");
    const untouched = text === shaped || text === start.current;
    typed.current = untouched ? null : text;
    onChange?.(untouched ? start.current : text);
  };

  return (
    <div className="code-face code-editor-shell">
      <div style={{ padding: `0 ${PADDING}` }}>{ruler}</div>
      <Editor
        className="editor-container"
        value={isTyped ? given : shaped}
        onValueChange={edit}
        highlight={(code) => highlightHtml(code, language)}
        padding={PADDING}
        style={{ minHeight: height }}
      />
    </div>
  );
};
