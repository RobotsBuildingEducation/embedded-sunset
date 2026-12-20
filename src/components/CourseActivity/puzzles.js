// Each row is one replaceable part in source order. The first entry restores
// the original program. Shuffle the rack, never the reference or the source.
function parts(es) {
  return {
    age: [
      ["let", "return", "new"],
      ["age", "years", "ageCount"],
      ["25", "'25'", "52"],
    ],
    score: [["let", "const", "return"]],
    repeat: [
      ["let i = 1", "let i = 0", "let i = 3"],
      ["i <= 3", "i < 3", "i > 3"],
      ["i++", "i--", "i += 2"],
    ],
    arrow: [
      ["(a, b)", "(a)", "()"],
      ["=>", "->", "=="],
      ["a + b", "a - b", "a * b"],
    ],
    sumLoop: [
      ["let total = 0", "const total = 0", "let total = 1"],
      ["of", "in", "to"],
      ["+=", "=", "-="],
      ["return total", "return 0", "console.log(total)"],
    ],
    greeting: [
      [es ? "${nombre}" : "${name}", "{name}", "$name"],
      [es ? "${rol}" : "${role}", "{role}", "$role"],
    ],
    factory: [
      ["return", "yield", "throw"],
      ["isActive: true", "isActive: false", "active = true"],
    ],
    extract: [
      [
        es ? "{ titulo, precio }" : "{ title, price }",
        es ? "[titulo, precio]" : "[title, price]",
        "{ id }",
      ],
    ],
    instance: [
      [es ? "this.nombre" : "this.name", es ? "nombre" : "name", "this.id"],
      [es ? "this.correo" : "this.email", es ? "correo" : "email", "this.id"],
    ],
    alt: [
      ["alt", "title", "class"],
      [es ? "Perfil del usuario" : "User profile", "image.jpg", "..."],
    ],
    search: [
      ["value", "defaultValue", "key"],
      ["onChange", "onLoad", "onSubmit"],
      ["e.target.value", "e.target", "query"],
    ],
    controlled: [
      ["useState", "useEffect", "useRef"],
      ["value", "id", "defaultValue"],
      ["onChange", "onLoad", "onReset"],
    ],
    field: [
      [
        es ? "...formulario" : "...formData",
        es ? "formulario" : "formData",
        "...null",
      ],
      [es ? "[campo]" : "[fieldName]", es ? "campo" : "fieldName", "key"],
    ],
    increment: [["setCount(c => c + 1)", "count++", "setCount(c => c)"]],
    lift: [
      ["useState", "useRef", "useEffect"],
      [
        es ? "setConsulta={setConsulta}" : "setQuery={setQuery}",
        "readOnly",
        "disabled",
      ],
      [es ? "consulta={consulta}" : "query={query}", "key={0}", "hidden"],
      ["e.target.value", "e.target", "e.type"],
    ],
    hook: [
      ["useFetch", "fetchData", "getData"],
      ["useEffect", "useState", "useRef"],
      ["[url]", "[]", "[data]"],
      ["return data", "return null", "return url"],
    ],
    abort: [
      ["new AbortController()", "new Promise()", "null"],
      ["controller.signal", "controller.abort()", "true"],
      [
        "return () => controller.abort()",
        "controller.abort()",
        "return () => controller",
      ],
    ],
    names: [
      ["filter", "find", "every"],
      ["u.isActive", "!u.isActive", "true"],
      ["map", "filter", "some"],
    ],
    health: [
      ["app.get", "app.post", "app.delete"],
      ["200", "500", "404"],
      ["json", "end", "redirect"],
    ],
    resolve: [["await", "void", "typeof"]],
    async: [
      ["async", "static", "export"],
      ["await", "typeof", "void"],
      [es ? "return usuario" : "return user", "return id", "return null"],
    ],
    missing: [["404", "200", "500"]],
    config: [
      ["process.env.DB_HOST", "process.DB_HOST", "DB_HOST"],
      ["Number", "Boolean", "String"],
      ["5432", "0", "null"],
    ],
    project: [
      ["projectId", "project", "authDomain"],
      [
        "import.meta.env.VITE_FIREBASE_PROJECT_ID",
        "import.meta.env.VITE_FIREBASE_API_KEY",
        "null",
      ],
    ],
    modular: [
      ["signInWithPopup", "signOut", "initializeApp"],
      ["auth, provider", "provider, auth", "provider"],
    ],
    service: [
      ["export const", "const", "return"],
      ["addDoc", "getDocs", "deleteDoc"],
      ["collection", "doc", "query"],
    ],
  };
}
const extras = {
  constant: [["return", "function"]],
  guard: [
    [">=", "<"],
    ["1", "-1"],
  ],
  spread: [
    ["original", "[original]"],
    ['"light"', "false"],
  ],
  email: [
    ["text", "password"],
    ["Password", "***"],
  ],
  article: [
    ["div", "p"],
    ["span", "label"],
  ],
  filter: [
    ["map", "find"],
    ["toUpperCase", "trim"],
  ],
  once: [["[data]", "null"]],
  body: [
    ["params", "headers"],
    ["404", "500"],
  ],
  secret: [["JWT_SECRET", "'my-secret'"]],
};
const commands = {
  enter: [
    ["cd", "pwd", "ls"],
    ["new_folder", "..", "/"],
  ],
  help: [["help", "exit", "pwd", "history"]],
  mkdir: [
    ["mkdir", "cd", "touch"],
    ["app", "apps", "app.js"],
  ],
  echo: [
    ["echo", "cat", "cd"],
    ["'Data ready'", "'Data'", "'ready'"],
  ],
  ls: [["ls", "pwd", "clear", "mkdir"]],
  curl: [
    ["curl", "ping", "echo"],
    ["https://api.example.com/health", "/api", "localhost"],
  ],
  clone: [
    ["git", "npm", "cd"],
    ["clone", "push", "init"],
    ["https://github.com/example/web-app.git", "main", "HEAD"],
  ],
  dev: [
    ["npm", "git", "node"],
    ["run", "install", "build"],
    ["dev", "test", "lint"],
  ],
};
export const terminalOutput = {
  enter: "~/new_folder $",
  help: "cd · echo · help · pwd · …",
  mkdir: "~/app/",
  echo: "Data ready",
  ls: "app/   index.js   README.md",
  curl: "HTTP 200 OK",
  clone: "web-app/   ✓",
  dev: "http://localhost:5173/",
};

