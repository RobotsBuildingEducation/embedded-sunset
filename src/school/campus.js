// The school the learner builds. Every question in the course installs one
// part: the workshop in the tutorial, then the frame, the classrooms, the
// face, the office and the gate, and finally the opening-day details.
// Pure data so the layout can be tested.

export const WORLD = { width: 2340, height: 1000, ground: 820 };
const G = WORLD.ground;

export const CHAPTER_ORDER = ["introduction", "tutorial", "1", "2", "3", "4", "5"];

export function chapterKey(group) {
  const value = String(group ?? "").toLowerCase();
  if (value.startsWith("intro")) return "introduction";
  if (["1", "2", "3", "4", "5", "tutorial"].includes(value)) return value;
  return "tutorial";
}

// Shape builders. Tones are color names styled in school.css.
const rect = (x, y, w, h, tone = "paper", hatch = 0) => ({ t: "rect", x, y, w, h, tone, hatch });
const poly = (pts, tone = "paper", hatch = 0) => ({ t: "poly", pts, tone, hatch });
const ink = (pts, tone = "ink", weight = 1) => ({ t: "line", pts, tone, weight });
const circle = (cx, cy, r, tone = "paper", hatch = 0, ry = r) => ({ t: "circle", cx, cy, r, ry, tone, hatch });
const text = (x, y, value, size = 18, tone = "ink") => ({ t: "text", x, y, value, size, tone });
const glow = (cx, cy, r, tone = "light") => ({ t: "glow", cx, cy, r, tone });
const scribble = (cx, cy, rx, ry, tone = "green") => ({ t: "scribble", cx, cy, rx, ry, tone });
const L = (en, es) => ({ en, es });

const part = (kind, label, shapes, extra = {}) => ({ kind, label, shapes, ...extra });

/* ---------------------------------------------------------------- intro */

const INTRO = [
  part("stake", L("the first stake", "la primera estaca"), [
    ink([
      [436, G],
      [436, G - 64],
    ]),
    rect(392, G - 96, 88, 32, "paper"),
    text(436, G - 74, L("SCHOOL →", "ESCUELA →"), 15),
    poly(
      [
        [436, G - 64],
        [458, G - 58],
        [436, G - 52],
      ],
      "pink",
    ),
  ]),
];

/* ------------------------------------------------------------- workshop */

