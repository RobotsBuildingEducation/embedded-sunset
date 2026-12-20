import React from "react";
import { Boil, box, dot, oval, pen, penCurve, scribbleEl, shape } from "./Ink.jsx";

// The crew, drawn in pen. Sprout comes from the original sketch: a monitor
// with big oval eyes and a flower growing out of its antenna.

const MOODS = ["idle", "talk", "happy", "sad", "think", "work"];
const safeMood = (mood) => (MOODS.includes(mood) ? mood : "idle");

function eyes(rnd, { left, right, y, rx = 6, ry = 10, mood, tilt = true }) {
  const out = [];
  if (mood === "happy") {
    for (const x of [left, right]) out.push(penCurve(rnd, [[x - rx - 1, y + 3], [x, y - ry + 2], [x + rx + 1, y + 3]], "sk-bold"));
    return out;
  }
  if (mood === "sad") {
    for (const x of [left, right]) {
      out.push(penCurve(rnd, [[x - rx, y - 2], [x, y + 4], [x + rx, y - 2]], "sk-bold"));
    }
    out.push(...oval(rnd, right + rx + 2, y + 9, 2.2, 3.2, "cyan"));
    return out;
  }
  const look = mood === "think" ? [2, -4] : mood === "work" ? [0, 2] : [0, 0];
  for (const x of [left, right]) {
    const skew = tilt ? (x === left ? -1.5 : 1.5) : 0;
    out.push(...oval(rnd, x + skew, y, rx, ry, "eyewhite", { cls: "sk-bold" }));
    out.push(
      <ellipse
        key={`p${x}`}
        className="sk-pupil"
        cx={x + skew + look[0]}
        cy={y + look[1]}
        rx={rx * 0.42}
        ry={ry * 0.42}
      />,
    );
  }
  return out;
}

function mouth(rnd, x, y, mood, width = 8) {
  if (mood === "talk") return [<ellipse key="m" className="sk-mouth-talk" cx={x} cy={y} rx={width * 0.45} ry={3} />];
  if (mood === "happy") return [penCurve(rnd, [[x - width, y - 2], [x, y + 5], [x + width, y - 2]])];
  if (mood === "sad") return [penCurve(rnd, [[x - width * 0.7, y + 3], [x, y - 2], [x + width * 0.7, y + 3]])];
  if (mood === "think") return [pen(rnd, [[x - 4, y + 1], [x + 4, y]])];
  return [penCurve(rnd, [[x - width * 0.6, y], [x, y + 3], [x + width * 0.6, y]])];
}

/* ------------------------------------------------------------------ Sprout */

function sproutArt(mood, reaching) {
  return (rnd) => {
    const sad = mood === "sad";
    const flower = sad ? [40, 32] : [66, 10];
    const stem = sad
      ? [
          [60, 44],
          [58, 32],
          [50, 26],
          [42, 30],
        ]
      : [
          [60, 44],
          [57, 32],
          [62, 20],
          [66, 12],
        ];
    const petals = [];
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + (sad ? 0.6 : -0.3);
      const droop = sad ? 3 : 0;
      petals.push(...oval(rnd, flower[0] + Math.cos(a) * 7.5, flower[1] + Math.sin(a) * 7.5 + droop, 5.2, 4.2, "pink"));
    }
    return [
      <g key="flower" className="sk-flower">
        {penCurve(rnd, stem, "sk-stem")}
        {penCurve(rnd, [[59, 36], [52, 30], [50, 34]], "sk-stem")}
        {petals}
        {oval(rnd, flower[0], flower[1] + (sad ? 2 : 0), 4.2, 4.2, "yellow")}
      </g>,
      <g key="arms" className="sk-arms">
        {penCurve(rnd, [[17, 86], [6, 98], [9, 114]], "sk-arm")}
        {oval(rnd, 9, 116, 3, 3, "yellow")}
        {!reaching && penCurve(rnd, [[103, 86], [114, 98], [111, 114]], "sk-arm")}
        {!reaching && oval(rnd, 111, 116, 3, 3, "yellow")}
      </g>,
      ...box(rnd, 54, 112, 12, 10, "steel"),
      ...shape(
        rnd,
        [
          [34, 122],
          [86, 122],
          [94, 132],
          [26, 132],
        ],
        "steel",
        { gap: 6 },
      ),
      <g key="wheels" className="sk-wheels">
        <g className="sk-wheel" style={{ transformOrigin: "38px 140px" }}>
          {oval(rnd, 38, 140, 8, 8, "night")}
          {pen(rnd, [[32, 140], [44, 140]], "sk-thin sk-light")}
        </g>
        <g className="sk-wheel" style={{ transformOrigin: "82px 140px" }}>
          {oval(rnd, 82, 140, 8, 8, "night")}
          {pen(rnd, [[76, 140], [88, 140]], "sk-thin sk-light")}
        </g>
      </g>,
      ...box(rnd, 15, 42, 90, 72, "bezel", { round: 12, gap: 0 }),
      ...box(rnd, 23, 50, 74, 56, "screen", { round: 8 }),
      pen(rnd, [[30, 58], [40, 54]], "sk-glare"),
      <g key="face" className="sk-face">
        {eyes(rnd, { left: 47, right: 73, y: 76, rx: 7, ry: 12, mood })}
        {mouth(rnd, 60, 97, mood, 7)}
        {mood === "think" && [dot(52, 99, 1.8), dot(60, 99, 1.8), dot(68, 99, 1.8)]}
      </g>,
    ];
  };
}

