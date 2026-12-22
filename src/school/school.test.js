import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ellipse, hashSeed, hatchSegments, line, random } from "./sketch.js";
import { WINGS_PARTS, buildCampus, cameraFor, chapterKey, overviewCamera, WORLD } from "./campus.js";
import { CAST, LINEUPS, speakerFor } from "./cast.js";
import { directionFor, directions } from "./jobs.js";
import { OPENERS, PROLOGUE, STORYBOARDS, TOOLS, WINGS, doneLine, fill, toolFor } from "./story.js";
import { teamFor } from "./teams.js";
import { lineFor, reactionFor, talking } from "./gestures.js";
import { WORK_SOUNDS, workNote } from "./workSounds.js";
import { checkAnswer, deviceFor, diagnose, initialValue, isReady, LOCAL_MISS_TYPES } from "./devices.js";
import { markMiss, markRepaired, readPatches, readSchoolPreference, writeSchoolPreference } from "./progress.js";
import { QUESTION_TYPE_DEFINITIONS } from "../utility/questionTypes.js";

/* ---------------------------------------------------------------- ink */

test("pen strokes are deterministic and wobble differently per seed", () => {
  assert.equal(line(0, 0, 100, 0, random(4)), line(0, 0, 100, 0, random(4)));
  assert.notEqual(line(0, 0, 100, 0, random(4)), line(0, 0, 100, 0, random(5)));
  assert.match(ellipse(50, 50, 20, 10, random(1)), /^M[\d.-]+ [\d.-]+C/);
  assert.equal(hashSeed("sprout"), hashSeed("sprout"));
});

test("hatching stays inside the shape", () => {
  const square = [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ];
  const segments = hatchSegments(square, { gap: 10 });
  assert.ok(segments.length > 10);
  for (const [a, b] of segments) {
    for (const [x, y] of [a, b]) {
      assert.ok(x >= -0.5 && x <= 100.5 && y >= -0.5 && y <= 100.5, `point ${x},${y} inside`);
    }
  }
});

/* ------------------------------------------------------------- campus */

// In course order (an object would list the numbered chapters first).
const chapters = [
  ["introduction", 1],
  ["tutorial", 17],
  ["1", 21],
  ["2", 18],
  ["3", 50],
  ["4", 22],
  ["5", 21],
];
const course = chapters.flatMap(([group, count]) => Array.from({ length: count }, () => ({ group })));

test("the school has one part for every question in the course", () => {
  for (const [key, count] of chapters) {
    assert.equal(WINGS_PARTS[key].length, count, `${key} plan`);
    assert.ok(WINGS_PARTS[key].at(-1).milestone || key === "introduction", `${key} ends with a milestone`);
  }
  const campus = buildCampus(course);
  assert.equal(campus.parts.length, 150);
  const ids = new Set(campus.parts.map((part) => part.id));
  assert.equal(ids.size, 150, "part ids are unique");
  for (const part of campus.parts) {
    assert.ok(part.box.x >= 0 && part.box.y >= 0, part.id);
    assert.ok(part.box.x + part.box.w <= WORLD.width && part.box.y + part.box.h <= WORLD.height, part.id);
  }
  assert.equal(campus.jobs[1].isFirst, true);
  assert.equal(campus.jobs[17].isLast, true);
  assert.equal(campus.jobs[17].parts[0].kind, "flag");
});

test("a longer chapter gets spare parts and a shorter one finishes its wing at the end", () => {
  const longer = buildCampus([{ group: "tutorial" }, ...Array.from({ length: 20 }, () => ({ group: "tutorial" }))]);
  assert.equal(longer.jobs.length, 21);
  assert.ok(longer.jobs.slice(16, 20).every((job) => job.parts[0].spare));
  assert.ok(longer.jobs[20].parts[0].milestone);

  const shorter = buildCampus(Array.from({ length: 5 }, () => ({ group: "1" })));
  assert.equal(shorter.jobs[4].parts.length, 21 - 4, "the last question installs the rest of the frame");
  assert.ok(shorter.jobs[4].parts.at(-1).milestone);
});

test("chapter keys accept both languages and unknown groups", () => {
  assert.equal(chapterKey("introducción"), "introduction");
  assert.equal(chapterKey("introduction"), "introduction");
  assert.equal(chapterKey("3"), "3");
  assert.equal(chapterKey(undefined), "tutorial");
});

test("the camera keeps the site on screen", () => {
  const view = { w: 1280, h: 800 };
  const camera = cameraFor({ x: 0, y: 700, w: 40, h: 40 }, view);
  assert.ok(camera.x <= 0, "never shows empty space left of the site");
  const far = cameraFor({ x: WORLD.width - 20, y: 700, w: 20, h: 20 }, view);
  assert.ok(far.x >= view.w - WORLD.width * far.k - 0.001, "never shows empty space right of the site");
  const map = overviewCamera(view);
  assert.ok(WORLD.width * map.k <= view.w + 0.001);
});