const shedTop = G - 150;
const WORKSHOP = [
  part("slab", L("the workshop floor", "el piso del taller"), [rect(86, G - 12, 284, 14, "stone", 7)]),
  part("wall", L("the left wall", "la pared izquierda"), [rect(96, shedTop, 16, 138, "wood", 6)]),
  part("wall", L("the right wall", "la pared derecha"), [rect(344, shedTop, 16, 138, "wood", 6)]),
  part("wall", L("the back wall", "la pared del fondo"), [
    rect(112, shedTop, 232, 138, "plank"),
    ink([
      [170, shedTop + 4],
      [170, G - 16],
    ], "faint"),
    ink([
      [228, shedTop + 4],
      [228, G - 16],
    ], "faint"),
    ink([
      [286, shedTop + 4],
      [286, G - 16],
    ], "faint"),
  ]),
  part("roof", L("the left side of the roof", "el lado izquierdo del techo"), [
    poly(
      [
        [78, shedTop + 8],
        [228, shedTop - 84],
        [228, shedTop - 66],
        [92, shedTop + 18],
      ],
      "roof",
      6,
    ),
  ]),
  part("roof", L("the right side of the roof", "el lado derecho del techo"), [
    poly(
      [
        [228, shedTop - 84],
        [378, shedTop + 8],
        [364, shedTop + 18],
        [228, shedTop - 66],
      ],
      "roof",
      6,
    ),
  ]),
  part("door", L("the workshop door", "la puerta del taller"), [
    rect(134, G - 92, 50, 80, "wood", 9),
    circle(176, G - 52, 3, "ink"),
  ]),
  part("window", L("the workshop window", "la ventana del taller"), [
    rect(250, shedTop + 34, 62, 46, "glass"),
    ink([
      [281, shedTop + 34],
      [281, shedTop + 80],
    ]),
    ink([
      [250, shedTop + 57],
      [312, shedTop + 57],
    ]),
  ]),
  part("chimney", L("the chimney", "la chimenea"), [rect(292, shedTop - 62, 24, 56, "brick", 6)]),
  part("sign", L("the workshop sign", "el letrero del taller"), [
    rect(124, shedTop + 8, 112, 26, "paper"),
    text(180, shedTop + 27, L("WORKSHOP", "TALLER"), 14),
  ]),
  part("bench", L("the workbench", "el banco de trabajo"), [
    rect(234, G - 52, 96, 10, "wood", 5),
    ink([
      [240, G - 42],
      [240, G - 12],
    ]),
    ink([
      [324, G - 42],
      [324, G - 12],
    ]),
  ]),
  part("toolbox", L("the toolbox", "la caja de herramientas"), [
    rect(252, G - 74, 40, 22, "red", 6),
    ink([
      [262, G - 74],
      [266, G - 84],
      [278, G - 84],
      [282, G - 74],
    ]),
  ]),
  part("lamp", L("the porch lamp", "la lámpara de la entrada"), [
    ink([
      [112, shedTop + 46],
      [124, shedTop + 46],
      [124, shedTop + 54],
    ]),
    glow(124, shedTop + 62, 26),
    circle(124, shedTop + 60, 6, "yellow"),
  ]),
  part("crate", L("the first crate", "la primera caja"), [
    rect(24, G - 42, 48, 42, "wood", 8),
    ink([
      [24, G - 42],
      [72, G],
    ]),
    ink([
      [72, G - 42],
      [24, G],
    ]),
  ]),
  part("crate", L("the second crate", "la segunda caja"), [
    rect(32, G - 80, 36, 38, "wood", 8),
    ink([
      [32, G - 80],
      [68, G - 42],
    ]),
  ]),
  part("ladder", L("the ladder", "la escalera de mano"), [
    ink([
      [366, G],
      [352, shedTop + 6],
    ]),
    ink([
      [386, G],
      [372, shedTop + 6],
    ]),
    ...[0, 1, 2, 3, 4, 5].map((i) =>
      ink([
        [364 - i * 2.2, G - 18 - i * 22],
        [384 - i * 2.2, G - 18 - i * 22],
      ]),
    ),
  ]),
  part(
    "flag",
    L("the workshop flag", "la bandera del taller"),
    [
      ink([
        [228, shedTop - 84],
        [228, shedTop - 150],
      ]),
      poly(
        [
          [228, shedTop - 150],
          [274, shedTop - 136],
          [228, shedTop - 120],
        ],
        "pink",
        5,
      ),
    ],
    { milestone: true },
  ),
];

/* ---------------------------------------------------------------- frame */

const COLS = [560, 820, 1080, 1340, 1600];
const MID = COLS[2];
const L1 = 646; // underside of the first floor beam
const L2 = 474; // underside of the roof beam
const slabTop = G - 16;
const sides = L(["far west", "west", "middle", "east", "far east"], ["del extremo oeste", "oeste", "central", "este", "del extremo este"]);

const FRAME = [
  part("slab", L("the foundation", "los cimientos"), [rect(COLS[0] - 14, slabTop, 1068, 18, "stone", 7)]),
  ...COLS.map((x, i) =>
    part("column", L(`the ${sides.en[i]} column`, `la columna ${sides.es[i]}`), [rect(x - 9, L1, 18, slabTop - L1, "steel", 7)]),
  ),
  ...[0, 1, 2, 3].map((i) =>
    part("beam", L(`floor beam ${i + 1}`, `la viga de piso ${i + 1}`), [rect(COLS[i], L1 - 14, 260, 14, "steel", 5)]),
  ),
  ...COLS.map((x, i) =>
    part("column", L(`the upper ${sides.en[i]} column`, `la columna superior ${sides.es[i]}`), [
      rect(x - 9, L2, 18, L1 - 14 - L2, "steel", 7),
    ]),
  ),
  ...[0, 1, 2, 3].map((i) =>
    part("beam", L(`roof beam ${i + 1}`, `la viga del techo ${i + 1}`), [rect(COLS[i], L2 - 14, 260, 14, "steel", 5)]),
  ),
  part(
    "brace",
    L("the corner braces", "los refuerzos de las esquinas"),
    COLS.flatMap((x) => [
      ...(x > COLS[0]
        ? [
            ink([
              [x - 9, L1 + 30],
              [x - 36, L1],
            ], "ink", 2),
          ]
        : []),
      ...(x < COLS[4]
        ? [
            ink([
              [x + 9, L1 + 30],
              [x + 36, L1],
            ], "ink", 2),
          ]
        : []),
    ]),
  ),
  part(
    "plaque",
    L("the cornerstone", "la primera piedra"),
    [rect(COLS[0] + 12, G - 58, 84, 38, "stone", 0), text(COLS[0] + 54, G - 34, "if (frame) ✓", 12)],
    { milestone: true },
  ),
];