export function Sprout({ mood = "idle", size = 120, className = "", reaching = false, title = "Sprout" }) {
  const m = safeMood(mood);
  return (
    <svg
      className={`sk-robot sk-sprout is-${m}` + (className ? " " + className : "")}
      viewBox="-6 -6 132 160"
      width={size}
      height={(size * 160) / 132}
      role="img"
      aria-label={title}
    >
      <Boil seed={11} depKey={m + reaching} art={sproutArt(m, reaching)} />
    </svg>
  );
}

/* -------------------------------------------------------------------- crew */

const hoistArt = (mood) => (rnd) => [
  ...box(rnd, 12, 134, 96, 22, "steel", { round: 10, gap: 5 }),
  ...[26, 48, 72, 94].flatMap((x) => oval(rnd, x, 145, 6.5, 6.5, "night")),
  pen(rnd, [[78, 96], [108, 18]], "sk-bold"),
  pen(rnd, [[90, 98], [118, 22]], "sk-bold"),
  pen(rnd, [[80, 90], [92, 84], [86, 70], [98, 64], [92, 50], [104, 44], [98, 30], [110, 24]], "sk-thin"),
  pen(rnd, [[114, 20], [114, 56]]),
  penCurve(rnd, [[114, 56], [108, 64], [113, 70], [119, 64]], "sk-bold"),
  ...box(rnd, 24, 88, 70, 48, "yellow", { gap: 9, round: 6 }),
  ...oval(rnd, 40, 84, 5, 5, "orange"),
  ...oval(rnd, 54, 111, 15, 15, "screen"),
  ...(mood === "happy"
    ? [penCurve(rnd, [[46, 114], [54, 104], [62, 114]], "sk-bold")]
    : mood === "sad"
      ? [penCurve(rnd, [[46, 108], [54, 114], [62, 108]], "sk-bold")]
      : [<ellipse key="pupil" className="sk-pupil" cx={mood === "think" ? 58 : 54} cy={mood === "think" ? 106 : 111} rx={5} ry={6} />]),
  ...mouth(rnd, 80, 124, mood, 5),
];

const stencilArt = (mood) => (rnd) => [
  pen(rnd, [[42, 136], [40, 156]], "sk-bold"),
  pen(rnd, [[78, 136], [80, 156]], "sk-bold"),
  ...box(rnd, 30, 154, 18, 6, "night"),
  ...box(rnd, 72, 154, 18, 6, "night"),
  ...box(rnd, 56, 36, 8, 16, "steel"),
  ...oval(rnd, 60, 34, 4, 4, "pink"),
  ...shape(
    rnd,
    [
      [16, 68],
      [104, 68],
      [96, 52],
      [24, 52],
    ],
    "steel",
    { gap: 6 },
  ),
  ...box(rnd, 20, 68, 80, 70, "cyan", { gap: 12, round: 6 }),
  ...eyes(rnd, { left: 44, right: 76, y: 92, rx: 7, ry: 8, mood, tilt: false }),
  ...box(rnd, 34, 112, 52, 6, "night"),
  ...box(rnd, 40, 116, 40, 30, "paper"),
  ...shape(
    rnd,
    [
      [50, 140],
      [50, 128],
      [60, 120],
      [70, 128],
      [70, 140],
    ],
    "none",
  ),
];

