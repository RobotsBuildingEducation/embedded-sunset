// What every question builds. Each chapter is a room of the school, each
// room has stations that work like the concept they teach (a function
// machine, decision gates, a loop carousel, message tubes...). A question
// writes its idea on the whiteboard; the answer then becomes an exhibit in
// its station and the station runs. Pure so it can be tested.
import { getQuestionType } from "../utility/questionTypes.js";
import { chapterKey } from "./campus.js";
import { directionFor } from "./jobs.js";
import { stripInlineCode } from "../utility/inlineCode.js";

const L = (en, es) => ({ en, es });

// Station archetypes the 3D scene knows how to build and animate.
export const STATIONS = {
  values: { kind: "shelf", name: L("Value Shelf", "Estante de valores"), does: L("Every value the school uses, labeled by type.", "Cada valor que usa la escuela, etiquetado por tipo.") },
  variables: { kind: "lockers", name: L("Variable Lockers", "Casilleros de variables"), does: L("Named boxes that keep a value. const ones get a padlock.", "Cajas con nombre que guardan un valor. Las const llevan candado.") },
  functions: { kind: "machine", name: L("Function Machine", "Máquina de funciones"), does: L("Inputs go in the hopper, the return value rolls out.", "Las entradas caen en la tolva y sale el valor de retorno.") },
  sequence: { kind: "track", name: L("Step Track", "Riel de pasos"), does: L("Code runs one stop at a time, in order.", "El código se ejecuta parada por parada, en orden.") },
  console: { kind: "console", name: L("Site Console", "Consola de obra"), does: L("Commands typed here change the site.", "Los comandos que escribes aquí cambian la obra.") },
  types: { kind: "shelf", name: L("Type Sorter", "Clasificador de tipos"), does: L("Numbers, strings and booleans each have their own shelf.", "Números, textos y booleanos tienen su propio estante.") },
  logic: { kind: "machine", name: L("Function Workshop", "Taller de funciones"), does: L("Headers, parameters and returns, assembled.", "Encabezados, parámetros y retornos, ensamblados.") },
  decisions: { kind: "gate", name: L("Decision Gates", "Puertas de decisión"), does: L("Each gate checks a condition and sends robots left or right.", "Cada puerta revisa una condición y envía robots a la izquierda o a la derecha.") },
  loops: { kind: "carousel", name: L("Loop Carousel", "Carrusel de bucles"), does: L("Goes around again and again until the condition says stop.", "Da vueltas una y otra vez hasta que la condición dice basta.") },
  arrays: { kind: "lockers", name: L("Array Lockers", "Casilleros del arreglo"), does: L("Numbered from 0, in order.", "Numerados desde 0, en orden.") },
  objects: { kind: "cabinet", name: L("Object Cabinet", "Archivero de objetos"), does: L("Every drawer is a key with a value inside.", "Cada cajón es una clave con un valor dentro.") },
  classes: { kind: "press", name: L("Class Press", "Prensa de clases"), does: L("One blueprint, stamped into as many instances as you need.", "Un plano, estampado en tantas instancias como necesites.") },
  collections: { kind: "shelf", name: L("Collection Shelf", "Estante de colecciones"), does: L("Lists of objects, filtered and mapped.", "Listas de objetos, filtradas y transformadas.") },
  facade: { kind: "wall", name: L("HTML Wall", "Muro HTML"), does: L("Every element is a panel in the school's front wall.", "Cada elemento es un panel en el muro de la escuela.") },
  styles: { kind: "easel", name: L("Style Studio", "Estudio de estilos"), does: L("Boxes, spacing and layout, painted on.", "Cajas, espacios y diseño, pintados.") },
  components: { kind: "rooms", name: L("Component Rooms", "Salas de componentes"), does: L("Small rooms that render themselves.", "Pequeñas salas que se renderizan solas.") },
  state: { kind: "rooms", name: L("State Switchboard", "Tablero de estado"), does: L("Flip a switch, the room re-renders.", "Mueve un interruptor y la sala se vuelve a renderizar.") },
  effects: { kind: "machine", name: L("Effect Clockwork", "Relojería de efectos"), does: L("Timers, fetches and cleanups that run after rendering.", "Temporizadores, peticiones y limpiezas que corren después de renderizar.") },
  requests: { kind: "tubes", name: L("Message Tubes", "Tubos de mensajes"), does: L("Requests shoot to the server, responses come back stamped.", "Las peticiones van al servidor y vuelven con su sello.") },
  async: { kind: "carousel", name: L("Event Loop Wheel", "Rueda del event loop"), does: L("Tasks wait their turn and never block the wheel.", "Las tareas esperan su turno sin bloquear la rueda.") },
  data: { kind: "cabinet", name: L("Records Vault", "Bóveda de registros"), does: L("Tables and documents, stored safely.", "Tablas y documentos, guardados con cuidado.") },
  security: { kind: "gate", name: L("Badge Gate", "Puerta de credenciales"), does: L("Only requests with the right badge get through.", "Solo pasan las peticiones con la credencial correcta.") },
  cloud: { kind: "pylon", name: L("Cloud Line", "Línea a la nube"), does: L("Plugs the school into the cloud.", "Conecta la escuela a la nube.") },
  git: { kind: "track", name: L("Commit Rail", "Riel de commits"), does: L("Every save rides the rail as a commit.", "Cada cambio guardado viaja por el riel como un commit.") },
  secrets: { kind: "safe", name: L("Secret Safe", "Caja de secretos"), does: L("Keys stay in the safe, never on the billboard.", "Las claves se quedan en la caja, nunca en el cartel.") },
  pipeline: { kind: "track", name: L("Launch Pipeline", "Pipeline de lanzamiento"), does: L("Build, test, deploy: every stop must turn green.", "Compilar, probar, publicar: cada parada debe ponerse en verde.") },
  monitoring: { kind: "console", name: L("App Monitoring", "Monitoreo de la app"), does: L("Watch for page delays, slow queries and crashes.", "Detecta páginas lentas, demoras en las consultas y fallos.") },
  yourapp: { kind: "stage", name: L("Your App", "Tu app"), does: L("The app you build with the crew, chapter by chapter.", "La app que construyes con el equipo, capítulo a capítulo.") },
};

