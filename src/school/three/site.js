import * as THREE from "three";
import { SCHOOL_NAME } from "../campus.js";
import { noticeBoard, schoolyard } from "./schoolyard.js";
import { measure } from "./clearance.js";
import { group, sides, PI, V } from "./kit.js";

// The six construction phases follow WINGS_PARTS in campus.js. A piece
// is a rigid assembly with a real hinge, axle or pickup point. Positions
// within a job are local to that job, so moving a whole wing is cheap.
const coral = 0xf85c43,
  teal = 0x198d9c,
  trim = 0xfff3cd,
  beam = 0x426689,
  gold = 0xffb728;
// Rendered walls, window frames and the dark doorway behind glazed doors.
const brick = 0xc65842,
  clay = 0xe77a53,
  roof = 0xb53e38,
  stucco = 0xffe3b3,
  plaster = 0xf6ecd8,
  frame = 0x1f7f8c,
  doorway = 0x2a3352;
const colors = [gold, 0x29c6bc, 0xff81a1, 0x9bdf6e, 0x6a9aff, 0xab8aef, 0xff9254, 0x62d9b1];
const ink = "night";

// The campus is a U around a courtyard, every building facing the street
// (+Z): the workshop on the west, the classroom hall set back across the
// courtyard, the office and its gate on the east. The courtyard opens onto
// the street between two lampposts, where the ribbon is cut.
export const SHED_X = -22;
export const HALL_Z = -9.4;
export const ENTRY_Z = 4.6;
export const BACK_FENCE = HALL_Z - 8.5;
export const PAVER_DEPTH = 0.96;
// Classroom window glass, shared by every window so the night theme can
// light the rooms from inside.
export const GLASS = { color: 0x4f8db4, opacity: 0.78 };
// A look inside the hall lifts the facade and tall foreground objects out
// of the sightline to the desks and boards.
export const CUTAWAY = new Set([57, ...range(59, 67), ...range(72, 106), 144, ...range(146, 149)]);
function range(a, b) {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}

export function mix(a, b, t) {
  const ca = new THREE.Color(a),
    cb = new THREE.Color(b);
  return ca.lerp(cb, t).getHex();
}

