import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import parser from "@babel/parser";
import { checkAnswer, deviceFeedback, deviceFor, initialValue, isReady, skillSummary } from "./devices.js";
import { drawLesson, lessonDuration, lessonFrame } from "./lessonDisplay.js";
import { buildCampus, WORLD } from "./campus.js";
import { ROOMS, STATIONS, buildPlan, exhibitFor } from "./plan.js";
import { directions, directionFor } from "./jobs.js";
import { modelFor } from "./three/tasks.js";

// Reads the authored course the same way scripts/validateCurriculum.mjs does.
const source = fs.readFileSync(new URL("../utility/content.jsx", import.meta.url), "utf8");
const ast = parser.parse(source, { sourceType: "module", plugins: ["jsx"] });
const name = (property) => property.key?.name || property.key?.value;
const read = (node) => {
  if (!node) return undefined;
  if (["StringLiteral", "NumericLiteral", "BooleanLiteral"].includes(node.type)) return node.value;
  if (node.type === "NullLiteral") return null;
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) return node.quasis[0].value.cooked;
  if (node.type === "ArrayExpression") return node.elements.map(read);
  if (node.type === "ObjectExpression") {
    return Object.fromEntries(node.properties.map((property) => [name(property), read(property.value)]));
  }
  return "[complex content]";
};
const stepsNode = ast.program.body.find(
  (node) => node.type === "ExportNamedDeclaration" && node.declaration?.declarations?.[0]?.id?.name === "steps",
).declaration.declarations[0].init;
const locale = (key) =>
  stepsNode.properties.find((property) => name(property) === key).value.elements.map(read).filter(Boolean);

