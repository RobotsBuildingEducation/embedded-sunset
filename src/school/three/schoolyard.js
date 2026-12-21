import { batchScenery } from "./batch.js";
import { group, PI, sides } from "./kit.js";

const cream = 0xfff3d4;
const teal = 0x147f86;
const red = 0xee5740;
const honey = 0xffb836;
const ink = 0x293455;
const wood = 0xb56840;
const chalk = 0xfff9df;

const COURT_X = 8.55;
const COURT_Z = 1.1;
const HOP_X = -5.48;
const HOP_Z = 2.71;
const CELL = 0.67;

// A half court, with its basket facing down the yard. The ball stays
// independent of the scenery so a student can dribble it on opening day.
function halfCourt(grounds, play, kit) {
  const { box, hoop, bar, ball, drum } = kit;
  const court = group(grounds, COURT_X, 0, COURT_Z);
  const paint = (x, z, w, d) => box(court, chalk, x, 0.071, z, w, 0.014, d, 0, false);
  box(court, teal, 0, 0.016, 0, 8.94, 0.074, 6.89, 0.035, false);
  box(court, 0xe68453, 0, 0.055, -1.75, 2.86, 0.015, 2.84, 0, false);
  for (const s of sides) {
    paint(0, s * 3.15, 8.42, 0.08);
    paint(s * 4.18, 0, 0.08, 6.3);
    paint(s * 1.4, -1.75, 0.08, 2.84);
  }
  paint(0, -0.33, 2.86, 0.08);
  hoop(court, chalk, 0, 0.076, -0.33, 1.03, 0.037).rotation.x = PI / 2;
  for (let i = 0; i < 20; i++) {
    const point = (a) => [3.7 * Math.cos(a), 0.076, -2.96 + 4.97 * Math.sin(a)];
    bar(court, chalk, point((i * PI) / 20), point(((i + 1) * PI) / 20), 0.039);
  }
  const goal = group(play, COURT_X, 0, COURT_Z - 3.63);
  drum(goal, ink, 0, 1.62, 0, 0.105, 3.24);
  box(goal, red, 0, 0.61, 0, 0.4, 1.23, 0.4, 0.07);
  bar(goal, ink, [0, 2.49, 0], [0, 3.26, 0.78], 0.085);
  box(goal, ink, 0, 3.31, 0.79, 2.14, 1.39, 0.15, 0.07);
  box(goal, cream, 0, 3.31, 0.88, 2.02, 1.28, 0.048, 0.02, false);
  box(goal, red, 0, 3.25, 0.91, 0.94, 0.72, 0.04, 0, false);
  box(goal, cream, 0, 3.25, 0.94, 0.79, 0.59, 0.035, 0, false);
  hoop(goal, red, 0, 2.95, 1.43, 0.46, 0.055).rotation.x = PI / 2;
  hoop(goal, cream, 0, 2.45, 1.43, 0.29, 0.026).rotation.x = PI / 2;
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5;
    bar(
      goal,
      cream,
      [0.44 * Math.sin(a), 2.94, 1.43 + 0.44 * Math.cos(a)],
      [0.29 * Math.sin(a + 0.32), 2.45, 1.43 + 0.29 * Math.cos(a + 0.32)],
      0.018,
    );
  }
  const basketball = group(play, COURT_X - 0.81, 0.34, COURT_Z + 0.47);
  ball(basketball, 0xff8731, 0, 0, 0, 0.26);
  for (const angle of [0, PI / 2]) hoop(basketball, ink, 0, 0, 0, 0.259, 0.013).rotation.y = angle;
  hoop(basketball, ink, 0, 0, 0, 0.259, 0.013).rotation.x = PI / 2;
  return basketball;
}

