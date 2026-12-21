import React, { useMemo } from "react";
import Campus from "./Campus.jsx";
import { Boil, box, oval, pen, penCurve, scribbleEl, shape } from "./Ink.jsx";
import { BitBlock, CrewBot, StudentBot } from "./Robots.jsx";
import { cameraFor, wingBox } from "./campus.js";
import { CREW, STORYBOARDS, UI, WINGS, lang } from "./story.js";

// Every wing opens with three sketched panels: meet the crew member, the
// idea of the chapter, and the part of the school it builds.

const label = (x, y, value, size = 13) => (
  <text key={`${x}-${y}-${value}`} x={x} y={y} className="sk-text" style={{ fontSize: size * 0.84 }} textAnchor="middle">
    {value}
  </text>
);

const IDEAS = {
  tutorial: (rnd) => [
    ...box(rnd, 18, 78, 52, 48, "wood", { gap: 8 }),
    pen(rnd, [[18, 78], [70, 126]]),
    pen(rnd, [[70, 78], [18, 126]]),
    ...oval(rnd, 112, 104, 24, 16, "none"),
    ...oval(rnd, 112, 104, 16, 10, "none"),
    penCurve(rnd, [[136, 104], [150, 92], [146, 70]], "tone-green w2"),
    ...box(rnd, 150, 100, 52, 24, "brick", { gap: 6 }),
    pen(rnd, [[96, 30], [124, 60]], "sk-bold"),
    ...oval(rnd, 92, 26, 9, 9, "steel"),
    ...box(rnd, 160, 24, 30, 30, "cyan", { round: 4 }),
    label(175, 44, "{ }", 14),
  ],
  1: (rnd) => [
    ...box(rnd, 30, 34, 14, 100, "steel", { gap: 6 }),
    ...box(rnd, 176, 34, 14, 100, "steel", { gap: 6 }),
    ...box(rnd, 26, 24, 168, 12, "steel", { gap: 5 }),
    pen(rnd, [[110, 134], [110, 98]], "sk-bold"),
    pen(rnd, [[110, 98], [80, 62]], "sk-bold"),
    pen(rnd, [[110, 98], [140, 62]], "sk-bold"),
    pen(rnd, [[72, 70], [80, 62], [88, 66]]),
    pen(rnd, [[132, 66], [140, 62], [146, 70]]),
    label(72, 56, "if", 15),
    label(148, 56, "else", 15),
  ],
  2: (rnd) => [
    ...box(rnd, 14, 34, 66, 80, "paper"),
    ...shape(
      rnd,
      [
        [30, 98],
        [30, 70],
        [47, 54],
        [64, 70],
        [64, 98],
      ],
      "none",
    ),
    label(47, 128, "class", 13),
    pen(rnd, [[88, 74], [122, 74]], "sk-bold"),
    pen(rnd, [[114, 66], [122, 74], [114, 82]], "sk-bold"),
    ...box(rnd, 132, 22, 40, 32, "yellow", { gap: 9 }),
    ...box(rnd, 172, 60, 40, 32, "cyan", { gap: 9 }),
    ...box(rnd, 132, 98, 40, 32, "pink", { gap: 9 }),
    label(172, 146, "new ×3", 12),
  ],
  3: (rnd) => [
    ...box(rnd, 16, 30, 76, 66, "glass"),
    pen(rnd, [[54, 30], [54, 96]]),
    pen(rnd, [[16, 63], [92, 63]]),
    label(54, 118, "<html>", 13),
    ...box(rnd, 112, 30, 56, 18, "yellow", { gap: 5, round: 5 }),
    pen(rnd, [[140, 48], [140, 82]], "sk-bold"),
    scribbleEl(rnd, 140, 102, 24, 10, "pink", 4),
    ...oval(rnd, 192, 86, 15, 17, "yellow"),
    ...box(rnd, 185, 103, 14, 10, "steel"),
    pen(rnd, [[192, 58], [192, 48]]),
    pen(rnd, [[214, 76], [222, 72]]),
    pen(rnd, [[170, 76], [162, 72]]),
  ],
  4: (rnd) => [
    ...box(rnd, 8, 40, 204, 22, "tube", { round: 10 }),
    <g key="env" className="sk-envelope">
      {box(rnd, 30, 44, 26, 15, "paper")}
      {pen(rnd, [[30, 44], [43, 53], [56, 44]], "sk-thin")}
    </g>,
    ...box(rnd, 26, 84, 62, 44, "paper", { round: 4 }),
    ...oval(rnd, 44, 102, 9, 9, "cyan"),
    pen(rnd, [[60, 96], [80, 96]]),
    pen(rnd, [[60, 108], [76, 108]]),
    label(57, 142, "JWT", 12),
    ...box(rnd, 150, 96, 36, 30, "yellow", { gap: 6 }),
    penCurve(rnd, [[156, 96], [156, 80], [180, 80], [180, 96]], "sk-bold"),
  ],
  5: (rnd) => [
    ...oval(rnd, 172, 36, 36, 20, "cloud"),
    scribbleEl(rnd, 172, 36, 26, 12, "green", 5),
    penCurve(rnd, [[30, 132], [70, 120], [120, 90], [158, 52]], "sk-bold"),
    ...box(rnd, 20, 124, 20, 16, "steel"),
    pen(rnd, [[92, 136], [92, 70]], "sk-bold"),
    ...shape(
      rnd,
      [
        [92, 70],
        [126, 78],
        [92, 88],
      ],
      "green",
      { gap: 6 },
    ),
    label(106, 104, "main", 11),
    ...shape(
      rnd,
      [
        [150, 140],
        [160, 104],
        [170, 140],
      ],
      "pink",
    ),
    pen(rnd, [[154, 146], [152, 154]], "tone-orange w2"),
    pen(rnd, [[166, 146], [168, 154]], "tone-orange w2"),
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

export default function Storyboard({ chapter, language, campus, stepIndex, dark, jobTitles = [], onStart, sitePanel = null }) {
  const l = lang(language);
  const ui = UI[l];
  const panels = STORYBOARDS[chapter] || STORYBOARDS.tutorial;
  const wing = WINGS[chapter] || WINGS.tutorial;
  const crew = wing.crew;
  const size = { w: 300, h: 168 };
  const camera = useMemo(() => {
    if (!campus) return null;
    const area = wingBox(campus, chapter);
    return cameraFor(area, size, { span: Math.max(area.w * 1.3, 380), anchor: 0.5, minSpan: 300, maxSpan: 2400 });
  }, [campus, chapter]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="sk-story" role="dialog" aria-label={wing.name[l]}>
      <div className="sk-story-inner">
        <WingBadge chapter={chapter} language={language} />
        <ol className="sk-panels">
          <li className="sk-panel" style={{ "--n": 0 }}>
            <div className="sk-panel-art is-meet">
              <CrewBot crew={crew} mood="talk" size={92} />
              {crew !== "sprout" && <span className="sk-hello">hi!</span>}
              <StudentBot tone={2} size={28} className="sk-panel-student" />
            </div>
            <p>{panels[0][l]}</p>
            <span className="sk-panel-role">
              {CREW[crew].name} · {CREW[crew].role[l]}
            </span>
          </li>
          <li className="sk-panel" style={{ "--n": 1 }}>
            <div className="sk-panel-art">
              <svg className="sk-idea" viewBox="0 0 220 156" aria-hidden="true">
                <Boil seed={chapter.length + 40} depKey={chapter} art={IDEAS[chapter] || IDEAS.tutorial} />
              </svg>
              <BitBlock shape="square" tone="green" size={26} className="sk-panel-bit" />
            </div>
            <p>{panels[1][l]}</p>
          </li>
          <li className="sk-panel" style={{ "--n": 2 }}>
            <div className={"sk-panel-art is-site" + (sitePanel ? " is-plan" : "")}>
              {sitePanel || <Campus campus={campus} stepIndex={stepIndex} language={language} camera={camera} dark={dark} smooth={false} />}
            </div>
            <p>{panels[2][l]}</p>
          </li>
        </ol>
        {jobTitles.length > 0 && (
          <details className="sk-joblist">
            <summary>
              {jobTitles.length} {l === "es" ? "preguntas en esta ala" : "questions in this wing"}
            </summary>
            <ol>
              {jobTitles.map((title, i) => (
                <li key={i}>{title}</li>
              ))}
            </ol>
          </details>
        )}
        <button type="button" className="sk-primary" onClick={onStart}>
          {ui.startWing} →
        </button>
      </div>
    </div>
  );
}
