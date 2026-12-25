// Everything the robots say. The course is the story of a robot crew
// building a school, one block of code at a time.
import { hashSeed } from "./sketch.js";

export const lang = (language) => (String(language || "").toLowerCase().startsWith("es") ? "es" : "en");

export const pick = (list, seed) => (Array.isArray(list) && list.length ? list[hashSeed(seed) % list.length] : "");

const cap = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "");

export const fill = (text, vars = {}) =>
  String(text || "").replace(/\{(\w+)\}/g, (_, key) => {
    const lower = key.toLowerCase();
    const value = vars[lower] ?? "";
    return key === lower ? value : cap(value);
  });

export const WINGS = {
  introduction: {
    numeral: "",
    name: { en: "The Empty Lot", es: "El terreno vacío" },
    subject: { en: "Where it all starts", es: "Donde todo empieza" },
  },
  tutorial: {
    numeral: "0",
    name: { en: "The Tutorial Workshop", es: "El Taller Tutorial" },
    subject: { en: "Learn your tools", es: "Aprende tus herramientas" },
  },
  1: {
    numeral: "1",
    name: { en: "The Frame", es: "La Estructura" },
    subject: { en: "Values, functions, logic and loops", es: "Valores, funciones, lógica y bucles" },
  },
  2: {
    numeral: "2",
    name: { en: "The Classrooms", es: "Las Aulas" },
    subject: { en: "Objects and classes", es: "Objetos y clases" },
  },
  3: {
    numeral: "3",
    name: { en: "The Face", es: "La Fachada" },
    subject: { en: "HTML, CSS and React", es: "HTML, CSS y React" },
  },
  4: {
    numeral: "4",
    name: { en: "The Office and the Gate", es: "La Oficina y la Puerta" },
    subject: { en: "Servers, data and security", es: "Servidores, datos y seguridad" },
  },
  5: {
    numeral: "5",
    name: { en: "Opening Day", es: "Día de Apertura" },
    subject: { en: "Firebase, Git and shipping", es: "Firebase, Git y lanzamiento" },
  },
};

// The first page of the course: the drawing comes alive.
export const PROLOGUE = [
  {
    scene: "lot",
    en: "This is an empty lot. Nothing here yet.",
    es: "Esto es un terreno vacío. Todavía no hay nada.",
  },
  {
    scene: "sprout",
    en: "I’m Sprout. See this patch of dirt? We’re going to build a school here, and you get to program the crew.",
    es: "Soy Sprout. ¿Ves este terreno? Aquí vamos a construir una escuela y tú vas a programar al equipo.",
  },
  {
    scene: "dream",
    en: "Let’s mark the ground. The workshop goes on the left, eight classrooms across the courtyard, and the office on the right.",
    es: "Marquemos el terreno. El taller va a la izquierda, ocho aulas al fondo del patio y la oficina a la derecha.",
  },
  {
    scene: "cloud",
    en: "Here comes Paver, ready to lay the workshop floor. When you need a hint, I’ll pin a note to the whiteboard.",
    es: "Ahí viene Paver para poner el piso del taller. Cuando necesites una pista, pegaré una nota en la pizarra.",
  },
  {
    scene: "you",
    en: "Paver needs a tile count. Let’s check the plans together and send over your first instruction.",
    es: "Paver necesita saber cuántas baldosas poner. Revisemos los planos y enviemos tu primera instrucción.",
  },
];