// The rooms of the school and the stations inside, in course order.
export const ROOMS = [
  { chapter: "introduction", name: L("The Empty Lot", "El terreno vacío"), stations: [] },
  {
    chapter: "tutorial",
    name: L("The Tutorial Workshop", "El Taller Tutorial"),
    stations: ["values", "variables", "functions", "sequence", "console", "yourapp"],
  },
  {
    chapter: "1",
    name: L("The Logic Lab", "El Laboratorio de Lógica"),
    stations: ["types", "logic", "decisions", "loops", "arrays", "console", "yourapp"],
  },
  {
    chapter: "2",
    name: L("The Object Classrooms", "Las Aulas de Objetos"),
    stations: ["objects", "classes", "collections", "console", "yourapp"],
  },
  {
    chapter: "3",
    name: L("The Interface Studio", "El Estudio de Interfaces"),
    stations: ["facade", "styles", "components", "state", "effects", "yourapp"],
  },
  {
    chapter: "4",
    name: L("The Server Office", "La Oficina del Servidor"),
    stations: ["requests", "async", "data", "security", "yourapp"],
  },
  {
    chapter: "5",
    name: L("The Launch Deck", "La Plataforma de Lanzamiento"),
    stations: ["cloud", "git", "secrets", "security", "pipeline", "monitoring", "yourapp"],
  },
];

