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

export const CREW = {
  sprout: { name: "Sprout", role: { en: "Your robot", es: "Tu robot" } },
  hoist: { name: "Hoist", role: { en: "Frame crew · logic", es: "Estructura · lógica" } },
  stencil: { name: "Stencil", role: { en: "Room printer · objects", es: "Impresora de aulas · objetos" } },
  pixel: { name: "Pixel", role: { en: "Painter · HTML, CSS, React", es: "Pintor · HTML, CSS, React" } },
  relay: { name: "Relay", role: { en: "Messenger · servers and security", es: "Mensajero · servidores y seguridad" } },
  volt: { name: "Volt", role: { en: "Power · cloud and shipping", es: "Energía · nube y lanzamiento" } },
};

export const WINGS = {
  introduction: {
    crew: "sprout",
    numeral: "",
    name: { en: "The Empty Lot", es: "El terreno vacío" },
    subject: { en: "Where it all starts", es: "Donde todo empieza" },
  },
  tutorial: {
    crew: "sprout",
    numeral: "0",
    name: { en: "The Workshop", es: "El Taller" },
    subject: { en: "Learn your tools", es: "Aprende tus herramientas" },
  },
  1: {
    crew: "hoist",
    numeral: "1",
    name: { en: "The Frame", es: "La Estructura" },
    subject: { en: "Values, functions, logic and loops", es: "Valores, funciones, lógica y bucles" },
  },
  2: {
    crew: "stencil",
    numeral: "2",
    name: { en: "The Classrooms", es: "Las Aulas" },
    subject: { en: "Objects and classes", es: "Objetos y clases" },
  },
  3: {
    crew: "pixel",
    numeral: "3",
    name: { en: "The Face", es: "La Fachada" },
    subject: { en: "HTML, CSS and React", es: "HTML, CSS y React" },
  },
  4: {
    crew: "relay",
    numeral: "4",
    name: { en: "The Office and the Gate", es: "La Oficina y la Puerta" },
    subject: { en: "Servers, data and security", es: "Servidores, datos y seguridad" },
  },
  5: {
    crew: "volt",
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

// Three sketched panels open every wing.
export const STORYBOARDS = {
  tutorial: [
    { en: "Every builder starts in a workshop.", es: "Todo constructor empieza en un taller." },
    {
      en: "Paver lays the floor. Helo lifts the walls. You’ll give them their instructions.",
      es: "Paver pone el piso. Helo levanta las paredes. Tú les darás las instrucciones.",
    },
    { en: "First up: our own workshop.", es: "Primero: nuestro propio taller." },
  ],
  1: [
    { en: "Meet Hoist. Hoist lifts beams and thinks in if/else.", es: "Te presento a Hoist. Levanta vigas y piensa en if/else." },
    {
      en: "Values, functions, conditions and loops are the frame every program stands on.",
      es: "Valores, funciones, condiciones y bucles son la estructura sobre la que se sostiene todo programa.",
    },
    { en: "No frame, no school. Let's raise it.", es: "Sin estructura no hay escuela. Levantémosla." },
  ],
  2: [
    { en: "Meet Stencil. It prints whole rooms from one blueprint.", es: "Te presento a Stencil. Imprime aulas enteras con un solo plano." },
    {
      en: "A class is the blueprint. Each object is a room made from it.",
      es: "Una clase es el plano. Cada objeto es un aula hecha con él.",
    },
    { en: "Eight rooms to fill. Let's print them.", es: "Ocho aulas por llenar. Vamos a imprimirlas." },
  ],
  3: [
    { en: "Meet Pixel. Pixel paints, hangs windows and re-renders anything that changes.", es: "Te presento a Pixel. Pinta, pone ventanas y vuelve a renderizar todo lo que cambia." },
    {
      en: "Students need a page to find their classes. Build it with HTML, style it with CSS and make it interactive with React.",
      es: "Los estudiantes necesitan una página para buscar clases. Créala con HTML, dale estilo con CSS y hazla interactiva con React.",
    },
    { en: "Let’s try it in the classroom.", es: "Vamos a probarla en el aula." },
  ],
  4: [
    { en: "Meet Relay. Relay carries every message and checks every badge.", es: "Te presento a Relay. Lleva cada mensaje y revisa cada credencial." },
    {
      en: "Requests come in, answers go out, data is kept safe, and only the right badges get through the gate.",
      es: "Entran peticiones, salen respuestas, los datos se guardan seguros y solo las credenciales correctas cruzan la puerta.",
    },
    { en: "Let’s check who can see the school records.", es: "Veamos quién puede consultar los expedientes." },
  ],
  5: [
    { en: "Meet Volt. Volt plugs the school into the cloud.", es: "Te presento a Volt. Conecta la escuela a la nube." },
    {
      en: "Protect student records, publish the school app and keep watch for slow pages and crashes.",
      es: "Protege los expedientes, publica la app escolar y vigila si hay páginas lentas o fallos.",
    },
    { en: "Opening day is close. Let's finish.", es: "El día de apertura está cerca. Terminemos." },
  ],
};

// What each crew member says when you arrive at a job.
const BRIEFS = {
  sprout: {
    en: [
      "Our workshop needs {part}. This tool comes first.",
      "Next for the workshop: {part}. Let's learn this tool.",
      "Every tool you learn here gets used on the big school. {Part} is next.",
      "Up next: {part}. I'll hold the plans.",
      "You're getting good at this. {Part} is waiting.",
    ],
    es: [
      "Nuestro taller necesita {part}. Primero, esta herramienta.",
      "Lo siguiente del taller: {part}. Aprendamos esta herramienta.",
      "Cada herramienta que aprendas aquí servirá en la escuela grande. Sigue {part}.",
      "Ahora sigue: {part}. Yo sostengo los planos.",
      "Cada vez lo haces mejor. Nos espera {part}.",
    ],
  },
  hoist: {
    en: [
      "Steady. {Part} rests on logic like this.",
      "I'll lift {part} as soon as your code holds.",
      "A frame is only as strong as its weakest beam. Let's check this one: {part}.",
      "{Part} next. Measure twice, code once.",
      "Get this right and {part} swings into place.",
    ],
    es: [
      "Firme. {Part} se apoya en lógica como esta.",
      "Levantaré {part} en cuanto tu código aguante.",
      "Una estructura es tan fuerte como su viga más débil. Revisemos esta: {part}.",
      "Sigue {part}. Mide dos veces, programa una.",
      "Si esto sale bien, {part} queda en su lugar.",
    ],
  },
  stencil: {
    en: [
      "One blueprint, many rooms. {Part} comes from this one.",
      "I print exactly what the class describes. Describe {part} well.",
      "{Part}: an object with a purpose. Let's shape it.",
      "Stamp it right and {part} appears.",
      "Same template, new instance: {part}.",
    ],
    es: [
      "Un plano, muchas aulas. {Part} sale de este.",
      "Imprimo exactamente lo que describe la clase. Describe bien {part}.",
      "{Part}: un objeto con una tarea. Démosle forma.",
      "Si lo estampamos bien, aparece {part}.",
      "Misma plantilla, nueva instancia: {part}.",
    ],
  },
  pixel: {
    en: [
      "Structure first, style second. Today: {part}.",
      "{Part} needs the right markup before I paint it.",
      "When state changes, I re-render. {Part} is next.",
      "Let's make {part} look good and work for everyone.",
      "Pixel-perfect {part}, coming up.",
    ],
    es: [
      "Primero la estructura, luego el estilo. Hoy: {part}.",
      "{Part} necesita el marcado correcto antes de que la pinte.",
      "Cuando cambia el estado, vuelvo a renderizar. Sigue {part}.",
      "Hagamos que {part} se vea bien y funcione para todos.",
      "{Part}, perfecto al píxel, en camino.",
    ],
  },
  relay: {
    en: [
      "Message for you: {part} needs wiring.",
      "Requests in, responses out. {Part} handles them.",
      "Nobody gets through the gate without the right badge. {Part} first.",
      "I deliver once your code says where. {Part} is next.",
      "Keep it safe and keep it moving: {part}.",
    ],
    es: [
      "Mensaje para ti: hay que conectar {part}.",
      "Entran peticiones, salen respuestas. De eso se encarga {part}.",
      "Nadie cruza la puerta sin la credencial correcta. Primero, {part}.",
      "Entrego en cuanto tu código dice adónde. Sigue {part}.",
      "Seguro y en movimiento: {part}.",
    ],
  },
  volt: {
    en: [
      "Almost opening day. {Part} needs power.",
      "Commit it, push it, ship it: {part}.",
      "Plug {part} into the cloud and we're live.",
      "Every step saved, every step shipped. {Part} is next.",
      "The bell's almost ready. Help me with {part}.",
    ],
    es: [
      "Ya casi es el día de apertura. {Part} necesita energía.",
      "Commit, push y a producción: {part}.",
      "Conecta {part} a la nube y estamos en vivo.",
      "Cada paso guardado, cada paso publicado. Sigue {part}.",
      "La campana está casi lista. Ayúdame con {part}.",
    ],
  },
};

const SUCCESS = {
  sprout: {
    en: ["It fits! {Part} is in.", "Look at that: {part}, built by you.", "Yes! The workshop grows."],
    es: ["¡Encaja! {Part} ya está.", "Mira eso: {part}, construido por ti.", "¡Sí! El taller crece."],
  },
  hoist: {
    en: ["Locked in. {Part} holds.", "Solid. On to the next beam.", "That frame isn't going anywhere."],
    es: ["Asegurado. {Part} aguanta.", "Firme. A la siguiente viga.", "Esa estructura no se mueve."],
  },
  stencil: {
    en: ["Printed! {Part} is ready.", "Another perfect instance.", "Class dismissed. Kidding, it's built."],
    es: ["¡Impreso! {Part} está listo.", "Otra instancia perfecta.", "Se acabó la clase. Es broma: ya está construido."],
  },
  pixel: {
    en: ["Re-rendered! {Part} looks great.", "Clean markup, clean paint.", "Now that's a face."],
    es: ["¡Renderizado! {Part} se ve genial.", "Marcado limpio, pintura limpia.", "Eso sí es una fachada."],
  },
  relay: {
    en: ["Delivered. {Part} is online.", "Status 200. All good.", "Badge accepted."],
    es: ["Entregado. {Part} está en línea.", "Estado 200. Todo bien.", "Credencial aceptada."],
  },
  volt: {
    en: ["Power's on for {part}.", "Shipped!", "Green checks all the way down."],
    es: ["Hay energía para {part}.", "¡Publicado!", "Todo en verde."],
  },
};

const MISS = {
  sprout: {
    en: ["Hmm, it doesn't fit yet. Let's look again.", "Close! Check the part that's marked.", "My flower drooped a little. Try again?"],
    es: ["Mmm, todavía no encaja. Miremos otra vez.", "¡Casi! Revisa la parte marcada.", "Mi flor se marchitó un poco. ¿Lo intentas otra vez?"],
  },
  hoist: {
    en: ["That one wobbles. Let's measure again.", "Not load-bearing yet. Look again."],
    es: ["Esa se tambalea. Midamos otra vez.", "Todavía no aguanta peso. Míralo otra vez."],
  },
  stencil: {
    en: ["The print came out smudged. One more try.", "That instance doesn't match the class."],
    es: ["La impresión salió borrosa. Un intento más.", "Esa instancia no coincide con la clase."],
  },
  pixel: {
    en: ["That renders funny. Let's fix it.", "Something's off in the markup."],
    es: ["Eso se renderiza raro. Arreglémoslo.", "Algo falla en el marcado."],
  },
  relay: {
    en: ["Returned to sender. Try again.", "Status 400. Let's check the request."],
    es: ["Devuelto al remitente. Inténtalo otra vez.", "Estado 400. Revisemos la petición."],
  },
  volt: {
    en: ["Build failed. Read the log and retry.", "Not quite. The pipeline caught it."],
    es: ["Falló la compilación. Lee el registro y reintenta.", "Casi. El pipeline lo detectó."],
  },
};

const TESTING = {
  en: ["Testing the fit…", "Running it…", "Checking…"],
  es: ["Probando cómo encaja…", "Ejecutando…", "Comprobando…"],
};

// `position` is the job's place in its wing: the first brief opens the
// wing, and the encouraging last line only comes once a few jobs are done.
export function crewLine(kind, crew, language, seed, vars, position = 3) {
  const l = lang(language);
  if (kind === "testing") return pick(TESTING[l], seed);
  const table = { brief: BRIEFS, success: SUCCESS, miss: MISS }[kind] || BRIEFS;
  let lines = (table[crew] || table.sprout)[l];
  if (kind === "brief") lines = position === 0 ? lines.slice(0, 1) : position < 3 ? lines.slice(1, -1) : lines.slice(1);
  return fill(pick(lines, seed), vars);
}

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
    map: "Site map",
    classic: "Classic view",
    back: "✦ Back to the school",
    close: "Close",
    practice: "Practice with the cloud",
    inspect: "Needs another look",
    repaired: "Repaired!",
    none: "Nothing to inspect. Every part went in on the first try.",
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
    built: "Built",
    upcoming: "Coming up",
    current: "Current question",
    locked: "Finish the tutorial first",
    go: "Go to this question",
    installing: "Installing",
    screen: "Sprout's screen",
    youAreHere: "You are here",
    parts: "parts built",
    schoolOpen: "The school is open!",
  },
  es: {
    job: "Pregunta",
    of: "de",
    tapToStart: "Toca para empezar",
    startJob: "Empezar",
    map: "Mapa de la obra",
    classic: "Vista clásica",
    back: "✦ Volver a la escuela",
    close: "Cerrar",
    practice: "Practicar con la nube",
    inspect: "Merece otra mirada",
    repaired: "¡Reparado!",
    none: "Nada que revisar. Cada pieza entró al primer intento.",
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
    built: "Construido",
    upcoming: "Próximamente",
    current: "Pregunta actual",
    locked: "Primero termina el tutorial",
    go: "Ir a esta pregunta",
    installing: "Instalando",
    screen: "Pantalla de Sprout",
    youAreHere: "Estás aquí",
    parts: "piezas construidas",
    schoolOpen: "¡La escuela está abierta!",
  },
};
