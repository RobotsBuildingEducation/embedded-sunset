import {
  getQuestionType,
  gradeStructuredQuestion,
} from "../../utility/questionTypes.js";
import { activityKind, ready, activityGrade } from "./activity.js";
import { puzzle, assemble, terminalOutput } from "./puzzles.js";
import { targets } from "./routes.js";

const games = {
  codeWriting: "workshop",
  fixBug: "workshop",
  refactoring: "workshop",
  fillCodeBlanks: "workshop",
  shortAnswer: "decoder",
  terminal: "shell",
  openResponse: "experiment",
  relevantLine: "scanner",
  multipleChoice: "routes",
  multipleAnswer: "sorter",
  bestImplementation: "routes",
  codeCompletion: "routes",
  codeTracing: "telemetry",
  conversationReview: "hangar",
};

export function gameKind(step) {
  if (step.mission) return "flight";
  return activityKind(step) || games[getQuestionType(step)];
}

export function gameProgress(step, value, es) {
  const kind = gameKind(step),
    q = step.question;
  if (kind === "workshop" || kind === "shell") {
    const { slots } = puzzle(step, es);
    return [
      slots.filter((row, i) => row.includes(value?.[i])).length,
      slots.length,
    ];
  }
  if (kind === "sorter")
    return [
      q.options.filter((_, i) => typeof value?.[i] === "boolean").length,
      q.options.length,
    ];
  if (kind === "experiment")
    return [Number(value?.test != null) + Number(!!value?.message?.trim()), 2];
  if (kind === "decoder")
    return [value?.length || 0, q.answer.replaceAll(" ", "").length];
  if (step.isMatchPairs)
    return [Object.keys(value || {}).length, q.pairs.length];
  if (step.isSelectOrder || step.isParsonsProblem)
    return [value?.length || 0, q.answer.length];
  if (kind === "auth")
    return [Object.values(value || {}).filter(Boolean).length, q.blanks.length];
  if (kind === "status") return [value?.length || 0, 3];
  return [Number(ready(step, value)), 1];
}
export function gameReady(step, value, es) {
  const [n, total] = gameProgress(step, value, es);
  return n === total;
}

export function gameAnswer(step, value, es) {
  switch (gameKind(step)) {
    case "workshop":
    case "shell":
      return assemble(puzzle(step, es), value);
    case "sorter":
      return step.question.options.filter((_, i) => value[i]);
    case "experiment":
      return value.message.trim();
    case "decoder": {
      const letters = step.question.answer.replaceAll(" ", "");
      let j = 0;
      return step.question.answer.replace(/\S/g, () => letters[value[j++]]);
    }
    default:
      return value;
  }
}

const result = (isCorrect, feedback) => ({
  isCorrect,
  feedback,
  grade: isCorrect ? "100" : "0",
});
export function gameGrade(step, value, es) {
  const kind = gameKind(step);
  if (
    !gameReady(step, value, es) ||
    ["flight", "hangar", "experiment"].includes(kind)
  )
    return null;
  const answer = gameAnswer(step, value, es);
  if (kind === "workshop" || kind === "shell") {
    const model = puzzle(step, es);
    const wrong = model.slots.findIndex(([match], i) => value[i] !== match);
    if (wrong >= 0)
      return result(
        false,
        es
          ? `Revisa la pieza ${wrong + 1}. Las demás se quedan en su lugar.`
          : `Check part ${wrong + 1}. Your other pieces stay in place.`,
      );
    if (kind === "shell") return result(true, terminalOutput[step.gameKey]);
    const matches = step.isFillCodeBlanks
      ? gradeStructuredQuestion(step, answer)
      : step.gameKey === "repeat" || answer === step.question.answer;
    return result(
      matches,
      es ? "¡Programa reconstruido!" : "Program restored!",
    );
  }
  if (kind === "decoder") {
    const passed = answer === step.question.answer;
    const correct = [...answer].filter(
      (c, i) => c !== " " && c === step.question.answer[i],
    ).length;
    return result(
      passed,
      passed
        ? answer + " ✓"
        : es
          ? `${correct} símbolos en su posición.`
          : `${correct} symbols in the right place.`,
    );
  }
  if (kind === "sorter") {
    const n = step.question.options.filter(
      (o, i) => step.question.answer.includes(o) === value[i],
    ).length;
    return result(
      n === step.question.options.length,
      es
        ? `${n} de ${step.question.options.length} bien clasificados.`
        : `${n} of ${step.question.options.length} sorted correctly.`,
    );
  }
  if (kind === "scanner") {
    const passed = gradeStructuredQuestion(step, answer);
    const distance = answer[0] - Number(step.question.answer);
    return result(
      passed,
      passed
        ? es
          ? "¡Línea localizada!"
          : "Line located!"
        : distance > 0
          ? es
            ? "Busca más arriba."
            : "Scan higher up."
          : es
            ? "Busca más abajo."
            : "Scan farther down.",
    );
  }
  if (kind === "routes") {
    const passed = answer === step.question.answer;
    return result(
      passed,
      (passed ? "✓ " : "") + targets[step.gameKey][es ? 1 : 0],
    );
  }
  if (kind === "telemetry") {
    const passed = gradeStructuredQuestion(step, answer);
    return result(
      passed,
      passed
        ? es
          ? "¡Señal recibida!"
          : "Signal received!"
        : es
          ? "Avanza paso a paso y revisa la última salida."
          : "Step through the trace and inspect the final output.",
    );
  }
  return activityGrade(step, answer, es);
}