function playground(grounds, play, kit) {
  const { box, ball, bar, drum } = kit;
  const sand = group(grounds, -9.1, 0, 0.63);
  box(sand, 0xf5cb89, 0, 0.014, 0, 10.1, 0.07, 6.17, 0.03, false);
  for (const s of sides) {
    box(sand, cream, s * 5, 0.062, 0, 0.12, 0.13, 6.18);
    box(sand, cream, 0, 0.062, s * 3.02, 10.1, 0.13, 0.13);
  }
  const slide = group(play, -10.8, 0, 1.2);
  slide.rotation.y = 0.44;
  for (const z of sides) {
    for (const x of [-0.69, 0.69]) {
      drum(slide, teal, x, 1.62, z * 0.59, 0.072, 3.24);
      ball(slide, honey, x, 3.27, z * 0.59, 0.117);
    }
    bar(slide, teal, [-0.72, 1.96, z * 0.53], [-1.96, 0.1, z * 0.53], 0.067);
    bar(slide, honey, [-0.72, 2.72, z * 0.59], [0.73, 2.72, z * 0.59], 0.07);
  }
  for (let i = 0; i < 5; i++) box(slide, honey, -1.77 + i * 0.22, 0.4 + i * 0.325, 0, 0.28, 0.11, 1.05, 0.02);
  box(slide, red, 0, 1.97, 0, 1.54, 0.14, 1.31);
  drum(slide, red, 0, 3.72, 0, 0.07, 0.81, 1.46, 4).rotation.y = PI / 4;
  ball(slide, honey, 0, 4.18, 0, 0.15);
  for (const [x, y, angle, width] of [
    [1.79, 1.13, -0.68, 2.75],
    [3.2, 0.28, 0, 0.79],
  ]) {
    const ramp = group(slide, x, y, 0);
    ramp.rotation.z = angle;
    box(ramp, honey, 0, 0, 0, width, 0.13, 1.04, 0.05);
    for (const s of sides) box(ramp, red, 0, 0.11, s * 0.52, width, 0.26, 0.095, 0.045);
  }
  // Chalk hopscotch beside the slide.
  const rows = [[0], [0], [-0.5, 0.5], [0], [-0.5, 0.5], [0]];
  let number = 0;
  for (const [i, row] of rows.entries()) {
    const z = HOP_Z - sand.position.z - CELL * i;
    for (const k of row) {
      const x = HOP_X - sand.position.x + k * CELL;
      const c = [teal, red, 0x617cce, 0x70ae80][number++ % 4];
      box(sand, chalk, x, 0.056, z, CELL, 0.02, CELL, 0, false);
      box(sand, c, x, 0.071, z, CELL - 0.06, 0.018, CELL - 0.06, 0, false);
    }
  }
}

export function noticeBoard(parent, kit, es) {
  const { box, ball } = kit;
  for (const s of sides) box(group(parent, 1.04 * s, 0, 0), teal, 0, 0.58, 0, 0.14, 1.16, 0.21);
  const board = group(parent, 0, 0, 0);
  box(board, wood, 0, 1.63, 0, 2.5, 1.57, 0.18, 0.06);
  box(board, 0xefbb7c, 0, 1.66, 0.1, 2.27, 1.31, 0.05);
  for (const s of sides) {
    const paper = group(board, s * 0.53, 1.67, 0.15);
    paper.name = s < 0 ? "art" : "chess";
    paper.rotation.z = -s * 0.095;
    box(paper, cream, 0, 0, 0, 0.82, 1.02, 0.025, 0, false);
    box(paper, s < 0 ? teal : red, 0, 0.21, 0.02, 0.62, 0.11, 0.025, 0, false);
    const club = s < 0 ? (es ? "Arte" : "Art") : (es ? "Ajedrez" : "Chess");
    kit.print(paper, club, 0, -0.04, 0.025, 0.71, 0.22, "#173257");
    kit.print(paper, s < 0 ? "09:00" : "11:00", 0, -0.31, 0.025, 0.6, 0.16, "#173257");
    ball(paper, red, 0, 0.44, 0.04, 0.047);
  }
  box(board, teal, 0, 2.5, 0, 2.76, 0.16, 0.71, 0.04).rotation.x = 0.12;
}

function readingGarden(play, kit, hall) {
  const { box, ball, drum, bar } = kit;
  const tree = group(play, 11.1, 0, hall + 4.32);
  drum(tree, wood, 0, 1.5, 0, 0.16, 3, 0.32);
  for (const s of sides) {
    bar(tree, wood, [0, 1.5, 0], [s * 0.88, 2.8, 0], 0.12);
    ball(tree, s < 0 ? 0x57b875 : 0x419c72, s * 0.85, 3.02, 0, 1.37, 1.24, 1.37);
  }
  ball(tree, 0x8bd475, 0, 4.02, 0, 1.53, 1.48, 1.5);
  for (const s of sides) {
    for (let i = 0; i < 7; i++) {
      const x = s * (2.64 + i * 0.57);
      ball(play, i % 2 ? 0x48ad70 : 0x71be67, x, 0.21, hall + 3.35, 0.51, 0.42, 0.52, false);
      ball(play, [honey, red, cream][i % 3], x, 0.53, hall + 3.64, 0.12, 0.115, 0.09, false);
    }
  }
  const book = group(play, -8.81, 1.01, hall + 3.57);
  for (const s of sides) {
    const page = group(book, s * 0.23, 0, 0);
    page.rotation.z = s * 0.29;
    page.rotation.x = 0.38;
    box(page, red, 0, 0, 0, 0.48, 0.071, 0.61);
    box(page, cream, 0, 0.057, 0, 0.46, 0.072, 0.58);
  }
}

