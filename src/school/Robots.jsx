import React from "react";
import { CAST } from "./cast.js";
import { Boil, box, inkPath, oval, pen, penCurve, scribbleEl, shape } from "./Ink.jsx";
import { curve } from "./sketch.js";

// The crew, drawn in pen. Sprout has the same head everywhere: a wide pill
// visor with two lights set well apart and a flower on top, as on the 3D
// model (three/robots.js).

const MOODS = ["idle", "talk", "happy", "sad", "think", "work"];
const safeMood = (mood) => (MOODS.includes(mood) ? mood : "idle");

// The small crew portraits use the same simple light shapes as the
// 3D visors. Round caps keep a smile legible at board-icon size.
export function SignalEyes({ left, right, y, rx = 6, mood }) {
  const arc = mood === "happy" || mood === "sad";
  const dy = mood === "sad" ? -1 : 1;
  return (right === undefined ? [left] : [left, right]).map((x) =>
    arc ? (
      <path
        key={`light-${x}`}
        className="sk-eye-arc"
        strokeWidth={rx * 0.68}
        d={`M${x - rx} ${y + dy * rx * 0.26}q${rx} ${-dy * rx * 1.4} ${2 * rx} 0`}
      />
    ) : (
      <ellipse
        key={`light-${x}`}
        className="sk-eye-light"
        cx={x}
        cy={y}
        rx={rx}
        ry={rx * (mood === "think" && x === right ? 0.55 : 1.17)}
      />
    ),
  );
}

function mouth(rnd, x, y, mood, width = 8) {
  if (mood === "talk") return [<ellipse key="m" className="sk-mouth-talk" cx={x} cy={y} rx={width * 0.45} ry={3} />];
  if (mood === "happy") return [penCurve(rnd, [[x - width, y - 2], [x, y + 5], [x + width, y - 2]])];
  if (mood === "sad") return [penCurve(rnd, [[x - width * 0.7, y + 3], [x, y - 2], [x + width * 0.7, y + 3]])];
  if (mood === "think") return [pen(rnd, [[x - 4, y + 1], [x + 4, y]])];
  return [penCurve(rnd, [[x - width * 0.6, y], [x, y + 3], [x + width * 0.6, y]])];
}

/* ------------------------------------------------------------------ Sprout */

// Sprout's visor, centered on x, y. Its note draws the head alone; the
// whole robot wears the same one.
export function SproutVisor({ x, y, w, mood, blinks = false }) {
  const h = w * 0.286;
  return (
    <>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.464} fill="#141c32" stroke="#356080" strokeWidth={w * 0.0255} />
      <g className={blinks ? "sk-face" : undefined} style={{ transformOrigin: `${x}px ${y}px` }}>
        <SignalEyes left={x - w * 0.214} right={x + w * 0.214} y={y} rx={w * 0.059} mood={mood} />
      </g>
    </>
  );
}

// The head leans with its right side up, like HEAD.tilt in three/robots.js.
const HEAD = { x: 60, y: 78, w: 104, h: 30, tilt: -4 };

// Points along the straight sides keep the pen from swinging wide where they
// meet the round ends.
function pillOutline(rnd, x, y, w, h) {
  const r = h / 2;
  const flat = w - h;
  const half = (side) => [
    ...Array.from({ length: 7 }, (_, i) => {
      const a = (i / 6 - 0.5) * Math.PI;
      return [x + side * (flat / 2 + Math.cos(a) * r), y + side * Math.sin(a) * r];
    }),
    ...[0.12, 0.5, 0.88].map((t) => [x + side * flat * (0.5 - t), y + side * r]),
  ];
  return curve([...half(1), ...half(-1)], rnd, { closed: true, rough: 0.5 });
}

function sproutArt(mood, reaching) {
  return (rnd) => {
    const sad = mood === "sad";
    const { x, y, w, h } = HEAD;
    const top = y - h / 2;
    const flower = sad ? [34, 42] : [73, 27];
    const stem = sad
      ? [
          [63, top + 2],
          [58, 48],
          [48, 39],
          [37, 40],
        ]
      : [
          [63, top + 2],
          [60, 50],
          [66, 38],
          [72, 29],
        ];
    const petals = [];
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + (sad ? 0.6 : -0.3);
      const droop = sad ? 3 : 0;
      petals.push(...oval(rnd, flower[0] + Math.cos(a) * 7.5, flower[1] + Math.sin(a) * 7.5 + droop, 5.2, 4.2, "pink"));
    }
    return [
      ...box(rnd, 55, y, 10, 44, "steel"),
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
      <g key="arms" className="sk-arms">
        {penCurve(rnd, [[12, 86], [0, 98], [5, 114]], "sk-arm")}
        {oval(rnd, 5, 116, 3, 3, "yellow")}
        {!reaching && penCurve(rnd, [[108, 80], [120, 93], [115, 110]], "sk-arm")}
        {!reaching && oval(rnd, 115, 112, 3, 3, "yellow")}
      </g>,
      <g key="head" transform={`rotate(${HEAD.tilt} ${x} ${y})`}>
        <g className="sk-flower">
          {penCurve(rnd, stem, "sk-stem")}
          {!sad && penCurve(rnd, [[61, 53], [54, 47], [52, 51]], "sk-stem")}
          {petals}
          {oval(rnd, flower[0], flower[1] + (sad ? 2 : 0), 4.2, 4.2, "yellow")}
        </g>
        <SproutVisor x={x} y={y} w={w} mood={mood} blinks />
        {inkPath(pillOutline(rnd, x, y, w + 3, h + 3))}
      </g>,
    ];
  };
}

