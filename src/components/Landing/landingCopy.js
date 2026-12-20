const copy = {
  en: {
    nav: "Main navigation",
    howToPlay: "How to play",
    map: "Course map",
    faq: "FAQ",
    light: "Switch to day",
    dark: "Switch to night",
    changeLanguage: "Cambiar a español",
    login: "Sign in",
    title: "Learn to code.",
    titleAccent: "Build a school.",
    intro:
      "Join Sprout and the robot crew. Every coding puzzle you solve adds a piece to your school.",
    start: "Start for free",
    demo: "Play demo",
    close: "Close",
    welcome: "Welcome back!",
    check: "Check answer",
    note: "Paver counts tiles by adding one at a time. With numbers, `7 + 1` gives us `8`. But `'7'` is text, so `'7' + 1` gives us `'71'`!",
    hint: "Look for a number without quotes. Quotes turn it into text.",
    correct: "You got it! Paver can lay 42 tiles.",
    playSteps: [
      [
        "Solve a coding puzzle",
        "Read a few lines of JavaScript, fix a bug or write your own code. Ask the tutor for a hint whenever you need one.",
      ],
      [
        "Put the crew to work",
        "Each correct answer sends a robot to work. Watch Paver lay tiles and Helo lift beams into place.",
      ],
      [
        "Open your school",
        "Build the workshop, wire up the classrooms and cut the ribbon for your first class.",
      ],
    ],
    practiceTitle: "Try a coding puzzle",
    practiceIntro:
      "Predict what a loop will print or fix a bug in an age check. These two practice questions won’t affect your course progress.",
    sideQuest: "Want another challenge?",
    signalDescription:
      "Help Pip deliver cargo across the sky islands in seven short coding missions. Play without an account.",
    demoLabel: "A QUESTION FROM THE COURSE",
    trace: "Read the code",
    debug: "Fix a bug",
    traceQuestion: "What does this program print?",
    debugQuestion:
      "People aged 21 or older should be allowed in. Which condition fixes the bug?",
    learn: "Learn",
    submit: "Submit",
    traceFeedback: {
      success:
        "Exactly! The count doubles three times, going from 1 to 2 to 4 to 8.",
      hint: "Start at 1 and double it once for each value of i. The first pass starts at 0.",
    },
    debugFeedback: {
      success:
        "That works! The new condition lets people in on their 21st birthday and every day after.",
      hint: "Test each option with 20, 21 and 22. Which one admits both 21 and 22?",
    },
    demoMetrics: {
      chapter: "Course preview",
      progress: "Progress through the two sample questions",
      streak: "Correct answers in this preview",
      goals: "Completed both sample questions",
    },
    courseTitle: "Course map",
    courseIntro:
      "Meet the crew for each part of the school. Open a chapter to see what you’ll learn and the jobs you’ll tackle.",
    questions: "exercises",
    allExercises: "See every exercise",
    fewerExercises: "Show fewer",
    chapterNames: {
      tutorial: "Get familiar with the tools",
      0: "Get familiar with the tools",
      1: "Coding basics",
      2: "Objects & data",
      3: "Frontend development",
      4: "Backend fundamentals",
      5: "Building applications",
      6: "Computer science",
    },
    chapterDescriptions: {
      tutorial: "Try each exercise format before the course gets going.",
      0: "Try each exercise format before the course gets going.",
      1: "Variables, functions, conditions, and loops.",
      2: "Structure information with objects, methods, and classes.",
      3: "HTML, CSS, React, and interactive interfaces.",
      4: "APIs, databases, authentication, and the server.",
      5: "Connect the pieces, test your work, and prepare to ship.",
      6: "Explore algorithms and data structures.",
    },
    tutorial: "TUTORIAL",
    chapter: "CHAPTER",
    projectTitle: "Build an app as you learn.",
    projectIntro:
      "Bring an idea you want to make. At project checkpoints, the app generates code based on what you’ve learned so far. You can edit it, run it, and see what changes.",
    projectNote:
      "Start with a simple page. Add React components as you learn frontend development, then work with a database in the later chapters.",
    projectStage: "Explore the stages",
    stages: [
      {
        label: "A simple page",
        tag: "HTML + CSS",
        title: "Put your idea on a page.",
        detail: "Start with the structure and styling of a small reading list.",
      },
      {
        label: "Make it interactive",
        tag: "REACT",
        title: "Give the page some behavior.",
        detail:
          "Use component state to keep track of what you’ve read. Try the checkboxes.",
      },
      {
        label: "Add a database",
        tag: "REACT + FIREBASE",
        title: "Learn how data gets saved.",
        detail:
          "Try the checkboxes. Your reading progress is saved and restored when you return in this browser.",
      },
    ],
    readingList: "My reading list",
    readingSubhead: "A few things I want to read.",
    books: [
      "A book a friend recommended",
      "An article I saved for later",
      "The next chapter of my course",
    ],
    read: "read",
    excerpt: "excerpt",
    localPreview: "Interactive preview · changes stay on this page",
    readingSaveStatus: {
      idle: "",
      loading: "Loading your reading list…",
      ready: "Change a checkbox to save your progress.",
      saving: "Saving…",
      saved: "Reading progress saved.",
      "load-error": "Couldn’t load your reading list.",
      "save-error": "Changes haven’t been saved. Try again.",
    },
    retrySave: "Try again",
    whyTitle: "Why learn here?",
    benefits: [
      [
        "Help when you get stuck",
        "Ask the tutor about the line that’s giving you trouble. Sprout can also leave a note on the board before you try a new puzzle.",
      ],
      [
        "A team to learn with",
        "Invite friends to a learning team. Follow each other’s progress and share what you’ve built.",
      ],
      [
        "Room for your own ideas",
        "Pick an app you’d like to make. As you learn new skills, try them in your project and see what changes.",
      ],
    ],
    communityTitle: "Help fund scholarships",
    bitcoinGraphicLabel: "Bitcoin supporting education",
    communityIntro:
      "Robots Building Education connects coding practice with support for education. With an optional funded Bitcoin wallet, answering questions can send small contributions to a recipient you choose.",
    walletNote: "You can finish the entire course without setting up a wallet.",
    answered: "questions answered together",
    countLoading: "Loading count…",
    countUnavailable: "Count currently unavailable",
    scholarships: "scholarships created",
    communityGoal: "Community question goal",
    faqTitle: "Frequently asked questions",
    faqs: [
      [
        "Do I need to know how to code?",
        "No. The tutorial introduces the tools and exercise formats, and the first chapter starts with programming basics. You can ask for explanations as you go.",
      ],
      [
        "Why learn to code if AI can do it?",
        "You still need to understand what the code does, spot mistakes, and decide what to change. The course gives you practice with those decisions, so you can work more effectively with coding agents.",
      ],
      [
        "Can I use my phone?",
        "Yes. The course works in a browser on your phone or laptop. A larger screen gives you more room when you’re editing code, but you can begin on the device you already have.",
      ],
      [
        "Is the course free?",
        "You can try the tutorial for free. A paid membership unlocks the rest of the course. You’ll see the available plans in the app before paying.",
      ],
      [
        "How do I sign back in?",
        "Your account uses a key instead of a password. Save the secret key provided during setup somewhere private. Use “Sign In With Key” when you come back. Your username alone won’t sign you in.",
      ],
      [
        "Do I need Bitcoin to learn?",
        "No. Bitcoin is an optional, experimental feature. We take care of the wallet and payment details. To try it, deposit about US$0.10 worth of Bitcoin by scanning the QR code with a Lightning-compatible app such as Cash App, where available. As you answer questions and make progress, small amounts from your funded wallet are sent to the recipient you choose. You can learn without making a deposit.",
      ],
    ],
    startTitle: "Join the crew!",
    startIntro: "Pick a username to start the free tutorial.",
    username: "Your username",
    placeholder: "Enter a username",
    create: "Create Account",
    signIn: "Sign In With Key",
    returning: "Already have an account?",
    secretWarning:
      "That looks like a secret key. Use Sign In With Key instead.",
  },
  es: {
    nav: "Navegación principal",
    howToPlay: "Cómo jugar",
    map: "Mapa del curso",
    faq: "Preguntas",
    light: "Cambiar a día",
    dark: "Cambiar a noche",
    changeLanguage: "Switch to English",
    login: "Entrar",
    title: "Aprende a programar.",
    titleAccent: "Crea una escuela.",
    intro:
      "Únete a Sprout y su equipo de robots. Con cada reto de programación que resuelves, tu escuela crece.",
    start: "Empieza gratis",
    demo: "Jugar demo",
    close: "Cerrar",
    welcome: "¡Hola de nuevo!",
    check: "Comprobar",
    note: "Paver cuenta las baldosas de una en una. Con números, `7 + 1` nos da `8`. Pero `'7'` es texto, así que `'7' + 1` nos da `'71'`.",
    hint: "Busca un número sin comillas. Las comillas lo convierten en texto.",
    correct: "¡Bien hecho! Paver puede colocar 42 baldosas.",
    playSteps: [
      [
        "Resuelve un reto",
        "Lee unas líneas de JavaScript, corrige un error o escribe tu propio código. Pídele una pista al tutor cuando la necesites.",
      ],
      [
        "Pon a trabajar al equipo",
        "Cada acierto pone a un robot en marcha. Mira cómo Paver coloca baldosas y Helo levanta las vigas.",
      ],
      [
        "Inaugura tu escuela",
        "Construye el taller, conecta los cables de las aulas y corta el listón para recibir a tus primeros estudiantes.",
      ],
    ],
    practiceTitle: "Prueba un reto de programación",
    practiceIntro:
      "Predice qué imprimirá un ciclo o corrige un error al comprobar la edad de entrada. Estos dos ejercicios no afectan tu progreso en el curso.",
    sideQuest: "¿Quieres otro reto?",
    signalDescription:
      "Ayuda a Pip a repartir paquetes entre islas flotantes en siete misiones de programación. Juega sin cuenta.",
    demoLabel: "UNA PREGUNTA DEL CURSO",
    trace: "Lee el código",
    debug: "Corrige un error",
    traceQuestion: "¿Qué imprime este programa?",
    debugQuestion:
      "Las personas de 21 años o más deben poder entrar. ¿Qué condición corrige el error?",
    learn: "Aprender",
    submit: "Enviar",
    traceFeedback: {
      success:
        "¡Exacto! El valor se duplica tres veces. Pasa de 1 a 2, luego a 4 y por último a 8.",
      hint: "Empieza con 1 y duplica el valor una vez por cada valor de i. La primera vuelta empieza en 0.",
    },
    debugFeedback: {
      success:
        "¡Funciona! La nueva condición permite entrar desde el día en que cumples 21 años.",
      hint: "Prueba las opciones con 20, 21 y 22. ¿Cuál deja pasar tanto a quienes tienen 21 como a quienes tienen 22?",
    },
    demoMetrics: {
      chapter: "Vista previa del curso",
      progress: "Progreso en las dos preguntas de ejemplo",
      streak: "Respuestas correctas en esta vista previa",
      goals: "Completaste ambas preguntas de ejemplo",
    },
    courseTitle: "Mapa del curso",
    courseIntro:
      "Conoce al equipo de cada zona de la escuela. Abre un capítulo para ver qué aprenderás y qué tareas te esperan.",
    questions: "ejercicios",
    allExercises: "Ver todos los ejercicios",
    fewerExercises: "Ver menos",
    chapterNames: {
      tutorial: "Conoce las herramientas",
      0: "Conoce las herramientas",
      1: "Fundamentos de programación",
      2: "Objetos y datos",
      3: "Desarrollo frontend",
      4: "Fundamentos de backend",
      5: "Construcción de aplicaciones",
      6: "Ciencias de la computación",
    },
    chapterDescriptions: {
      tutorial: "Prueba cada tipo de ejercicio antes de empezar el curso.",
      0: "Prueba cada tipo de ejercicio antes de empezar el curso.",
      1: "Variables, funciones, condiciones y ciclos.",
      2: "Organiza información con objetos, métodos y clases.",
      3: "HTML, CSS, React e interfaces interactivas.",
      4: "APIs, bases de datos, autenticación y el servidor.",
      5: "Conecta las piezas, prueba tu trabajo y prepárate para publicarlo.",
      6: "Explora algoritmos y estructuras de datos.",
    },
    tutorial: "TUTORIAL",
    chapter: "CAPÍTULO",
    projectTitle: "Crea una app mientras aprendes.",
    projectIntro:
      "Trae una idea que quieras crear. En los ejercicios de proyecto, la app genera código a partir de lo que has aprendido. Puedes editarlo, ejecutarlo y ver qué cambia.",
    projectNote:
      "Comienza con una página sencilla. Añade componentes de React al aprender frontend y trabaja con una base de datos en los últimos capítulos.",
    projectStage: "Explora las etapas",
    stages: [
      {
        label: "Una página sencilla",
        tag: "HTML + CSS",
        title: "Pon tu idea en una página.",
        detail:
          "Empieza por la estructura y el estilo de una pequeña lista de lectura.",
      },
      {
        label: "Hazla interactiva",
        tag: "REACT",
        title: "Dale comportamiento a la página.",
        detail:
          "Usa el estado de un componente para registrar lo que has leído. Prueba las casillas.",
      },
      {
        label: "Añade una base de datos",
        tag: "REACT + FIREBASE",
        title: "Aprende cómo se guardan los datos.",
        detail:
          "Prueba las casillas. Tu progreso de lectura se guarda y se recupera cuando vuelves en este navegador.",
      },
    ],
    readingList: "Mi lista de lectura",
    readingSubhead: "Algunas cosas que quiero leer.",
    books: [
      "Un libro que me recomendaron",
      "Un artículo que guardé para después",
      "El siguiente capítulo de mi curso",
    ],
    read: "leídos",
    excerpt: "fragmento",
    localPreview: "Vista interactiva · los cambios se quedan en esta página",
    readingSaveStatus: {
      idle: "",
      loading: "Cargando tu lista de lectura…",
      ready: "Cambia una casilla para guardar tu progreso.",
      saving: "Guardando…",
      saved: "Progreso de lectura guardado.",
      "load-error": "No se pudo cargar tu lista de lectura.",
      "save-error": "Los cambios no se han guardado. Inténtalo de nuevo.",
    },
    retrySave: "Intentar de nuevo",
    whyTitle: "¿Por qué aprender aquí?",
    benefits: [
      [
        "Ayuda cuando la necesitas",
        "Pregúntale al tutor sobre esa línea que te cuesta entender. Sprout también puede dejarte una nota en la pizarra antes de cada reto.",
      ],
      [
        "Un equipo para aprender",
        "Invita a tus amigos a formar un equipo de estudio. Sigan el progreso de cada integrante y compartan lo que han creado.",
      ],
      [
        "Espacio para tus ideas",
        "Elige una app que te gustaría crear. Prueba lo que aprendes en tu proyecto y observa qué cambia.",
      ],
    ],
    communityTitle: "Crea becas al aprender",
    bitcoinGraphicLabel: "Bitcoin apoyando la educación",
    communityIntro:
      "Robots Building Education conecta la práctica de programación con el apoyo a la educación. Con una cartera de Bitcoin opcional y con fondos, tus respuestas pueden enviar pequeñas contribuciones a un destinatario que tú eliges.",
    walletNote: "Puedes completar todo el curso sin configurar una cartera.",
    answered: "preguntas respondidas en comunidad",
    countLoading: "Cargando el total…",
    countUnavailable: "Total no disponible por ahora",
    scholarships: "en becas creadas",
    communityGoal: "Meta de preguntas de la comunidad",
    faqTitle: "Preguntas frecuentes",
    faqs: [
      [
        "¿Necesito saber programar?",
        "No. El tutorial presenta las herramientas y los tipos de ejercicios, y el primer capítulo empieza por los fundamentos de programación. Puedes pedir explicaciones mientras avanzas.",
      ],
      [
        "¿Para qué aprender si la IA puede escribir código?",
        "Necesitas entender qué hace el código, detectar errores y decidir qué cambiar. El curso te permite practicar esas decisiones para trabajar mejor con agentes de programación.",
      ],
      [
        "¿Puedo usar mi celular?",
        "Sí. El curso funciona en el navegador de tu celular o computadora. Una pantalla más grande te da espacio al editar código, pero puedes empezar con el dispositivo que ya tienes.",
      ],
      [
        "¿El curso es gratis?",
        "Puedes probar el tutorial gratis. Una membresía de pago te da acceso al resto del curso. Verás los planes disponibles dentro de la app antes de pagar.",
      ],
      [
        "¿Cómo vuelvo a iniciar sesión?",
        "Tu cuenta usa una clave en lugar de una contraseña. Guarda en un lugar privado la clave secreta que recibes durante la configuración. Al volver, usa «Iniciar sesión con clave». Tu nombre de usuario por sí solo no te permite entrar.",
      ],
      [
        "¿Necesito Bitcoin para aprender?",
        "No. Bitcoin es una función opcional y experimental. Nosotros nos encargamos de la cartera y los detalles de los pagos. Para probarla, deposita aproximadamente US$0.10 en Bitcoin escaneando el código QR con una app compatible con Lightning, como Cash App donde esté disponible. Al responder preguntas y progresar, se envían pequeñas cantidades de tu cartera con fondos al destinatario que elijas. Puedes aprender sin hacer un depósito.",
      ],
    ],
    startTitle: "¡Únete al equipo!",
    startIntro: "Elige un nombre de usuario para empezar el tutorial gratis.",
    username: "Tu nombre de usuario",
    placeholder: "Ingresa un nombre de usuario",
    create: "Crear Cuenta",
    signIn: "Iniciar sesión con clave",
    returning: "¿Ya tienes una cuenta?",
    secretWarning:
      "Eso parece una clave secreta. Usa Iniciar sesión con clave.",
  },
};

export const landingCopy = (language) => copy[language === "es" ? "es" : "en"];