/* ----------------------------------------------------------- classrooms */

const ROOM_TONES = ["yellow", "cyan", "pink", "green", "blue", "purple", "orange", "mint"];
const rooms = [];
for (const floor of [0, 1]) {
  for (let i = 0; i < 4; i += 1) {
    const top = floor === 0 ? L1 : L2;
    rooms.push({ x: COLS[i] + 9, y: top, w: 242, h: (floor === 0 ? slabTop : L1 - 14) - top, floor, i });
  }
}
// The numbers over the doors: 101 to 104 downstairs, 201 to 204 upstairs.
const roomName = (room) => {
  const number = 101 + room.i + 100 * room.floor;
  return L(`room ${number}`, `el aula ${number}`);
};
// "del aula 101", not "de el aula".
const ofRoom = (room) => "d" + roomName(room).es;

const desk = (x, y) => [
  rect(x, y, 46, 7, "wood"),
  ink([
    [x + 4, y + 7],
    [x + 4, y + 26],
  ]),
  ink([
    [x + 42, y + 7],
    [x + 42, y + 26],
  ]),
];

const CLASSROOMS = [
  ...rooms.flatMap((room, n) => [
    part("room", roomName(room), [
      rect(room.x, room.y, room.w, room.h, ROOM_TONES[n], 16),
      ink([
        [room.x, room.y + room.h - 4],
        [room.x + room.w, room.y + room.h - 4],
      ]),
    ]),
    part("furniture", L(`the desks in ${roomName(room).en}`, `los pupitres ${ofRoom(room)}`), [
      rect(room.x + 70, room.y + 26, 102, 50, "board"),
      ink([
        [room.x + 82, room.y + 44],
        [room.x + 120, room.y + 44],
      ], "chalk"),
      ink([
        [room.x + 82, room.y + 58],
        [room.x + 150, room.y + 58],
      ], "chalk"),
      ...desk(room.x + 30, room.y + room.h - 32),
      ...desk(room.x + 166, room.y + room.h - 32),
    ]),
  ]),
  part("stairs", L("the outside stairs", "la escalera exterior"), [
    poly(
      [
        [486, slabTop],
        [486, slabTop - 20],
        [506, slabTop - 20],
        [506, slabTop - 52],
        [526, slabTop - 52],
        [526, slabTop - 86],
        [546, slabTop - 86],
        [546, slabTop - 120],
        [551, slabTop - 158],
        [551, slabTop],
      ],
      "stone",
      8,
    ),
    ink([
      [480, slabTop - 40],
      [546, L1 - 30],
    ]),
  ]),
  part(
    "banner",
    L("the classroom banner", "el cartel de las aulas"),
    [rect(COLS[1] + 10, L1 + 8, 220, 30, "pink", 0), text(COLS[1] + 120, L1 + 29, "new Classroom() × 8", 14)],
    { milestone: true },
  ),
];

/* ------------------------------------------------------------- the face */

const door = { x: MID - 30, y: G - 98, w: 60, h: 82 };
export const SCHOOL_NAME = "RO.B.E";
const AWNING_TONES = ["cyan", "cyan", "cyan", "cyan"];