// Sprout opens every chapter with where the school stands and what is next.
export const OPENERS = {
  tutorial: {
    en: "Every crew needs a workshop, so we’ll build ours first. You’ll try out each tool while the walls go up.",
    es: "Todo equipo necesita un taller, así que primero construiremos el nuestro. Probarás cada herramienta mientras suben las paredes.",
  },
  1: {
    en: "The workshop is up, so now we start on the school. The frame comes first. It will only stand if every measurement and every decision in your code is right.",
    es: "El taller está listo, así que empezamos con la escuela. Primero va la estructura. Solo aguantará si cada medida y cada decisión de tu código es correcta.",
  },
  2: {
    en: "The frame is up. Next we need eight classrooms, and instead of planning each one from scratch, we’ll write one class and build every room from it.",
    es: "La estructura está lista. Ahora necesitamos ocho aulas, y en vez de planear cada una desde cero, escribiremos una sola clase para construirlas todas.",
  },
  3: {
    en: "The rooms are in, so now we can build the front of the school along with the website families will use to browse classes and sign up.",
    es: "Las aulas están listas, así que ahora construiremos la fachada de la escuela y el sitio web donde las familias verán las clases y podrán inscribirse.",
  },
  4: {
    en: "Families can see the school now, so they’ll want to sign up. We need an office that answers requests, keeps records safe and only opens the gate for the right badge.",
    es: "Las familias ya pueden ver la escuela y querrán inscribirse. Necesitamos una oficina que responda peticiones, cuide los registros y solo abra la puerta con la credencial correcta.",
  },
  5: {
    en: "The first class is signed up and opening day is close. We’ll put the app online, hang the bell and finish the yard. Then we open the doors.",
    es: "La primera clase ya está inscrita y se acerca el día de apertura. Pondremos la app en línea, colgaremos la campana y terminaremos el patio. Después, abrimos las puertas.",
  },
};