const pixelArt = (mood) => (rnd) => [
  ...oval(rnd, 60, 150, 12, 12, "night"),
  pen(rnd, [[60, 136], [60, 142]], "sk-bold"),
  pen(rnd, [[42, 98], [26, 116]], "sk-arm"),
  ...oval(rnd, 25, 118, 3.5, 3.5, "yellow"),
  ...box(rnd, 40, 84, 40, 54, "purple", { gap: 9, round: 8 }),
  ...oval(rnd, 52, 128, 4, 6, "cyan"),
  pen(rnd, [[78, 98], [100, 74]], "sk-arm"),
  pen(rnd, [[100, 74], [104, 60]], "sk-bold"),
  ...box(rnd, 90, 48, 28, 13, "yellow", { gap: 4, round: 4 }),
  pen(rnd, [[60, 76], [60, 86]], "sk-bold"),
  ...oval(rnd, 60, 52, 26, 25, "pink"),
  ...box(rnd, 40, 42, 40, 22, "screen", { round: 6 }),
  ...eyes(rnd, { left: 52, right: 68, y: 53, rx: 3.6, ry: 5.2, mood, tilt: false }),
  ...box(rnd, 42, 22, 9, 9, "yellow"),
  ...box(rnd, 55, 19, 9, 9, "cyan"),
  ...box(rnd, 68, 22, 9, 9, "green"),
  ...mouth(rnd, 60, 70, mood, 6),
];

const relayArt = (mood) => (rnd) => [
  pen(rnd, [[46, 136], [44, 156]], "sk-bold"),
  pen(rnd, [[74, 136], [76, 156]], "sk-bold"),
  ...box(rnd, 34, 154, 16, 6, "night"),
  ...box(rnd, 70, 154, 16, 6, "night"),
  ...box(rnd, 30, 88, 60, 50, "steel", { gap: 10, round: 6 }),
  pen(rnd, [[34, 90], [86, 134]], "sk-bold"),
  ...box(rnd, 62, 108, 24, 17, "paper"),
  pen(rnd, [[62, 108], [74, 118], [86, 108]], "sk-thin"),
  pen(rnd, [[60, 22], [60, 44]], "sk-bold"),
  ...oval(rnd, 60, 22, 22, 7, "paper", { gap: 5 }),
  ...box(rnd, 34, 44, 52, 42, "green", { gap: 11, round: 8 }),
  ...box(rnd, 40, 56, 40, 14, "night", { round: 5 }),
  <circle
    key="scan"
    className={"sk-scan " + (mood === "sad" ? "is-red" : mood === "happy" ? "is-green" : "")}
    cx={mood === "think" ? 70 : 60}
    cy={63}
    r={4.5}
  />,
  ...mouth(rnd, 60, 78, mood, 6),
];

const voltArt = (mood) => (rnd) => [
  penCurve(rnd, [[86, 118], [104, 126], [110, 146]], "sk-bold"),
  ...box(rnd, 102, 146, 14, 11, "steel"),
  pen(rnd, [[106, 157], [106, 164]], "sk-bold"),
  pen(rnd, [[112, 157], [112, 164]], "sk-bold"),
  ...oval(rnd, 46, 146, 10, 5, "night"),
  ...oval(rnd, 74, 146, 10, 5, "night"),
  pen(rnd, [[60, 48], [53, 30], [64, 30], [56, 8]], "sk-bolt"),
  ...box(rnd, 52, 42, 16, 10, "steel"),
  ...box(rnd, 32, 52, 56, 90, "yellow", { gap: 12, round: 10 }),
  ...box(rnd, 40, 110, 40, 7, "green"),
  ...box(rnd, 40, 121, 40, 7, "green"),
  ...box(rnd, 40, 132, 40, 6, mood === "sad" ? "red" : "green"),
  ...eyes(rnd, { left: 49, right: 71, y: 78, rx: 6.5, ry: 8, mood, tilt: false }),
  ...mouth(rnd, 60, 96, mood, 6),
];