/* -------------------------------------------------------------- story */

test("every question type is a tool with copy in both languages", () => {
  for (const { key } of QUESTION_TYPE_DEFINITIONS) {
    assert.ok(TOOLS[key], `tool for ${key}`);
    for (const language of ["en", "es"]) {
      const tool = toolFor(key, language);
      assert.ok(tool.name && tool.hint, `${key} ${language}`);
    }
  }
});

test("every wing has a crew, an opening line, a story and lines in both languages", () => {
  for (const key of ["tutorial", "1", "2", "3", "4", "5"]) {
    const wing = WINGS[key];
    assert.ok(LINEUPS[key].every((role) => CAST[role]), key);
    assert.ok(OPENERS[key].en && OPENERS[key].es, `${key} opening line`);
    assert.ok(wing.name.en && wing.name.es);
    assert.equal(STORYBOARDS[key].length, 3);
    for (const panel of STORYBOARDS[key]) {
      assert.ok(panel.title?.en && panel.title?.es, `${key} storyboard title`);
      assert.ok(panel.en && panel.es, `${key} storyboard body`);
    }
    for (const language of ["en", "es"]) {
      for (const role of ["sprout", ...LINEUPS[key]]) {
        const text = doneLine(role, language, "seed", { part: "the door" });
        assert.ok(text.length > 5, `${key} ${role} ${language}`);
        assert.ok(!/\{\w+\}/.test(text), "no unfilled placeholders");
      }
    }
  }
  assert.ok(PROLOGUE.every((beat) => beat.en && beat.es));
  assert.equal(fill("{Part} and {part}", { part: "the door" }), "The door and the door");
});

const order = ["tutorial", "1", "2", "3", "4", "5"];
const school = order
  .flatMap((chapter) => directions[chapter].map((_, position, all) => ({ chapter, position, isLast: position === all.length - 1 })))
  .map((job, i) => ({ ...job, index: i + 1 }));

test("whoever speaks at a job is a robot the learner can see working on it", () => {
  for (const job of school) {
    const role = speakerFor(job);
    assert.ok(CAST[role]?.name, `${job.index} has a speaker`);
    assert.ok(WORK_SOUNDS[role], `${CAST[role].name} has a tool that makes a sound`);
    for (const language of ["en", "es"])
      if (role !== "sprout")
        assert.notEqual(doneLine(role, language, "a", {}), doneLine("sprout", language, "a", {}), `${CAST[role].name} has its own last word`);
    if (directionFor(job).lesson) assert.ok(["G", "C", "V"].includes(role), `${job.index} is run by its operator`);
    else if (job.index === 149) assert.equal(role, "sprout", "Sprout opens the school");
    else assert.ok(teamFor(job.index).includes(role), `${job.index} is on the team`);
  }
});

test("the crew never stays indoors for more than two lessons in a row, and each chapter keeps building", () => {
  let run = 0;
  const built = {};
  for (const job of school) {
    const indoors = Boolean(directionFor(job).lesson);
    run = indoors ? run + 1 : 0;
    assert.ok(run <= 2, `${job.index} is lesson ${run} in a row`);
    (built[job.chapter] ??= []).push(!indoors);
    if (job.isLast) assert.ok(!indoors, `chapter ${job.chapter} ends on the site`);
  }
  for (const [chapter, jobs] of Object.entries(built))
    assert.ok(jobs.filter(Boolean).length / jobs.length >= 0.4, `chapter ${chapter} builds enough`);
});

test("nobody moves in before opening day", () => {
  for (const job of school.slice(0, -1)) {
    const { en, es } = directionFor(job);
    assert.ok(!/first class is waiting|they’re here/i.test(en), `${job.index} en`);
    assert.ok(!/ya llegaron/i.test(es), `${job.index} es`);
  }
});