// Ordered rules per room, matched against the English title and question.
const RULES = {
  tutorial: [
    ["console", /terminal|directory|command/i],
    ["sequence", /arrange|statements|reorder|trace|console\.log\(1\)|improve the code/i],
    ["functions", /function|parameter|implementation|printitem/i],
    ["values", /number|list|value is/i],
    ["variables", /variable|constant|keyword|declare|total|age|bug/i],
  ],
  1: [
    ["console", /terminal|bash/i],
    ["arrays", /array|shift|element|for\.\.\.of|index/i],
    ["loops", /loop|break|iteration|infinite/i],
    ["decisions", /\bif\b|\belse\b|comparison|logical|truthy|falsy|guard|off-by-one|21 or older|operator/i],
    ["logic", /function|return|arrow|header|template literal|concatenation/i],
    ["types", /data type|literal|primitive/i],
  ],
  2: [
    ["console", /terminal|echo/i],
    ["classes", /class|constructor|new keyword|instance|inherit|extends|detach/i],
    ["objects", /immutab|destructur|spread|optional chaining|reference/i],
    ["collections", /array|filter|map|method chain|collection/i],
    ["objects", /./],
  ],
  3: [
    ["components", /terminal|listing files/i],
    ["effects", /useeffect|side effect|lifecycle|fetch|dependency|interval|timer|cleanup|abort|custom hook|prefix|unmount/i],
    ["state", /controlled|usestate|\bstate\b|setcount|increment|mutation|stale|lifting|props|\bevents?\b|updater|reset/i],
    ["components", /\bkeys?\b|list rendering|component|jsx|render|ternary|virtual dom|reconcil|children|composition|filter/i],
    ["facade", /semantic|attribute|alt text|alternative text|accessib/i],
    ["styles", /css|box model|box sizing|spacing|sizing|clamp|overflow|flex|styling|layout|fluid/i],
    ["facade", /./],
  ],
  4: [
    ["requests", /express middleware pipeline/i],
    ["security", /jwt|token|\bauth\b|authenticat|authoriz|middleware|security|rate limit|cors|secret|environment|bearer/i],
    ["async", /async|await|promise|event loop|callback|non-blocking|order of console/i],
    ["data", /sql|database|query|schema|relationship|nosql|\btables?\b/i],
    ["requests", /./],
  ],
  5: [
    ["monitoring", /production monitoring|crash reporting/i],
    ["security", /security rules|authoriz|gradebook|authentication/i],
    ["git", /git|commit|branch|clone|repository|push/i],
    ["secrets", /secret|private api|environment|vite_|env\b|credentials/i],
    ["pipeline", /ci\/cd|pipeline|deploy|dev server|npm/i],
    ["cloud", /./],
  ],
};

// Commands for terminal exhibits from earlier questions, when the learner's
// own command is not known.
const COMMANDS = [
  [/change into|workshop directory/i, "cd workshop"],
  [/help command/i, "help"],
  [/directory called app|make directory/i, "mkdir app"],
  [/echo/i, "echo 'Rooms ready'"],
  [/list files/i, "ls"],
  [/curl/i, "curl https://school.example.com/api/health"],
  [/clone/i, "git clone https://github.com/example/school-app"],
  [/dev server|npm/i, "npm run dev"],
];

export function stationFor(englishStep) {
  const chapter = chapterKey(englishStep?.group);
  if (englishStep?.isConversationReview) return "yourapp";
  const rules = RULES[chapter];
  if (!rules) return null;
  const text = `${englishStep?.title || ""} ${stripInlineCode(englishStep?.question?.questionText)}`;
  const hit = rules.find(([, pattern]) => pattern.test(text));
  return hit ? hit[0] : ROOMS.find((room) => room.chapter === chapter)?.stations[0] || null;
}

/* ------------------------------------------------------------ exhibits */

const clip = (text, max = 64) => {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  return value.length > max ? value.slice(0, max - 1) + "…" : value;
};

const codeLines = (text, max = 6) =>
  String(text ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => line.trim())
    .slice(0, max)
    .map((line) => (line.length > 44 ? line.slice(0, 43) + "…" : line));

function filledTemplate(question, values) {
  const answer = values || question?.answer || {};
  return String(question?.template || "").replace(/\{\{([^}]+)\}\}/g, (_, key) => answer[key] ?? "___");
}

