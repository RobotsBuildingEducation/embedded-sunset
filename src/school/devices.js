// Which school tool each question mode uses, and the exact answer checks
// those devices need. Pure so they can be tested without a browser.
import {
  getQuestionType,
  gradeStructuredQuestion,
  scrambleArray,
} from "../utility/questionTypes.js";
import { TUTORIAL_REWARD_COPY } from "../utility/courseLoot.js";
import { stripInlineCode } from "../utility/inlineCode.js";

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

// The tutorial has one question per mode, so Classic's transition already
// describes the exact skill. Later questions each carry their own takeaway.
export function skillSummary(step, es) {
  const tutorial = step?.group === "tutorial" && TUTORIAL_REWARD_COPY[es ? "es" : "en"][getQuestionType(step)];
  return stripInlineCode(step?.skill || tutorial || step?.description || step?.title || (es ? "¡Correcto!" : "Correct!"));
}

export function deviceFeedback(step, value, es, ok) {
  if (ok) return skillSummary(step, es);
  const type = getQuestionType(step);
  const { wrong = [], first = -1 } = diagnose(step, value);
  const total = Object.keys(step?.question?.answer || {}).length;
  if (type === "matchPairs") {
    const held = total - wrong.length;
    return es
      ? `${held} de ${total} cables están bien conectados. Revisa los que parpadean.`
      : `${held} of ${total} wires are connected right. Check the ones that flicker.`;
  }
  if (type === "fillCodeBlanks") {
    return es ? "Revisa cómo encaja cada valor en el código." : "Check how each value fits into the surrounding code.";
  }
  if (type === "selectOrder" || type === "parsons") {
    return es
      ? `Se atasca en el paso ${first + 1}. ¿Qué debe ocurrir antes?`
      : `It jams at step ${first + 1}. What has to happen before it?`;
  }
  if (type === "codeTracing") {
    return es ? "Sigue los valores línea por línea hasta llegar a la salida." : "Track the values line by line until you reach the output.";
  }
  if (type === "multipleAnswer") {
    return es ? "Revisa cada opción. Selecciona todas las que cumplan la condición." : "Check each option and select every one that meets the requirement.";
  }
  if (type === "codeCompletion" || type === "bestImplementation") {
    return es ? "Comprueba si el código cubre todos los casos de la pregunta." : "Check whether the code handles every case in the question.";
  }
  return es ? "Revisa tu respuesta e inténtalo de nuevo." : "Check your answer and try again.";
}