const FACE = [
  part("door", L("the front door", "la puerta principal"), [
    rect(door.x, door.y, door.w, door.h, "wood", 10),
    ink([
      [door.x + 30, door.y + 2],
      [door.x + 30, door.y + door.h - 2],
    ]),
    circle(door.x + 24, door.y + 46, 2.5, "ink"),
    circle(door.x + 36, door.y + 46, 2.5, "ink"),
  ]),
  part("steps", L("the front steps", "los escalones de la entrada"), [
    rect(MID - 44, slabTop - 2, 88, 10, "stone", 5),
    rect(MID - 54, slabTop + 8, 108, 10, "stone", 5),
  ]),
  part("canopy", L("the entrance canopy", "la marquesina de la entrada"), [
    poly(
      [
        [MID - 62, door.y - 22],
        [MID + 62, door.y - 22],
        [MID + 50, door.y - 4],
        [MID - 50, door.y - 4],
      ],
      "red",
      6,
    ),
  ]),
  ...rooms.map((room) =>
    // A rendered wall with three tall classroom windows punched through it.
    part("window", L(`the windows of ${roomName(room).en}`, `las ventanas ${ofRoom(room)}`), [
      rect(room.x + 2, room.y + 2, room.w - 4, room.h - 28, "plank", 3),
      ...[0, 1, 2].flatMap((k) => {
        const x = room.x + 30 + k * 66,
          top = room.y + 22,
          bottom = room.y + room.h - 50;
        return [
          rect(x, top, 50, bottom - top, "glass"),
          ink([
            [x + 25, top],
            [x + 25, bottom],
          ]),
          ink([
            [x, top + (bottom - top) * 0.32],
            [x + 50, top + (bottom - top) * 0.32],
          ]),
          ink(
            [
              [x - 5, bottom + 4],
              [x + 55, bottom + 4],
            ],
            "ink",
            2,
          ),
        ];
      }),
    ]),
  ),
  ...[0, 1, 2, 3].map((i) =>
    part("cornice", L(`roof trim ${i + 1}`, `la cornisa ${i + 1}`), [rect(COLS[i] - 2, L2 - 30, 264, 16, "stone", 6)]),
  ),
  ...rooms.map((room, n) =>
    part("paint", L(`the mural of ${roomName(room).en}`, `el mural ${ofRoom(room)}`), [
      rect(room.x, room.y + room.h - 24, room.w, 22, ROOM_TONES[(n + 3) % ROOM_TONES.length], 5),
    ]),
  ),
  ...rooms
    .filter((room) => room.floor === 1)
    .map((room, n) =>
      part("awning", L(`sunshade ${n + 1}`, `el parasol ${n + 1}`), [
        poly(
          [
            [room.x + 18, room.y + 6],
            [room.x + room.w - 18, room.y + 6],
            [room.x + room.w - 8, room.y + 16],
            [room.x + 8, room.y + 16],
          ],
          AWNING_TONES[n],
          4,
        ),
        ...[0, 1, 2, 3, 4].map((k) =>
          ink(
            [
              [room.x + 30 + k * 46, room.y + 6],
              [room.x + 24 + k * 46, room.y + 16],
            ],
            "faint",
          ),
        ),
      ]),
    ),
  ...[...SCHOOL_NAME].map((character, i) => {
    const label = character === "."
      ? (i === 2 ? L("the first dot", "el primer punto") : L("the second dot", "el segundo punto"))
      : L(`the letter ${character}`, `la letra ${character}`);
    return part("letter", label, [text(MID + (i - 2.5) * 16, L1 + 29, character, 24, "ink")]);
  }),
  ...rooms.map((room) =>
    part("light", L(`the lamps of ${roomName(room).en}`, `las lámparas ${ofRoom(room)}`), [
      ink([
        [room.x + room.w / 2, room.y + 2],
        [room.x + room.w / 2, room.y + 20],
      ]),
      glow(room.x + room.w / 2, room.y + 34, 46),
      poly(
        [
          [room.x + room.w / 2 - 12, room.y + 30],
          [room.x + room.w / 2 + 12, room.y + 30],
          [room.x + room.w / 2 + 5, room.y + 20],
          [room.x + room.w / 2 - 5, room.y + 20],
        ],
        "yellow",
      ),
    ]),
  ),
  ...rooms
    .filter((room) => room.floor === 1)
    .map((room, n) =>
      part("planter", L(`flower box ${n + 1}`, `la jardinera ${n + 1}`), [
        rect(room.x + 40, room.y + room.h - 14, room.w - 80, 12, "wood", 4),
        ...[0, 1, 2, 3, 4].map((k) => circle(room.x + 58 + k * 32, room.y + room.h - 20, 6, ["pink", "yellow", "purple", "orange", "red"][k])),
      ]),
    ),
  ...[door.x - 18, door.x + door.w + 18].map((x, n) =>
    part("walllamp", L(n ? "the right door lamp" : "the left door lamp", n ? "la lámpara derecha" : "la lámpara izquierda"), [
      ink([
        [x, door.y + 18],
        [x, door.y + 8],
      ]),
      glow(x, door.y + 24, 24),
      circle(x, door.y + 22, 6, "yellow"),
    ]),
  ),
  ...[COLS[0] + 140, COLS[3] + 80].map((x, n) =>
    part("bench", L(n ? "the east bench" : "the west bench", n ? "el banco este" : "el banco oeste"), [
      rect(x, G + 16, 90, 9, "wood", 4),
      ink([
        [x + 8, G + 25],
        [x + 8, G + 42],
      ]),
      ink([
        [x + 82, G + 25],
        [x + 82, G + 42],
      ]),
    ]),
  ),
  part(
    "neon",
    L("the neon sign", "el letrero de neón"),
    [rect(MID - 76, L1 + 6, 152, 34, "night"), text(MID, L1 + 30, SCHOOL_NAME, 25, "neon")],
    { milestone: true },
  ),
];