// Three key material highlights open every chapter overview.
export const STORYBOARDS = {
  tutorial: [
    {
      title: { en: "Reading & tracing code", es: "Leer y seguir código" },
      en: "Try multiple-choice, matching pairs, ordering steps, and predicting what a snippet outputs before it runs.",
      es: "Prueba preguntas de opción múltiple, emparejar pares, ordenar pasos y predecir qué imprime un fragmento de código.",
    },
    {
      title: { en: "Writing & fixing code", es: "Escribir y corregir código" },
      en: "Practice filling in blanks, arranging code lines in order, fixing bugs, refactoring, and running terminal commands.",
      es: "Practica completar espacios, ordenar líneas de código, corregir errores, refactorizar y ejecutar comandos en la terminal.",
    },
    {
      title: { en: "Open responses & projects", es: "Respuestas abiertas y proyectos" },
      en: "Get used to explaining concepts in your own words and completing the end-of-chapter app-building prompts.",
      es: "Acostúmbrate a explicar conceptos con tus palabras y a completar los ejercicios de creación de apps al cierre de cada capítulo.",
    },
  ],
  1: [
    {
      title: { en: "Data types & functions", es: "Tipos de datos y funciones" },
      en: "Work with core data types, write regular and arrow functions, and separate return values from console output.",
      es: "Trabaja con tipos de datos básicos, escribe funciones regulares y de flecha, y distingue valores de retorno de la salida en consola.",
    },
    {
      title: { en: "Conditions & control flow", es: "Condiciones y control de flujo" },
      en: "Combine comparison and logical operators, truthy/falsy rules, if-else trees, and guard clauses without off-by-one bugs.",
      es: "Combina operadores lógicos y de comparación, valores truthy/falsy, árboles if-else y cláusulas de guarda evitando errores por uno.",
    },
    {
      title: { en: "Loops, arrays & strings", es: "Bucles, arreglos y texto" },
      en: "Trace for and for...of loops, stop infinite loops and accidental array mutations, and refactor strings with template literals.",
      es: "Sigue bucles for y for...of, evita ciclos infinitos y mutaciones en arreglos, y refactoriza texto usando template literals.",
    },
  ],
  2: [
    {
      title: { en: "Objects & property access", es: "Objetos y acceso a propiedades" },
      en: "Build objects with literals and factory functions, extract fields via destructuring, and read nested keys with optional chaining.",
      es: "Crea objetos con literales y funciones fábrica, extrae campos con desestructuración y lee claves anidadas con optional chaining.",
    },
    {
      title: { en: "Classes, new & inheritance", es: "Clases, new y herencia" },
      en: "Write constructors and methods, instantiate with new, extend parent classes with super, and keep method context intact.",
      es: "Escribe constructores y métodos, crea instancias con new, hereda con extends y super, y cuida el contexto de this en métodos.",
    },
    {
      title: { en: "Immutability & object arrays", es: "Inmutabilidad y arreglos de objetos" },
      en: "Copy objects with spread instead of mutating shared references, and transform or filter lists of objects safely.",
      es: "Copia objetos con spread en lugar de mutar referencias compartidas, y transforma o filtra listas de objetos de forma segura.",
    },
  ],
  3: [
    {
      title: { en: "Semantic HTML & CSS layout", es: "HTML semántico y diseño CSS" },
      en: "Use semantic markup, accessible buttons, and image alt text, then handle spacing, fluid sizing, and Flexbox layouts.",
      es: "Usa marcado semántico, botones accesibles y texto alternativo, y maneja espaciado, tamaños fluidos y diseños con Flexbox.",
    },
    {
      title: { en: "Components, props & state", es: "Componentes, props y estado" },
      en: "Build JSX components with useState, controlled inputs, conditional rendering, keyed lists, and state lifted to shared parents.",
      es: "Crea componentes JSX con useState, entradas controladas, renderizado condicional, listas con keys y estado elevado al padre común.",
    },
    {
      title: { en: "Effects, cleanup & custom hooks", es: "Efectos, limpieza y custom hooks" },
      en: "Fetch async data in useEffect with accurate dependencies, avoid stale state or render loops, clean up timers, and reuse logic in hooks.",
      es: "Carga datos en useEffect con dependencias precisas, evita estado obsoleto o ciclos de renderizado, limpia temporizadores y extrae custom hooks.",
    },
  ],
  4: [
    {
      title: { en: "HTTP routes & async/await", es: "Rutas HTTP y async/await" },
      en: "Handle REST methods, JSON request bodies, and error status codes while writing clean async/await handlers and testing with curl.",
      es: "Maneja métodos REST, cuerpos JSON y códigos de error escribiendo manejadores async/await limpios y probando rutas con curl.",
    },
    {
      title: { en: "Databases & safe queries", es: "Bases de datos y consultas seguras" },
      en: "Weigh SQL against NoSQL, model relationships between tables or documents, and write queries that guard against injection.",
      es: "Compara SQL y NoSQL, modela relaciones entre tablas o documentos, y escribe consultas protegidas contra inyección.",
    },
    {
      title: { en: "Middleware, JWT & API security", es: "Middleware, JWT y seguridad" },
      en: "Trace Express middleware order, verify JWTs with environment secrets, set allowed CORS origins, and apply rate limiting.",
      es: "Sigue el orden del middleware en Express, verifica JWT con secretos de entorno, configura orígenes CORS y aplica rate limiting.",
    },
  ],
  5: [
    {
      title: { en: "Firebase SDK & live listeners", es: "Firebase SDK y escuchas en vivo" },
      en: "Move modular Firebase v9 calls into a service layer, subscribe to auth and Firestore updates, and unsubscribe on unmount.",
      es: "Organiza llamadas modulares de Firebase v9 en una capa de servicios, suscríbete a auth y Firestore, y cancela escuchas al desmontar.",
    },
    {
      title: { en: "Security rules & secrets", es: "Reglas de seguridad y secretos" },
      en: "Keep server secrets separate from public client env vars, enforce user ownership in Firestore rules, and catch auth popup errors.",
      es: "Separa los secretos del servidor de las variables públicas del cliente, valida permisos en reglas de Firestore y captura errores de acceso.",
    },
    {
      title: { en: "Git, CI/CD & monitoring", es: "Git, CI/CD y monitoreo" },
      en: "Clone, branch, and merge cleanly in Git, run local dev servers, follow automated CI/CD deploy stages, and track latency and crashes.",
      es: "Clona, crea ramas y fusiona en Git, corre servidores locales, sigue etapas de despliegue CI/CD y monitorea latencia y fallos.",
    },
  ],
};

