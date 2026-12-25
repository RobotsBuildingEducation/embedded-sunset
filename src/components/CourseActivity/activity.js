import {
  gradeStructuredQuestion,
  getQuestionType,
} from "../../utility/questionTypes.js";

export function activityKind(step) {
  return (
    step.lab ||
    (step.isMatchPairs
      ? "pairs"
      : step.isParsonsProblem || step.isSelectOrder
        ? "sequence"
        : null)
  );
}

export function matchChoices(question) {
  return question.choices ?? question.pairs.map((pair) => pair.right);
}

export function ready(step, value) {
  if (value == null) return false;
  const q = step.question;
  if (step.isMatchPairs || step.isFillCodeBlanks)
    return Object.keys(q.answer).every((k) => Boolean(value[k]?.trim()));
  if (step.isParsonsProblem || step.isSelectOrder)
    return value.length === q.answer.length;
  if (step.lab === "status") return /^\d{3}$/.test(value);
  if (step.lab === "counter" || step.lab === "cleanup")
    return value !== q.starterCode;
  // Code writing opens on its signature; an untouched signature is no answer.
  if (step.isCode && !step.isTerminal && typeof q.starterCode === "string")
    return typeof value === "string" && !!value.trim() && value.trim() !== q.starterCode.trim();
  return typeof value === "string" ? !!value.trim() : value.length > 0;
}

// Only closed choices use exact local checks. Written code stays with the rubric.
export function checkActivity(step, value) {
  const expected = step.question.answer;
  if (!ready(step, value)) return false;
  if (step.isMultipleAnswerChoice)
    return (
      value.length === expected.length &&
      expected.every((item) => value.includes(item))
    );
  if (step.isMultipleChoice || step.isCodeCompletion || step.lab === "status")
    return value === expected;
  if (step.isSelectOrder) return value.every((item, i) => item === expected[i]);
  if (step.lab === "navbar")
    return (
      value[0] === expected[0] &&
      value.at(-1) === expected.at(-1) &&
      expected.slice(1, -1).every((line) => value.includes(line))
    );
  return gradeStructuredQuestion(step, value);
}

export function instructions(step, es) {
  const prompts = {
    multipleChoice: ["Choose one answer", "Elige una respuesta"],
    multipleAnswer: ["Select all that apply", "Elige todas las correctas"],
    codeCompletion: ["Choose one snippet", "Elige un fragmento"],
    bestImplementation: ["Choose one solution", "Elige una solución"],
    relevantLine: step.question?.allowMultiple
      ? ["Select the lines in the code", "Selecciona las líneas en el código"]
      : ["Select a line in the code", "Selecciona una línea en el código"],
    codeTracing: ["Choose the output", "Elige la salida"],
    fillCodeBlanks: [
      "Type in the highlighted blanks",
      "Completa los espacios resaltados",
    ],
    fixBug: [
      "Edit the code to fix the bug",
      "Edita el código para corregir el error",
    ],
    refactoring: [
      "Rewrite the code to meet the checks",
      "Reescribe el código según los criterios",
    ],
    codeWriting: [
      "Write your solution in the editor",
      "Escribe tu solución en el editor",
    ],
    shortAnswer: ["Type a short answer", "Escribe una respuesta breve"],
    openResponse: [
      "Explain in your own words",
      "Explica con tus propias palabras",
    ],
    terminal: [
      "Type a command in the terminal",
      "Escribe un comando en la terminal",
    ],
  };
  return prompts[getQuestionType(step)]?.[es ? 1 : 0];
}