for (const language of ["en", "es"]) {
  const steps = locale(language);
  const es = language === "es";
  const jobs = buildPlan(steps, locale("en")).jobs;
  const lessonAt = (index) => directionFor(jobs[index]).lesson;
  // Sample near the end of each check, after the reader can retract its bolt.
  const frames = (lesson) => lesson.beats.map((_, i) =>
    lessonFrame(lesson, language, (650 + (i + 0.95) * 1100) / lessonDuration(lesson)),
  );

  test(`${language}: every successful job has a distinct skill recap`, () => {
    const recaps = new Set();
    for (const step of steps.slice(1)) {
      const summary = skillSummary(step, es);
      assert.ok(summary.length > 15 && summary !== step.title, step.title);
      assert.doesNotMatch(summary, /`|\[complex content\]/);
      assert.equal(deviceFeedback(step, step.question?.answer, es, true), summary);
      assert.ok(!recaps.has(summary), summary);
      recaps.add(summary);
    }
    assert.match(skillSummary(steps[138], es), /UID/);
    assert.match(skillSummary(steps[147], es), /Web Vitals/);
    assert.match(skillSummary(steps[148], es), es ? /verificado/ : /verified/);
    const retry = deviceFeedback(steps[148], "undefined", es, false);
    assert.match(retry, es ? /línea por línea/ : /line by line/);
    assert.ok(!retry.includes(steps[148].question.answer));
  });

  test(`${language}: both renderers can draw every indoor lesson and keep solutions hidden until grading`, () => {
    const strings = [];
    const numbers = (...args) => assert.ok(args.every(Number.isFinite));
    const ctx = {
      beginPath() {}, fill() {}, stroke() {}, roundRect: numbers, lineTo: numbers,
      fillText(text, ...args) {
        numbers(...args);
        assert.equal(typeof text, "string");
        strings.push(text);
      },
    };
    for (const job of jobs.slice(1)) {
      const lesson = lessonAt(job.index);
      if (!lesson) continue;
      assert.equal(job.station, lesson.station);
      assert.ok(lesson.title[language]);
      const start = lessonFrame(lesson, language, 0);
      assert.equal(start.cue, "");
      assert.equal(start.index, -1);
      strings.length = 0;
      drawLesson(ctx, lesson, start, job.index);
      assert.ok(strings.includes(lesson.title[language]));
      const result = lesson.beats.at(-1).value[language];
      if (result) assert.ok(!strings.includes(result), job.index + " hides the final value");
      for (const frame of frames(lesson)) {
        assert.ok(frame.cue, job.index);
        drawLesson(ctx, lesson, frame, job.index);
      }
      const end = lessonFrame(lesson, language, 1);
      assert.equal(end.index, lesson.beats.length - 1);
      assert.equal(end.phase, 1);
      drawLesson(ctx, lesson, end, job.index);
    }
  });

  test(`${language}: the records safe requires ownership and the gradebook requires all three checks`, () => {
    const records = frames(lessonAt(138));
    assert.deepEqual(records.map((f) => f.signal), ["deny", "deny", "open"]);
    assert.deepEqual(records.map((f) => f.unlock), [0, 0, 1]);
    const gradebook = frames(lessonAt(148));
    assert.deepEqual(gradebook.map((f) => f.unlock), [0, 0, 0, 1]);
    assert.equal(gradebook.at(-1).value, steps[148].question.answer);
  });

  test(`${language}: the monitoring desk sounds an alarm for latency and a crash`, () => {
    const metrics = frames(lessonAt(147));
    assert.deepEqual(metrics.map((f) => f.alarm), [false, false, true, true]);
    assert.match(metrics[2].cue, /p95/);
    assert.match(metrics[3].cue, /JavaScript/);
  });

  test(`${language}: every authored answer lights its lamp`, () => {
    const failures = [];
    steps.forEach((step, index) => {
      if (!deviceFor(step)) return;
      // The scanner always submits a list of tagged lines.
      const authored = step.question?.answer;
      const answer = deviceFor(step) === "scanner" && !Array.isArray(authored) ? [authored] : authored;
      if (!isReady(step, answer) || !checkAnswer(step, answer)) {
        failures.push(`${index} ${step.title}`);
      }
    });
    assert.deepEqual(failures, []);
  });

  test(`${language}: devices start in a state that is not already solved`, () => {
    steps.forEach((step, index) => {
      const device = deviceFor(step);
      if (!device) return;
      const start = initialValue(step);
      if (device === "assembly") {
        assert.equal(start.length, step.question.lines.length, `${index} keeps every line`);
      } else {
        assert.equal(isReady(step, start), false, `${index} ${step.title} starts unanswered`);
      }
    });
  });

  test(`${language}: every correct answer can be built on its device`, () => {
    const problems = [];
    steps.forEach((step, index) => {
      const device = deviceFor(step);
      const q = step.question || {};
      const label = `${index} ${step.title}`;
      if (["cells", "cartridges", "blueprints"].includes(device) || (device === "oracle" && q.options?.length)) {
        if (!q.options.includes(q.answer)) problems.push(`${label}: answer is not an option`);
      }
      if (device === "lanterns" && !q.answer.every((item) => q.options.includes(item))) {
        problems.push(`${label}: a true lantern is missing`);
      }
      if (device === "rail" && [...q.options].sort().join("|") !== [...q.answer].sort().join("|")) {
        problems.push(`${label}: cars and answer differ`);
      }
      if (device === "patchbay") {
        const sockets = q.choices?.length ? q.choices : q.pairs.map((pair) => pair.right);
        const plugs = q.pairs.map((pair) => pair.left);
        Object.entries(q.answer).forEach(([plug, socket]) => {
          if (!plugs.includes(plug) || !sockets.includes(socket)) problems.push(`${label}: ${plug} cannot reach ${socket}`);
        });
      }
      if (device === "sockets") {
        // A key may repeat (an opening and a closing tag share one socket).
        const keys = [...new Set([...String(q.template).matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]))].sort();
        if (keys.join("|") !== Object.keys(q.answer).sort().join("|")) problems.push(`${label}: sockets and answer keys differ`);
      }
      if (device === "assembly" && [...q.lines].sort().join("|") !== [...q.answer].sort().join("|")) {
        problems.push(`${label}: parts and answer differ`);
      }
      if (device === "scanner") {
        const total = String(q.code).split("\n").length;
        const lines = Array.isArray(q.answer) ? q.answer : [q.answer];
        if (lines.some((line) => line < 1 || line > total)) problems.push(`${label}: tagged line outside the code`);
        if (lines.length > 1 && !q.allowMultiple) problems.push(`${label}: needs several tags but allows one`);
      }
    });
    assert.deepEqual(problems, []);
  });

  test(`${language}: every question installs a part of the school`, () => {
    const campus = buildCampus(steps);
    assert.equal(campus.jobs.length, steps.length);
    steps.forEach((step, index) => {
      const job = campus.jobs[index];
      assert.ok(job && job.parts.length >= 1, `${index} has a part`);
      for (const part of job.parts) {
        assert.ok(part.label.en && part.label.es, `${index} part is named in both languages`);
        assert.ok(part.box.x >= 0 && part.box.x + part.box.w <= WORLD.width, `${index} part fits the site`);
      }
    });
    // No spare crates: the school is planned for exactly this course.
    assert.equal(campus.parts.filter((part) => part.spare).length, 0);
    assert.equal(campus.parts.length, steps.length);
    const milestones = steps.map((step, index) => step.isConversationReview && campus.jobs[index].parts.some((p) => p.milestone));
    steps.forEach((step, index) => {
      if (step.isConversationReview) assert.ok(milestones[index], `${index} Build Your App completes its wing`);
    });
  });

  test(`${language}: each question has a construction script and its own 3D model`, () => {
    const plan = buildPlan(steps, locale("en"));
    for (const job of plan.jobs.slice(1)) {
      assert.equal(modelFor(job), job.index, steps[job.index].title);
      assert.equal(directionFor(job), directions[job.chapter][job.position]);
      assert.ok(directionFor(job)[language]);
    }
  });

  test(`${language}: every question has a station in its chapter's room and an exhibit`, () => {
    const english = locale("en");
    const plan = buildPlan(steps, english);
    const forms = new Set(["block", "crates", "wires", "chain", "bricks", "plank", "plate", "plaque", "panel", "command", "milestone"]);
    const slots = new Set();
    plan.jobs.forEach((job) => {
      const step = steps[job.index];
      if (job.chapter === "introduction") return;
      const room = ROOMS[job.room];
      assert.equal(room.chapter, job.chapter, `${job.index} is in its chapter's room`);
      assert.ok(room.stations.includes(job.station), `${job.index} ${step.title} station ${job.station} is in ${room.name.en}`);
      assert.ok(STATIONS[job.station], `${job.station} exists`);
      const key = `${job.room}:${job.station}:${job.slot}`;
      assert.ok(!slots.has(key), `${job.index} has its own slot`);
      slots.add(key);
      const spec = exhibitFor(step);
      assert.ok(forms.has(spec.form), `${job.index} exhibit form ${spec.form}`);
      const content = spec.lines || spec.items || spec.pairs || [];
      assert.ok(content.length > 0, `${job.index} ${step.title} exhibit has writing`);
      // Options mark code with backticks for the board. Signs are plain text.
      if (step.isMultipleChoice || step.isMultipleAnswerChoice || step.isMatchPairs || step.isSelectOrder) {
        assert.doesNotMatch(JSON.stringify(content), /`/, `${job.index} ${step.title} exhibit has no backticks`);
      }
      if (step.isConversationReview) assert.equal(job.station, "yourapp");
    });
    // Both languages build the same school.
    assert.deepEqual(
      plan.jobs.map((job) => `${job.room}:${job.station}:${job.slot}`),
      buildPlan(english, english).jobs.map((job) => `${job.room}:${job.station}:${job.slot}`),
    );
  });
}