// What each robot says in the 2D sketch when its part is finished. The
// briefings are written job by job in jobs.js.
const DONE = {
  sprout: {
    en: ["Look what we made! Thank you for building it with us.", "You did that. The school is a little bigger now."],
    es: ["¡Mira lo que hicimos! Gracias por construirlo con nosotros.", "Eso lo hiciste tú. La escuela ya es un poco más grande."],
  },
  P: {
    en: ["Flat, level and dry. You can walk on it.", "Rolled smooth. Next stretch!"],
    es: ["Plano, nivelado y seco. Ya puedes pisarlo.", "Bien aplanado. ¡Al siguiente tramo!"],
  },
  H: {
    en: ["Down it goes, soft as a leaf.", "Load's off the hook. That one was heavy.", "There it is: {part}."],
    es: ["Ahí va, suave como una hoja.", "Carga fuera del gancho. Esa pesaba.", "Ahí está: {part}."],
  },
  W: {
    en: ["Bolted tight. Give it a shake, it won't move.", "That weld will outlast all of us.", "Done. Now to climb back down."],
    es: ["Bien atornillado. Sacúdelo, no se mueve.", "Esa soldadura durará más que todos nosotros.", "Listo. Ahora toca bajar."],
  },
  M: {
    en: ["Seated square, without a gap anywhere.", "I checked it twice. It's level.", "Solid. That's how I like it."],
    es: ["Encaja a escuadra, sin un solo hueco.", "Lo revisé dos veces. Está a nivel.", "Firme. Así me gusta."],
  },
  B: {
    en: ["Unloaded! What's next on the list?", "My bed's empty and the job's done."],
    es: ["¡Descargado! ¿Qué sigue en la lista?", "Mi caja está vacía y el trabajo, hecho."],
  },
  G: {
    en: ["It reads exactly what we expected.", "Every value checks out.", "Measured, checked, done."],
    es: ["Marca justo lo que esperábamos.", "Todos los valores cuadran.", "Medido, revisado, hecho."],
  },
  S: {
    en: ["A green line all the way across. It fits.", "I scanned it twice. No drift."],
    es: ["Línea verde de lado a lado. Encaja.", "Lo escaneé dos veces. Ni un desvío."],
  },
  I: {
    en: ["No drips! Stand back and look at it.", "Those colors were the right call.", "Still wet. Look, don't touch!"],
    es: ["¡Sin gotas! Aléjate un poco y míralo.", "Esos colores fueron buena elección.", "Aún está fresco. ¡Mira, pero no toques!"],
  },
  C: {
    en: ["Done! Did you see how fast that was?", "All clear. Off to the next one."],
    es: ["¡Hecho! ¿Viste qué rápido?", "Todo en orden. Vamos por lo siguiente."],
  },
  V: {
    en: ["Steady signal and no sparks.", "Power's good. It can stay on."],
    es: ["Señal estable y sin chispas.", "Hay buena corriente. Se puede quedar encendido."],
  },
};

export const doneLine = (role, language, seed, vars) => fill(pick((DONE[role] || DONE.sprout)[lang(language)], seed), vars);