export function puzzle(step, es) {
  const q = step.question,
    key = step.gameKey;
  if (step.isTerminal) {
    const slots = commands[key];
    return { slots, segments: slots.map((_, i) => (i ? " " : "")).concat("") };
  }
  if (step.isFillCodeBlanks) {
    const keys = [
      ...new Set(
        Array.from(q.template.matchAll(/\{\{([^}]+)\}\}/g), (m) => m[1]),
      ),
    ];
    const slots = keys.map((k, i) => [q.answer[k], ...extras[key][i]]);
    return {
      slots,
      keys,
      segments: q.template.split(/\{\{[^}]+\}\}/),
      order: Array.from(q.template.matchAll(/\{\{([^}]+)\}\}/g), (m) =>
        keys.indexOf(m[1]),
      ),
    };
  }
  let src =
    key === "repeat"
      ? "for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}"
      : q.answer;
  const slots = parts(es)[key];
  const segments = slots.map(([part]) => {
    const at = src.indexOf(part);
    if (at < 0) throw Error("Missing game part in " + key + ": " + part);
    const prefix = src.slice(0, at);
    src = src.slice(at + part.length);
    return prefix;
  });
  return { slots, segments: [...segments, src] };
}

export function assemble(model, selections) {
  if (model.keys)
    return Object.fromEntries(model.keys.map((key, i) => [key, selections[i]]));
  return model.segments.map((part, i) => part + (selections[i] ?? "")).join("");
}