/* --------------------------------------------------- the office and gate */

const OX = 1700;
const GX = 2036;
const OFFICE = [
  part("slab", L("the office foundation", "los cimientos de la oficina"), [rect(OX - 12, slabTop, 264, 18, "stone", 7)]),
  part("wall", L("the office ground floor", "la planta baja de la oficina"), [rect(OX, L1, 240, slabTop - L1, "brick", 12)]),
  part("wall", L("the office upper floor", "la planta alta de la oficina"), [rect(OX, L2, 240, L1 - L2, "brick", 12)]),
  part("roof", L("the office roof", "el techo de la oficina"), [rect(OX - 10, L2 - 18, 260, 18, "roof", 6)]),
  part("antenna", L("the radio mast", "la antena de radio"), [
    ink([
      [OX + 160, L2 - 18],
      [OX + 160, L2 - 170],
    ], "ink", 2),
    ink([
      [OX + 144, L2 - 18],
      [OX + 160, L2 - 120],
      [OX + 176, L2 - 18],
    ]),
    ink([
      [OX + 150, L2 - 60],
      [OX + 170, L2 - 60],
    ]),
  ]),
  part("dish", L("the satellite dish", "la antena parabólica"), [
    circle(OX + 60, L2 - 44, 24, "steel", 6, 12),
    ink([
      [OX + 60, L2 - 34],
      [OX + 60, L2 - 18],
    ]),
  ]),
  part("door", L("the office door", "la puerta de la oficina"), [rect(OX + 18, G - 96, 46, 80, "wood", 9)]),
  part("window", L("the office window", "la ventana de la oficina"), [rect(OX + 168, L1 + 30, 54, 42, "glass")]),
  part("window", L("the upstairs window", "la ventana de arriba"), [rect(OX + 24, L2 + 26, 62, 46, "glass")]),
  part("sign", L("the API sign", "el letrero de la API"), [rect(OX + 82, L1 + 6, 76, 26, "paper"), text(OX + 120, L1 + 25, "/api", 15)]),
  part("tube", L("the message tube", "el tubo de mensajes"), [rect(COLS[4] + 9, 548, OX - COLS[4] - 9, 16, "tube")]),
  part("tube", L("the upstairs tube", "el tubo de arriba"), [rect(OX + 206, L2 + 4, 16, L1 - L2 - 4, "tube")]),
  part("tube", L("the downstairs tube", "el tubo de abajo"), [rect(OX + 206, L1, 16, slabTop - L1 - 40, "tube")]),
  part("station", L("the mail station", "la estación de correo"), [rect(OX + 190, slabTop - 40, 46, 40, "steel", 6)]),
  part("vault", L("the records vault", "la bóveda de registros"), [
    circle(OX + 118, G - 70, 34, "steel", 8),
    circle(OX + 118, G - 70, 12, "paper"),
    ink([
      [OX + 98, G - 70],
      [OX + 138, G - 70],
    ]),
    ink([
      [OX + 118, G - 90],
      [OX + 118, G - 50],
    ]),
  ]),
  part("servers", L("the server racks", "los racks de servidores"), [
    rect(OX + 104, L2 + 26, 30, 124, "night"),
    rect(OX + 142, L2 + 26, 30, 124, "night"),
    ...[0, 1, 2, 3, 4].flatMap((k) => [circle(OX + 112, L2 + 42 + k * 24, 3, "green"), circle(OX + 150, L2 + 42 + k * 24, 3, "cyan")]),
  ]),
  part("fence", L("the fence", "la cerca"), [
    ink([
      [GX - 84, G - 40],
      [GX, G - 40],
    ]),
    ink([
      [GX - 84, G - 16],
      [GX, G - 16],
    ]),
    ...[GX - 78, GX - 50, GX - 22].map((x) =>
      ink([
        [x, G],
        [x, G - 52],
      ]),
    ),
  ]),
  part("posts", L("the gate posts", "los pilares de la puerta"), [
    rect(GX, G - 124, 22, 124, "stone", 6),
    rect(GX + 158, G - 124, 22, 124, "stone", 6),
    rect(GX - 4, G - 132, 30, 10, "stone"),
    rect(GX + 154, G - 132, 30, 10, "stone"),
  ]),
  part("gate", L("the gate", "la puerta de la cerca"), [
    ...[34, 58, 82, 106, 130, 150].map((dx) => GX + dx).map((x) =>
      ink([
        [x, G - 4],
        [x, G - 104],
      ]),
    ),
    ink([
      [GX + 22, G - 100],
      [GX + 158, G - 100],
    ], "ink", 2),
    ink([
      [GX + 22, G - 30],
      [GX + 158, G - 30],
    ], "ink", 2),
  ]),
  part("scanner", L("the badge scanner", "el lector de credenciales"), [
    rect(GX + 4, G - 92, 14, 22, "night"),
    glow(GX + 11, G - 84, 12, "alarm"),
    circle(GX + 11, G - 84, 3, "red"),
  ]),
  part("lock", L("the padlock", "el candado"), [
    rect(GX + 82, G - 74, 26, 22, "yellow", 5),
    ink([
      [GX + 87, G - 74],
      [GX + 87, G - 84],
      [GX + 103, G - 84],
      [GX + 103, G - 74],
    ], "ink", 2),
  ]),
  part(
    "beacon",
    L("the server beacon", "la baliza del servidor"),
    [glow(OX + 160, L2 - 176, 40, "alarm"), circle(OX + 160, L2 - 176, 9, "red", 0)],
    { milestone: true },
  ),
];