const messages = {
  type: [
    [
      "42 is a number. Quotes turn it into text.",
      "42 es un número. Las comillas lo convierten en texto.",
    ],
    [
      "Try the value you could double with addition.",
      "Busca el valor que podrías duplicar con una suma.",
    ],
  ],
  declare: [
    [
      "let and const both declare variables.",
      "let y const declaran variables.",
    ],
    [
      "Which keywords can go before a new variable name?",
      "¿Qué palabras pueden ir antes del nombre de una variable nueva?",
    ],
  ],
  counter: [
    [
      "The loop prints 0, 1 and 2, then stops at 3.",
      "El bucle imprime 0, 1 y 2 y se detiene en 3.",
    ],
    [
      "The counter needs to move one step toward 3 each time.",
      "El contador debe avanzar de uno en uno hacia 3.",
    ],
  ],
  layers: [
    [
      "Padding stays inside the border. Margin sits outside.",
      "El padding queda dentro del borde. El margen queda fuera.",
    ],
    [
      "Start with what the reader sees in the center.",
      "Empieza por lo que se ve en el centro.",
    ],
  ],
  git: [
    [
      "You inspected, staged, committed and pushed the change.",
      "Revisaste, preparaste, guardaste y subiste el cambio.",
    ],
    [
      "Check the working tree before staging your changes.",
      "Revisa el árbol de trabajo antes de preparar los cambios.",
    ],
  ],
  batch: [
    [
      "Each updater receives the previous queued result.",
      "Cada función recibe el resultado anterior de la cola.",
    ],
    [
      "Compare the values after two updates in one click.",
      "Compara los valores tras dos actualizaciones en un clic.",
    ],
  ],
  status: [
    [
      "404 tells the client the resource was not found.",
      "404 indica que no se encontró el recurso.",
    ],
    [
      "Look for the 4xx code for a missing resource.",
      "Busca el código 4xx que indica que falta el recurso.",
    ],
  ],
  auth: [
    [
      "The observer sends each auth change to React state.",
      "El observador envía cada cambio de sesión al estado de React.",
    ],
    [
      "Connect a persistent listener to the React setter.",
      "Conecta un observador continuo al setter de React.",
    ],
  ],
  stream: [
    [
      "onSnapshot listens for changes. The cleanup disconnects it.",
      "onSnapshot escucha cambios. La limpieza lo desconecta.",
    ],
    [
      "Look for live updates and zero listeners after closing.",
      "Busca actualizaciones en vivo y cero escuchas al cerrar.",
    ],
  ],
  rules: [
    [
      "The signed-in student’s ID must match the record ID.",
      "El ID de la sesión debe coincidir con el del registro.",
    ],
    [
      "Only the student should be able to open their record.",
      "Solo el estudiante debe poder abrir su registro.",
    ],
  ],
  cleanup: [
    [
      "React calls the cleanup when the screen closes.",
      "React ejecuta la limpieza al cerrar la pantalla.",
    ],
    [
      "Return a function React can call later.",
      "Devuelve una función que React pueda llamar después.",
    ],
  ],
};

export function activityGrade(step, value, es) {
  const isCorrect = checkActivity(step, value);
  let feedback = messages[step.lab]?.[isCorrect ? 0 : 1]?.[es ? 1 : 0];
  if (!feedback && step.isMatchPairs) {
    const count = Object.entries(step.question.answer).filter(
      ([k, v]) => value[k] === v,
    ).length;
    feedback = es
      ? `${count} de ${step.question.pairs.length} conexiones correctas.`
      : `${count} of ${step.question.pairs.length} pairs match.`;
  } else if (!feedback && (step.isSelectOrder || step.isParsonsProblem)) {
    const n =
      step.question.answer.findIndex((item, i) => item !== value[i]) + 1;
    feedback = isCorrect
      ? es
        ? "¡Secuencia completa!"
        : "Sequence complete!"
      : es
        ? `Revisa el paso ${n}. ¿Qué debe ocurrir primero?`
        : `Check step ${n}. What needs to happen first?`;
  }
  return {
    isCorrect,
    grade: isCorrect ? "100" : "0",
    feedback:
      feedback ||
      (isCorrect
        ? es
          ? "¡Correcto!"
          : "Correct!"
        : es
          ? "Revisa tu selección y vuelve a intentarlo."
          : "Review your selection and try again."),
  };
}