const CREW_ART = { hoist: hoistArt, stencil: stencilArt, pixel: pixelArt, relay: relayArt, volt: voltArt };

export function CrewBot({ crew = "hoist", mood = "idle", size = 110, className = "" }) {
  if (crew === "sprout" || !CREW_ART[crew]) return <Sprout mood={mood} size={size} className={className} />;
  const m = safeMood(mood);
  return (
    <svg
      className={`sk-robot sk-crew sk-${crew} is-${m}` + (className ? " " + className : "")}
      viewBox="-4 -4 130 172"
      width={size}
      height={(size * 172) / 130}
      role="img"
      aria-label={crew}
    >
      <Boil seed={crew.length * 97 + 5} depKey={crew + m} art={CREW_ART[crew](m)} />
    </svg>
  );
}

/* -------------------------------------------------- students and bit blocks */

const STUDENT_TONES = ["pink", "cyan", "yellow", "green", "purple", "orange", "blue", "mint"];

export function StudentBot({ tone = 0, size = 34, className = "", style }) {
  const color = STUDENT_TONES[tone % STUDENT_TONES.length];
  return (
    <svg className={"sk-student " + className} viewBox="0 0 40 54" width={size} height={(size * 54) / 40} style={style} aria-hidden="true">
      <Boil
        seed={tone + 3}
        depKey={color}
        art={(rnd) => [
          pen(rnd, [[20, 10], [20, 4]]),
          ...oval(rnd, 20, 4, 2.6, 2.6, color),
          ...box(rnd, 6, 10, 28, 30, color, { round: 9, gap: 8 }),
          dot(15, 22, 2.4, "sk-pupil"),
          dot(25, 22, 2.4, "sk-pupil"),
          penCurve(rnd, [[15, 30], [20, 33], [25, 30]]),
          pen(rnd, [[14, 40], [12, 50]], "sk-bold sk-leg-l"),
          pen(rnd, [[26, 40], [28, 50]], "sk-bold sk-leg-r"),
        ]}
      />
    </svg>
  );
}

// The little block creatures from the drawing. Each correct answer is one.
export function BitBlock({ shape: kind = "square", tone = "green", size = 36, className = "", mood = "idle", style }) {
  return (
    <svg className={"sk-bit " + className} viewBox="0 0 44 44" width={size} height={size} style={style} aria-hidden="true">
      <Boil
        seed={kind.length + tone.length}
        depKey={kind + tone + mood}
        art={(rnd) => [
          ...(kind === "circle" ? oval(rnd, 22, 22, 17, 17, "paper") : box(rnd, 5, 5, 34, 34, "paper", { round: 4 })),
          scribbleEl(rnd, 22, 22, 11, 9, tone, 4),
          ...(mood === "happy"
            ? [penCurve(rnd, [[13, 24], [17, 18], [21, 24]], "sk-bold"), penCurve(rnd, [[23, 24], [27, 18], [31, 24]], "sk-bold")]
            : mood === "sad"
              ? [pen(rnd, [[13, 18], [20, 25]], "sk-bold"), pen(rnd, [[20, 18], [13, 25]], "sk-bold"), pen(rnd, [[24, 18], [31, 25]], "sk-bold"), pen(rnd, [[31, 18], [24, 25]], "sk-bold")]
              : [...oval(rnd, 17, 21, 4, 6, "eyewhite"), ...oval(rnd, 27, 21, 4, 6, "eyewhite"), dot(17.5, 22, 1.8, "sk-pupil"), dot(27.5, 22, 1.8, "sk-pupil")]),
        ]}
      />
    </svg>
  );
}

const BLOCK_BY_TYPE = {
  multipleChoice: ["circle", "yellow"],
  codeCompletion: ["circle", "yellow"],
  bestImplementation: ["circle", "yellow"],
  codeTracing: ["circle", "yellow"],
  multipleAnswer: ["square", "green"],
  matchPairs: ["square", "green"],
  selectOrder: ["square", "green"],
  parsons: ["square", "green"],
  relevantLine: ["square", "green"],
  fillCodeBlanks: ["square", "green"],
  conversationReview: ["circle", "pink"],
  studyGuide: ["circle", "pink"],
};

export const blockFor = (type) => BLOCK_BY_TYPE[type] || ["square", "blue"];