/* --------------------------------------------------------- opening day */

const TOWER = { x: MID + 146, w: 108, top: 340 };
const OPENING = [
  ...[MID - 40, MID + 36, COLS[3] + 36, COLS[3] + 112].map((x, n) =>
    part("solar", L(`solar panel ${n + 1}`, `el panel solar ${n + 1}`), [
      poly(
        [
          [x, L2 - 32],
          [x + 64, L2 - 32],
          [x + 74, L2 - 62],
          [x + 10, L2 - 62],
        ],
        "solar",
        0,
      ),
      ink([
        [x + 32, L2 - 32],
        [x + 42, L2 - 62],
      ], "faint"),
      ink([
        [x + 5, L2 - 47],
        [x + 69, L2 - 47],
      ], "faint"),
    ]),
  ),
  part("tower", L("the bell tower", "la torre del campanario"), [
    rect(TOWER.x, TOWER.top, TOWER.w, L2 - 30 - TOWER.top, "brick", 10),
    rect(TOWER.x + 30, TOWER.top + 14, 48, 50, "night"),
  ]),
  part("towerRoof", L("the tower roof", "el techo de la torre"), [
    poly(
      [
        [TOWER.x - 14, TOWER.top + 4],
        [TOWER.x + TOWER.w + 14, TOWER.top + 4],
        [TOWER.x + TOWER.w / 2, TOWER.top - 74],
      ],
      "roof",
      7,
    ),
  ]),
  part("bell", L("the bell", "la campana"), [
    ink([
      [TOWER.x + 54, TOWER.top + 14],
      [TOWER.x + 54, TOWER.top + 22],
    ]),
    poly(
      [
        [TOWER.x + 44, TOWER.top + 24],
        [TOWER.x + 64, TOWER.top + 24],
        [TOWER.x + 72, TOWER.top + 56],
        [TOWER.x + 36, TOWER.top + 56],
      ],
      "yellow",
      5,
    ),
  ]),
  part("clock", L("the clock", "el reloj"), [
    circle(TOWER.x + 54, TOWER.top + 86, 15, "paper"),
    ink([
      [TOWER.x + 54, TOWER.top + 86],
      [TOWER.x + 54, TOWER.top + 76],
    ]),
    ink([
      [TOWER.x + 54, TOWER.top + 86],
      [TOWER.x + 62, TOWER.top + 90],
    ]),
  ]),
  part("cloud", L("the cloud connection", "la conexión a la nube"), [scribble(1600, 170, 96, 44, "cloud")]),
  part("cable", L("the power cable", "el cable de energía"), [
    ink([
      [COLS[3] + 150, L2 - 47],
      [1560, 380],
      [1580, 300],
      [1596, 212],
    ], "ink", 2),
    circle(1596, 212, 5, "cyan"),
  ]),
  part("flagpole", L("the flagpole", "el asta de la bandera"), [
    ink([
      [TOWER.x + TOWER.w / 2, TOWER.top - 74],
      [TOWER.x + TOWER.w / 2, TOWER.top - 150],
    ], "ink", 2),
  ]),
  part("flag", L("the school flag", "la bandera de la escuela"), [
    poly(
      [
        [TOWER.x + TOWER.w / 2, TOWER.top - 150],
        [TOWER.x + TOWER.w / 2 + 64, TOWER.top - 138],
        [TOWER.x + TOWER.w / 2, TOWER.top - 118],
      ],
      "green",
      6,
    ),
    text(TOWER.x + TOWER.w / 2 + 22, TOWER.top - 130, "RO.B.E", 9),
  ]),
  ...[
    [MID, G + 26],
    [MID - 30, G + 58],
    [MID + 12, G + 92],
  ].map(([x, y], n) =>
    part("path", L(`path stones ${n + 1}`, `las piedras del camino ${n + 1}`), [
      circle(x - 14, y, 14, "stone", 5, 7),
      circle(x + 18, y + 4, 12, "stone", 5, 6),
    ]),
  ),
  ...[1650, GX + 240].map((x, n) =>
    part("tree", L(n ? "the gate tree" : "the courtyard tree", n ? "el árbol de la puerta" : "el árbol del patio"), [
      ink([
        [x, G],
        [x, G - 90],
      ], "wood", 3),
      scribble(x, G - 124, 38, 42, "green"),
    ]),
  ),
  part("noticeboard", L("the class notice board", "el tablón de anuncios de la clase"), [
    rect(800, G - 54, 86, 50, "wood", 6),
    rect(808, G - 47, 31, 36, "paper"),
    rect(847, G - 47, 31, 36, "paper"),
    circle(824, G - 44, 2, "red"),
    circle(862, G - 44, 2, "red"),
    ink([[814, G - 34], [833, G - 34]], "cyan", 2),
    ink([[853, G - 34], [872, G - 34]], "red", 2),
  ]),
  ...[MID - 120, MID + 140].map((x, n) =>
    part("lamppost", L(n ? "the east lamppost" : "the west lamppost", n ? "el farol este" : "el farol oeste"), [
      ink([
        [x, G + 60],
        [x, G - 30],
      ], "ink", 2),
      glow(x, G - 36, 30),
      circle(x, G - 38, 8, "yellow"),
    ]),
  ),
  part(
    "ribbon",
    L("the opening ribbon", "el listón de inauguración"),
    [
      ink([
        [door.x - 10, door.y + 40],
        [door.x + 22, door.y + 62],
      ], "red", 3),
      ink([
        [door.x + door.w + 10, door.y + 40],
        [door.x + door.w - 22, door.y + 62],
      ], "red", 3),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => circle(MID - 80 + k * 22, door.y - 40 - (k % 3) * 14, 3, ["pink", "yellow", "cyan", "green"][k % 4])),
    ],
    { milestone: true },
  ),
];

