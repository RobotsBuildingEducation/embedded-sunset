// Small example runs, indexed by the option in the authored, unshuffled lesson.
// Each test input has one observable result per route. No snippets are executed.
export function routeTests(key, es) {
  const t = (en, spanish) => (es ? spanish : en);
  const error = "SyntaxError";
  const none = "—";
  const tests = {
    list: [
      ["Array.isArray(items)", "true", "false", "false"],
      ["typeof items", "object", "string", "object"],
    ],
    print: [
      ["[A, B]", "A B", "A B", none],
      ["[A, B, C]", "A B C", "A B", none],
    ],
    header: [
      ["('Pip')", "Pip", t("No parameter", "Sin parámetro"), error, error],
      [".length", "1", "0", error, error],
    ],
    returned: [
      ["return 4", "4", none, none, "4"],
      ["console.log(4)", "undefined", "4", none, "4"],
    ],
    sumRoute: [
      ["[2, 5]", "7", "7", "7", "7"],
      ["[]", "0", "0", "0", "undefined"],
    ],
    construct: [
      ["new User(…)", "User { … }", "User → ∅", "JSON", "∅"],
      ["typeof student", "object", "?", "string", "?"],
    ],
    active: [
      ["✓ Ada   ✕ Bo", "[Ada]", "[Ada]", "[Ada]", "[Ada]"],
      ["✓ ''", "['']", "['']", "[]", "['']"],
    ],
    chain: [
      [
        "null → city",
        "undefined",
        t("Fallback", "Alternativa"),
        t("Fallback", "Alternativa"),
        "null",
      ],
      ["0 → city", "undefined", "0", t("Fallback", "Alternativa"), "0"],
    ],
    button: [
      ["Tab", "✓", none, none, "✓"],
      ["Space", "click", none, none, t("Scroll", "Desplazar")],
    ],
    login: [
      ["true", "Dashboard", error, "Dashboard", error],
      ["false", "LoginView", error, "LoginView", error],
    ],
    tabs: [
      ["Feed", "Feed", none, "Feed", "iframe"],
      ["Profile", "Profile", none, "Feed", "iframe"],
    ],
    render: [["props", "JSX", "Hook", "DOM", "class"]],
    event: [["click", "SyntheticEvent", "Keyboard ✕", "POST", "contextmenu"]],
    prepend: [
      ["[A] + B", "[B, A]", "[B, A]", "AB", "B"],
      ["prev === next", "false", "true", "false", "false"],
    ],
    modal: [
      ["<Pip />", "Pip", none, "TypeError", none],
      ["title", "✓", "✓", "TypeError", none],
    ],
    timer: [
      [t("Open", "Abierto"), "1 → 2", "1 → 2", "0", "1 → 2"],
      [t("After close", "Al cerrar"), "STOP", "3 → 4", "STOP", "3 → 4"],
    ],
    asyncIO: [["I/O …", "JS → callback", "I/O × N", "100% ✓", "process × N"]],
    sql: [["email", "$1 + [email]", "${email}", "+ email", "eval()"]],
    relation: [
      ["comments → users", "user_id", "user_name", "JSON", error],
      [t("Foreign key", "Clave externa"), "✓", none, none, error],
    ],
    verify: [
      [t("No token", "Sin token"), "401", "next()", "next()", "send()"],
      [
        t("Invalid signature", "Firma inválida"),
        "403",
        "next()",
        "next()",
        "send()",
      ],
    ],
    platform: [
      [
        "VPS → PaaS",
        t("Managed infra", "Infra. gestionada"),
        "root",
        "HTML",
        "↓ $",
      ],
    ],
    vite: [
      ["Vite", "VITE_*", "process", "window", "cookie"],
      ["projectId", "✓", none, "?", none],
    ],
  };
  return tests[key];
}

export const targets = {
  list: ["A real array", "Un arreglo real"],
  print: ["Print every item", "Imprime cada elemento"],
  header: ["Capture the name", "Captura el nombre"],
  returned: ["Keep the return value", "Conserva el valor de retorno"],
  sumRoute: ["One reduction", "Una reducción"],
  construct: ["Create an instance", "Crea una instancia"],
  active: ["Filter, then map", "Filtra y transforma"],
  chain: ["Safe property access", "Acceso seguro"],
  button: ["Keyboard access", "Acceso por teclado"],
  login: ["Use a ternary", "Usa un ternario"],
  tabs: ["Use React state", "Usa el estado de React"],
  render: ["Render the view", "Renderiza la vista"],
  event: ["Consistent events", "Eventos uniformes"],
  prepend: ["Keep the old list intact", "Conserva la lista anterior"],
  modal: ["Show the children", "Muestra los hijos"],
  timer: ["Stop on close", "Detén al cerrar"],
  asyncIO: ["Keep JS responsive", "Mantén JS disponible"],
  sql: ["Separate data from SQL", "Separa datos y SQL"],
  relation: ["Link the author", "Vincula al autor"],
  verify: ["Reject invalid tokens", "Rechaza tokens inválidos"],
  platform: ["Delegate infrastructure", "Delega la infraestructura"],
  vite: ["Read public config", "Lee la configuración pública"],
};
