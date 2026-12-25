import React from "react";
import { Boil, box, dot, oval, pen, penCurve, scribbleEl, shape } from "./Ink.jsx";
import { Sprout } from "./Robots.jsx";
import { Typewriter } from "./shared.jsx";
import { OPENERS, STORYBOARDS, WINGS, lang } from "./story.js";

// Every chapter overview opens with three sketched panels highlighting the
// core material covered in that chapter.

const label = (x, y, value, size = 13) => (
  <text key={`${x}-${y}-${value}`} x={x} y={y} className="sk-text" style={{ fontSize: size * 0.84 }} textAnchor="middle">
    {value}
  </text>
);

const arrow = (rnd, x1, y1, x2, y2, cls = "sk-bold") => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const head = 7;
  const left = [x2 - ux * head - uy * 4.5, y2 - uy * head + ux * 4.5];
  const right = [x2 - ux * head + uy * 4.5, y2 - uy * head - ux * 4.5];
  return [pen(rnd, [[x1, y1], [x2, y2]], cls), pen(rnd, [left, [x2, y2], right], cls)];
};

// Three concept diagrams per chapter (viewBox 0 0 220 156).
// Text labels sit on the blueprint grid or on `paper` fills so contrast holds
// in both light and dark modes.
const PANEL_ART = {
  tutorial: [
    // Reading & tracing code: choice list -> traced output
    (rnd) => [
      ...box(rnd, 16, 26, 76, 36, "paper", { round: 5 }),
      ...box(rnd, 24, 38, 12, 12, "green", { round: 3 }),
      pen(rnd, [[44, 44], [82, 44]]),
      ...box(rnd, 16, 72, 76, 36, "paper", { round: 5 }),
      ...box(rnd, 24, 84, 12, 12, "steel", { round: 3 }),
      pen(rnd, [[44, 90], [76, 90]]),
      ...arrow(rnd, 98, 66, 126, 66),
      ...box(rnd, 132, 34, 72, 68, "paper", { round: 5 }),
      ...box(rnd, 132, 34, 72, 16, "cyan", { round: 4 }),
      label(168, 78, "output", 13),
      label(168, 124, "trace ->", 12),
    ],
    // Writing & fixing code: stacked lines + bug fix + terminal
    (rnd) => [
      ...box(rnd, 18, 22, 114, 24, "paper", { round: 4 }),
      pen(rnd, [[30, 34], [92, 34]]),
      ...box(rnd, 28, 54, 114, 24, "paper", { round: 4 }),
      ...box(rnd, 34, 60, 12, 12, "yellow", { round: 3 }),
      pen(rnd, [[54, 66], [122, 66]]),
      ...box(rnd, 18, 86, 114, 24, "paper", { round: 4 }),
      pen(rnd, [[30, 98], [84, 98]]),
      ...box(rnd, 140, 90, 66, 44, "paper", { round: 5 }),
      ...box(rnd, 140, 90, 66, 12, "green", { round: 3 }),
      label(173, 122, ">_ sh", 13),
      label(75, 130, "fix + order", 12),
    ],
    // Open responses & projects: explanation note -> mini app window
    (rnd) => [
      ...box(rnd, 16, 30, 74, 78, "paper", { round: 6 }),
      pen(rnd, [[28, 48], [78, 48]]),
      pen(rnd, [[28, 64], [74, 64]]),
      pen(rnd, [[28, 80], [64, 80]]),
      label(53, 126, "explain", 12),
      ...arrow(rnd, 96, 68, 120, 68),
      ...box(rnd, 126, 26, 78, 86, "paper", { round: 6 }),
      ...box(rnd, 126, 26, 78, 18, "yellow", { round: 4 }),
      ...box(rnd, 134, 52, 28, 48, "cyan", { round: 3 }),
      ...box(rnd, 168, 52, 28, 22, "green", { round: 3 }),
      ...box(rnd, 168, 80, 28, 20, "pink", { round: 3 }),
      label(165, 126, "build app", 12),
    ],
  ],
  1: [
    // Data types & functions: values -> fn(x) -> return
    (rnd) => [
      ...box(rnd, 12, 34, 48, 28, "paper", { round: 6 }),
      label(36, 52, "42", 13),
      ...box(rnd, 12, 74, 48, 28, "paper", { round: 6 }),
      label(36, 92, '"hi"', 13),
      ...arrow(rnd, 64, 48, 84, 62),
      ...arrow(rnd, 64, 88, 84, 74),
      ...box(rnd, 88, 44, 54, 48, "paper", { round: 6 }),
      ...box(rnd, 88, 44, 54, 13, "cyan", { round: 4 }),
      label(115, 76, "fn(x)", 13),
      ...arrow(rnd, 146, 68, 166, 68),
      ...box(rnd, 170, 48, 38, 40, "green", { gap: 8, round: 5 }),
      label(189, 108, "return", 12),
      label(115, 128, "const f = (x) => ...", 11),
    ],
    // Conditions & control flow: branching if / else
    (rnd) => [
      ...shape(
        rnd,
        [
          [110, 20],
          [154, 46],
          [110, 72],
          [66, 46],
        ],
        "paper",
      ),
      label(110, 50, "x > 0", 13),
      ...arrow(rnd, 84, 64, 56, 94),
      ...arrow(rnd, 136, 64, 164, 94),
      label(52, 78, "if", 14),
      label(168, 78, "else", 14),
      ...box(rnd, 24, 100, 64, 30, "green", { gap: 8, round: 5 }),
      ...box(rnd, 132, 100, 64, 30, "pink", { gap: 8, round: 5 }),
    ],
    // Loops, arrays & strings: indexed array with loop arc
    (rnd) => [
      ...box(rnd, 26, 74, 52, 40, "paper", { round: 4 }),
      ...box(rnd, 84, 74, 52, 40, "paper", { round: 4 }),
      ...box(rnd, 142, 74, 52, 40, "paper", { round: 4 }),
      ...box(rnd, 26, 74, 52, 10, "yellow", { round: 2 }),
      ...box(rnd, 84, 74, 52, 10, "cyan", { round: 2 }),
      ...box(rnd, 142, 74, 52, 10, "green", { round: 2 }),
      label(52, 102, "[0]", 13),
      label(110, 102, "[1]", 13),
      label(168, 102, "[2]", 13),
      penCurve(rnd, [[52, 68], [80, 38], [110, 66]], "sk-bold"),
      penCurve(rnd, [[110, 66], [140, 38], [168, 68]], "sk-bold"),
      pen(rnd, [[162, 62], [168, 68], [174, 61]], "sk-bold"),
      label(110, 30, "for...of", 13),
      label(110, 136, "`sum: ${total}`", 12),
    ],
  ],
  2: [
    // Objects & property access: { key: val } -> destructuring + ?.
    (rnd) => [
      ...box(rnd, 16, 26, 92, 86, "paper", { round: 5 }),
      ...box(rnd, 16, 26, 92, 16, "yellow", { round: 4 }),
      label(62, 64, "name: ...", 12),
      label(62, 88, "role: ...", 12),
      ...arrow(rnd, 114, 68, 138, 68),
      ...box(rnd, 144, 34, 60, 28, "paper", { round: 5 }),
      label(174, 52, "{ name }", 12),
      ...box(rnd, 144, 76, 60, 28, "paper", { round: 5 }),
      label(174, 94, "user?.id", 12),
      label(110, 134, "destructure + ?.", 12),
    ],
    // Classes, new & inheritance: class blueprint -> new instances
    (rnd) => [
      ...box(rnd, 14, 30, 66, 80, "paper", { round: 4 }),
      ...shape(
        rnd,
        [
          [30, 94],
          [30, 66],
          [47, 50],
          [64, 66],
          [64, 94],
        ],
        "none",
      ),
      label(47, 128, "class", 13),
      ...arrow(rnd, 88, 70, 122, 70),
      ...box(rnd, 132, 20, 40, 32, "yellow", { gap: 9 }),
      ...box(rnd, 172, 58, 40, 32, "cyan", { gap: 9 }),
      ...box(rnd, 132, 96, 40, 32, "pink", { gap: 9 }),
      label(170, 144, "new / super", 12),
    ],
    // Immutability & object arrays: spread copy + map/filter
    (rnd) => [
      ...box(rnd, 16, 28, 62, 54, "steel", { gap: 9, round: 5 }),
      label(47, 100, "original", 12),
      ...arrow(rnd, 84, 55, 132, 55),
      label(108, 44, "{ ...a }", 12),
      ...box(rnd, 138, 28, 66, 54, "green", { gap: 9, round: 5 }),
      label(171, 100, "new copy", 12),
      ...box(rnd, 24, 114, 172, 26, "paper", { round: 5 }),
      label(110, 131, ".filter()  ->  .map()", 12),
    ],
  ],
  3: [
    // Semantic HTML & CSS layout: semantic page + flex columns
    (rnd) => [
      ...box(rnd, 22, 18, 176, 104, "paper", { round: 6 }),
      ...box(rnd, 32, 28, 156, 22, "yellow", { gap: 7, round: 4 }),
      ...box(rnd, 32, 58, 74, 54, "cyan", { gap: 8, round: 4 }),
      ...box(rnd, 114, 58, 74, 54, "pink", { gap: 8, round: 4 }),
      label(110, 140, "<main> + flex", 13),
    ],
    // Components, props & state: parent state -> child props
    (rnd) => [
      ...box(rnd, 62, 18, 96, 36, "paper", { round: 6 }),
      ...box(rnd, 62, 18, 96, 11, "yellow", { round: 3 }),
      label(110, 46, "useState", 12),
      ...arrow(rnd, 88, 58, 60, 88),
      ...arrow(rnd, 132, 58, 160, 88),
      label(52, 74, "props", 11),
      label(170, 74, "onClick", 11),
      ...box(rnd, 22, 92, 76, 36, "paper", { round: 5 }),
      ...box(rnd, 22, 92, 76, 10, "cyan", { round: 3 }),
      label(60, 118, "<List />", 12),
      ...box(rnd, 122, 92, 76, 36, "paper", { round: 5 }),
      ...box(rnd, 122, 92, 76, 10, "green", { round: 3 }),
      label(160, 118, "<Input />", 12),
    ],
    // Effects, cleanup & custom hooks: useEffect -> fetch -> cleanup
    (rnd) => [
      ...box(rnd, 16, 36, 86, 52, "paper", { round: 6 }),
      ...box(rnd, 16, 36, 86, 12, "purple", { round: 3 }),
      label(59, 72, "useEffect", 12),
      ...arrow(rnd, 106, 54, 136, 54),
      ...oval(rnd, 174, 58, 32, 24, "paper"),
      label(174, 62, "fetch", 12),
      penCurve(rnd, [[170, 86], [136, 118], [64, 94]], "sk-bold"),
      pen(rnd, [[60, 102], [64, 94], [73, 97]], "sk-bold"),
      label(116, 136, "[deps] + cleanup", 12),
    ],
  ],
  4: [
    // HTTP routes & async/await: request -> server -> JSON status
    (rnd) => [
      ...box(rnd, 14, 38, 56, 60, "paper", { round: 5 }),
      ...box(rnd, 14, 38, 56, 13, "cyan", { round: 3 }),
      label(42, 78, "client", 12),
      ...arrow(rnd, 74, 56, 144, 56),
      label(109, 46, "GET / POST", 11),
      ...arrow(rnd, 144, 82, 74, 82),
      label(109, 102, "200 JSON", 11),
      ...box(rnd, 150, 38, 56, 60, "paper", { round: 5 }),
      ...box(rnd, 150, 38, 56, 13, "yellow", { round: 3 }),
      label(178, 78, "API", 12),
      label(110, 134, "async / await", 12),
    ],
    // Databases & safe queries: SQL table vs NoSQL document
    (rnd) => [
      ...box(rnd, 18, 28, 78, 74, "paper", { round: 4 }),
      ...box(rnd, 18, 28, 78, 16, "blue", { round: 3 }),
      pen(rnd, [[18, 62], [96, 62]]),
      pen(rnd, [[18, 82], [96, 82]]),
      pen(rnd, [[56, 44], [56, 102]]),
      label(57, 122, "SQL", 13),
      ...box(rnd, 124, 28, 78, 74, "paper", { round: 6 }),
      ...box(rnd, 124, 28, 78, 16, "orange", { round: 3 }),
      label(163, 72, "{ doc }", 13),
      label(163, 122, "NoSQL", 13),
      label(110, 142, "safe queries", 11),
    ],
    // Middleware, JWT & API security: pipeline + padlock
    (rnd) => [
      ...box(rnd, 12, 44, 52, 34, "paper", { round: 5 }),
      label(38, 65, "CORS", 12),
      ...arrow(rnd, 66, 61, 80, 61),
      ...box(rnd, 84, 44, 52, 34, "paper", { round: 5 }),
      label(110, 65, "JWT", 12),
      ...arrow(rnd, 138, 61, 152, 61),
      ...box(rnd, 156, 44, 52, 34, "paper", { round: 5 }),
      label(182, 65, "route", 12),
      ...box(rnd, 92, 108, 36, 28, "yellow", { gap: 6, round: 4 }),
      penCurve(rnd, [[98, 108], [98, 92], [122, 92], [122, 108]], "sk-bold"),
    ],
  ],
  5: [
    // Firebase SDK & live listeners: cloud -> real-time listener -> app
    (rnd) => [
      ...oval(rnd, 110, 36, 46, 20, "cloud"),
      scribbleEl(rnd, 110, 36, 30, 10, "green", 5),
      ...arrow(rnd, 88, 58, 72, 86),
      ...arrow(rnd, 132, 58, 148, 86),
      ...box(rnd, 32, 90, 156, 36, "paper", { round: 5 }),
      ...box(rnd, 32, 90, 156, 10, "cyan", { round: 3 }),
      label(110, 117, "onSnapshot / unsub()", 12),
      label(110, 144, "service layer", 11),
    ],
    // Security rules & secrets: public config vs locked server rules
    (rnd) => [
      ...box(rnd, 16, 36, 78, 56, "paper", { round: 5 }),
      ...box(rnd, 16, 36, 78, 13, "cyan", { round: 3 }),
      label(55, 74, "VITE_*", 12),
      label(55, 112, "public", 12),
      pen(rnd, [[110, 22], [110, 128]], "sk-faint"),
      ...box(rnd, 126, 36, 78, 56, "paper", { round: 5 }),
      ...box(rnd, 126, 36, 78, 13, "yellow", { round: 3 }),
      label(165, 74, "uid == id", 12),
      label(165, 112, "rules + .env", 12),
    ],
    // Git, CI/CD & monitoring: branch merge -> CI deploy
    (rnd) => [
      pen(rnd, [[24, 96], [142, 96]], "sk-bold"),
      dot(32, 96, 5),
      dot(96, 96, 5),
      dot(138, 96, 5),
      penCurve(rnd, [[32, 96], [56, 54], [96, 54], [138, 96]], "sk-bold"),
      dot(76, 54, 5),
      label(76, 40, "branch", 12),
      label(84, 118, "main", 12),
      ...arrow(rnd, 146, 96, 166, 96),
      ...shape(
        rnd,
        [
          [174, 110],
          [186, 68],
          [198, 110],
        ],
        "pink",
      ),
      pen(rnd, [[180, 116], [178, 126]], "tone-orange w2"),
      pen(rnd, [[192, 116], [194, 126]], "tone-orange w2"),
      label(186, 142, "CI / live", 12),
    ],
  ],
};