// What the answer turns into. `answer` is the learner's answer when there is
// one (the install animation), else the authored answer (exhibits from
// earlier questions).
export function exhibitFor(step, answer) {
  const type = getQuestionType(step);
  const q = step?.question || {};
  const given = answer ?? q.answer;
  switch (type) {
    case "multipleChoice":
      return { form: "block", lines: codeLines(stripInlineCode(given), 4).length ? codeLines(stripInlineCode(given), 4) : [clip(step?.title)] };
    case "codeCompletion":
    case "bestImplementation":
    case "codeTracing":
    case "shortAnswer":
      return { form: "block", lines: codeLines(given, 4).length ? codeLines(given, 4) : [clip(step?.title)] };
    case "multipleAnswer": {
      const list = Array.isArray(given) ? given : Array.isArray(q.answer) ? q.answer : [];
      return { form: "crates", items: list.slice(0, 5).map((item) => clip(stripInlineCode(item), 28)) };
    }
    case "matchPairs": {
      const map = given && typeof given === "object" && !Array.isArray(given) ? given : q.answer || {};
      const pairs = (q.pairs || []).map((pair) => ({
        left: clip(stripInlineCode(pair.left), 22),
        right: clip(stripInlineCode(map[pair.left] ?? pair.right), 30),
      }));
      return { form: "wires", pairs: pairs.slice(0, 5) };
    }
    case "selectOrder": {
      const list = Array.isArray(given) ? given : q.answer || [];
      return { form: "chain", items: list.slice(0, 6).map((item) => clip(stripInlineCode(item), 30)) };
    }
    case "parsons": {
      const list = Array.isArray(given) ? given : q.answer || q.lines || [];
      return { form: "bricks", items: list.slice(0, 7).map((line) => (line.length > 34 ? line.slice(0, 33) + "…" : line)) };
    }
    case "relevantLine": {
      const lines = String(q.code || "").split("\n");
      const tagged = (Array.isArray(given) ? given : [given]).filter((n) => Number.isInteger(n));
      return { form: "plank", lines: tagged.slice(0, 2).map((n) => `${n}  ${lines[n - 1]?.trim() || ""}`) };
    }
    case "fillCodeBlanks":
      return { form: "plate", lines: codeLines(filledTemplate(q, typeof given === "object" ? given : null), 5) };
    case "openResponse":
      return { form: "plaque", lines: [clip(typeof answer === "string" && answer.trim() ? answer : stripInlineCode(q.questionText), 90)] };
    case "codeWriting":
    case "fixBug":
    case "refactoring": {
      const code = typeof answer === "string" && answer.trim() ? answer : q.answer || q.solution || q.starterCode || "";
      return { form: "panel", lines: codeLines(code, 6).length ? codeLines(code, 6) : [clip(step?.title)] };
    }
    case "terminal": {
      const known = COMMANDS.find(([pattern]) => pattern.test(stripInlineCode(q.questionText)))?.[1];
      const command = typeof answer === "string" && answer.trim() ? answer : q.answer || known || step?.title;
      return { form: "command", lines: [`$ ${clip(command, 40)}`] };
    }
    case "conversationReview":
      return { form: "milestone", lines: [clip(step?.title)] };
    default:
      return { form: "block", lines: [clip(step?.title)] };
  }
}

/* --------------------------------------------------------------- plan */

// Every question gets a room, a station and a slot in that station.
export function buildPlan(localSteps = [], englishSteps = localSteps) {
  const jobs = [];
  const counts = {};
  const rooms = ROOMS.map((room) => ({ ...room, stationSlots: Object.fromEntries(room.stations.map((id) => [id, 0])) }));
  localSteps.forEach((step, index) => {
    const english = englishSteps[index] || step;
    const chapter = chapterKey(english?.group ?? step?.group);
    const roomIndex = Math.max(0, rooms.findIndex((room) => room.chapter === chapter));
    jobs.push({ index, chapter, room: roomIndex, type: getQuestionType(step) });
  });
  const byRoom = rooms.map(() => []);
  jobs.forEach((job) => byRoom[job.room].push(job.index));
  jobs.forEach((job) => {
    const list = byRoom[job.room];
    job.position = list.indexOf(job.index);
    job.total = list.length;
    job.isFirst = job.position === 0;
    job.isLast = job.position === list.length - 1;
    const lesson = directionFor(job)?.lesson;
    job.station = lesson?.station ?? stationFor(englishSteps[job.index] || localSteps[job.index]);
    const key = `${job.room}:${job.station}`;
    job.slot = job.station ? (counts[key] = (counts[key] ?? -1) + 1) : 0;
    if (job.station) rooms[job.room].stationSlots[job.station] = job.slot + 1;
  });
  return { jobs, rooms };
}
