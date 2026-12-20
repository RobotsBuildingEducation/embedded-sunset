export function experiments(key, es) {
  const t = (en, spanish) => (es ? spanish : en);
  const examples = {
    variables: [
      t("Charge the battery", "Carga la batería"),
      ["5 + 1", "5 + 1 → 6\n5 + 1 → 6"],
      ["power += 1", "power = 5\npower += 1 → 6\npower += 1 → 7"],
      t("How does Pip remember the charge?", "¿Cómo recuerda Pip la carga?"),
    ],
    index: [
      t("Read the manifest", "Lee el manifiesto"),
      ["for", "0 → A\n1 → B\n2 → A"],
      ["for…of", "A → B → A"],
      t(
        "How would you replace only the last A?",
        "¿Cómo cambiarías solo la última A?",
      ),
    ],
    mutation: [
      t("Two pilots, one map", "Dos pilotos, un mapa"),
      ["B = A", "B.x = 5\nA.x → 5   B.x → 5"],
      ["B = {...A}", "B.x = 5\nA.x → 0   B.x → 5"],
      t("Why did the other pilot move?", "¿Por qué se movió el otro piloto?"),
    ],
    reconcile: [
      t("Update the cockpit", "Actualiza la cabina"),
      [
        t("Change speed", "Cambiar velocidad"),
        "speed  23 → 24\nDOM Δ  <span>24</span>",
      ],
      [t("Same speed", "Misma velocidad"), "speed  23 → 23\nDOM Δ  ∅"],
      t(
        "What does React compare before it writes to the DOM?",
        "¿Qué compara React antes de escribir en el DOM?",
      ),
    ],
    props: [
      t("Control the display", "Controla la pantalla"),
      [
        t("Parent sets name", "El padre cambia el nombre"),
        "Parent → props.name → Child\nPip → Nova",
      ],
      [
        t("Child sends click", "El hijo envía un clic"),
        "Child → onClick() → Parent\nsetCount(2) → props.count",
      ],
      t(
        "Where does state live? What crosses the boundary?",
        "¿Dónde vive el estado? ¿Qué se transmite?",
      ),
    ],
    effect: [
      t("Test a clock", "Prueba un reloj"),
      ["render × 3", "setInterval() × 3\ntick · tick · tick"],
      [
        "useEffect + []",
        "mount → timer 1\nrender → timer 1\nunmount → clearInterval()",
      ],
      t(
        "What should start and stop the timer?",
        "¿Qué debe iniciar y detener el temporizador?",
      ),
    ],
    schema: [
      t("Catalog the fleet", "Catalogar la flota"),
      ["SQL", "ships(id, name)\n+ wings → ALTER TABLE"],
      ["Firestore", "{name: 'Pip'}\n{name: 'Nova', wings: 4}"],
      t(
        "Which design would you choose when fields vary?",
        "¿Cuál elegirías si los campos varían?",
      ),
    ],
    private: [
      t("Inspect the delivery", "Inspecciona el envío"),
      [
        t("Client bundle", "Código cliente"),
        "app.js → TOKEN = 'DEMO'\nDevTools → 'DEMO'",
      ],
      [
        t("Server only", "Solo servidor"),
        "GET /api → {ok: true}\nDevTools → {ok: true}",
      ],
      t(
        "Who can inspect the code shipped to a browser?",
        "¿Quién puede inspeccionar el código del navegador?",
      ),
    ],
  };
  const [name, a, b, hint] = examples[key];
  return { name, tests: [a, b], hint };
}
