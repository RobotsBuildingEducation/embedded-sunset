import React from "react";
import { CodeRows, languageOf, useShapedCode } from "../components/Code/Code.jsx";

// The file name on a question's slab.
export const slabTitle = (code, type) =>
  type === "codeTracing" ? "trace.js" : languageOf(code) === "css" ? "style.css" : "code.js";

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
  const [lines, ruler] = useShapedCode(code);
  return (
    <div className={"sk-slab code-face code-dark" + (running ? " is-running" : "") + (scanning ? " is-scanning" : "") + (onLine ? " has-tags" : "")} style={{ "--digits": String(lines.length).length }}>
      <div className="sk-slab-head">
        <span className="sk-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{title}</span>
      </div>
      <div className="sk-slab-body" role={onLine ? "group" : undefined} aria-label={label}>
        <div className="sk-line is-ruler" aria-hidden="true">
          <span className="sk-ln">{lines.length}</span>
          {ruler}
        </div>
        {lines.map((line, index) => {
          const number = index + 1;
          const isTagged = tagged.includes(number);
          const state = states[number] || "";
          const content = (
            <>
              <span className="sk-ln" aria-hidden="true">
                {number}
              </span>
              <CodeRows rows={line.rows} />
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
              aria-label={`${number}: ${line.text || "blank"}`}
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
