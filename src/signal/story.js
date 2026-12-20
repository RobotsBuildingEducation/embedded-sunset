export const en = {
  cargo: {
    name: "The last delivery",
    concept: "Loops",
    brief:
      "I’m Pip, the sky courier. The lighthouse needs three power cells, but my belt stops after two! Tap the yellow 2, pick a new limit, then press Check answer.",
    hint: "i starts at 0. We need to send boxes 0, 1 and 2. Which limit lets 2 through but stops at 3?",
    miss: "Watch the last comparison. The belt stops as soon as i reaches the limit. We have three boxes, numbered from zero.",
    win: "All three made it! The loop ran for 0, 1 and 2. When i reached 3, the condition became false.",
  },
  gate: {
    name: "The locked gate",
    concept: "Boundary tests",
    brief:
      "The gate admits pilots aged 21 and up. A pilot who qualifies got turned away. Find the age that proves the gate is broken.",
    investigate:
      "The gate agrees with the rule at this age. Try the exact age where the rule changes.",
    repair:
      "There’s the bug! A 21-year-old got turned away. Change the comparison to let them through, then test three pilots.",
    hint: "Check just below, exactly at, and just above 21. Only the first pilot should be turned away.",
    miss: "Check the three ages again. The rule must allow both 21 and 22, and turn away 20.",
    win: "Gate open. The equals sign includes everyone right at the boundary. The pilot is taking us north.",
  },
  charge: {
    name: "Northern lights",
    concept: "Code tracing",
    brief:
      "We made it to the ice fields. The beacon starts with one spark and doubles its charge three times. Predict the final reading.",
    hint: "Start with 1. Each time through the loop, multiply the last reading by 2. The first reading comes before the loop.",
    miss: "Compare your prediction with the meter. Each step doubles the previous value. Rewind to see each multiplication.",
    win: "Eight sparks! Three doublings took us from 1 to 2 to 4 to 8. I can see the next station.",
  },
  twins: {
    name: "Twin signals",
    concept: "Object references",
    brief:
      "Two pilots linked their score displays. Pilot B just changed a score. What will pilot A see?",
    hint: "The second line points B at an existing object. Count the objects created with braces.",
    miss: "Follow the two wires. Both names lead to the same score in memory. What did B write there?",
    win: "Both displays read 25. Assigning one object to another variable gives it a second name. They share the same data.",
  },
  dock: {
    name: "Perfect landing",
    concept: "CSS Flexbox",
    brief:
      "The relay is drifting! Center the crate inside the dashed target. Try changing both Flexbox controls and watch it move.",
    hint: "This dock is a column. align-items moves the crate sideways. justify-content moves it up and down.",
    miss: "Line up both axes. The glowing outline marks the center of the dock.",
    win: "Locked in! Both axes are centered. Even if the dock changes size, the crate stays in the middle.",
  },
  echo: {
    name: "An echo from yesterday",
    concept: "Async requests",
    brief:
      "I asked for route A, then B. Sometimes A arrives late and erases B. Change the guard so only the latest request can update the display.",
    hint: "latest holds B’s ID. Compare each incoming id with latest. Drag A’s arrival time to reverse the race.",
    miss: "Watch both races. Even if A finishes last, B is still the most recent request. Ignore replies from older requests.",
    win: "B wins in both races. Checking the request ID before updating the display keeps old replies out.",
  },
  signal: {
    name: "Light the sky",
    concept: "Final challenge",
    brief:
      "One last transmission. Scan every tower, but light only those with a signal of 21 or more. The whole valley is listening.",
    hint: "The four towers use indices 0 through 3. Check the loop limit first. Then look at the tower with exactly 21.",
    miss: "Rewind the scan. Did you visit all four towers? 21 qualifies, 12 should stay dark.",
    win: "The valley answered! Your loop reached every tower and your condition picked out the three strong signals.",
  },
};