// Each question type is a tool on the construction site.
export const TOOLS = {
  multipleChoice: { en: ["Pick the part", "Choose one block."], es: ["Elige la pieza", "Elige un bloque."] },
  codeCompletion: {
    en: ["Find the missing piece", "Pick the code that completes it."],
    es: ["Encuentra la pieza que falta", "Elige el código que lo completa."],
  },
  bestImplementation: {
    en: ["Choose the blueprint", "Pick the cleanest plan."],
    es: ["Elige el plano", "Elige el plan más limpio."],
  },
  codeTracing: {
    en: ["Run it on Sprout", "What will the screen print?"],
    es: ["Ejecútalo en Sprout", "¿Qué mostrará la pantalla?"],
  },
  multipleAnswer: {
    en: ["Select all that apply", "Pick every block that's true."],
    es: ["Elige todas las correctas", "Elige cada bloque verdadero."],
  },
  matchPairs: {
    en: ["Wire the panel", "Connect each wire to its terminal."],
    es: ["Conecta el tablero", "Conecta cada cable con su terminal."],
  },
  selectOrder: {
    en: ["Chain the blocks", "Tap the blocks in order."],
    es: ["Encadena los bloques", "Toca los bloques en orden."],
  },
  parsons: {
    en: ["Lay the bricks", "Drag the lines into working order."],
    es: ["Coloca los ladrillos", "Arrastra las líneas hasta que funcionen."],
  },
  relevantLine: {
    en: ["Inspect the code", "Tag the line with your flashlight."],
    es: ["Inspecciona el código", "Marca la línea con tu linterna."],
  },
  fillCodeBlanks: {
    en: ["Tighten the bolts", "Type into each socket."],
    es: ["Ajusta los tornillos", "Escribe en cada hueco."],
  },
  shortAnswer: { en: ["Name the tool", "A short answer."], es: ["Nombra la herramienta", "Una respuesta corta."] },
  openResponse: {
    en: ["Explain your plan", "Explain it in your own words."],
    es: ["Explica tu plan", "Explícalo con tus palabras."],
  },
  codeWriting: { en: ["Program Sprout", "Write the code."], es: ["Programa a Sprout", "Escribe el código."] },
  fixBug: { en: ["Repair it", "Find the bug and fix it."], es: ["Repáralo", "Encuentra el error y corrígelo."] },
  refactoring: {
    en: ["Rebuild it better", "Same behavior, cleaner code."],
    es: ["Reconstrúyelo mejor", "Mismo comportamiento, código más limpio."],
  },
  terminal: { en: ["Site console", "Type the command."], es: ["Consola de obra", "Escribe el comando."] },
  conversationReview: {
    en: ["Your app's room", "Build your own app with the crew."],
    es: ["La sala de tu app", "Construye tu propia app con el equipo."],
  },
  studyGuide: { en: ["The blueprint", "Read it before we build."], es: ["El plano", "Léelo antes de construir."] },
};

export function toolFor(type, language) {
  const l = lang(language);
  const [name, hint] = (TOOLS[type] || TOOLS.multipleChoice)[l];
  return { name, hint };
}

export const UI = {
  en: {
    job: "Question",
    of: "of",
    tapToStart: "Tap to start",
    startJob: "Start",
    look: "See the school",
    lookBack: "Back",
    places: { workshop: "Workshop", hall: "Main building", classrooms: "Inside the classrooms", office: "Office" },
    classic: "Classic view",
    back: "✦ Back to the school",
    repaired: "Repaired!",
    cloud: "Idea cloud",
    cloudNotes: "From the idea cloud",
    cloudThinking: "The cloud is thinking…",
    cloudReady: "The cloud has notes for you",
    cloudAsk: "Ask the cloud for a lesson",
    cloudOff: "The idea cloud is asleep. Adaptive learning is off in settings.",
    wingDone: "Wing complete!",
    startWing: "Start building",
    skip: "Skip",
    next: "Next",
    begin: "Break ground",
    installing: "Installing",
    screen: "Sprout's screen",
    schoolOpen: "The school is open!",
  },
  es: {
    job: "Pregunta",
    of: "de",
    tapToStart: "Toca para empezar",
    startJob: "Empezar",
    look: "Ver la escuela",
    lookBack: "Volver",
    places: { workshop: "Taller", hall: "Edificio principal", classrooms: "Dentro de las aulas", office: "Oficina" },
    classic: "Vista clásica",
    back: "✦ Volver a la escuela",
    repaired: "¡Reparado!",
    cloud: "Nube de ideas",
    cloudNotes: "Desde la nube de ideas",
    cloudThinking: "La nube está pensando…",
    cloudReady: "La nube tiene notas para ti",
    cloudAsk: "Pide una lección a la nube",
    cloudOff: "La nube de ideas está dormida. El aprendizaje adaptativo está apagado en ajustes.",
    wingDone: "¡Ala terminada!",
    startWing: "Empezar a construir",
    skip: "Saltar",
    next: "Siguiente",
    begin: "Empezar la obra",
    installing: "Instalando",
    screen: "Pantalla de Sprout",
    schoolOpen: "¡La escuela está abierta!",
  },
};
