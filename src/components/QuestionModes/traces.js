// Authored snapshots point at lines in the localized source, never evaluated JS.
// Each frame pairs a watch expression with what just changed.
export function walkthrough(key, es) {
  const rings = es ? "anillos" : "rings";
  const a = es ? "estudianteA" : "studentA";
  const b = es ? "estudianteB" : "studentB";
  const prop = es ? "puntaje" : "score";
  const click = es ? 4 : 5;
  const sequences = {
    add: [
      [1, "sections = 1", "Store the starting value.", "Guarda el valor inicial."],
      [
        2,
        "1 + 2 → 3",
        "Add two and store the result back in sections.",
        "Suma dos y guarda el resultado en sections.",
      ],
      [
        3,
        "console → 3",
        "Print the updated value.",
        "Imprime el valor actualizado.",
      ],
    ],
    charge: [
      [1, rings + " = 1", "Start with one.", "Empieza con uno."],
      ...[0, 1, 2].map((i) => [
        3,
        `i = ${i}  ·  ${2 ** i} × 2 → ${2 ** (i + 1)}`,
        "Double the previous value.",
        "Duplica el valor anterior.",
      ]),
      [
        2,
        "3 < 3 → false",
        "The loop stops before a fourth pass.",
        "El bucle se detiene antes de la cuarta vuelta.",
      ],
      [5, "console → 8", "Print the last value.", "Imprime el último valor."],
    ],
    twins: [
      [1, `${a} → { ${prop}: 10 }`, "Allocate one object.", "Crea un objeto."],
      [
        2,
        `${b} → ${a}`,
        "Two names now point at one object.",
        "Dos nombres apuntan al mismo objeto.",
      ],
      [
        3,
        `${b}.${prop} = 25`,
        "B changes that shared object.",
        "B cambia el objeto compartido.",
      ],
      [
        4,
        `${a}.${prop} → 25`,
        "A reads the same property.",
        "A lee la misma propiedad.",
      ],
    ],
    counter: [
      [
        11,
        "new → 5",
        "Create a seat counter, passing 5 to its constructor.",
        "Crea un contador de asientos y pasa 5 al constructor.",
      ],
      [
        3,
        es ? "this.asientos = 5" : "this.seats = 5",
        "The instance stores its starting value.",
        "La instancia guarda su valor inicial.",
      ],
      [
        12,
        es ? "agregarAsientos(3)" : "addSeats(3)",
        "The explicit 3 replaces the default of 1.",
        "El 3 reemplaza el valor predeterminado de 1.",
      ],
      [6, "5 + 3 → 8", "Update the instance.", "Actualiza la instancia."],
      [
        13,
        es ? "aula.asientos → 8" : "room.seats → 8",
        "Read the updated property.",
        "Lee la propiedad actualizada.",
      ],
    ],
    empty: [
      [
        1,
        es ? "estudiantes = []" : "students = []",
        "The component receives an empty array.",
        "El componente recibe un arreglo vacío.",
      ],
      [
        2,
        "0 === 0 → true",
        "Enter the first branch.",
        "Entra en la primera rama.",
      ],
      [
        3,
        "return → <p>",
        "The early return skips the list entirely.",
        "El retorno anticipado evita que se procese la lista.",
      ],
    ],
    renders: [
      [2, "count = 0", "Mount the component.", "Monta el componente."],
      [
        3,
        "console × 1",
        "The initial render logs once.",
        "El primer renderizado imprime un mensaje.",
      ],
      [
        click,
        "0 → 1",
        "First click. Queue an update.",
        "Primer clic. Se programa una actualización.",
      ],
      [
        3,
        "console × 2",
        "The component runs again.",
        "El componente se ejecuta de nuevo.",
      ],
      [
        click,
        "1 → 2",
        "Second click. Queue another update.",
        "Segundo clic. Se programa otra actualización.",
      ],
      [
        3,
        "console × 3",
        "One mount plus two updates.",
        "Un montaje y dos actualizaciones.",
      ],
    ],
    props: [
      [
        2,
        "val = 10",
        "The parent holds the state.",
        "El padre guarda el estado.",
      ],
      [
        es ? 3 : 5,
        es ? "actual ← 10" : "current ← 10",
        "The child receives a prop.",
        "El hijo recibe una propiedad.",
      ],
      [
        es ? 6 : 13,
        es ? "click → onSumar" : "click → onAdd",
        "The child calls the parent’s function.",
        "El hijo llama a la función del padre.",
      ],
      [
        es ? 3 : 6,
        "10 + 5 → 15",
        "The parent updates state and renders again.",
        "El padre actualiza el estado y se vuelve a renderizar.",
      ],
      [
        es ? 6 : 14,
        es ? "Total: 15" : "Count: 15",
        "The new prop reaches the button.",
        "La nueva propiedad llega al botón.",
      ],
    ],
    filter: [
      [
        1,
        "[1, 2, 3]",
        "Start with three flowers.",
        "Empieza con tres flores.",
      ],
      [
        es ? 6 : 8,
        "[1, 2, 3] → [1, 3]",
        "Keep only the open flowers.",
        "Conserva solo las flores abiertas.",
      ],
      [
        es ? 6 : 9,
        "length → 2",
        "Count the open flowers.",
        "Cuenta las flores abiertas.",
      ],
      [
        es ? 7 : 11,
        "console → 2",
        "Print the derived count.",
        "Imprime el total calculado.",
      ],
    ],
    queue: [
      [
        1,
        "console → 1",
        "Run the first synchronous statement.",
        "Ejecuta la primera instrucción síncrona.",
      ],
      [
        es ? 2 : 3,
        "setTimeout → 2",
        "Schedule a timer. Zero delay still waits.",
        "Programa un temporizador. Incluso con cero hay que esperar.",
      ],
      [
        es ? 3 : 7,
        "Promise → 3",
        "Queue the promise callback as a microtask.",
        "Programa la respuesta de la promesa como microtarea.",
      ],
      [
        es ? 4 : 11,
        "console → 1, 4",
        "Finish the synchronous code first.",
        "Termina primero el código síncrono.",
      ],
      [
        es ? 3 : 8,
        "console → 1, 4, 3",
        "Drain the microtask queue before the timer.",
        "Ejecuta las microtareas antes del temporizador.",
      ],
      [
        es ? 2 : 4,
        "console → 1, 4, 3, 2",
        "Now the timer can run.",
        "Ahora se ejecuta el temporizador.",
      ],
    ],
    owner: [
      [4, "uid → t1", "A teacher is signed in.", "Hay un docente con sesión."],
      [
        5,
        es ? "verificado → true" : "verified → true",
        "The account is verified.",
        "La cuenta está verificada.",
      ],
      [6, "t1 === t1 → true", "The owner matches.", "El propietario coincide."],
      [
        8,
        es ? "Edición permitida" : "Edit allowed",
        "All three conditions pass.",
        "Se cumplen las tres condiciones.",
      ],
    ],
  };
  return sequences[key]?.map(([line, watch, en, spanish]) => ({
    line,
    watch,
    note: es ? spanish : en,
  }));
}
