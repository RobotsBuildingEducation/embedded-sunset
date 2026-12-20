// Which school tool each question mode uses, and the exact answer checks
// those devices need. Pure so they can be tested without a browser.
import {
  getQuestionType,
  gradeStructuredQuestion,
  scrambleArray,
} from "../utility/questionTypes.js";

// Modes drawn as their own interactive device. The others keep their rich
// editors (voice, code, terminal, conversation) inside a themed frame.
export const DEVICE_BY_TYPE = {
  multipleChoice: "cells",
  codeCompletion: "cartridges",
  bestImplementation: "blueprints",
  codeTracing: "oracle",
  multipleAnswer: "lanterns",
  matchPairs: "patchbay",
  selectOrder: "rail",
  parsons: "assembly",
  relevantLine: "scanner",
  fillCodeBlanks: "sockets",
};

// Correct answers are confirmed instantly on the device. A miss on these
// puzzles is explained on the device too (which wire, which step). Any
// other miss goes to the tutor, who explains it without giving it away.
export const LOCAL_MISS_TYPES = new Set(["matchPairs", "selectOrder", "parsons"]);

export function deviceFor(step) {
  return DEVICE_BY_TYPE[getQuestionType(step)] || null;
}

export function initialValue(step) {
  const type = getQuestionType(step);
  const question = step?.question || {};
  if (type === "parsons") return scrambleArray(question.lines || []);
  if (type === "selectOrder") return [];
  if (type === "matchPairs" || type === "fillCodeBlanks") return {};
  if (type === "relevantLine" || type === "multipleAnswer") return [];
  return null;
}

const blankKeys = (question) =>
  question?.answer && typeof question.answer === "object" && !Array.isArray(question.answer)
    ? Object.keys(question.answer)
    : (question?.blanks || []).map((blank) => blank.key);

export function isReady(step, value) {
  const type = getQuestionType(step);
  const question = step?.question || {};
  if (value === null || value === undefined) return false;
  switch (type) {
    case "matchPairs":
      return (question.pairs || []).every((pair) => Boolean(value[pair.left]));
    case "fillCodeBlanks":
      return blankKeys(question).every((key) => Boolean(String(value[key] ?? "").trim()));
    case "selectOrder":
      return Array.isArray(value) && value.length === (question.options || []).length;
    case "parsons":
      return Array.isArray(value) && value.length === (question.lines || []).length;
    case "relevantLine":
    case "multipleAnswer":
      return Array.isArray(value) && value.length > 0;
    default:
      return typeof value === "string" ? value.trim().length > 0 : Boolean(value);
  }
}

const same = (a, b) => String(a ?? "").trim().replace(/\s+/g, " ") === String(b ?? "").trim().replace(/\s+/g, " ");

export function checkAnswer(step, value) {
  if (!isReady(step, value)) return false;
  const type = getQuestionType(step);
  const expected = step?.question?.answer;
  switch (type) {
    case "multipleChoice":
    case "codeCompletion":
      return same(value, expected);
    case "multipleAnswer": {
      const wanted = Array.isArray(expected) ? expected : [expected];
      return value.length === wanted.length && wanted.every((item) => value.some((chosen) => same(chosen, item)));
    }
    case "selectOrder": {
      const wanted = Array.isArray(expected) ? expected : [];
      return value.length === wanted.length && wanted.every((item, index) => same(value[index], item));
    }
    default:
      return gradeStructuredQuestion(step, value) === true;
  }
}

// What went wrong, so the device can show it.
export function diagnose(step, value) {
  const type = getQuestionType(step);
  const expected = step?.question?.answer;
  if (value === null || value === undefined) return {};
  if (type === "matchPairs" || type === "fillCodeBlanks") {
    const wrong = Object.keys(expected || {}).filter((key) => !same(value[key], expected[key]));
    return { wrong };
  }
  if (type === "selectOrder" || type === "parsons") {
    const wanted = Array.isArray(expected) ? expected : [];
    const first = wanted.findIndex((item, index) => !same(value[index], item));
    return { first };
  }
  return {};
}

export function deviceFeedback(step, value, es, ok) {
  const type = getQuestionType(step);
  if (ok) {
    return es ? "¡Correcto! La pieza ya está en la escuela." : "Correct! The part is in the school.";
  }
  const { wrong = [], first = -1 } = diagnose(step, value);
  const total = Object.keys(step?.question?.answer || {}).length;
  if (type === "matchPairs") {
    const held = total - wrong.length;
    return es
      ? `${held} de ${total} cables están bien conectados. Revisa los que parpadean.`
      : `${held} of ${total} wires are connected right. Check the ones that flicker.`;
  }
  if (type === "fillCodeBlanks") {
    return es ? "Un tornillo no encaja todavía." : "One of the bolts doesn't fit yet.";
  }
  if (type === "selectOrder" || type === "parsons") {
    return es
      ? `Se atasca en el paso ${first + 1}. ¿Qué debe ocurrir antes?`
      : `It jams at step ${first + 1}. What has to happen before it?`;
  }
  return es ? "Esa pieza no encaja. Inténtalo de nuevo." : "That part doesn't fit. Try again.";
}