export function Sprout({ mood = "idle", size = 120, className = "", reaching = false, title = "Sprout" }) {
  const m = safeMood(mood);
  return (
    <svg
      className={`sk-robot sk-sprout is-${m}` + (className ? " " + className : "")}
      viewBox="-6 8 132 146"
      width={size}
      height={(size * 146) / 132}
      role="img"
      aria-label={title}
    >
      <Boil seed={11} depKey={m + reaching} art={sproutArt(m, reaching)} />
    </svg>
  );
}

/* -------------------------------------------------------------------- crew */

const haulerArt = (mood) => (rnd) => [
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
  <SignalEyes key="lights" left={54} y={111} rx={7} mood={mood} />,
  ...mouth(rnd, 80, 124, mood, 5),
];

const printerArt = (mood) => (rnd) => [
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
  ...box(rnd, 29, 76, 62, 30, "screen", { round: 8 }),
  <SignalEyes key="lights" left={44} right={76} y={92} rx={7} mood={mood} />,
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

const painterArt = (mood) => (rnd) => [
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
  <SignalEyes key="lights" left={52} right={68} y={53} rx={3.6} mood={mood} />,
  ...box(rnd, 42, 22, 9, 9, "yellow"),
  ...box(rnd, 55, 19, 9, 9, "cyan"),
  ...box(rnd, 68, 22, 9, 9, "green"),
  ...mouth(rnd, 60, 70, mood, 6),
];

const courierArt = (mood) => (rnd) => [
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

const powerArt = (mood) => (rnd) => [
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
  ...box(rnd, 39, 63, 42, 28, "screen", { round: 7 }),
  <SignalEyes key="lights" left={49} right={71} y={78} rx={6.5} mood={mood} />,
  ...mouth(rnd, 60, 96, mood, 6),
];

// Builders without a portrait of their own share a body. What they stand on
// or fly with, and their color, still tell them apart.
const builderArt = (tone, legs) => (mood) => (rnd) => [
  ...(legs === "rotor"
    ? [
        pen(rnd, [[22, 40], [98, 40]], "sk-bold"),
        ...oval(rnd, 22, 36, 20, 5, "paper"),
        ...oval(rnd, 98, 36, 20, 5, "paper"),
        pen(rnd, [[60, 122], [60, 146]], "sk-bold"),
        penCurve(rnd, [[60, 146], [52, 154], [60, 160], [67, 152]], "sk-bold"),
      ]
    : legs === "feet"
      ? [
          penCurve(rnd, [[30, 108], [8, 116], [10, 146]], "sk-bold"),
          penCurve(rnd, [[90, 108], [112, 116], [110, 146]], "sk-bold"),
          ...oval(rnd, 10, 150, 7, 5, "night"),
          ...oval(rnd, 110, 150, 7, 5, "night"),
          pen(rnd, [[60, 52], [60, 4]], "sk-bold"),
        ]
      : [
          ...box(rnd, 14, 128, 92, 20, "steel", { round: 9, gap: 6 }),
          ...oval(rnd, 32, 148, 9, 9, "night"),
          ...oval(rnd, 60, 148, 9, 9, "night"),
          ...oval(rnd, 88, 148, 9, 9, "night"),
        ]),
  ...box(rnd, 24, 50, 72, legs === "rotor" ? 72 : 78, tone, { gap: 10, round: 12 }),
  ...box(rnd, 32, 62, 56, 32, "screen", { round: 9 }),
  <SignalEyes key="lights" left={48} right={72} y={78} rx={6.5} mood={mood} />,
  ...mouth(rnd, 60, 106, mood, 6),
];

// Keyed by fleet letter.
const CREW_ART = {
  B: haulerArt,
  I: printerArt,
  F: painterArt,
  C: courierArt,
  V: powerArt,
  P: builderArt("orange", "wheels"),
  M: builderArt("blue", "wheels"),
  W: builderArt("cyan", "feet"),
  H: builderArt("orange", "rotor"),
  S: builderArt("purple", "rotor"),
  G: builderArt("cyan", "rotor"),
};

export function CrewBot({ crew = "B", mood = "idle", size = 110, className = "" }) {
  if (crew === "sprout" || !CREW_ART[crew]) return <Sprout mood={mood} size={size} className={className} />;
  const m = safeMood(mood);
  return (
    <svg
      className={`sk-robot sk-crew is-${m}` + (className ? " " + className : "")}
      viewBox="-4 -4 130 172"
      width={size}
      height={(size * 172) / 130}
      role="img"
      aria-label={CAST[crew].name}
    >
      <Boil seed={crew.charCodeAt(0) * 7 + 5} depKey={crew + m} art={CREW_ART[crew](m)} />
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
          ...box(rnd, 9, 16, 22, 14, "screen", { round: 4 }),
          <SignalEyes key="lights" left={15} right={25} y={23} rx={2.9} mood="happy" />,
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
              : [<SignalEyes key="lights" left={17} right={27} y={21} rx={3.4} mood={mood} />]),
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