export const WINGS_PARTS = {
  introduction: INTRO,
  tutorial: WORKSHOP,
  1: FRAME,
  2: CLASSROOMS,
  3: FACE,
  4: OFFICE,
  5: OPENING,
};

// Spare parts if a chapter ever has more questions than planned parts.
const spare = (chapter, n) =>
  part("crate", L(`supply crate ${n + 1}`, `la caja de material ${n + 1}`), [
    rect(GX - 40 + (n % 6) * 40, G + 40 + Math.floor(n / 6) * 34, 32, 28, "wood", 7),
  ], { spare: true, chapter });

/* ------------------------------------------------------------- geometry */

function shapePoints(shape) {
  switch (shape.t) {
    case "rect":
      return [
        [shape.x, shape.y],
        [shape.x + shape.w, shape.y + shape.h],
      ];
    case "poly":
    case "line":
      return shape.pts;
    case "circle":
      return [
        [shape.cx - shape.r, shape.cy - shape.ry],
        [shape.cx + shape.r, shape.cy + shape.ry],
      ];
    case "glow":
      return [[shape.cx, shape.cy]];
    case "scribble":
      return [
        [shape.cx - shape.rx, shape.cy - shape.ry],
        [shape.cx + shape.rx, shape.cy + shape.ry],
      ];
    case "text": {
      const length = typeof shape.value === "string" ? shape.value.length : Math.max(shape.value.en.length, shape.value.es.length);
      const half = (length * shape.size * 0.3) | 0;
      return [
        [shape.x - half, shape.y - shape.size],
        [shape.x + half, shape.y + 4],
      ];
    }
    default:
      return [];
  }
}