test("robots act out their lines without a sound", () => {
  const line = lineFor("sprout", "The floor comes first. Can you count the tiles, please?");
  assert.ok(talking(line, line.started + line.pace / 2) > 0.5, "it moves while the line is written");
  assert.equal(talking(line, line.started - 1), 0);
  assert.equal(talking(line, line.started + line.length + 1), 0, "and stops with it");
  assert.equal(talking(null, 0), 0);
  assert.ok(lineFor("B", "x".repeat(900)).length <= 3400, "a long line does not nod forever");
  assert.ok(reactionFor("B", 300).started > performance.now(), "a reaction can wait its turn");
  // Nothing a robot says goes to the sound library.
  const source = fs.readFileSync(new URL("./gestures.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /soundManager/);
});

test("every robot's tool has its own working note", () => {
  const seen = new Map();
  for (const role of Object.keys(CAST)) {
    const sound = WORK_SOUNDS[role];
    const print = JSON.stringify([sound.synth, sound.options, sound.base, sound.climb]);
    assert.ok(!seen.has(print), `${role} and ${seen.get(print)} sound the same`);
    seen.set(print, role);
    for (let i = 0; i < 9; i += 1) {
      const { midi, ms } = workNote(role, i);
      assert.ok(midi >= 58 && midi < 112 && ms >= 40 && ms < 200, `${role} step ${i}`);
    }
  }
  assert.equal(workNote("nobody", 0), null);
});

/* -------------------------------------------------------------- tools */

const pairs = {
  isMatchPairs: true,
  question: {
    pairs: [
      { left: "GET", right: "Read" },
      { left: "POST", right: "Create" },
    ],
    answer: { GET: "Read", POST: "Create" },
  },
};

test("the wire panel checks every wire and names the crossed ones", () => {
  assert.equal(deviceFor(pairs), "patchbay");
  assert.deepEqual(initialValue(pairs), {});
  assert.equal(isReady(pairs, { GET: "Read" }), false);
  assert.equal(checkAnswer(pairs, { GET: "Read", POST: "Create" }), true);
  assert.equal(checkAnswer(pairs, { GET: "Create", POST: "Read" }), false);
  assert.deepEqual(diagnose(pairs, { GET: "Read", POST: "Read" }).wrong, ["POST"]);
});

test("the block chain needs every block in order", () => {
  const order = { isSelectOrder: true, question: { options: ["a", "b", "c"], answer: ["a", "b", "c"] } };
  assert.deepEqual(initialValue(order), []);
  assert.equal(isReady(order, ["a", "b"]), false);
  assert.equal(checkAnswer(order, ["a", "b", "c"]), true);
  assert.equal(checkAnswer(order, ["a", "c", "b"]), false);
  assert.equal(diagnose(order, ["a", "c", "b"]).first, 1);
  assert.ok(LOCAL_MISS_TYPES.has("selectOrder"));
});

test("bricks start scrambled and keep repeated lines", () => {
  const parsons = {
    isParsonsProblem: true,
    question: { lines: ["if (x) {", "  go();", "}", "}"], answer: ["if (x) {", "  go();", "}", "}"] },
  };
  const start = initialValue(parsons);
  assert.equal(start.length, 4);
  assert.deepEqual([...start].sort(), [...parsons.question.lines].sort());
  assert.equal(checkAnswer(parsons, parsons.question.answer), true);
});

test("cards, crates, the flashlight and the bolts grade exactly", () => {
  const choice = { isMultipleChoice: true, question: { options: ["1", "2"], answer: "2" } };
  assert.equal(deviceFor(choice), "cells");
  assert.equal(checkAnswer(choice, "2"), true);
  assert.equal(checkAnswer(choice, "1"), false);

  const crates = { isMultipleAnswerChoice: true, question: { options: ["let", "const", "if"], answer: ["let", "const"] } };
  assert.equal(checkAnswer(crates, ["const", "let"]), true);
  assert.equal(checkAnswer(crates, ["let"]), false);
  assert.equal(checkAnswer(crates, ["let", "const", "if"]), false);

  const scanner = { isRelevantLine: true, question: { code: "a\nb", answer: [2] } };
  assert.equal(checkAnswer(scanner, [2]), true);
  assert.equal(checkAnswer(scanner, [1]), false);

  const bolts = { isFillCodeBlanks: true, question: { template: "{{k}} x = 1;", answer: { k: "const" } } };
  assert.equal(isReady(bolts, { k: " " }), false);
  assert.equal(checkAnswer(bolts, { k: "const" }), true);
  assert.deepEqual(diagnose(bolts, { k: "let" }).wrong, ["k"]);
});

test("questions the tutor grades keep their own editors", () => {
  assert.equal(deviceFor({ isCode: true, question: {} }), null);
  assert.equal(deviceFor({ isText: true, question: {} }), null);
  assert.equal(deviceFor({ isFixBug: true, question: {} }), null);
  assert.equal(deviceFor({ isConversationReview: true, question: {} }), null);
});

/* ------------------------------------------------------------ repairs */

test("missed parts get tape until a first-try answer repairs them", () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
  try {
    assert.equal(readSchoolPreference(), true, "the school is on by default");
    writeSchoolPreference(false);
    assert.equal(readSchoolPreference(), false);

    assert.equal(readPatches("en").size, 0);
    markMiss("en", 12);
    markMiss("en", 12);
    markMiss("es", 3);
    assert.deepEqual([...readPatches("en")], [12]);
    assert.deepEqual([...readPatches("es")], [3]);
    assert.equal(markRepaired("en", 40), false);
    assert.equal(markRepaired("en", 12), true);
    assert.equal(readPatches("en").size, 0);
  } finally {
    delete globalThis.localStorage;
  }
});
