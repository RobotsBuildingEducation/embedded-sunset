import * as THREE from "three";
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
const colors = [gold, 0x29c6bc, 0xff81a1, 0x9bdf6e, 0x6a9aff, 0xab8aef, 0xff9254, 0x62d9b1];
const ink = "night";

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
  const piece = (x = 0, y = 0, z = 0) => group(root, x, y, z);
  const panel = (c, x, y, z, w, h, d, r = 0.015) => box(piece(x, y, z), c, 0, 0, 0, w, h, d, r);
  const bolt = (p, x, y, z, c = trim, r = 0.06) => {
    drum(p, c, x, y, z, r, 0.055, r, 6, false).rotation.x = PI / 2;
  };
  function sign(text, w, h, c = teal, fg) {
    const p = piece();
    box(p, ink, 0, 0, 0, w, h, 0.16, 0.07);
    box(p, c, 0, 0, 0.09, w - 0.09, h - 0.09, 0.06, 0.04, false);
    print(p, text, 0, 0, 0.13, w - 0.25, h * 0.8, fg);
    return p;
  }
  function bulb(p, x, y, z, r = 0.18, c = 0xffde64) {
    ball(p, glow(c), x, y, z, r);
    ball(p, kit.engine.mat(c, { emissive: c, opacity: 0.15 }), x, y, z, r * 1.55, r * 1.55, r * 1.55, false);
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
  // Workshop. The first answer literally sets the 7 × 6 floor count.
  const shed = -18;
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
  panel(teal, 0, 2.57, 0, 1.96, 0.18, 0.32);
  const door = piece(-0.79, 0, 0);
  box(door, 0x299ead, 0.79, 1.22, 0, 1.54, 2.43, 0.18, 0.04);
  pane(group(door, 0.79, 1.75, 0.095), 1.16, 0.94, trim);
  ball(door, gold, 1.3, 1, 0.2, 0.1);
  print(door, "25", 0.75, 0.76, 0.1, 0.7, 0.42);
  work(8, 1.58, 2.17);
  for (let i = 0; i < 3; i++) pane(piece((i - 1) * 0.81), 0.8, 1.45, trim);
  panel(teal, 0, -0.8, 0, 2.7, 0.16, 0.49);
  const apple = piece(-0.75, -0.56, 0.15);
  ball(apple, coral, 0, 0, 0, 0.16);
  ball(apple, "green", 0.05, 0.17, 0, 0.11, 0.06, 0.06).rotation.z = 0.55;
  work(9, 2.43, 4.12, -2.9);
  for (let i = 0; i < 5; i++) {
    const p = piece(0, 0.18 + i * 0.34);
    box(p, i === 4 ? trim : 0xcf5131, 0, 0, 0, i === 4 ? 0.96 : 0.71, 0.33, i === 4 ? 0.95 : 0.71, 0.025);
    if (i < 4) box(p, trim, i % 2 ? 0.12 : -0.12, 0, 0.36, 0.026, 0.33, 0.02, 0, false);
    else box(p, ink, 0, 0.17, 0, 0.57, 0.03, 0.58);
  }
  work(10, -0.6, 3.52, 0.13);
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
  print(lid, "age", 0, 0.07, 0.66, 0.45, 0.16);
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
  work(16, 3.82, 0, 1.1);
  for (const s of sides) panel(beam, s * 0.33, 1.71, -0.5, 0.09, 3.58, 0.105).rotation.x = -0.29;
  for (let i = 0; i < 7; i++) panel(gold, 0, 0.3 + i * 0.47, -0.09 - i * 0.14, 0.74, 0.088, 0.15);
  work(17, 0, 6.16, -1.1);
  flag(0xf44986, 1.86, "{ }");

  // Load-bearing frame. Distinct structural mechanisms share a grid.
  job(18, 0, 0.17, -2);
  for (let i = 0; i < 4; i++) {
    const slab = piece((i - 1.5) * 6);
    box(slab, "stone", 0, 0, 0, 6, 0.34, 4.75, 0.04);
    box(slab, beam, 0, 0, 2.37, 5.91, 0.15, 0.06);
    for (const s of sides) bolt(slab, 2.73 * s, 0, 2.42);
  }
  for (const floor of [0, 1]) {
    const base = 0.34 + floor * 3.8;
    for (let i = 0; i < 5; i++) {
      const id = (floor ? 28 : 19) + i;
      job(id, (i - 2) * 6, base, -0.04);
      const n = [2, 3, 1, 2, 3, 4, 4, 3, 5, 8][i + 5 * floor];
      for (let j = 0; j < n; j++) {
        const h = 3.48 / n;
        const segment = piece(0, j * h, 0);
        box(segment, beam, 0, h / 2, 0, 0.42, h, 0.44, 0.03);
        box(segment, i % 2 ? 0x79bcce : 0x57a7be, 0, h / 2, 0.226, 0.25, h - 0.065, 0.045, 0.01, false);
        box(segment, trim, 0, 0.045, 0, 0.5, 0.09, 0.52, 0.01);
        bolt(segment, 0, 0.19, 0.26, ink);
      }
      box(piece(0, 3.38), gold, 0, 0, 0, 0.58, 0.19, 0.56, 0.025);
    }
    for (let i = 0; i < 4; i++) {
      job((floor ? 33 : 24) + i, (i - 1.5) * 6, base + 3.64, -2);
      const n = [2, 6, 2, 4, 3, 2, 4, 1][i + floor * 4];
      for (let j = 0; j < n; j++) {
        const w = 6 / n,
          p = piece((j - (n - 1) / 2) * w);
        box(p, beam, 0, 0, 0, w, 0.32, 4.61, 0.02);
        box(p, floor ? coral : gold, 0, 0, 2.31, w - 0.055, 0.16, 0.04, 0.01, false);
        bolt(p, -w * 0.5 + 0.13, 0, 2.35);
      }
    }
  }
  job(37, 0, 3.78, 0.21);
  for (let i = 0; i < 4; i++)
    for (const s of sides) {
      const p = piece((i - 1.5) * 6 + s * 2.4, -0.4, 0);
      box(p, teal, 0, 0, 0, 0.23, 1.38, 0.23, 0.026).rotation.z = s * -0.79;
      bolt(p, 0, 0, 0.13);
    }
  job(38, -10.62, 0.81, 0.13);
  sign("if (frame) ✓", 2.39, 0.78, 0xbd5c39);

  // Classrooms have depth. Glass slides over the furnished rooms later.
  const room = (id, i, dy, z = 0) => job(id, ((i % 4) - 1.5) * 6, 0.34 + Math.floor(i / 4) * 3.8 + dy, z);
  for (let i = 0; i < 8; i++) {
    const c = colors[i],
      count = [3, 2, 2, 3, 5, 2, 4, 3][i];
    room(39 + i * 2, i, 0, -3.95);
    for (let j = 0; j < count; j++) {
      const w = 5.97 / count;
      const wall = piece((j - (count - 1) / 2) * w, 0, 0);
      box(wall, c, 0, 1.74, 0, w, 3.48, 0.2);
      box(wall, trim, 0, 0.29, 0.1, w, 0.58, 0.09);
      box(wall, c, 0, 0.02, 2, w, 0.05, 3.97);
    }
    for (const s of sides) {
      const wall = piece(s * 2.88, 0, 2);
      box(wall, c, 0, 1.74, 0, 0.16, 3.48, 3.98);
      box(wall, trim, 0, 0.15, 0, 0.19, 0.26, 4);
    }
    room(40 + i * 2, i, 0, -1.42);
    const board = piece(0, 2.15, -2.26);
    box(board, trim, 0, 0, 0, 3.67, 1.65, 0.14, 0.04);
    box(board, "board", 0, 0, 0.08, 3.52, 1.5, 0.05);
    print(
      board,
      ["{ name, role }", "...original", "new User()", "this", "filter()", "25", "[ ... ]", "5 + 3 = 8"][i],
      0,
      0,
      0.11,
      3,
      0.64,
    );
    for (let j = 0; j < (i === 7 ? 8 : 3); j++) {
      const p = table(
        i === 7 ? ((j % 4) - 1.5) * 1.28 : (j - 1) * 1.73,
        0,
        i === 7 ? 1 - Math.floor(j / 4) * 1.63 : 0,
        i === 7 ? 1.05 : 1.49,
        i === 1 ? ink : "wood",
      );
      box(p, colors[(i + j + 2) % 8], 0, 0.36, -0.51, 0.65, 0.13, 0.62, 0.07);
      box(p, colors[(i + j + 2) % 8], 0, 0.75, -0.79, 0.65, 0.77, 0.1, 0.05);
      box(p, trim, 0.12, 0.81, 0.08, 0.52, 0.06, 0.36, 0.015).rotation.y = j * 0.17;
    }
  }
  job(55, -13.96, 0.34, -0.7);
  for (let i = 0; i < 10; i++) {
    const stair = piece((i - 4.5) * 0.35, 0.19 + i * 0.38);
    box(stair, "stone", 0, 0, 0, 0.35, 0.38, 1.78);
    box(stair, coral, 0, 0.17, 0, 0.4, 0.055, 1.81);
    if (i % 3 === 0) drum(stair, teal, 0, 0.63, 0.83, 0.043, 1.15);
  }
  bar(piece(), teal, [-1.63, 1.33, 0.83], [1.63, 4.83, 0.83], 0.073, true);
  job(56, -3, 3.31, 0.33);
  sign("new Classroom() × 8", 4.87, 0.76, 0xd04475);

  // Street elevation.
  job(57, 0, 0.34, 0.56);
  panel(teal, 0, 1.43, 0, 3, 2.86, 0.4);
  for (const s of sides) {
    const leaf = piece(s * 1.33, 0, 0.23);
    box(leaf, trim, -s * 0.66, 1.31, 0, 1.31, 2.62, 0.18, 0.035);
    pane(group(leaf, -s * 0.66, 1.71, 0.1), 1.06, 1.5);
    bar(leaf, gold, [-s * 1.1, 0.84, 0.2], [-s * 1.1, 1.35, 0.2], 0.07, true);
  }
  job(58, 0, 0, 1.38);
  for (let i = 0; i < 2; i++) {
    panel("stone", 0, 0.085 + i * 0.17, -i * 0.52, 4 - i * 0.48, 0.17, 1.39);
    panel(teal, 0, 0.11 + i * 0.17, 0.7 - i * 0.52, 3.85 - i * 0.48, 0.066, 0.03);
  }
  job(59, 0, 3.33, 0.52);
  for (let i = -3; i <= 3; i++) {
    const flap = piece(i * 0.58);
    box(flap, i % 2 ? trim : coral, 0, 0, 0.71, 0.58, 0.14, 1.46, 0.04);
    box(flap, i % 2 ? trim : coral, 0, -0.12, 1.4, 0.58, 0.32, 0.17, 0.08);
  }
  const glass = kit.engine.mat(0x7adfea, { opacity: 0.32 });
  for (let i = 0; i < 8; i++) {
    const nearDoor = i === 1 || i === 2;
    const w = nearDoor ? 3.62 : 5.28,
      x = nearDoor ? (i === 1 ? -0.8 : 0.8) : 0;
    room(60 + i, i, 1.91, 0.14);
    root.position.x += x;
    const n = [2, 3, 1, 2, 1, 2, 3, 4][i];
    for (let j = 0; j < n; j++) {
      const panel = piece(((j - (n - 1) / 2) * w) / n);
      box(panel, glass, 0, 0, 0, w / n, 2.33, 0.036, 0, false);
      for (const s of sides) {
        box(panel, trim, s * (w / n - 0.1) * 0.5, 0, 0.03, 0.105, 2.44, 0.14);
        box(panel, 0xbbf4fa, s * 0.13, 0.5, 0.061, 0.06, 0.91, 0.014, 0, false).rotation.z = -0.44;
      }
    }
    for (const s of sides) box(piece(0, s * 1.16), trim, 0, 0, 0.035, w, 0.14, 0.18);
    panel(teal, 0, -1.27, 0.1, w + 0.21, 0.13, 0.36);
    room(72 + i, i, 0.45, 0.16);
    root.position.x += x;
    const strips = [2, 3, 4, 1, 2, 5, 3, 3][i];
    for (let k = 0; k < strips; k++) {
      const stripe = piece(((k - (strips - 1) / 2) * w) / strips);
      box(stripe, colors[(i + 3) % 8], 0, 0, 0, w / strips, 0.69, 0.18);
      const logo = ["✓", "</>", "•••", "∅", "▰", "ƒ", "◇", "↻"][i];
      print(stripe, logo, 0, 0, 0.101, 0.56, 0.49);
    }
    room(90 + i, i, 3.46, 1.41);
    root.position.x += x;
    const bulbs = [2, 1, 3, 4, 3, 2, 1, 3][i];
    for (let k = 0; k < bulbs; k++) {
      const lamp = piece((k - (bulbs - 1) / 2) * 1.25);
      const len = 1.05 + (k % 2) * 0.19;
      box(lamp, ink, 0, 0, -0.65, 0.066, 0.066, 1.35);
      drum(lamp, ink, 0, -len / 2, 0, 0.026, len);
      drum(lamp, colors[(i + 1) % 8], 0, -len, 0, 0.113, 0.24, 0.34);
      bulb(piece(lamp.position.x, -len - 0.14), 0, 0, 0, 0.17);
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 6;
    job(68 + i, x, 8.14, -2);
    for (let k = 0; k < 3 + i; k++) {
      const w = 6 / (3 + i);
      const rim = piece((k - (2 + i) / 2) * w);
      box(rim, teal, 0, 0, 0, w, 0.36, 4.81);
      box(rim, trim, 0, 0.12, 0.01, w, 0.13, 4.89);
    }
    room(80 + i, i + 4, 3.14, 0.19);
    for (let j = 0; j < 7; j++) {
      const slat = piece((j - 3) * 0.78);
      const c = j % 2 === 0 ? colors[i] : trim;
      box(slat, c, 0, -0.16, 0.48, 0.78, 0.11, 1.07).rotation.x = 0.32;
      box(slat, c, 0, -0.4, 0.97, 0.78, 0.27, 0.12, 0.05);
    }
    room(98 + i, i + 4, 0.49, 0.5);
    panel(teal, 0, 0, 0, 4, 0.49, 0.65, 0.075);
    panel(0x86513d, 0, 0.23, 0, 3.86, 0.08, 0.57);
    for (let j = 0; j < (i === 3 ? 2 : 5); j++) {
      const plant = piece(i === 3 ? (j - 0.5) * 1.43 : (j - 2) * 0.73, 0.22);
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
  for (const [i, letter] of [..."ROBOTS"].entries()) {
    job(84 + i, -10.57 + i * 1.64, 9.2, -0.3);
    panel(ink, 0, -0.46, -0.19, 0.18, 0.9, 0.26);
    sign(letter, 1.54, 1.62, colors[i], "#1c3050");
  }
  for (const s of sides) {
    job(s < 0 ? 102 : 103, s * 1.59, 2.19, 0.78);
    box(piece(), ink, 0, 0, 0, 0.23, 0.7, 0.22);
    hoop(piece(0, 0, 0.15), gold, 0, 0, 0, 0.31, 0.06);
    bulb(piece(0, 0, 0.18), 0, 0, 0, 0.22);
    job(s < 0 ? 104 : 105, s * 8.9, 0, 2.25);
    for (const k of sides) panel(teal, 1.24 * k, 0.38, 0, 0.22, 0.76, 0.78);
    for (let i = 0; i < 4; i++) panel("wood", 0, 0.78, i * 0.24 - 0.36, 3.3, 0.14, 0.225);
    for (let i = 0; i < 2; i++) panel("wood", 0, 1.07 + i * 0.26, -0.43, 3.3, 0.25, 0.13);
  }
  job(106, 0, 4.02, 0.86);
  sign("<School />", 4.62, 0.91, ink, "#61ffde");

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
  office(116, 0, 3.52, 0.16);
  sign("/api", 2.04, 0.83, ink, "#7bface");
  for (let i = 0; i < 3; i++) {
    office(117 + i, i ? 2.61 : -4.06, i === 0 ? 5.99 : i === 1 ? 5.95 : 2.59, 0.26);
    const length = i === 0 ? 2.06 : i === 1 ? 3.86 : 2.88;
    for (let j = 0; j < 4; j++) {
      const d = ((j - 1.5) * length) / 4;
      const tube = piece(i ? 0 : d, i ? -d : 0);
      if (!i) tube.rotation.z = PI / 2;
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
  for (let k = 0; k < 6; k++) {
    const unit = piece(0, k * 0.505);
    box(unit, ink, 0, 0.25, 0, 2, 0.49, 0.48, 0.06);
    for (let j = 0; j < 3; j++) bolt(unit, -0.76 + 0.22 * j, 0.25, 0.26, glow(0x64ffb8));
    box(unit, beam, 0.39, 0.25, 0.24, 0.84, 0.16, 0.07);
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
    job(129 + i, [0.13, 2.46, 7.49, 9.82][i], 8.8, -1.83);
    for (const s of sides) {
      const panel = piece(s * 0.53);
      panel.rotation.x = -0.93;
      box(panel, 0x3458a9, 0, 0, 0, 1.05, 1.96, 0.14);
      for (let j = -2; j <= 2; j++) box(panel, trim, 0, j * 0.45, 0.082, 1.03, 0.024, 0.01, 0, false);
      box(panel, trim, 0, 0, 0.082, 0.025, 1.93, 0.012, 0, false);
    }
  }
  job(133, 5, 8.31, -1.77);
  panel(coral, 0, 0.65, 0, 2.39, 1.3, 2.43);
  for (const s of sides) panel(trim, s * 0.98, 2.05, 0, 0.39, 1.53, 2.4);
  panel(teal, 0, 2.9, 0, 2.79, 0.28, 2.79);
  job(134, 5, 11.36, -1.77);
  for (let i = 0; i < 3; i++)
    drum(piece(0, i * 0.49), coral, 0, 0.25, 0, 1.46 - i * 0.69, 0.5, 2.16 - i * 0.69, 4).rotation.y = PI / 4;
  job(135, 5, 11, -1.28);
  drum(piece(0, -0.56), gold, 0, 0, 0, 0.32, 0.74, 0.55);
  drum(piece(0, -0.94), 0xffce4a, 0, 0, 0, 0.66, 0.14);
  ball(piece(0, -1.07), ink, 0, 0, 0, 0.15);
  job(136, 5, 8.99, -0.43);
  drum(piece(), trim, 0, 0, 0, 0.61, 0.19, 0.61, 28).rotation.x = PI / 2;
  for (let i = 0; i < 12; i++)
    bolt(root.children[0], 0.49 * Math.cos((i * PI) / 6), 0.49 * Math.sin((i * PI) / 6), 0.11, ink, 0.033);
  box(piece(0, 0, 0.14), ink, 0, 0.22, 0, 0.056, 0.47, 0.03);
  box(piece(0, 0, 0.16), ink, 0.14, 0, 0, 0.31, 0.067, 0.03);
  job(137, 11.78, 14.38, -1.22);
  for (const [x, y, r] of [
    [-1.35, 0, 0.88],
    [1.24, 0.08, 1.04],
    [0, 0.52, 1.27],
    [0, -0.14, 1.12],
  ])
    ball(piece(x, y), trim, 0, 0, 0, r, r, r * 0.8);
  print(root.children[3], "{ }", 0, 0, 0.912, 1.13, 0.87, "#237693");
  job(138, 11.69, 9.27, -1.25);
  for (let i = 0; i < 4; i++) {
    const p = piece(Math.sin(i * 1.57) * 0.39, i * 1.04);
    bar(p, teal, [0, 0, 0], [Math.sin((i + 1) * 1.57) * 0.39 - p.position.x, 1.04, 0], 0.083, true);
    bulb(p, 0, 0, 0, 0.127, 0x4bf5d2);
  }
  job(139, 5, 12.79, -1.77);
  for (let i = 0; i < 3; i++) drum(piece(0, i * 0.58), ink, 0, 0.3, 0, 0.069 - i * 0.011, 0.6);
  job(140, 5, 14.22, -1.77);
  const main = sign("main", 1.78, 0.82, teal);
  main.position.x = 0.91;
  for (let i = 0; i < 3; i++) {
    job(141 + i, 0, 0.038, 2.7 + i * 1.43);
    for (const s of sides)
      drum(piece(s * (i === 1 ? 1.1 : 0.64), 0, s * 0.18), i % 2 ? "wood" : "stone", 0, 0, 0, 0.63, 0.11, 0.67, 8).scale.z =
        0.84;
  }
  for (let i = 0; i < 2; i++) {
    job(144 + i, i ? 28.64 : 13.91, 0, 2);
    drum(piece(), 0x955738, 0, 1.37, 0, 0.17, 2.74, 0.34, 10);
    for (const s of sides) {
      const branch = piece(0, 1.42);
      bar(branch, 0x955738, [0, 0, 0], [s * 0.8, 1.06, 0], 0.12, true);
      leaf(piece(s * 0.79, 2.64), 0, 0, 0, 1.04, i ? "green" : 0x38b877);
    }
    leaf(piece(0, 3.58), 0, 0, 0, 1.32, i ? 0x59cb8d : "green");
  }
  job(146, -6.25, 0, 4.36);
  for (const s of sides) panel(beam, 2.69 * s, 0.74, 0, 0.18, 1.48, 0.18);
  sign(es ? "CONSTRUYENDO EDUCACIÓN" : "BUILDING EDUCATION", 6.4, 0.92, teal).position.y = 1.52;
  for (const i of [0, 1]) {
    job(147 + i, i ? 3.64 : -3.64, 0, 4);
    drum(piece(), teal, 0, 1.38, 0, 0.083, 2.76, 0.143);
    drum(piece(0, 2.78), gold, 0, 0, 0, 0.34, 0.25, 0.18);
    bulb(piece(0, 3.22), 0, 0, 0, 0.41);
    drum(piece(0, 3.67), teal, 0, 0, 0, 0.09, 0.25, 0.53);
  }
  job(149, 0, 1.62, 1.12);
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
  const yard = box(parent, 0xffdba1, 0, -0.073, -0.15, 61, 0.13, 13, 0.06, false);
  const road = box(parent, 0xe6b986, 0, -0.089, 8, 130, 0.13, 3.8, 0.06, false);
  const grove = group(parent, 0, 0, 0);
  const rails = [];
  for (let i = 0; i < 34; i++) {
    const x = i * 3.6 - 58,
      h = 3 + Math.sin(i * 7.352) * 1.37;
    const z = -12 - Math.cos(i * 35.12) * 2;
    drum(grove, 0x864f47, x, 1, z, 0.21, 2, 0.36, 8, false);
    ball(grove, [0x39a983, 0x54c093, 0x68c775][i % 3], x, h * 0.58 + 1.86, z, 2.05, h * 0.58 + 1, 2.05, false);
    if (i % 3 === 0) {
      ball(grove, 0x7dc7b0, x, 0, -26, 10, h * 2.4, 5, false);
      for (let j = 0; j < 3; j++) ball(grove, "paper", x + j * 1.8, 8 + h + (j % 2), -19, 2.1, 1, 1, false);
    }
    if (Math.abs(x) < 30) {
      box(parent, trim, x, 0.55, -6, 0.14, 1.19, 0.14);
      rails.push(box(parent, 0xffbb57, x, 0.88, -6, 3.58, 0.33, 0.13));
      box(parent, 0xffbb57, x, 0.36, -6, 3.58, 0.26, 0.13);
    }
  }
  // Keep the actual building pads bare. A pair of wheel ruts and
  // scattered stones mark the service road on the approach to the lot.
  for (const z of [7, 8.9]) box(parent, 0xe0ac77, 0, -0.015, z, 112, 0.021, 0.105, 0, false);
  for (let i = 0; i < 60; i++) {
    const x = i - 30 + 0.36 * Math.sin(i * 39);
    const z = (i % 2 === 0 ? -5.1 : 5.63) + 0.36 * Math.sin(i * 1.81);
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
  for (const x of [-25, -12.95, 13.47, 21.56, 27.61]) {
    const z = x === -12.95 ? 2.2 : 1.5;
    obstacles.push(new THREE.Box3(V(x - 0.32, 0, z - 0.32), V(x + 0.32, 0.95, z + 0.32)));
    box(parent, ink, x, 0.07, z, 0.64, 0.115, 0.64, 0.05);
    drum(parent, coral, x, 0.51, z, 0.056, 0.83, 0.286);
    drum(parent, trim, x, 0.54, z, 0.145, 0.16, 0.193, 16, false);
  }
  for (const [x, h] of [
    [-24, 8.75],
    [14.44, 14.8],
  ]) {
    const crane = group(parent, x, 0, -5.18);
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
  return { obstacles, grove, grass, yard, road, rails };
}