export function boxOf(shapes) {
  const pts = shapes.flatMap(shapePoints);
  if (!pts.length) return { x: 0, y: 0, w: 0, h: 0 };
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

const union = (boxes) => {
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  return {
    x,
    y,
    w: Math.max(...boxes.map((b) => b.x + b.w)) - x,
    h: Math.max(...boxes.map((b) => b.y + b.h)) - y,
  };
};

/* ------------------------------------------------------------- the plan */

// Maps every question to the part(s) it installs. The last question of a
// chapter always installs the chapter's milestone.
export function buildCampus(courseSteps = []) {
  const byChapter = {};
  courseSteps.forEach((step, index) => {
    const key = chapterKey(step?.group);
    (byChapter[key] ||= []).push(index);
  });

  const jobs = [];
  const parts = [];
  for (const key of CHAPTER_ORDER) {
    const questions = byChapter[key] || [];
    if (!questions.length) continue;
    const plan = WINGS_PARTS[key];
    const assigned = questions.map(() => []);
    const last = questions.length - 1;
    if (questions.length >= plan.length) {
      plan.slice(0, -1).forEach((p, i) => assigned[i].push(p));
      for (let i = plan.length - 1; i < last; i += 1) assigned[i].push(spare(key, i - plan.length + 1));
      assigned[last].push(plan[plan.length - 1]);
    } else {
      plan.forEach((p, i) => assigned[Math.min(i, last)].push(p));
    }
    questions.forEach((index, k) => {
      const jobParts = assigned[k].map((p, j) => {
        const placed = { ...p, id: `${key}-${k}-${j}`, chapter: key, index, box: boxOf(p.shapes) };
        parts.push(placed);
        return placed;
      });
      jobs[index] = {
        index,
        chapter: key,
        position: k,
        total: questions.length,
        isFirst: k === 0,
        isLast: k === last,
        parts: jobParts,
        box: union(jobParts.map((p) => p.box)),
      };
    });
  }
  return { jobs, parts, world: WORLD };
}

export function wingBox(campus, chapter) {
  const boxes = campus.parts.filter((p) => p.chapter === chapter && !p.spare).map((p) => p.box);
  return boxes.length ? union(boxes) : { x: 0, y: 0, w: WORLD.width, h: WORLD.height };
}

// The buildings one can look at up close, and what stands of each by a job.
const BUILDINGS = { workshop: ["tutorial"], hall: ["1", "2", "3"], office: ["4"] };
export function standingBuildings(campus, upTo) {
  return Object.entries(BUILDINGS).flatMap(([id, chapters]) => {
    const boxes = campus.parts.filter((p) => p.index <= upTo && !p.spare && chapters.includes(String(p.chapter))).map((p) => p.box);
    return boxes.length ? [{ id, box: union(boxes) }] : [];
  });
}

/* --------------------------------------------------------------- camera */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Where the camera looks for a job. `anchor` is how far down the screen the
// part sits (0 top, 1 bottom). Returns a CSS transform for the world.
export function cameraFor(box, view, { span, anchor = 0.42, minSpan, maxSpan, loose = false } = {}) {
  const narrow = view.w < 640;
  const lo = minSpan ?? (narrow ? 420 : 760);
  const hi = maxSpan ?? (narrow ? 900 : 1500);
  const want = span ?? clamp(Math.max(box.w * 2.4, box.h * 2.4 * (view.w / Math.max(1, view.h))), lo, hi);
  const k = view.w / want;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  let x = view.w / 2 - cx * k;
  let y = view.h * anchor - cy * k;
  // Keep the world on screen.
  x = clamp(x, view.w - WORLD.width * k, 0);
  y = clamp(y, view.h - WORLD.height * k - (loose ? view.h * 0.8 : 0), Math.max(0, view.h * 0.12));
  return { x, y, k };
}

export function overviewCamera(view, padTop = 70, padBottom = 40) {
  const k = Math.min(view.w / WORLD.width, (view.h - padTop - padBottom) / (WORLD.height - 120));
  return {
    x: (view.w - WORLD.width * k) / 2,
    y: padTop - 120 * k,
    k,
  };
}

export const screenPoint = (point, camera) => ({ x: camera.x + point[0] * camera.k, y: camera.y + point[1] * camera.k });