export const es = {
  cargo: {
    name: "La última entrega",
    concept: "Bucles",
    brief:
      "Soy Pip, el mensajero del cielo. El faro necesita tres baterías, ¡pero mi banda se detiene tras enviar dos! Toca el 2 amarillo, elige otro límite y pulsa Comprobar.",
    hint: "i empieza en 0. Necesitamos enviar las cajas 0, 1 y 2. ¿Qué límite permite el 2 y se detiene en 3?",
    miss: "Mira la última comparación. La banda se detiene cuando i alcanza el límite. Hay tres cajas y se numeran desde cero.",
    win: "¡Llegaron las tres! El bucle pasó por 0, 1 y 2. Cuando i llegó a 3, la condición dejó de cumplirse.",
  },
  gate: {
    name: "La puerta cerrada",
    concept: "Casos límite",
    brief:
      "La puerta deja pasar a pilotos de 21 años o más. Rechazó a alguien que cumple el requisito. Busca la edad que demuestra el error.",
    investigate:
      "A esta edad la puerta funciona bien. Prueba la edad exacta en la que cambia la regla.",
    repair:
      "¡Ahí está el error! Rechazó a una persona de 21 años. Cambia la comparación y prueba con tres pilotos.",
    hint: "Prueba justo antes de los 21, a los 21 y justo después. Solo debería rechazar al primer piloto.",
    miss: "Revisa las tres edades. La regla debe aceptar 21 y 22, y rechazar 20.",
    win: "Ya podemos pasar. El signo igual incluye a quienes están justo en el límite. ¡Rumbo al norte!",
  },
  charge: {
    name: "Aurora boreal",
    concept: "Ejecución paso a paso",
    brief:
      "Llegamos al campo de hielo. El faro empieza con una chispa y duplica su carga tres veces. ¿Qué valor marcará al final?",
    hint: "Empieza con 1 y multiplica el valor anterior por 2 en cada vuelta. La primera lectura ocurre antes del bucle.",
    miss: "Compara tu predicción con el medidor. Cada paso duplica el valor anterior. Retrocede para ver cada multiplicación.",
    win: "¡Ocho chispas! Pasamos de 1 a 2, luego a 4 y al final a 8. Ya veo la siguiente estación.",
  },
  twins: {
    name: "Señales gemelas",
    concept: "Referencias a objetos",
    brief:
      "Dos pilotos vincularon sus marcadores. El piloto B cambió un puntaje. ¿Qué verá el piloto A?",
    hint: "La segunda línea apunta al objeto que ya existe. Cuenta los objetos que se crean con llaves.",
    miss: "Sigue los cables. Ambos nombres llevan al mismo puntaje en memoria. ¿Qué valor escribió B?",
    win: "Ambos marcan 25. Asignar el objeto a otra variable le da un segundo nombre. Comparten los mismos datos.",
  },
  dock: {
    name: "Aterrizaje perfecto",
    concept: "Flexbox de CSS",
    brief:
      "¡La carga se desvía! Centra la caja dentro del contorno punteado. Cambia los dos controles de Flexbox y observa cómo se mueve.",
    hint: "El muelle es una columna. align-items mueve la caja a los lados. justify-content la mueve arriba y abajo.",
    miss: "Alinea ambos ejes. El contorno luminoso indica el centro del muelle.",
    win: "¡En su sitio! Los dos ejes están centrados. Aunque cambie el tamaño del muelle, la caja seguirá en el centro.",
  },
  echo: {
    name: "Un eco de ayer",
    concept: "Peticiones asíncronas",
    brief:
      "Pedí la ruta A y luego la B. A veces A llega tarde y borra B. Cambia la condición para mostrar solo la última petición que envié.",
    hint: "latest guarda el ID de B. Compara cada id con latest. Mueve el tiempo de llegada de A para invertir el orden.",
    miss: "Observa las dos carreras. Aunque A termine al final, B sigue siendo la petición más reciente. Ignora las respuestas anteriores.",
    win: "B gana las dos carreras. Al verificar el ID antes de actualizar la pantalla evitamos mostrar respuestas antiguas.",
  },
  signal: {
    name: "Ilumina el cielo",
    concept: "Desafío final",
    brief:
      "Una última transmisión. Revisa todas las torres y enciende solo las que tengan una señal de 21 o más. Todo el valle está escuchando.",
    hint: "Los índices van de 0 a 3. Revisa primero el límite del bucle y luego la torre que tiene exactamente 21.",
    miss: "Revisa la secuencia. ¿Visitaste las cuatro torres? La de 21 debe encenderse y la de 12 debe quedar apagada.",
    win: "¡El valle respondió! Tu bucle llegó a todas las torres y la condición identificó las tres señales fuertes.",
  },
};
