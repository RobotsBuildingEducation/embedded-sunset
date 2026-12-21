import React, { useMemo } from "react";
import { highlight, languages } from "prismjs/components/prism-core";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-css";

const grammarFor = (code) => {
  const text = String(code || "");
  if (/^\s*[.#a-z-]+\s*\{[^}]*:\s*[^}]*\}/im.test(text) && !/function|=>|const |let /.test(text)) {
    return languages.css;
  }
  return languages.jsx || languages.javascript;
};

// The file name on a question's slab.
export const slabTitle = (code, type) =>
  type === "codeTracing" ? "trace.js" : grammarFor(code) === languages.css ? "style.css" : "code.js";

export function highlightLine(line, grammar) {
  if (!line) return "&nbsp;";
  grammar = grammar || languages.jsx || languages.javascript;
  try {
    return highlight(line, grammar, "jsx");
  } catch {
    return line.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  }
}

export function useHighlightedLines(code) {
  return useMemo(() => {
    const grammar = grammarFor(code);
    return String(code ?? "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => ({ text: line, html: highlightLine(line, grammar) }));
  }, [code]);
}

export function CodeLine({ html, className = "" }) {
  return <code className={"sk-code-text " + className} dangerouslySetInnerHTML={{ __html: html }} />;
}

// A holographic code slab. Lines can be tagged, lit in sequence or clicked.
export default function CodeSlab({
  code,
  title = "program.js",
  onLine,
  tagged = [],
  states = {},
  running = false,
  scanning = false,
  locked = false,
  label,
}) {
  const lines = useHighlightedLines(code);
  return (
    <div className={"sk-slab" + (running ? " is-running" : "") + (scanning ? " is-scanning" : "")}>
      <div className="sk-slab-head">
        <span className="sk-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{title}</span>
      </div>
      <div className="sk-slab-body" role={onLine ? "group" : undefined} aria-label={label}>
        {lines.map((line, index) => {
          const number = index + 1;
          const isTagged = tagged.includes(number);
          const state = states[number] || "";
          const content = (
            <>
              <span className="sk-ln" aria-hidden="true">
                {number}
              </span>
              <CodeLine html={line.html} />
              {isTagged && <span className="sk-tag" aria-hidden="true" />}
            </>
          );
          const className =
            "sk-line" + (isTagged ? " is-tagged" : "") + (state ? " is-" + state : "") + (onLine ? " is-clickable" : "");
          return onLine ? (
            <button
              key={index}
              type="button"
              className={className}
              style={{ "--n": index }}
              onClick={() => !locked && onLine(number)}
              aria-pressed={isTagged}
              aria-label={`${number}: ${line.text.trim() || "blank"}`}
              disabled={locked}
            >
              {content}
            </button>
          ) : (
            <div key={index} className={className} style={{ "--n": index }}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
