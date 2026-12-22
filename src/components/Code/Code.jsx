import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import Prism from "prismjs/components/prism-core";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-css";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-json";
import "prismjs/components/prism-python";
import "prismjs/components/prism-java";
import "prismjs/components/prism-swift";
import { isCodeOption, markCode, onlyCode } from "../../utility/inlineCode.js";
import { shapeCode } from "../../utility/shapeCode.js";
import QuestionText from "../QuestionText/QuestionText.jsx";
import "./code.css";

// Every piece of code a question shows is drawn here: in one typeface, one set
// of colours, and laid out for the width it really has (utility/shapeCode.js).

const ALIASES = { js: "jsx", javascript: "jsx", ts: "jsx", tsx: "jsx", typescript: "jsx", react: "jsx", html: "markup", xml: "markup", sh: "bash", shell: "bash", zsh: "bash", terminal: "bash", py: "python" };

export const languageOf = (code) => {
  const text = String(code || "");
  if (/^\s*[.#a-z-]+\s*\{[^}]*:\s*[^}]*\}/im.test(text) && !/function|=>|const |let /.test(text)) return "css";
  if (/^\s*(CREATE|SELECT|INSERT|UPDATE|DELETE|ALTER)\s/.test(text)) return "sql";
  return "jsx";
};

// Prism's tokens as rows of [text, classes], so a tag or a string that spans
// rows keeps its colour on each of them.
function tokenRows(code, language) {
  const grammar = Prism.languages[language] || Prism.languages.clike;
  const environment = { code, grammar, language, tokens: Prism.tokenize(code, grammar) };
  Prism.hooks.run("after-tokenize", environment);
  const rows = [[]];
  const read = (tokens, classes) => {
    for (const token of [tokens].flat()) {
      if (typeof token !== "string") {
        read(token.content, `${classes} ${token.type} ${[token.alias || ""].flat().join(" ")}`);
        continue;
      }
      token.split(/[\n\uE000]/).forEach((text, i) => {
        if (i) rows.push([]);
        if (text) rows.at(-1).push([text, classes]);
      });
    }
  };
  read(environment.tokens, "");
  return rows;
}

// Joins the rows of one line of code. Prism ends a string at a line break, so
// a break inside a string is marked with a character the string can hold.
const SOFT = "\uE000";
const joinRows = (rows) =>
  rows.join(SOFT).replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1|\uE000/g, (part) => (part === SOFT ? "\n" : part));

const escape = (text) => text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

// The same colours as HTML, for the editor.
export const highlightHtml = (code, language = languageOf(code)) =>
  tokenRows(String(code ?? ""), language)
    .map((row) => row.map(([text, classes]) => (classes ? `<span class="token${classes}">${escape(text)}</span>` : escape(text))).join(""))
    .join("\n");

// How many characters of code fit across. `ruler` goes where the code goes.
const RULER = 40;
export function useCodeColumns() {
  const box = useRef(null);
  const [cols, setCols] = useState(0);
  const measure = useCallback(() => {
    const line = box.current;
    if (!line) return;
    const space = parseFloat(getComputedStyle(line).width);
    const letters = parseFloat(getComputedStyle(line.firstChild).width);
    if (space > 0 && letters > 0) setCols(Math.floor((space * RULER) / letters - 0.02));
  }, []);
  // The letters change size when the board steps down its density, so every
  // render measures again, before the screen shows it.
  useLayoutEffect(measure);
  useLayoutEffect(() => {
    const line = box.current;
    if (!line || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(line);
    observer.observe(line.firstChild);
    return () => observer.disconnect();
  }, [measure]);
  const ruler = (
    <span ref={box} className="code-text code-ruler" aria-hidden="true">
      <i>{"0".repeat(RULER)}</i>
    </span>
  );
  return [cols, ruler];
}

// Commands and languages with meaningful indents keep the lines they came in.
const SHAPED = new Set(["jsx", "css", "markup", "json", "sql"]);

// A blank travels through the highlighter as a letter no code uses.
const BLANK = "\uE001";
const BLANKS = /\{\{([^}]+)\}\}/g;

// A snippet laid out for the space it has: one entry per line of code, each
// with the rows it takes on screen. With `blanks`, `{{key}}` is an input and
// `keys` lists them in order.
export function useShapedCode(code, { blanks = false, language } = {}) {
  const [cols, ruler] = useCodeColumns();
  const lines = useMemo(() => {
    const source = String(code ?? "");
    const lang = ALIASES[language] || language || languageOf(source);
    const shaped = SHAPED.has(lang) ? shapeCode(source, cols, { blanks }) : source.split("\n").map((line) => [line]);
    const text = shaped.map(joinRows).join("\n");
    const rows = tokenRows(blanks ? text.replace(BLANKS, BLANK) : text, lang);
    let row = 0;
    return shaped.map((parts) => ({
      text: parts.join(" ").replace(/\s+/g, " ").trim(),
      rows: parts.map(() => rows[row++] || []),
    }));
  }, [code, cols, blanks, language]);
  return [lines, ruler];
}

export const blankKeys = (template) => [...String(template || "").matchAll(BLANKS)].map((match) => match[1]);

// The rows of one line of code. `renderBlank` draws the input of a blank and
// gets how many came before it on this line.
export function CodeRows({ rows, renderBlank }) {
  let blank = 0;
  return (
    <code className="code-text">
      {rows.map((row, i) => (
        <span key={i} className="code-row">
          {row.length === 0 && "\u00a0"}
          {row.flatMap(([text, classes], at) =>
            (renderBlank ? text.split(BLANK) : [text]).flatMap((part, n) => [
              ...(n ? [<React.Fragment key={`${at}-${n}-blank`}>{renderBlank(blank++)}</React.Fragment>] : []),
              ...(part
                ? [
                    classes ? (
                      <span key={`${at}-${n}`} className={"token" + classes}>
                        {part}
                      </span>
                    ) : (
                      <React.Fragment key={`${at}-${n}`}>{part}</React.Fragment>
                    ),
                  ]
                : []),
            ]),
          )}
        </span>
      ))}
    </code>
  );
}

// Code on its own, such as an answer. The card around it is the frame.
export function CodeBlock({ code, language, className = "" }) {
  const [lines, ruler] = useShapedCode(code, { language });
  return (
    <span className={`code-face code-block ${className}`}>
      {ruler}
      {lines.map((line, i) => (
        <CodeRows key={i} rows={line.rows} />
      ))}
    </span>
  );
}

// An answer or a label: code when it is code, and otherwise words with their
// code marked.
export function AnswerText({ text, code = false }) {
  const snippet = code || isCodeOption(text) ? String(text ?? "") : onlyCode(markCode(text));
  return snippet ? <CodeBlock code={snippet} /> : <QuestionText text={text} />;
}

// A snippet inside a note or a conversation.
export function CodeFence({ code, language }) {
  return (
    <div className="code-fence">
      <CodeBlock code={[code].flat().join("").replace(/^\n+|\s+$/g, "")} language={String(language || "").toLowerCase() || undefined} />
    </div>
  );
}

// The dark window a question shows its code in: a title, numbered lines and,
// when `onLine` is given, lines to choose from.
export function CodeWindow({ code, title = "script.js", blanks = false, renderBlank, selected = [], active, onLine, lineLabel = "Line" }) {
  const [lines, ruler] = useShapedCode(code, { blanks });
  let before = 0;
  return (
    <div className="code-face code-dark code-window" style={{ "--digits": String(lines.length).length }}>
      <div className="code-window-head">
        <span className="code-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{title}</span>
      </div>
      <div className="code-window-body">
        <div className="code-line is-ruler" aria-hidden="true">
          <span className="code-number">{lines.length}</span>
          {ruler}
        </div>
        {lines.map((line, index) => {
          const number = index + 1;
          const first = before;
          if (blanks) before += blankKeys(line.text).length;
          const chosen = selected.includes(number);
          const Line = onLine ? "button" : "div";
          return (
            <Line
              key={index}
              className={"code-line" + (chosen ? " is-chosen" : "") + (active === number ? " is-active" : "")}
              {...(onLine && {
                type: "button",
                onClick: () => onLine(number),
                "aria-pressed": chosen,
                "aria-label": `${lineLabel} ${number}: ${line.text}`,
              })}
            >
              <span className="code-number" aria-hidden="true">
                {number}
              </span>
              <CodeRows rows={line.rows} renderBlank={renderBlank && ((n) => renderBlank(first + n))} />
            </Line>
          );
        })}
      </div>
    </div>
  );
}