export function buildSite(parent, kit, language) {
  const { box, ball, drum, bar, hoop, print, glow } = kit;
  const es = language === "es";
  const parts = {};
  let root;
  function job(id, x, y, z) {
    root = group(parent, x, y, z);
    root.name = "build-" + id;
    parts[id] = root;
    root.visible = false;
    return root;
  }
  // Everything that belongs to the classroom hall stands across the courtyard.
  const hall = (id, x, y, z = 0) => {
    job(id, x, y, z + HALL_Z);
    root.userData.front = 0.1 + HALL_Z;
    return root;
  };
  const piece = (x = 0, y = 0, z = 0) => group(root, x, y, z);
  const panel = (c, x, y, z, w, h, d, r = 0.015) => box(piece(x, y, z), c, 0, 0, 0, w, h, d, r);
  const bolt = (p, x, y, z, c = trim, r = 0.06) => {
    drum(p, c, x, y, z, r, 0.055, r, 6, false).rotation.x = PI / 2;
  };
  function sign(text, w, h, c = teal, fg, textY = 0) {
    const p = piece();
    box(p, ink, 0, 0, 0, w, h, 0.16, 0.07);
    box(p, c, 0, 0, 0.09, w - 0.09, h - 0.09, 0.06, 0.04, false);
    print(p, text, 0, textY, 0.13, w - 0.25, h * 0.8, fg);
    return p;
  }
  function bulb(p, x, y, z, r = 0.18, c = 0xffde64) {
    ball(p, glow(c), x, y, z, r).name="bulb";
    ball(p, kit.engine.mat(c, { emissive: c, opacity: 0.15 }), x, y, z, r * 1.55, r * 1.55, r * 1.55, false).name="halo";
  }
  function leaf(p, x, y, z, r, c) {
    ball(p, c, x, y, z, r, r * 0.9, r * 0.9);
    ball(p, 0xc5f080, x - r * 0.34, y + r * 0.59, z + r * 0.33, r * 0.28, r * 0.11, r * 0.17, false).rotation.z = 0.48;
  }
  function flag(c, height, text) {
    drum(piece(0, -height / 2), ink, 0, height / 2, 0, 0.045, height);
    ball(piece(0, height / 2), gold, 0, 0, 0, 0.09);
    const fabric = piece(0, height / 2 - 0.4);
    box(fabric, c, 0.68, 0, 0, 1.36, 0.66, 0.055, 0.02);
    print(fabric, text, 0.68, 0, 0.034, 1.14, 0.48);
  }
  function table(x, y, z, width, c) {
    const p = piece(x, y, z);
    box(p, c, 0, 0.7, 0, width, 0.15, 0.78, 0.045);
    for (const s of sides) {
      box(p, beam, s * (width / 2 - 0.15), 0.33, 0, 0.1, 0.67, 0.54);
      bolt(p, s * (width / 2 - 0.15), 0.56, 0.28);
    }
    return p;
  }
  function pane(p, w, h, c = teal) {
    box(p, c, 0, 0, 0, w, h, 0.15, 0.065);
    box(p, 0x74d4ee, 0, 0, 0.085, w - 0.17, h - 0.18, 0.06, 0.025, false);
    for (const k of [-0.07, 0.1])
      box(p, 0xdafaff, k * w, 0.08 * h, 0.125, 0.085, h * 0.57, 0.014, 0, false).rotation.z = -0.45;
  }
  // Turn an equilateral prism on its side and fit the triangular end
  // between the eaves and ridge. Its base is at the supplied height.
  function gable(parent, color, x, y, z, width, height, depth) {
    const face = drum(parent, color, x, y + height / 3, z, 1, depth, 1, 3, false);
    face.rotation.x = -PI / 2;
    face.scale.set(width / Math.sqrt(3), 1, height / 1.5);
    return face;
  }
  // Workshop. The first answer literally sets the 7 × 6 floor count.
  const shed = SHED_X;
  const work = (id, x, y, z = 0) => job(id, shed + x, y, z);
  work(1, 0, 0.13, -2.1);
  for (let j = 0; j < 6; j++)
    for (let col = 0; col < 7; col++) {
      const i = j % 2 ? 6 - col : col;
      const tile = piece((i - 3) * 1.04, 0, (j - 2.5) * 0.78);
      box(tile, (i + j) % 2 ? 0xb6d0d5 : 0xd7e5dd, 0, 0, 0, 1.03, 0.26, 0.77, 0.035);
    }
  work(2, -3.34, 0.26, -1.98);
  for (const s of sides) {
    const frame = piece(0, 0, s * 1.03);
    for (let i = 0; i < 5; i++) box(frame, 0xffab54, 0, 0.326 + i * 0.65, 0, 0.25, 0.64, 2.04, 0.024);
    print(frame, s < 0 ? "let" : "const", -0.14, 1.62, 0, 1.55, 0.42, "#46352d").rotation.y = -PI / 2;
    box(frame, coral, 0, 1.63, s * 0.93, 0.38, 3.26, 0.19);
    for (const y of [0.24, 2.97]) bolt(frame, 0, y, 1.04, ink, 0.095);
  }
  work(3, 3.34, 0.26, -1.98);
  for (let i = 0; i < 3; i++) {
    const p = piece(0, i * 1.09 + 0.54);
    box(p, 0xffae51, 0, 0, 0, 0.3, 1.08, 4.14, 0.04);
    box(p, teal, 0, 0, 2.03, 0.38, 0.97, 0.28, 0.03);
    bolt(p, 0, 0, 2.19, trim, 0.095);
  }
  work(4, 0, 1.89, -3.98);
  for (let i = 0; i < 3; i++) {
    const p = piece((i - 1) * 2.14);
    for (let j = 0; j < 4; j++) box(p, 0xffcc75, (j - 1.5) * 0.53, 0, 0, 0.525, 3.24, 0.19, 0.015);
    box(p, trim, 0, 1.52, 0.1, 2.14, 0.18, 0.12);
    box(p, teal, 0, -1.54, 0.11, 2.14, 0.18, 0.14);
  }
  for (const s of sides) {
    work(s < 0 ? 5 : 6, 0, 5.26, -1.99);
    for (let i = 0; i < 3; i++) {
      const p = piece(0, 0, (i - 1) * 1.61);
      p.rotation.z = -s * 0.465;
      box(p, coral, s * 2.06, 0, 0, 4.14, 0.21, 1.61, 0.04);
      for (let j = 0; j < 3; j++) box(p, 0xff8552, s * (0.79 + 1.36 * j), 0.13, 0, 1.4, 0.095, 1.6, 0.025);
      box(p, trim, s * 2.06, -0.1, 0.76, 4.16, 0.24, 0.13, 0.025);
      box(p, teal, s * 4.06, -0.07, 0, 0.22, 0.34, 1.6, 0.035);
    }
  }
  work(7, -1.6, 0.26, 0.015);
  for (const s of sides) panel(teal, s * 0.88, 1.28, 0, 0.18, 2.55, 0.32);
  panel(teal, 0, 2.57, 0, 1.96, 0.18, 0.26);
  const door = piece(-0.79, 0, 0);
  box(door, 0x299ead, 0.79, 1.22, 0, 1.54, 2.43, 0.18, 0.04);
  pane(group(door, 0.79, 1.75, 0.095), 1.16, 0.94, trim);
  ball(door, gold, 1.3, 1, 0.2, 0.1);
  print(door, "25", 0.75, 0.76, 0.1, 0.7, 0.42);
  // Close the workshop around its door and display window. The front fits
  // between the two side walls.
  const wall = piece(1.6, 0, -0.155);
  for (const [x, w] of [[-2.85, 0.57], [-0.15, 0.96], [2.92, 0.43]])
    box(wall, clay, x, 1.38, 0, w, 2.76, 0.16);
  box(wall, brick, 1.58, 0.58, 0, 2.52, 1.16, 0.16);
  box(wall, stucco, 1.58, 2.7, 0, 2.52, 0.22, 0.16);
  // The gable goes in last. It passes under the roof's edge, then rises
  // into place, which a full-height wall has no room to do.
  const top = piece(1.6, 0, -0.155);
  gable(top, stucco, 0, 3.335, 0, 6.27, 1.565, 0.12);
  box(top, stucco, 0, 3.055, 0, 6.27, 0.62, 0.12);
  work(8, 1.58, 2.17);
  for (let i = 0; i < 3; i++) pane(piece((i - 1) * 0.81), 0.8, 1.45, trim);
  panel(teal, 0, -0.8, 0, 2.7, 0.16, 0.49);
  // A potted plant on the sill, set in place once the panes are in.
  const plant = piece(-0.75, -0.56, 0.15);
  drum(plant, coral, 0, -0.06, 0, 0.13, 0.2, 0.1);
  ball(plant, "green", 0, 0.12, 0, 0.15, 0.12, 0.15);
  work(9, 2.43, 4.12, -2.9);
  for (let i = 0; i < 5; i++) {
    const p = piece(0, 0.18 + i * 0.34);
    box(p, i === 4 ? trim : 0xcf5131, 0, 0, 0, i === 4 ? 0.96 : 0.71, 0.33, i === 4 ? 0.95 : 0.71, 0.025);
    if (i < 4) box(p, trim, i % 2 ? 0.12 : -0.12, 0, 0.36, 0.026, 0.33, 0.02, 0, false);
    else box(p, ink, 0, 0.17, 0, 0.57, 0.03, 0.58);
  }
  work(10, 0, 3.5, 0.13);
  const placard = sign(es ? "TALLER" : "WORKSHOP", 3.72, 0.87, teal);
  for (const s of sides) bolt(placard, s * 1.71, 0, 0.13, gold);
  work(11, 1.45, 0.26, 0.74);
  table(0, 0, 0, 2.8, "wood");
  panel(teal, 0, 0.42, 0, 2.66, 0.23, 0.16);
  work(12, 1.45, 1.04, 0.74);
  panel(coral, 0, 0.18, 0, 1.1, 0.36, 0.64, 0.055);
  const lid = piece(0, 0.36, -0.32);
  box(lid, 0xff8052, 0, 0.075, 0.32, 1.14, 0.15, 0.66, 0.04);
  bar(lid, ink, [-0.24, 0.22, 0.32], [0.24, 0.22, 0.32], 0.07);
  print(lid, "tools", 0, 0.07, 0.66, 0.45, 0.16);
  panel(gold, 0, 0.31, 0.34, 0.2, 0.17, 0.04);
  work(13, -2.9, 2.47, 0.08);
  bar(piece(), ink, [0, 0, 0], [0, 0, 0.57], 0.054);
  drum(piece(0, -0.13, 0.56), teal, 0, 0, 0, 0.09, 0.23, 0.33);
  bulb(piece(0, -0.32, 0.56), 0, 0, 0, 0.21);
  for (let i = 0; i < 2; i++) {
    work(14 + i, -4.37 + i * 0.04, i ? 1.58 : 0.56, 0.04);
    const w = 1.08 - 0.17 * i;
    for (let k = 0; k < 4; k++) panel("wood", ((k - 1.5) * w) / 4, 0, 0, w / 4, w, w);
    for (const s of sides) panel(0xba6739, 0, s * w * 0.4, w * 0.51, w + 0.06, 0.12, 0.07);
    panel(0xe18840, 0, 0, w * 0.56, w * 1.21, 0.14, 0.065).rotation.z = i ? -0.68 : 0.68;
  }
  // The ladder leans on the front edge of the roof.
  work(16, 3.82, 0, 1.5);
  for (const s of sides) panel(beam, s * 0.33, 1.71, -0.5, 0.09, 3.58, 0.105).rotation.x = -0.29;
  for (let i = 0; i < 7; i++) panel(gold, 0, 0.3 + i * 0.47, -0.09 - i * 0.14, 0.74, 0.088, 0.15);
  work(17, 0, 6.16, -1.1);
  flag(0xf44986, 1.86, "{ }");

  // Load-bearing frame. Distinct structural mechanisms share a grid.
  hall(18, 0, 0.17, -2.8);
  for (let i = 0; i < 4; i++) {
    const slab = piece((i - 1.5) * 6);
    box(slab, "stone", 0, 0, 0, 6, 0.34, 6.35, 0.04);
    box(slab, beam, 0, 0, 3.17, 5.91, 0.15, 0.06);
    for (const s of sides) bolt(slab, 2.73 * s, 0, 3.22);
  }
  for (const floor of [0, 1]) {
    const base = 0.34 + floor * 3.8;
    for (let i = 0; i < 5; i++) {
      const id = (floor ? 28 : 19) + i;
      hall(id, (i - 2) * 6, base, -0.04);
      const n = [2, 3, 1, 2, 3, 4, 4, 3, 5, 8][i + 5 * floor];
      // A pair of piers carries the central bay across the lobby.
      // Lift each side at a real attachment point, then bridge the gap.
      const piers = i === 2 ? [-1.65, 1.65] : [0];
      for (let j = 0; j < n; j++) {
        const h = 3.48 / n;
        for (const x of piers) {
          const segment = piece(x, j * h, 0);
          box(segment, brick, 0, h / 2, 0, 0.47, h, 0.44, 0.02);
          box(segment, clay, 0, h / 2, 0.226, 0.32, h - 0.065, 0.045, 0.01, false);
          box(segment, j ? brick : trim, 0, 0.045, 0, 0.5, 0.09, 0.52, 0.01);
          bolt(segment, 0, 0.19, 0.26, gold, 0.045);
        }
      }
      const cap = piece(0, 3.38);
      box(cap, trim, 0, 0, 0, i === 2 ? 3.88 : 0.58, 0.19, 0.56, 0.025);
    }
    for (let i = 0; i < 4; i++) {
      hall((floor ? 33 : 24) + i, (i - 1.5) * 6, base + 3.64, -2.8);
      const n = [2, 6, 2, 4, 3, 2, 4, 1][i + floor * 4];
      for (let j = 0; j < n; j++) {
        const w = 6 / n,
          p = piece((j - (n - 1) / 2) * w);
        box(p, beam, 0, 0, 0, w, 0.32, 6.21, 0.02);
        box(p, floor ? brick : trim, 0, 0, 3.11, w - 0.055, 0.16, 0.04, 0.01, false);
        bolt(p, -w * 0.5 + 0.13, 0, 3.15);
      }
    }
  }
  hall(37, 0, 3.78, -0.2);
  for (let i = 0; i < 4; i++)
    for (const s of sides) {
      const x = (i - 1.5) * 6 + s * 2.4;
      const p = piece(Math.abs(x) < 1 ? -s * 2.23 : x, -0.4, 0);
      box(p, trim, 0, 0.1, 0, 0.18, 1.08, 0.2, 0.026).rotation.z = s * -0.79;
      bolt(p, 0, 0, 0.13);
    }
  // The foundation stone stands at the hall's west corner, by the walk.
  hall(38, -10.3, 0.49, 1.05);
  const stone = sign("if (frame) ✓", 2.39, 0.78, "stone", "#3b3048");
  box(stone, "stone", 0, -0.44, 0, 2.55, 0.1, 0.34, 0.02);

  // Classrooms have depth: pastel walls over a painted dado, a strip of
  // clerestory glass above the board, a cork board and a clock. The
  // street wall closes over the furnished rooms in the next phase.
  const room = (id, i, dy, z = 0) => hall(id, ((i % 4) - 1.5) * 6, 0.34 + Math.floor(i / 4) * 3.8 + dy, z);
  for (let i = 0; i < 8; i++) {
    const c = colors[i],
      count = [3, 2, 2, 3, 5, 2, 4, 3][i];
    const tint = mix(c, plaster, 0.7),
      floor = mix(c, 0xcdbfa6, 0.76);
    room(39 + i * 2, i, 0, -5.55);
    for (let j = 0; j < count; j++) {
      const w = 5.97 / count;
      const wall = piece((j - (count - 1) / 2) * w, 0, 0);
      box(wall, tint, 0, 1.74, 0, w, 3.48, 0.2);
      box(wall, mix(c, plaster, 0.25), 0, 0.47, 0.105, w, 0.94, 0.012, 0, false);
      box(wall, trim, 0, 0.95, 0.11, w, 0.07, 0.035, 0, false);
      box(wall, trim, 0, 3.2, 0.104, w - 0.12, 0.42, 0.012, 0, false);
      box(wall, 0xcdeef6, 0, 3.2, 0.112, w - 0.26, 0.3, 0.012, 0, false);
      // The floor finish rolls out from the wall once it stands.
      const finish = group(wall, 0, 0, 0);
      finish.name = "finish";
      box(finish, floor, 0, 0.02, 2.07, w, 0.05, 4.14);
      // The long gallery connects all four classrooms to the west stair.
      box(finish, 0xffda98, 0, 0.02, 4.97, w, 0.05, 1.66);
      box(finish, teal, 0, 0.05, 4.32, w, 0.012, 0.095, 0, false);
    }
    for (const s of sides) {
      const wall = piece(s * 2.88, 0, 2);
      const outside = (i % 4 === 0 && s < 0) || (i % 4 === 3 && s > 0);
      // Side walls stand between the back wall and the piers.
      box(wall, outside ? stucco : plaster, 0, 1.76, 0.11, 0.16, 3.42, 3.94);
      box(wall, c, 0, 0.18, 0.11, 0.19, 0.26, 3.94);
      box(wall, frame, 0, 1.76, 2.09, 0.2, 3.42, 0.14);
      if (outside) {
        // Leave an actual opening at the top landing.
        if (i === 4) {
          box(wall, stucco, 0, 2.92, 2.67, 0.16, 1.12, 1.14);
          box(wall, frame, 0, 1.2, 3.16, 0.17, 2.32, 0.16);
        } else box(wall, stucco, 0, 1.76, 2.67, 0.16, 3.42, 1.14);
      }
      // Mirror the entrances about the lobby so their uprights sit
      // outside the boards when viewed from the middle of the yard.
      if (s === (i % 4 < 2 ? -1 : 1)) {
        const lintel = group(wall, -s * 0.68, 2.81, 2.09);
        box(lintel, frame, 0, 0, 0, 1.36, 0.16, 0.15);
        box(lintel, frame, -s * 0.68, -1.39, 0, 0.12, 2.8, 0.15);
        box(lintel, c, 0, 0.14, 0.08, 0.94, 0.44, 0.1, 0.04);
        print(lintel, String(101 + (i % 4) + 100 * Math.floor(i / 4)), 0, 0.14, 0.14, 0.72, 0.33, "#203652");
      }
      // Each room's own wall decor faces inward.
      const inside = -s * 0.088;
      if (s < 0) {
        box(wall, 0xc79a5e, inside, 1.9, -0.55, 0.016, 0.95, 1.55, 0, false);
        for (let k = 0; k < 3; k++)
          box(wall, [trim, gold, c][k], -s * 0.098, 1.95 + (k % 2) * 0.22, -1.05 + k * 0.48, 0.008, 0.3, 0.26, 0, false);
        if (i === 6) {
          // Room 203 is the art room: every other classroom, plus a sink.
          const basin = group(wall, 0.35, 0, -1.28);
          box(basin, 0xfafcff, 0, 0.44, 0, 0.5, 0.88, 0.82, 0.05);
          box(basin, frame, 0, 0.92, 0, 0.6, 0.13, 0.98, 0.05);
          box(basin, 0x58b7d6, 0.03, 0.985, 0, 0.38, 0.02, 0.68, 0, false);
          bar(basin, 0x7e92ab, [-0.2, 0.95, 0], [-0.2, 1.4, 0], 0.045);
          bar(basin, 0x7e92ab, [-0.2, 1.4, 0], [0.09, 1.33, 0], 0.045);
          for (const t of sides) ball(basin, t < 0 ? coral : 0x3f86e8, -0.19, 1.04, t * 0.2, 0.06, 0.06, 0.06, false);
        }
      } else {
        drum(wall, trim, inside, 2.78, -0.4, 0.21, 0.04, 0.21, 20, false).rotation.z = PI / 2;
        box(wall, ink, -s * 0.112, 2.83, -0.4, 0.006, 0.12, 0.024, 0, false);
        box(wall, ink, -s * 0.112, 2.78, -0.34, 0.006, 0.024, 0.13, 0, false);
        // A low bookcase in the back corner, beside the board.
        box(wall, "wood", -s * 0.13, 0.56, -1.45, 0.1, 1.12, 0.9, 0.02);
        for (let shelf = 0; shelf < 4; shelf++)
          box(wall, "wood", -s * 0.3, 0.11 + shelf * 0.34, -1.45, 0.44, 0.06, 0.9);
        for (let shelf = 0; shelf < 3; shelf++)
          for (let k = 0; k < 4; k++)
            box(wall, colors[(i + k + shelf * 2) % 8], -s * 0.33, 0.28 + shelf * 0.34, -1.72 + k * 0.17, 0.26, 0.24 - (k % 2) * 0.04, 0.12, 0, false);
      }
      // The upper floor opens onto the outside stair at the west end.
      if (i === 4 && s < 0) {
        box(wall, frame, s * 0.09, 1.2, 2.7, 0.03, 2.3, 1.06, 0, false);
        box(wall, 0x299ead, s * 0.105, 1.16, 2.7, 0.03, 2.2, 0.92, 0, false);
        ball(wall, gold, s * 0.13, 1.06, 2.4, 0.05, 0.05, 0.05, false);
      }
    }
    room(40 + i * 2, i, 0, -3.02);
    const board = piece(0, 2.15, -2.26);
    box(board, trim, 0, 0, 0, 3.67, 1.65, 0.14, 0.04);
    box(board, "board", 0, 0, 0.08, 3.52, 1.5, 0.05);
    box(board, trim, 0, -0.85, 0.12, 3.3, 0.05, 0.14, 0, false);
    print(
      board,
      [
        es ? "{ fila, asiento }" : "{ row, seat }",
        "...original",
        es ? "new Pupitre()" : "new Desk()",
        "this",
        "filter()",
        "25",
        es ? "{ ...pupitre }" : "{ ...desk }",
        "5 + 3 = 8",
      ][i],
      0,
      0,
      0.11,
      3,
      0.64,
    );
    const columns = i === 7 ? 4 : 3;
    // In 103 and 104 the desk behind the door post goes in before its neighbour.
    for (const j of i === 2 || i === 3 ? [0, 1, 2, 3, 5, 4] : Array(2 * columns).keys()) {
      const x = ((j % columns) - (columns - 1) * 0.5) * (columns === 4 ? 1.27 : 1.65);
      const p = table(x, 0.05, j < columns ? -1.04 : 0.56, columns === 4 ? 1.05 : 1.32, i === 1 ? ink : "wood");
      const seat = colors[(i + j + 2) % 8];
      // Seat backs toward the gallery, with the board in front of the desks.
      box(p, seat, 0, 0.39, 0.54, 0.63, 0.12, 0.56, 0.05);
      box(p, seat, 0, 0.75, 0.81, 0.63, 0.69, 0.09, 0.04).name = "chair-back";
      for (const side of sides) box(p, beam, side * 0.23, 0.18, 0.54, 0.07, 0.36, 0.42);
      const book = group(p, j % 2 ? -0.1 : 0.1, 0.81, 0);
      book.rotation.y = 0.17 * ((j % 3) - 1);
      box(book, seat, 0, 0, 0, 0.55, 0.07, 0.38, 0.015);
      box(book, trim, 0, 0.045, 0, 0.51, 0.02, 0.34, 0, false);
    }
  }
  // The outside stair climbs the west end to the upper floor's side door.
  hall(55, -13.96, 0.34, -0.7);
  for (let i = 0; i < 10; i++) {
    const stair = piece((i - 4.5) * 0.35, 0.19 + i * 0.38);
    box(stair, "stone", 0, 0, 0, 0.35, 0.38, 1.78);
    box(stair, coral, 0, 0.17, 0, 0.4, 0.055, 1.81);
    if (i % 3 === 0) drum(stair, teal, 0, 0.63, 0.83, 0.043, 1.15);
    if (i === 9) {
      box(stair, "stone", 0.235, 0, -0.3, 0.4, 0.38, 1.1);
      box(stair, coral, 0.235, 0.17, -0.3, 0.4, 0.055, 1.12, 0, false);
    }
  }
  bar(piece(), teal, [-1.63, 1.33, 0.83], [1.63, 4.83, 0.83], 0.073, true);
  // Hang the class banner inside the upstairs gallery.
  hall(56, 0, 7.25, -1.19);
  const banner = sign("new Classroom() × 8", 3.88, 0.56, teal);
  for (const s of sides) box(banner, gold, s * 1.72, 0.32, -0.04, 0.08, 0.18, 0.08);

  // Recessed doors between two brick piers. A glazed arch above the
  // canopy brings light into the gallery on the upper floor.
  hall(57, 0, 0.34, 0.56);
  const portal = piece();
  for (const s of sides) {
    box(portal, brick, s * 1.96, 1.74, 0.16, 1.22, 3.48, 1.02);
    box(portal, trim, s * 1.42, 1.4, 0.71, 0.19, 2.8, 0.16);
    box(portal, clay, s * 2.29, 1.74, 0.7, 0.49, 3.48, 0.23);
    for (const y of [0.21, 2.85]) box(portal, trim, s * 2.29, y, 0.71, 0.61, 0.28, 0.34);
    for (let j = 0; j < 5; j++) box(portal, clay, s * (1.67 + 0.18 * (j % 2)), 0.68 + j * 0.44, 0.68, 0.32, 0.16, 0.035, 0, false);
  }
  box(portal, brick, 0, 3.05, 0.15, 2.73, 0.88, 1.02);
  box(portal, trim, 0, 2.7, 0.7, 2.94, 0.16, 0.16);
  for (const s of sides) {
    const leaf = piece(s * 1.33, 0, 0.23);
    box(leaf, teal, -s * 0.66, 1.31, 0, 1.31, 2.62, 0.18, 0.035);
    pane(group(leaf, -s * 0.66, 1.71, 0.1), 1.06, 1.5, trim);
    box(leaf, frame, -s * 0.66, 1.73, 0.24, 1.01, 0.07, 0.04);
    box(leaf, frame, -s * 0.66, 0.48, 0.1, 1.06, 0.65, 0.05, 0.03);
    bar(leaf, gold, [-s * 1.1, 0.84, 0.2], [-s * 1.1, 1.35, 0.2], 0.07, true);
  }
  hall(58, 0, 0, 1.75);
  for (let i = 0; i < 2; i++) {
    panel("stone", 0, 0.085 + i * 0.17, -i * 0.55, 5.55 - i * 0.42, 0.17, 1.48);
    panel(trim, 0, 0.14 + i * 0.17, 0.74 - i * 0.55, 5.55 - i * 0.42, 0.066, 0.05);
  }
  hall(59, 0, 3.31, 0.68);
  for (let i = -3; i <= 3; i++) {
    // Just inside the wall panels either side, which slide in past it.
    const flap = piece(i * 0.745);
    box(flap, teal, 0, 0, 0.79, 0.745, 0.16, 1.65, 0.02).rotation.x = 0.1;
    box(flap, trim, 0, -0.09, 1.57, 0.745, 0.17, 0.12, 0.022);
    if (Math.abs(i) === 3) bar(flap, frame, [0, -0.72, 0.62], [0, -0.1, 1.38], 0.075);
  }
  const glass = kit.engine.mat(GLASS.color, { opacity: GLASS.opacity });
  const arch = piece(0, 2.55, 0);
  box(arch, brick, 0, 0.05, 0, 5.17, 4.16, 1.18);
  for (const s of sides) {
    box(arch, clay, s * 2.29, 0, 0.6, 0.49, 4.12, 0.25);
    for (const y of [-1.42, 1.84]) box(arch, trim, s * 2.29, y, 0.64, 0.63, 0.24, 0.34);
  }
  for (const [r, z, c] of [[1.57, 0.62, trim], [1.38, 0.69, frame], [1.27, 0.75, glass]]) {
    drum(arch, c, 0, 0.2, z, r, 0.1, r, 36, false).rotation.x = PI / 2;
    box(arch, c, 0, -0.61, z, r * 2, 1.64, 0.11, 0, false);
  }
  for (let n = 1; n < 6; n++)
    bar(arch, trim, [0, 0.2, 0.82], [1.31 * Math.cos(n * PI / 6), 0.2 + 1.31 * Math.sin(n * PI / 6), 0.82], 0.04);
  for (const x of [-0.45, 0.45]) box(arch, trim, x, -0.55, 0.82, 0.085, 1.57, 0.06);
  box(arch, trim, 0, 0.2, 0.82, 2.66, 0.12, 0.07);
  box(arch, trim, 0, -1.44, 0.79, 3.36, 0.16, 0.36);
  box(arch, trim, 0, 2.03, 0.1, 5.23, 0.26, 1.74);
  box(arch, trim, 0, -1.99, 0.62, 5.23, 0.93, 0.51, 0.08);
  box(arch, doorway, 0, -1.99, 0.89, 5.05, 0.79, 0.1, 0.04);
  // One precast panel per pane of the lesson, floor to beam: a rendered
  // wall with tall classroom windows punched through it and solid piers
  // between them. Each window is set back in its reveal behind a frame,
  // a centre mullion and a transom. The head and sill courses are their
  // own pieces.
  function windowPanel(p, w) {
    const bottom = -1.91,
      top = 1.57,
      sill = -0.96,
      head = 1.0;
    const count = Math.max(1, Math.round(w / 1.45));
    const pier = 0.3;
    const open = Math.min(1.05, (w - (count + 1) * pier) / count);
    const gap = (w - count * open) / (count + 1);
    const mid = (sill + head) / 2,
      tall = head - sill;
    box(p, brick, 0, (bottom + sill) / 2, 0, w, sill - bottom, 0.16);
    for (let j = 0; j < Math.ceil(w); j++) {
      // Each accent brick stays on its own panel.
      const x = (j + 0.5 - Math.ceil(w) / 2) * Math.min(0.73, (w - 0.46) / Math.max(1, Math.ceil(w) - 1));
      box(p, clay, x, bottom + 0.18 * (1 + j % 3), 0.083, 0.43, 0.13, 0.013, 0, false);
    }
    box(p, stucco, 0, (head + top) / 2, 0, w, top - head, 0.16);
    for (let k = 0; k <= count; k++) {
      const x = -w / 2 + k * (gap + open) + gap / 2;
      box(p, stucco, x, mid, 0, gap, tall, 0.16);
    }
    for (let k = 0; k < count; k++) {
      const x = -w / 2 + gap + k * (gap + open) + open / 2;
      box(p, glass, x, mid, -0.035, open, tall, 0.03, 0, false);
      for (const s of sides) box(p, frame, x + s * (open / 2 - 0.035), mid, -0.005, 0.07, tall, 0.07, 0, false);
      for (const y of [sill + 0.035, head - 0.035, sill + tall * 0.68]) box(p, frame, x, y, -0.005, open, 0.07, 0.07, 0, false);
      if (open > 0.75) box(p, frame, x, sill + (tall * 0.68) / 2, -0.005, 0.05, tall * 0.68, 0.06, 0, false);
      box(p, 0xd8f4fb, x - open * 0.18, mid + 0.25, -0.012, 0.045, 0.62, 0.006, 0, false).rotation.z = -0.5;
      box(p, trim, x, sill - 0.04, 0.1, open + 0.14, 0.08, 0.2, 0.015);
    }
  }
  for (let i = 0; i < 8; i++) {
    const nearDoor = i % 4 === 1 || i % 4 === 2;
    const w = nearDoor ? 3.16 : 5.58,
      x = nearDoor ? (i % 4 === 1 ? -1.21 : 1.21) : 0;
    room(60 + i, i, 1.91, 0.14);
    root.position.x += x;
    const n = [2, 3, 1, 2, 1, 2, 3, 4][i];
    for (let j = 0; j < n; j++) windowPanel(piece(((j - (n - 1) / 2) * w) / n), w / n);
    for (const s of sides) box(piece(0, s * 1.16), trim, 0, 0, 0.06, w, 0.14, 0.24, 0.02);
    panel(frame, 0, -1.3, 0.12, w + 0.12, 0.1, 0.3);
    room(72 + i, i, 0.34, 0.3);
    root.position.x += x;
    const strips = [2, 3, 4, 1, 2, 5, 3, 3][i];
    for (let k = 0; k < strips; k++) {
      const stripe = piece(((k - (strips - 1) / 2) * w) / strips);
      box(stripe, mix(brick, colors[(i + 3) % 8], 0.12), 0, 0, 0, w / strips, 0.44, 0.12);
      const logo = ["✓", "</>", "•••", "∅", "▰", "ƒ", "◇", "↻"][i];
      print(stripe, logo, 0, 0, 0.061, 0.34, 0.26, "#ffdda0");
    }
    // Gooseneck lamps over each window band, mounted on the head course.
    room(90 + i, i, 3.07, 0.95);
    root.position.x += x;
    const bulbs = [2, 1, 3, 4, 3, 2, 1, 3][i];
    for (let k = 0; k < bulbs; k++) {
      const lamp = piece((k - (bulbs - 1) / 2) * Math.min(1.25, w / bulbs));
      const len = 0.24 + (k % 2) * 0.06;
      box(lamp, ink, 0, 0, -0.37, 0.05, 0.05, 0.74);
      drum(lamp, ink, 0, -len / 2, 0, 0.02, len);
      drum(lamp, frame, 0, -len, 0, 0.07, 0.15, 0.22);
      bulb(piece(lamp.position.x, -len - 0.09), 0, 0, 0, 0.11);
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 6;
    // Each section carries both slopes and a ridge cap. The opening-day
    // collectors follow the pitch of the front slope.
    hall(68 + i, x, 8.14, -2.8);
    for (let k = 0; k < 3 + i; k++) {
      const w = 6 / (3 + i);
      const rim = piece((k - (2 + i) / 2) * w);
      box(rim, brick, 0, 0, 0, w, 0.36, 6.61);
      box(rim, trim, 0, 0.12, 0, w, 0.16, 6.85);
      for (const side of sides) {
        const slope = group(rim, 0, 1.02, side * 1.73);
        slope.rotation.x = side * Math.atan(0.5);
        box(slope, roof, 0, 0, 0, w, 0.19, 3.9, 0, false);
        for (let j = 0; j < 5; j++)
          box(slope, j % 2 ? 0xd9553b : 0xde5d40, 0, 0.112, j * 0.77 - 1.54, w, 0.058, 0.76, 0, false);
        box(slope, clay, w / 2, 0.14, 0, 0.05, 0.05, 3.89, 0, false);
      }
      if ((i === 0 && k === 0) || (i === 3 && k === 5)) {
        const end = group(rim, (i ? 1 : -1) * (w / 2 - 0.09), 0.19, 0);
        end.rotation.y = PI / 2;
        gable(end, stucco, 0, 0, 0, 6.6, 1.63, 0.15);
      }
      box(rim, brick, 0, 1.96, 0, w, 0.19, 0.33, 0.06);
    }
    const inner = i === 1 || i === 2;
    const sideBay = inner ? (i === 1 ? -1.21 : 1.21) : 0;
    const slatWidth = inner ? 0.45 : 0.78;
    // Louvred sunshades over the upper windows, one blade per section.
    room(80 + i, i + 4, 3.4, 0.19);
    root.position.x += sideBay;
    for (let j = 0; j < 7; j++) {
      const slat = piece((j - 3) * slatWidth);
      box(slat, frame, 0, -0.12, 0.5, slatWidth - 0.02, 0.05, 0.95, 0.01).rotation.x = 0.18;
      box(slat, trim, 0, -0.2, 0.97, slatWidth, 0.1, 0.05, 0.01);
      if (j % 2 === 0) bar(slat, ink, [0, 0.06, 0.04], [0, -0.17, 0.92], 0.018);
    }
    // Window boxes on brackets under the upper sills.
    room(98 + i, i + 4, 0.84, 0.68);
    root.position.x += sideBay;
    const boxWidth = inner ? 2.92 : 4;
    const tub = panel(teal, 0, 0, 0, boxWidth, 0.36, 0.65, 0.06);
    for (const s of sides) box(tub.parent, ink, s * boxWidth * 0.36, -0.26, -0.1, 0.07, 0.16, 0.46, 0, false);
    panel(0x86513d, 0, 0.16, 0, boxWidth - 0.14, 0.06, 0.57);
    for (let j = 0; j < (i === 3 ? 2 : 5); j++) {
      const plant = piece(i === 3 ? (j - 0.5) * 1.43 : (j - 2) * (inner ? 0.54 : 0.73), 0.16);
      const h = 0.38 + ((j + i) % 3) * 0.16;
      drum(plant, 0x439c5c, 0, h / 2, 0, 0.035, h);
      ball(plant, "green", -0.1, h * 0.46, 0, 0.19, 0.08, 0.08, false).rotation.z = -0.52;
      for (let k = 0; k < 5; k++)
        ball(
          plant,
          colors[(i + j) % 6],
          0.14 * Math.sin(k * 1.257),
          h + 0.14 * Math.cos(k * 1.257),
          0,
          0.12,
          0.12,
          0.08,
          false,
        );
      ball(plant, gold, 0, h, 0.08, 0.104);
    }
  }
  // Each letter and dot goes up before the crew lights the marquee.
  for (const [i, character] of [...SCHOOL_NAME].entries()) {
    hall(84 + i, (i - 2.5) * 0.54, 3.87, 1.69);
    panel(doorway, 0, 0, 0, 0.43, 0.62, 0.08);
    const glyph = piece(0, 0, 0.05);
    box(glyph, doorway, 0, 0, -0.006, 0.42, 0.6, 0.01, 0, false);
    print(glyph, character, 0, -0.055, 0.005, 0.43, 0.52, "#ffedbc");
  }
  for (const s of sides) {
    hall(s < 0 ? 102 : 103, s * 1.85, 2.19, 1.35);
    box(piece(), ink, 0, 0, 0, 0.23, 0.7, 0.22);
    hoop(piece(0, 0, 0.15), gold, 0, 0, 0, 0.31, 0.06);
    bulb(piece(0, 0, 0.18), 0, 0, 0, 0.22);
    // Courtyard benches face the street from the lawn.
    hall(s < 0 ? 104 : 105, s * 8.9, 0, 3.4);
    for (const k of sides) panel(teal, 1.24 * k, 0.38, 0, 0.22, 0.76, 0.78);
    for (let i = 0; i < 4; i++) panel("wood", 0, 0.78, i * 0.24 - 0.36, 3.3, 0.14, 0.225);
    for (let i = 0; i < 2; i++) panel("wood", 0, 1.07 + i * 0.26, -0.43, 3.3, 0.25, 0.13);
  }
  hall(106, 0, 3.87, 1.87);
  const name = sign(SCHOOL_NAME, 5.43, 0.98, frame, "#fff8d7", -0.11);
  for (const s of sides) {
    box(name, glow(gold), 0, 0.43 * s, 0.13, 5.14, 0.035, 0.03, 0, false);
    bolt(name, s * 2.36, 0, 0.13, gold, 0.08);
  }

  // Server office and front gate.
  const office = (id, x, y, z = 0) => job(id, 17.3 + x, y, z);
  office(107, 0, 0.17, -2);
  for (let k = 0; k < 4; k++) panel(beam, (k - 1.5) * 1.62, 0, 0, 1.62, 0.34, 4.6);
  for (const i of [0, 1]) {
    office(108 + i, 0, 0.34 + i * 3.8, -2.16);
    for (let j = 0; j < 5; j++) {
      const course = piece(0, j * 0.71 + 0.355);
      box(course, 0xe47559, 0, 0, 0, 6, 0.697, 4.16, 0.02);
      for (let k = 0; k < 4; k++)
        box(course, "brick", -2.62 + k * 1.49 + (j % 2) * 0.7, 0, 2.083, 0.04, 0.68, 0.02, 0, false);
    }
    panel(trim, 0, 3.68, 0, 6.22, 0.26, 4.41);
  }
  office(110, 0, 8.07, -2.14);
  for (let k = 0; k < 6; k++) panel(teal, k - 2.5, 0, 0, 1, 0.31, 4.63);
  office(111, 1.42, 8.22, -2);
  for (let k = 0; k < 4; k++) {
    const p = piece(0, k * 0.86);
    drum(p, k % 2 ? trim : coral, 0, 0.43, 0, 0.13 - k * 0.021, 0.86, 0.15 - k * 0.021);
    if (k < 3) for (const s of sides) bar(p, ink, [s * (0.84 - k * 0.25), 0, 0], [s * (0.59 - k * 0.25), 0.88, 0], 0.042);
  }
  office(112, -1.34, 8.22, -1);
  drum(piece(), ink, 0, 0.49, 0, 0.11, 0.98);
  const dish = piece(0, 0.96);
  dish.rotation.z = 0.58;
  drum(dish, "steel", 0, 0, 0, 1.04, 0.4, 0.38);
  drum(dish, trim, 0, 0.212, 0, 1, 0.03);
  drum(dish, ink, 0, 0.54, 0, 0.045, 0.73);
  ball(dish, coral, 0, 0.92, 0, 0.145);
  office(113, -1.96, 0.34, 0.05);
  panel(ink, 0, 1.28, 0, 1.67, 2.56, 0.22);
  for (const s of sides) {
    const p = piece(s * 0.377, 1.22, 0.13);
    box(p, teal, 0, 0, 0, 0.74, 2.42, 0.19);
    pane(group(p, 0, 0.55, 0.11), 0.53, 0.86, trim);
  }
  for (const i of [0, 1]) {
    office(114 + i, i ? -1.74 : 1.54, 2.25 + i * 3.82);
    for (let j = 0; j <= 1 + i; j++) pane(piece((j - (1 + i) * 0.5) * (0.91 - i * 0.25)), 0.9 - i * 0.25, 1.61, trim);
    panel(ink, 0, -0.85, 0, 2.21, 0.13, 0.41);
  }
  office(116, -1.91, 3.35, 0.16);
  sign("/api", 1.56, 0.58, frame, "#ffedbc");
  // The message tube crosses above the office windows, then turns
  // down the east jamb to the mail slot.
  for (const [i, [x, y, length]] of [[0, 7.44, 5.22], [2.61, 5.73, 3.42], [2.61, 2.59, 2.88]].entries()) {
    office(117 + i, x, y, 0.26);
    for (let j = 0; j < 4; j++) {
      const d = ((j - 1.5) * length) / 4;
      const tube = piece(i ? 0 : d, i ? -d : 0);
      if (!i) {
        tube.rotation.z = PI / 2;
        if (j === 0) drum(tube, beam, 0, length / 8, -0.2, 0.21, 0.43).rotation.x = PI / 2;
        if (j === 3) ball(tube, beam, 0, -length / 8, 0, 0.2);
      }
      drum(tube, 0x75e6dd, 0, 0, 0, 0.144, length / 4);
      drum(tube, beam, 0, length / 8, 0, 0.2, 0.078);
    }
  }
  office(120, 2.49, 0.77, 0.29);
  panel(teal, 0, 0, 0, 0.97, 0.97, 0.77, 0.08);
  panel(gold, 0, 0.19, 0.39, 0.71, 0.13, 0.08);
  office(121, 0.15, 1.69, 0.19);
  const safe = piece();
  drum(safe, beam, 0, 0, 0, 1.01, 0.38, 1.01, 24).rotation.x = PI / 2;
  hoop(safe, trim, 0, 0, 0.22, 0.8, 0.054);
  const dial = piece(0, 0, 0.29);
  for (let i = 0; i < 3; i++) box(dial, gold, 0, 0, 0, 1.07, 0.09, 0.16).rotation.z = (i * PI) / 3;
  bolt(dial, 0, 0, 0.11, trim, 0.21);
  office(122, 0.71, 4.4, 0.12);
  const layers = ["express()", "express.json()", "app.get()", "res.json()", "})", "listen(3000)"];
  for (let k = 0; k < 6; k++) {
    const unit = piece(0, k * 0.505);
    box(unit, ink, 0, 0.25, 0, 2, 0.49, 0.48, 0.06);
    for (let j = 0; j < 3; j++) bolt(unit, -0.76 + 0.22 * j, 0.25, 0.26, glow(0x64ffb8));
    box(unit, beam, 0.38, 0.25, 0.24, 1.14, 0.32, 0.07);
    print(unit, layers[k], 0.38, 0.25, 0.284, 1.05, 0.19);
  }
  job(123, 21.58, 0, 0.11);
  for (let i = 0; i < 5; i++) panel(teal, (i - 2) * 0.46, 0.83, 0, 0.16, 1.66, 0.21);
  for (const y of [0.35, 1.22]) panel(beam, 0, y, 0, 2.36, 0.15, 0.2);
  job(124, 24.74, 0, 0.16);
  for (const s of sides) {
    const p = piece(2.04 * s);
    box(p, beam, 0, 1.56, 0, 0.51, 3.12, 0.6);
    box(p, gold, 0, 3.1, 0, 0.71, 0.22, 0.74, 0.065);
  }
  job(125, 24.74, 0, 0.16);
  // Leave the event loop's actual print order legible after the gates close.
  for (const [i, output] of [1, 4, 3, 2].entries()) {
    const p = piece((i - 1.5) * 0.89);
    for (const s of sides) box(p, teal, 0.21 * s, 1.31, 0, 0.116, 2.56, 0.12);
    for (const y of [0.54, 2.21]) box(p, teal, 0, y, 0, 0.89, 0.21, 0.15);
    box(p, gold, 0, 1.48, 0.08, 0.59, 0.66, 0.08, 0.06);
    print(p, String(output), 0, 1.48, 0.13, 0.42, 0.55, "#173257");
  }
  job(126, 22.7, 1.66, 0.54);
  panel(ink, 0, 0, 0, 0.54, 0.71, 0.24, 0.09);
  panel(glow(0x54ffd1), 0, 0, 0.13, 0.37, 0.14, 0.035);
  job(127, 24.74, 1.37, 0.37);
  hoop(piece(0, 0.33), trim, 0, 0, 0, 0.28, 0.067);
  panel(gold, 0, 0, 0, 0.94, 0.64, 0.26, 0.065);
  bolt(piece(), 0, 0, 0.155, ink, 0.11);
  office(128, 1.42, 11.75, -2);
  drum(piece(), ink, 0, 0, 0, 0.27, 0.18);
  bulb(piece(0, 0.21), 0, 0, 0, 0.27, 0xff4c33);

  // Opening day.
  for (const i of [0, 1, 2, 3]) {
    hall(129 + i, [-8.48, -6.15, 6.15, 8.48][i], 9.43, -1.08);
    for (const s of sides) {
      const panel = piece(s * 0.53);
      panel.rotation.x = -Math.atan(2);
      box(panel, 0x3458a9, 0, 0, 0, 1.05, 1.96, 0.14);
      for (let j = -2; j <= 2; j++) box(panel, trim, 0, j * 0.45, 0.082, 1.03, 0.024, 0.01, 0, false);
      box(panel, trim, 0, 0, 0.082, 0.025, 1.93, 0.012, 0, false);
    }
  }
  // A clock in the gable, and an open belfry rising behind the ridge.
  hall(133, 0, 8, -1.26);
  const base = piece();
  box(base, brick, 0, 1.38, -0.06, 3.38, 2.76, 3.26);
  box(base, trim, 0, 2.68, -0.06, 3.72, 0.26, 3.64);
  gable(base, brick, 0, 0, 2.3, 5.88, 2.72, 1.55);
  for (const s of sides) {
    const rake = group(base, s * 1.51, 1.38, 2.31);
    rake.rotation.z = -s * Math.atan(0.9);
    box(rake, trim, 0, 0, 0, 4.11, 0.24, 1.92);
    box(rake, roof, 0, 0.18, 0, 4.29, 0.18, 2.09);
    const pier = piece(s * 1.39, 3.96, -0.06);
    for (const z of [-1.25, 1.25]) {
      box(pier, stucco, 0, 0, z, 0.46, 2.42, 0.49);
      for (const y of [-1, 1]) box(pier, trim, 0, y, z, 0.64, 0.28, 0.68);
    }
  }
  const crown = piece(0, 5.24, -0.06);
  box(crown, frame, 0, 0, 0, 4.1, 0.36, 3.98);
  box(crown, trim, 0, -0.18, 0, 3.85, 0.15, 3.7);
  hall(134, 0, 13.4, -1.32);
  for (let i = 0; i < 3; i++)
    drum(piece(0, i * 0.74), i === 0 ? roof : coral, 0, 0.375, 0, 2.01 - i * 0.95, 0.75, 2.99 - i * 0.95, 4).rotation.y = PI / 4;
  hall(135, 0, 13.06, -0.72);
  const bell = piece(0, -0.92);
  drum(bell, gold, 0, 0, 0, 0.44, 1.06, 0.75);
  drum(bell, ink, 0, 0.7, 0, 0.11, 0.42);
  drum(bell, 0xffe58d, 0, -0.4, 0, 0.74, 0.09, 0.77);
  drum(piece(0, -1.53), gold, 0, 0, 0, 0.83, 0.21, 1.01);
  ball(piece(0, -1.8), ink, 0, 0, 0, 0.22);
  hall(136, 0, 9.03, 1.92);
  const dialFace = piece();
  drum(dialFace, trim, 0, 0, 0, 1.04, 0.18, 1.04, 40).rotation.x = PI / 2;
  hoop(dialFace, frame, 0, 0, 0.08, 1.04, 0.092);
  hoop(dialFace, gold, 0, 0, 0.13, 0.94, 0.038);
  for (let i = 0; i < 12; i++) {
    const mark = group(dialFace, 0, 0, 0.12);
    mark.rotation.z = i * PI / 6;
    box(mark, ink, 0, 0.78, 0, i % 3 ? 0.055 : 0.093, i % 3 ? 0.12 : 0.21, 0.03, 0, false);
  }
  box(piece(0, 0, 0.15), ink, 0, 0.34, 0, 0.085, 0.75, 0.05);
  box(piece(0, 0, 0.19), ink, 0.23, 0, 0, 0.54, 0.105, 0.05);
  bolt(dialFace, 0, 0, 0.23, gold, 0.115);
  // The cloud becomes a small weather vane at the server office.
  office(137, -1.1, 11.5, -2.95);
  for (const [x, y, r] of [[-0.68, 0, 0.44], [0.62, 0.04, 0.52], [0, 0.26, 0.64], [0, -0.07, 0.56]])
    ball(piece(x, y), trim, 0, 0, 0, r, r, r * 0.8);
  print(root.children[3], "{ }", 0, 0, 0.46, 0.67, 0.49, "#237693");
  office(138, -1.1, 8.22, -2.95);
  for (let i = 0; i < 4; i++) {
    const p = piece(0, i * 0.75);
    bar(p, teal, [0, 0, 0], [0, 0.75, 0], 0.068, true);
    bulb(p, 0, 0, 0, 0.099, 0x4bf5d2);
  }
  hall(139, 0, 15.61, -1.32);
  for (let i = 0; i < 3; i++) drum(piece(0, i * 0.69), ink, 0, 0.35, 0, 0.078 - i * 0.011, 0.7);
  hall(140, 0, 17.05, -1.32);
  const main = piece(1.18);
  box(main, teal, 0, 0, 0, 2.36, 1.11, 0.07, 0.02);
  box(main, gold, 1.08, 0, 0, 0.18, 1.12, 0.08);
  print(main, "RO.B.E", -0.06, 0, 0.05, 1.84, 0.74);
  // Each pair of paving sections extends the walk by a third of the
  // distance from the bottom step to the entry lamps.
  const foot = HALL_Z + 2.52;
  const run = (ENTRY_Z - foot) / 3;
  for (let i = 0; i < 3; i++) {
    job(141 + i, 0, 0.037, foot + (i + 0.5) * run).userData.front = HALL_Z + 0.1;
    for (const s of sides) {
      const paving = piece(s * 0.96);
      box(paving, "stone", 0, 0, 0, 1.91, 0.084, run - 0.02, 0.025, false);
      for (const z of [-1, 0, 1]) {
        box(paving, trim, 0, 0.046, z * run / 3, 1.87, 0.02, run / 3 - 0.055, 0, false);
        box(paving, clay, s * 0.87, 0.061, z * run / 3, 0.16, 0.02, run / 3 - 0.055, 0, false);
      }
    }
  }
  for (let i = 0; i < 2; i++) {
    job(144 + i, i ? 28.64 : -10.92, 0, i ? 2 : HALL_Z + 4.36);
    drum(piece(), 0x955738, 0, 1.37, 0, 0.17, 2.74, 0.34, 10);
    for (const s of sides) {
      const branch = piece(0, 1.42);
      bar(branch, 0x955738, [0, 0, 0], [s * 0.8, 1.06, 0], 0.12, true);
      leaf(piece(s * 0.79, 2.64), 0, 0, 0, 1.04, i ? "green" : 0x38b877);
    }
    leaf(piece(0, 3.58), 0, 0, 0, 1.32, i ? 0x59cb8d : "green");
  }
  // The class notice board stands beside the reading bench.
  noticeBoard(hall(146, -4.93, 0, 4.37), kit, es);
  for (const i of [0, 1]) {
    job(147 + i, i ? 2.1 : -2.1, 0, ENTRY_Z);
    drum(piece(), teal, 0, 1.38, 0, 0.083, 2.76, 0.143);
    drum(piece(0, 2.78), gold, 0, 0, 0, 0.34, 0.25, 0.18);
    bulb(piece(0, 3.22), 0, 0, 0, 0.41);
    drum(piece(0, 3.67), teal, 0, 0, 0, 0.09, 0.25, 0.53);
  }
  job(149, 0, 1.62, ENTRY_Z);
  for (const s of sides) {
    const ribbon = piece(1.75 * s);
    box(ribbon, coral, -0.89 * s, 0, 0, 1.81, 0.22, 0.08, 0.04);
    ribbon.rotation.z = 0.91 * s;
    ball(ribbon, coral, -1.71 * s, 0, 0, 0.19, 0.17, 0.12);
  }
  for (let i = 0; i < 9; i++)
    ball(piece((i - 4) * 0.52, 2.74 - (i - 4) ** 2 * 0.055, 0.44), colors[i % 8], 0, 0, 0, 0.29, 0.35, 0.29);

  for (const model of Object.values(parts)) {
    const bounds = new THREE.Box3().setFromObject(model);
    model.center = bounds.getCenter(V());
    model.size = bounds.getSize(V());
    for (const p of model.children) {
      p.rest = p.position.clone();
      p.angles = p.rotation.clone();
      const box = new THREE.Box3().setFromObject(p);
      p.bounds = box;
      p.solids = measure(p);
      p.extent = box.getSize(V());
      p.offset = box.getCenter(V()).sub(model.position).sub(p.rest);
    }
  }
  return parts;
}

// The worksite stays put as the camera follows the crew.
export function landscape(parent, kit, cranes = []) {
  const { box, ball, bar, drum } = kit;
  const grass = box(parent, 0x95d893, 0, -0.16, -5, 240, 0.26, 150, 0, false);
  // The construction lot reaches back past the hall to the rear fence.
  const yard = box(parent, 0xffdba1, -2, -0.073, (BACK_FENCE + 6.7) / 2, 65, 0.13, 6 - BACK_FENCE, 0.06, false);
  const road = box(parent, 0xe6b986, 0, -0.089, 8, 130, 0.13, 3.8, 0.06, false);
  const grove = group(parent, 0, 0, 0);
  const rails = [];
  for (let i = 0; i < 34; i++) {
    const x = i * 3.6 - 58,
      h = 3 + Math.sin(i * 7.352) * 1.37;
    const z = BACK_FENCE - 5 - Math.cos(i * 35.12) * 2;
    drum(grove, 0x864f47, x, 1, z, 0.21, 2, 0.36, 8, false);
    ball(grove, [0x39a983, 0x54c093, 0x68c775][i % 3], x, h * 0.58 + 1.86, z, 2.05, h * 0.58 + 1, 2.05, false);
    if (i % 3 === 0) {
      ball(grove, 0x7dc7b0, x, 0, -30, 10, h * 2.4, 5, false);
      for (let j = 0; j < 3; j++) ball(grove, "paper", x + j * 1.8, 8 + h + (j % 2), -23, 2.1, 1, 1, false);
    }
    if (Math.abs(x) < 30) {
      box(parent, trim, x, 0.55, BACK_FENCE, 0.14, 1.19, 0.14);
      rails.push(box(parent, 0xffbb57, x, 0.88, BACK_FENCE, 3.58, 0.33, 0.13));
      box(parent, 0xffbb57, x, 0.36, BACK_FENCE, 3.58, 0.26, 0.13);
    }
  }
  // Keep the actual building pads bare. A pair of wheel ruts and
  // scattered stones mark the service road on the approach to the lot.
  for (const z of [7, 8.9]) box(parent, 0xe0ac77, 0, -0.015, z, 112, 0.021, 0.105, 0, false);
  for (let i = 0; i < 60; i++) {
    const x = i - 30 + 0.36 * Math.sin(i * 39);
    const z = (i % 2 === 0 ? BACK_FENCE + 0.7 : 5.63) + 0.36 * Math.sin(i * 1.81);
    const r = 0.035 + 0.075 * (0.5 + 0.5 * Math.cos(i * 31.1));
    ball(parent, i % 3 ? 0xe3af76 : 0xffefbe, x, 0, z, r * 1.6, r * 0.33, r, false);
    if (i % 3 === 0) {
      for (const s of sides)
        box(
          parent,
          s === 1 ? 0x59ab73 : 0x85c969,
          x + s * 0.078,
          0.12,
          10.3 + 0.41 * Math.sin(i * 2),
          0.083,
          0.29,
          0.083,
          0,
          false,
        ).rotation.z = -s * 0.43;
    }
  }
  const obstacles = [];
  // Bollards by the east gate. Keep them out of every job's work zone.
  for (const x of [21.56, 27.61]) {
    const z = 1.5;
    obstacles.push(new THREE.Box3(V(x - 0.32, 0, z - 0.32), V(x + 0.32, 0.95, z + 0.32)));
    box(parent, ink, x, 0.07, z, 0.64, 0.115, 0.64, 0.05);
    drum(parent, coral, x, 0.51, z, 0.056, 0.83, 0.286);
    drum(parent, trim, x, 0.54, z, 0.145, 0.16, 0.193, 16, false);
  }
  // Tower cranes stand behind the buildings, clear of every finished part.
  for (const [x, h, z] of [
    [-24.6, 8.75, -6.6],
    [15.4, 14.8, BACK_FENCE + 0.9],
  ]) {
    const crane = group(parent, x, 0, z);
    cranes.push(crane);
    for (const s of sides) box(crane, gold, s * 0.47, h / 2, 0, 0.17, h, 0.4);
    for (let i = 0; i < Math.floor(h); i++) {
      const s = i % 2 ? 0.46 : -0.46;
      bar(crane, gold, [s, i, 0], [-s, i + 1, 0], 0.078, true);
    }
    const s = x < 0 ? 1 : -1;
    for (const y of [h, h + 0.63]) box(crane, gold, s * 4, y, 0, 15, 0.16, 0.45);
    for (let i = 0; i < 15; i++)
      bar(crane, gold, [s * (i - 3.5), h + (i % 2) * 0.62, 0], [s * (i - 2.5), h + (1 - (i % 2)) * 0.62, 0], 0.067, true);
    bar(crane, ink, [-s * 3, h + 0.67, 0], [0, h + 2.57, 0], 0.046);
    bar(crane, ink, [0, h + 2.57, 0], [s * 10, h + 0.67, 0], 0.046);
    box(crane, gold, 0, h + 1.22, 0, 0.26, 2.58, 0.27);
    box(crane, coral, -s * 2.66, h - 0.54, 0, 1.53, 1.27, 1.21, 0.08);
    const hook = group(crane, s * (x < 0 ? 1.8 : 7.82), h, 0);
    box(hook, ink, 0, 0, 0, 0.61, 0.4, 0.65);
    drum(hook, ink, 0, -1.64, 0, 0.034, 3.28);
    box(hook, gold, 0, -3.33, 0, 0.5, 0.47, 0.54, 0.09);
    kit.hoop(hook, ink, 0, -3.78, 0, 0.24, 0.065);
    kit.engine.addTicker((t) => {
      if (parent.visible && crane.visible && !kit.engine.reducedMotion) hook.rotation.z = 0.066 * Math.sin(t * 1.42 + x);
    });
  }
  const yardDetails = schoolyard(parent, kit, HALL_Z, ENTRY_Z);
  return { obstacles, grove, grass, yard, road, rails, ...yardDetails };
}