// A covered walkway turns each corner of the U, leaving the west stair
// and the office equipment accessible from the courtyard.
function arcades(play, kit, hall) {
  const { box, bar } = kit;
  for (const s of sides) {
    const x = s < 0 ? -17.04 : 13.1;
    const walk = group(play, x, 0, 0);
    const end = s < 0 ? 0.6 : -2.5;
    const length = end - hall;
    const mid = hall + length / 2;
    box(walk, cream, 0, 0.021, mid, 2.02, 0.08, length);
    box(walk, teal, 0, 3.21, mid, 2.25, 0.24, length + 0.42);
    box(walk, cream, 0, 3.07, mid, 2.1, 0.12, length + 0.29);
    for (let i = 0; i < 4; i++) {
      const z = hall + (i * length) / 3;
      for (const side of sides) {
        const dx = side * 0.84;
        box(walk, teal, dx, 1.57, z, 0.16, 3.07, 0.2);
        box(walk, cream, dx, 0.35, z, 0.32, 0.7, 0.36);
        bar(walk, teal, [dx, 2.37, z], [dx - side * 0.64, 3.07, z], 0.067);
      }
    }
  }
}

export function schoolyard(parent, kit, hall, entry) {
  const grounds = group(parent, 0, 0, 0);
  const markings = group(grounds, 0, 0, 0);
  const play = group(grounds, 0, 0, 0);
  const lawns = sides.map((s) =>
    kit.box(grounds, 0x95d893, s * 7.01, -0.027, hall + 4.59, 10.1, 0.08, 4.62, 0.04, false),
  );
  const basketball = halfCourt(markings, play, kit);
  playground(markings, play, kit);
  readingGarden(play, kit, hall);
  arcades(play, kit, hall);
  kit.box(grounds, cream, 0, 0.031, entry + 0.85, 3.84, 0.09, 1.7, 0.02, false);
  basketball.removeFromParent();
  batchScenery(markings, kit.engine);
  batchScenery(play, kit.engine);
  play.add(basketball);
  grounds.visible = play.visible = false;
  return { grounds, lawns, play, basketball };
}

// Destinations on the walk, playground, court and reading lawn. Angles
// are measured from the street-facing direction. The fourth coordinate
// allows a student to approach along a clear aisle before turning in.
export function recessSpots(hall) {
  return [
    [COURT_X - 1.52, COURT_Z + 0.47, 1.27],
    [COURT_X + 1.52, COURT_Z + 0.47, -1.27],
    [HOP_X, HOP_Z, PI],
    [-8.81, hall + 4.39, PI, -6.59],
    [-0.88, -1.6, 0.85],
    [0.82, hall + 3.48, PI],
    [-4.7, hall + 5.57, -2.92, -3.28],
    [-8.33, 2.34, 1.06],
    [-7.12, 2.78, -1.75],
    [0.78, -0.91, -1.87],
    [-0.84, 2.23, 0.73],
    [6.92, hall + 4.6, 0.39, 5.26],
  ];
}

export function recess(students, basketball, time) {
  const [left, right, hopper] = students;
  if (!left.visible || left.walking || right.walking) return;
  // One bounce per pass. The ball follows two parabolic arcs between
  // contacts, with spin in the direction of travel.
  const phase = (time / 1.45) % 2;
  const across = phase < 1 ? phase : 2 - phase;
  const flight = Math.abs(2 * across - 1);
  basketball.position.x = COURT_X + (across - 0.5) * 1.98;
  basketball.position.y = 0.34 + flight * (1.74 - 1.19 * flight);
  basketball.rotation.z = -across * 2 * PI;
  if (!hopper.walking) {
    const jump = time * 1.26;
    const step = Math.floor(jump);
    const fraction = jump - step;
    const ahead = 1 - (Math.floor(step / 5) % 2);
    const along = (step % 5) + fraction;
    hopper.position.z = HOP_Z - CELL * (ahead ? along : 5 - along);
    hopper.position.y = 0.08 + fraction * (1 - fraction) * 1.26;
    hopper.rotation.y = PI * ahead;
  }
}