export function WingBadge({ chapter, language }) {
  const wing = WINGS[chapter] || WINGS.tutorial;
  return (
    <div className="sk-wingbadge">
      {wing.numeral && <span className="sk-numeral">{wing.numeral}</span>}
      <div>
        <strong>{wing.name[lang(language)]}</strong>
        <span>{wing.subject[lang(language)]}</span>
      </div>
    </div>
  );
}

export default function Storyboard({ chapter, language, jobTitles = [] }) {
  const l = lang(language);
  const panels = STORYBOARDS[chapter] || STORYBOARDS.tutorial;
  const artSet = PANEL_ART[chapter] || PANEL_ART.tutorial;
  const wing = WINGS[chapter] || WINGS.tutorial;
  const opener = OPENERS[chapter]?.[l];
  const jobs = jobTitles.map((item) => (typeof item === "string" ? { title: item, capstone: false } : item));

  return (
    <div className="sk-story" role="dialog" aria-label={wing.name[l]}>
      <div className="sk-story-inner">
        <WingBadge chapter={chapter} language={language} />
        {opener && (
          <div className="sk-opener">
            <Sprout mood="talk" size={92} />
            <div className="sk-opener-line">
              <strong>Sprout</strong>
              <p>
                <Typewriter key={opener} text={opener} />
              </p>
            </div>
          </div>
        )}
        <ol className="sk-panels">
          {panels.map((panel, i) => (
            <li key={i} className="sk-panel" style={{ "--n": i }}>
              <div className="sk-panel-art">
                <svg className="sk-idea" viewBox="0 0 220 156" aria-hidden="true">
                  <Boil
                    frames={1}
                    seed={String(chapter).length * 17 + i * 31 + 40}
                    depKey={`${chapter}-${i}`}
                    art={artSet[i] || artSet[0]}
                  />
                </svg>
              </div>
              {panel.title?.[l] && <strong className="sk-panel-title">{panel.title[l]}</strong>}
              <p>{panel[l]}</p>
            </li>
          ))}
        </ol>
        {jobs.length > 0 && (
          <details className="sk-joblist">
            <summary>
              <span className="sk-joblist-meta">
                <span className="sk-joblist-count">{jobs.length}</span>
                <span className="sk-joblist-label">
                  {l === "es" ? "preguntas en este capítulo" : "questions in this chapter"}
                </span>
              </span>
              <span className="sk-joblist-toggle" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="16" height="16">
                  <path
                    d="M4 6l4 4 4-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </summary>
            <ol>
              {jobs.map((item, i) => (
                <li key={i} className={item.capstone ? "is-capstone" : ""}>
                  <span className="sk-joblist-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="sk-joblist-title">{item.title}</span>
                  {item.capstone && (
                    <span className="sk-joblist-tag">{l === "es" ? "Proyecto" : "Project"}</span>
                  )}
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </div>
  );
}
