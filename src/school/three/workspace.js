import * as THREE from "three";
import { PI, V, group, sides } from "./kit.js";
import { Builder } from "./builders.js";
import { canvasTexture } from "./paint.js";
import { lessonFrame, lessonDuration, drawLesson, SCREEN } from "../lessonDisplay.js";
import { machineFor, operatorFor } from "../cast.js";
import { directionFor } from "../jobs.js";
import { modelFor } from "./tasks.js";

// An interior cutaway. All stations share the classroom shell and one
// display texture. The active machine and its operator change with the job.
const ink = 0x24335c,
  trim = 0x476297,
  teal = 0x299c9b,
  cream = 0xffedc5,
  brass = 0xf5ae44;
const sideX = 3.66;
const smooth = (x) => THREE.MathUtils.smoothstep(x, 0, 1);

function classroom(root, k) {
  const { box, ball, drum, bar } = k;
  const decor = group(root, 0, 0, 0);
  box(root, 0x93b8bf, 0, 4, -2.4, 120, 40, 0.3, 0, false);
  box(root, 0x488486, 0, 0.91, -2.17, 120, 2.25, 0.15, 0, false);
  box(root, 0x9d675d, 0, 0, 45, 120, 0.12, 95, 0, false);
  for (let i = -24; i <= 24; i++) box(root, i % 2 ? 0xc88c69 : 0xd49772, i * 0.96, 0.056, 45, 0.95, 0.04, 95, 0, false);
  for (const y of [2.06, 5.94]) box(root, cream, 0, y, -2.03, 50, 0.17, 0.18);
  for (const s of sides) {
    const window = group(decor, 6.6 * s, 3.83, -2.02);
    box(window, cream, 0, 0, 0, 3.86, 3.55, 0.2);
    box(window, 0x76afcb, 0, 0, 0.105, 3.59, 3.32, 0.07);
    for (let i = 0; i < 8; i++) {
      const x = i * 0.45 - 1.56;
      ball(window, i % 2 ? 0x509e90 : 0x467e86, x, -1.29, 0.162, 0.42, 0.34 + Math.abs(x) * 0.26, 0.04, false);
    }
    for (const x of [-0.62, 0.62]) box(window, cream, x, 0, 0.23, 0.08, 3.33, 0.07);
    box(window, cream, 0, 0.55, 0.23, 3.61, 0.08, 0.08);
    box(window, teal, 0, -1.78, 0.2, 4.12, 0.17, 0.48, 0.042);
    const shelf = group(decor, 4.47 * s, 0, -1.64);
    box(shelf, 0x704858, 0, 2.23, 0, 1.65, 4.35, 0.5);
    for (let y = 0; y < 4; y++) {
      box(shelf, 0xcf9466, 0, 1.18 + y * 1.08, 0.23, 1.77, 0.12, 0.68, 0.035);
      if (y === 3) break;
      for (let j = 0; j < 7; j++) {
        const h = 0.51 + ((j + y) % 4) * 0.113;
        const x = j * 0.211 - 0.63;
        box(
          shelf,
          [teal, 0xe37a68, brass, 0x526ca8, cream][(j + 3 * y) % 5],
          x,
          1.24 + y * 1.08 + h / 2,
          0.31,
          0.195,
          h,
          0.41,
          0.02,
        );
        box(shelf, cream, x, 1.35 + y * 1.08, 0.521, 0.125, 0.043, 0.014, 0, false);
      }
    }
    drum(shelf, 0xe39067, 0, 4.71, 0.23, 0.32, 0.51, 0.232);
    drum(shelf, 0xf2b76b, 0, 4.94, 0.23, 0.36, 0.11);
    for (let i = -2; i <= 2; i++) {
      const leaf = ball(
        shelf,
        i % 2 ? 0x2a966c : 0x80bf72,
        i * 0.157,
        5.11 + 0.14 * (2 - Math.abs(i)),
        0.23 + i * 0.063,
        0.15,
        0.39,
        0.097,
      );
      leaf.rotation.z = -i * 0.48;
    }
    box(root, trim, s * 3.35, 12, -2.08, 0.18, 24, 0.28);
    for (let j = 0; j < 6; j++) {
      const x = s * (0.36 + j * 0.7),
        y = 5.17 + j * j * 0.019;
      bar(decor, ink, [x - s * 0.35, y, -1.71], [x + s * 0.35, y + 0.02 + 0.038 * j, -1.71], 0.018);
      box(decor, [0xffcf58, teal, 0xf18079][j % 3], x, y - 0.23, -1.73, 0.31, 0.31, 0.038).rotation.z = 0.785;
      box(decor, [0xffcf58, teal, 0xf18079][j % 3], x, y - 0.12, -1.71, 0.44, 0.234, 0.042, 0, false);
    }
  }
  // The workbench and its three instrument bays.
  box(root, 0x31657d, 0, 0.62, -0.03, 8.95, 1.08, 1.49, 0.07);
  for (let i = -2; i <= 2; i++) {
    box(root, 0x508a9d, i * 1.76, 0.63, 0.734, 1.67, 0.84, 0.087, 0.046);
    box(root, brass, i * 1.76, 0.84, 0.81, 0.52, 0.081, 0.12, 0.025);
  }
  box(root, 0xebad73, 0, 1.15, 0.01, 9.37, 0.2, 1.93, 0.067);
  box(root, 0xffd58f, 0, 1.2, 0.98, 9.3, 0.075, 0.05, 0, false);
  box(root, ink, 0, 1.41, -0.13, 1, 0.37, 0.35);
  box(root, trim, 0, 1.32, 0.14, 2.24, 0.14, 0.68, 0.07);
  box(root, ink, 0, 2.96, -0.13, 5.8, 3.22, 0.47, 0.14);
  box(root, trim, 0, 2.96, 0.106, 5.71, 3.14, 0.08, 0.04);
  for (const x of [-2.76, 2.76]) for (const y of [1.53, 4.39]) ball(root, cream, x, y, 0.153, 0.04, 0.04, 0.022, false);
  return decor;
}

// The crew's own workshop: plank walls, a pegboard of tools, stock on the
// shelves and the school's blueprint, with the building site out the window.
function workshop(root, k) {
  const { box, ball, drum, bar, hoop } = k;
  const wood = [0xd9a066, 0xcf9459, 0xe0aa72, 0xc98c54];
  box(root, 0x8a5a3c, 0, 4, -1.98, 40, 12, 0.2, 0, false);
  for (let i = 0; i < 17; i++) box(root, wood[(i * 5) % 4], 0, 0.36 + i * 0.62, -1.84, 40, 0.585, 0.12, 0.012);
  for (const x of [-9.4, -3.42, 3.42, 9.4]) {
    box(root, 0x9c6642, x, 5, -1.66, 0.34, 11, 0.3, 0.03);
    for (const y of [1.6, 4.9]) ball(root, ink, x, y, -1.49, 0.07, 0.07, 0.035, false);
  }
  box(root, 0x9c6642, 0, 6.12, -1.62, 40, 0.34, 0.36, 0.03);
  for (const s of sides) bar(root, 0x9c6642, [s * 3.42, 5.05, -1.52], [s * 4.5, 6.02, -1.52], 0.105, true);
  // Pegboard, left: a place for every tool.
  const pegs = group(root, -5.35, 3.86, -1.6);
  box(pegs, 0x2f7f86, 0, 0, 0, 3.16, 2.86, 0.12, 0.05);
  box(pegs, 0x3b959b, 0, 0, 0.05, 2.98, 2.68, 0.07, 0.03, false);
  for (let x = 0; x < 9; x++) for (let y = 0; y < 8; y++) ball(pegs, 0x24626a, (x - 4) * 0.335, (y - 3.5) * 0.335, 0.088, 0.03, 0.03, 0.012, false);
  const tool = (x, y, turn = 0) => {
    const at = group(pegs, x, y, 0.17);
    at.rotation.z = turn;
    return at;
  };
  const hammer = tool(-1.1, 0.42, 0.06);
  box(hammer, 0xb56840, 0, -0.17, 0, 0.12, 1, 0.1, 0.04);
  box(hammer, ink, 0, 0.37, 0, 0.56, 0.21, 0.19, 0.045);
  const wrench = tool(-0.42, 0.43, -0.05);
  box(wrench, 0xaab8cc, 0, -0.1, 0, 0.13, 0.86, 0.08, 0.03);
  hoop(wrench, 0xaab8cc, 0, 0.42, 0, 0.15, 0.062);
  hoop(wrench, 0xaab8cc, 0, -0.6, 0, 0.1, 0.05);
  const saw = tool(0.63, 0.52, -0.1);
  box(saw, 0xc6d0dc, -0.16, -0.05, 0, 1.12, 0.3, 0.045, 0.012);
  box(saw, 0xe37a68, 0.52, 0, 0.01, 0.34, 0.43, 0.13, 0.07);
  for (let i = 0; i < 8; i++) box(saw, 0xc6d0dc, -0.64 + i * 0.13, -0.21, 0, 0.075, 0.075, 0.04, 0, false).rotation.z = PI / 4;
  const square = tool(0.32, -0.62);
  box(square, brass, 0, -0.32, 0, 0.95, 0.13, 0.07, 0.02);
  box(square, brass, -0.41, 0.07, 0, 0.13, 0.86, 0.07, 0.02);
  const tape = tool(1.12, -0.55);
  drum(tape, 0xffcf58, 0, 0, 0, 0.25, 0.17).rotation.x = PI / 2;
  drum(tape, ink, 0, 0, 0.1, 0.1, 0.03, 0.1, 12, false).rotation.x = PI / 2;
  for (const [i, tone] of [0xe37a68, teal, 0xffcf58].entries()) {
    const driver = tool(-1.18 + i * 0.29, -0.62);
    box(driver, tone, 0, 0.2, 0, 0.14, 0.4, 0.13, 0.05);
    box(driver, 0xc6d0dc, 0, -0.2, 0, 0.055, 0.45, 0.05, 0, false);
  }
  // The plan everyone is working from, right.
  const plan = group(root, 5.35, 3.86, -1.6);
  box(plan, cream, 0, 0, 0, 3.16, 2.5, 0.09, 0.02);
  box(plan, 0x2f5da8, 0, 0, 0.05, 2.96, 2.3, 0.04, 0, false);
  for (let i = -4; i <= 4; i++) box(plan, 0x4a78c2, i * 0.33, 0, 0.074, 0.014, 2.3, 0.006, 0, false);
  for (let i = -3; i <= 3; i++) box(plan, 0x4a78c2, 0, i * 0.33, 0.074, 2.96, 0.014, 0.006, 0, false);
  const line = (a, b) => bar(plan, 0xeaf4ff, [...a, 0.09], [...b, 0.09], 0.019);
  for (const [a, b] of [
    [[-1.15, -0.78], [1.15, -0.78]], [[-1.15, 0.2], [1.15, 0.2]], [[-1.15, -0.3], [1.15, -0.3]],
    [[-1.15, -0.78], [-1.15, 0.2]], [[1.15, -0.78], [1.15, 0.2]], [[0, -0.78], [0, 0.2]],
    [[-0.58, -0.78], [-0.58, 0.2]], [[0.58, -0.78], [0.58, 0.2]], [[-1.3, 0.2], [0, 0.86]], [[0, 0.86], [1.3, 0.2]],
  ]) line(a, b);
  for (const s of sides) for (const y of [-1.12, 1.12]) ball(plan, 0xe8574c, s * 1.44, y, 0.1, 0.07, 0.07, 0.05);
  // Stock at floor level on both sides of the bench.
  for (const s of sides) {
    const rack = group(root, s * 6.2, 0, -1.02);
    for (const y of [0.32, 1.42]) box(rack, 0xb87a4d, 0, y, 0, 2.6, 0.13, 0.92, 0.03);
    for (const x of [-1.22, 1.22]) box(rack, 0x9c6642, x, 0.82, 0, 0.14, 1.64, 0.86, 0.03);
    if (s < 0) {
      for (let i = 0; i < 4; i++) {
        const can = group(rack, -0.84 + i * 0.56, 1.49, 0.05);
        drum(can, 0xc6d0dc, 0, 0.24, 0, 0.22, 0.46);
        drum(can, [0xe37a68, teal, 0xffcf58, 0x7b6fd0][i], 0, 0.24, 0, 0.228, 0.24, 0.228, 16, false);
        drum(can, [0xe37a68, teal, 0xffcf58, 0x7b6fd0][i], 0, 0.482, 0, 0.18, 0.03, 0.18, 16, false);
      }
      for (let i = 0; i < 5; i++) box(rack, wood[i % 4], 0, 0.46 + i * 0.145, 0.02, 2.2, 0.13, 0.66, 0.015);
    } else {
      for (let i = 0; i < 6; i++) {
        const y = 0.5 + Math.floor(i / 3) * 0.33;
        box(rack, i % 2 ? 0xe47559 : 0xd9664c, -0.74 + (i % 3) * 0.74, y, 0.04, 0.68, 0.3, 0.6, 0.03);
      }
      box(rack, 0xf2b93f, -0.5, 1.75, 0.05, 1.12, 0.5, 0.56, 0.06);
      box(rack, ink, -0.5, 1.94, 0.05, 1.16, 0.07, 0.6, 0.02, false);
      hoop(rack, ink, -0.5, 2.04, 0.05, 0.19, 0.04);
      for (const [i, tone] of [teal, 0xe37a68].entries()) {
        const helmet = group(rack, 0.52 + i * 0.44, 1.49, 0.05);
        ball(helmet, tone, 0, 0.12, 0, 0.27, 0.24, 0.27);
        box(helmet, tone, 0, 0.05, 0.14, 0.5, 0.05, 0.42, 0.02);
      }
    }
  }
}

// The office keeps student files behind a second set of doors. A green
// check on a single credential never opens them on its own.
function archive(root, k) {
  const { box, drum, bar } = k;
  box(root, 0x3a6274, 0, 3.1, -1.83, 26, 6.2, 0.22);
  const locks = [];
  for (const s of sides) {
    const bank = group(root, s * 6.5, 0, -1.5);
    for (let col = -1; col <= 1; col++) {
      const cabinet = group(bank, col * 1.934, 0, 0);
      box(cabinet, ink, 0, 2.63, 0, 1.94, 5.24, 0.38);
      for (let i = 0; i < 5; i++) {
        const y = i + 0.69;
        box(cabinet, i % 2 ? 0x387f82 : 0x347277, 0, y, 0.234, 1.82, 0.926, 0.13, 0.033);
        box(cabinet, brass, 0, y + 0.125, 0.32, 0.79, 0.322, 0.08, 0.027);
        box(cabinet, cream, 0, y + 0.125, 0.366, 0.637, 0.201, 0.018, 0, false);
        box(cabinet, ink, 0, y + 0.125, 0.38, 0.43, 0.042, 0.018, 0, false);
        box(cabinet, brass, 0, y - 0.153, 0.412, 0.566, 0.076, 0.087, 0.026);
      }
    }
    const post = group(root, s * 3.34, 0, -1.48);
    box(post, trim, 0, 2.81, 0.04, 0.44, 5.62, 0.4, 0.04);
    for (const y of [1.2, 3.3, 4.56]) {
      const latch = group(post, 0, y, 0.33);
      drum(latch, brass, 0, 0, 0, 0.151, 0.141).rotation.x = Math.PI / 2;
      box(latch, ink, 0, 0, 0.094, 0.19, 0.034, 0.021);
      locks.push(latch);
    }
  }
  box(root, ink, 0, 5.22, -1.49, 7.46, 0.78, 0.4, 0.07);
  const lamps = sides.map((s) => box(root, k.glow(0xffcb40), s * 1.8, 5.22, -1.263, 2.57, 0.104, 0.14, 0.036));
  for (const s of sides) bar(root, brass, [0, 4.93, -1.19], [s * 0.281, 5.41, -1.19], 0.057);
  return (f) => {
    for (const lock of locks) lock.rotation.z = (smooth(f.unlock) * Math.PI) / 2;
    for (const lamp of lamps)
      lamp.material = k.glow(f.unlock > 0.7 ? 0x52ffc9 : f.signal === "deny" ? 0xff4237 : 0xffcb40);
  };
}

// A cable carries a pulse from the test socket to the rack and back.
function serverRoom(root, k) {
  const { box, ball, bar } = k;
  box(root, 0x354972, 0, 4, -1.81, 32, 10, 0.23);
  for (const s of sides) {
    for (let n = 0; n < 3; n++) {
      const rack = group(root, (4.99 + 2.38 * n) * s, 0, -1.32);
      box(rack, ink, 0, 2.83, 0, 2.26, 5.66, 0.58, 0.081);
      for (let i = 0; i < 8; i++) {
        const bay = group(rack, 0, 0.516 + i * 0.652, 0.28);
        box(bay, (i + n) % 3 ? 0x395477 : 0x536b8f, 0, 0, 0, 2.04, 0.571, 0.15, 0.029);
        box(bay, ink, -0.317, 0, 0.089, 1.111, 0.238, 0.048);
        for (let a = 0; a < 3; a++)
          ball(
            bay,
            k.glow((i + a + n) % 4 ? 0x65efc7 : 0xffb544),
            0.43 + a * 0.179,
            0,
            0.127,
            0.057,
            0.057,
            0.026,
            false,
          );
      }
      box(rack, k.glow(0x76dbfc), 0, 5.46, 0.351, 1.67, 0.044, 0.085, 0, false);
    }
    for (let i = 0; i < 2; i++) {
      const x = (3.32 + 0.24 * i) * s;
      bar(root, i ? brass : teal, [x, 0.075, -1.02], [x, 5.26 + 0.24 * i, -1.02], 0.079, true);
      bar(root, i ? brass : teal, [x, 5.26 + 0.24 * i, -1.02], [0, 5.26 + 0.24 * i, -1.02], 0.079, true);
    }
  }
  const cable = new THREE.CatmullRomCurve3([
    V(-sideX, 1.66, -0.76),
    V(-3.2, 4.71, -0.76),
    V(0, 4.92, -0.76),
    V(3.2, 4.71, -0.76),
    V(sideX, 2.93, -0.76),
  ]);
  const path = new THREE.Mesh(new THREE.TubeGeometry(cable, 48, 0.079, 8, false), k.engine.mat(ink));
  root.add(path);
  const pulse = ball(root, k.glow(0x54ffe1), 0, 0, 0, 0.153);
  return (f, count) => {
    pulse.visible = f.index >= 0 && f.phase < 1 && f.signal !== "off";
    pulse.material = k.glow(f.alarm ? 0xff7c48 : 0x54ffe1);
    const reply = f.kind === "service" && f.index === count - 1;
    pulse.position.copy(cable.getPointAt(reply ? 1 - f.phase : f.phase));
  };
}

function reader(parent, k) {
  const root = group(parent, 0, 0, 0);
  const books = group(parent, -sideX, 1.25, 0);
  for (let i = 0; i < 4; i++) {
    const book = group(books, 0, 0.12 + 0.25 * i, 0);
    book.rotation.y = i % 2 ? -0.09 : 0.11;
    k.box(book, [ink, teal, brass, trim][i], 0, 0, 0, 1.23, 0.24, 0.88, 0.028);
    k.box(book, cream, 0.038, 0, 0.027, 1.17, 0.15, 0.861);
  }

  const x = -sideX;
  k.box(root, ink, x, 1.59, 0.21, 1.19, 0.67, 0.99, 0.075);
  k.box(root, trim, x, 1.91, 0.21, 1.3, 0.16, 1.06, 0.063);
  k.box(root, 0x12253f, x, 1.992, 0.24, 0.94, 0.019, 0.19);
  for (const s of sides) k.drum(root, brass, x + s * 0.067, 2, 0.235, 0.047, 0.052);
  k.box(root, 0x16283c, x, 1.62, 0.713, 0.94, 0.31, 0.034, 0.02);
  const led = k.box(root, k.glow(0x59e7ce), x, 1.62, 0.748, 0.75, 0.107, 0.04, 0.012, false);
  const badge = group(root, x, 2.87, 0.24);
  k.box(badge, cream, 0, -0.29, 0, 0.77, 0.59, 0.067, 0.031);
  const stripe = k.box(badge, teal, 0, -0.083, 0.041, 0.77, 0.123, 0.019, 0, false);
  k.ball(badge, ink, -0.204, -0.27, 0.05, 0.081, 0.081, 0.026);
  k.box(badge, ink, -0.204, -0.414, 0.05, 0.22, 0.095, 0.03, 0.035);
  for (const y of [-0.26, -0.36, -0.46]) k.box(badge, trim, 0.126, y, 0.05, 0.306, 0.042, 0.021, 0, false);
  return { root, books, led, badge, stripe };
}

function safe(root, k) {
  const safe = group(root, sideX, 2.17, 0);
  k.box(safe, ink, 0, 0, 0, 1.45, 1.81, 1.05, 0.09);
  k.box(safe, 0x132340, 0, 0, 0.54, 1.24, 1.53, 0.05);
  for (let i = -2; i <= 2; i++) {
    k.box(safe, i % 2 ? cream : brass, i * 0.19, -0.16, 0.609, 0.16, 0.91, 0.092, 0.015);
    k.box(safe, teal, i * 0.19, 0.07, 0.666, 0.148, 0.14, 0.03);
  }
  const door = group(safe, 0.64, 0, 0.71);
  door.name = "records-door";
  k.box(door, trim, -0.64, 0, 0, 1.31, 1.619, 0.144, 0.035);
  k.box(door, 0x7192b2, -0.64, 0, 0.079, 1.12, 1.39, 0.046, 0.023);
  const wheel = group(door, -0.65, 0, 0.16);
  k.hoop(wheel, ink, 0, 0, 0, 0.4, 0.064);
  for (let i = 0; i < 3; i++) k.box(wheel, ink, 0, 0, 0, 0.075, 0.84, 0.075).rotation.z = (i * Math.PI) / 3;
  k.ball(wheel, brass, 0, 0, 0.042, 0.151, 0.151, 0.108);
  const bolts = sides.map((s) => k.box(door, brass, -1.248, 0.57 * s, 0.079, 0.27, 0.14, 0.13, 0.021));
  return ({ unlock, signal, phase }) => {
    const closing = signal === "sealed" ? smooth(phase) : 0;
    bolts.forEach((b) => (b.position.x = -1.248 + 0.21 * smooth(unlock * 2.5)));
    wheel.rotation.z = smooth(unlock * 2.3) * 1.7 - closing * 1.3;
    door.rotation.y = smooth((unlock - 0.28) / 0.72) * 1.88;
  };
}

function server(root, k) {
  const rack = group(root, sideX, 1.25, -0.12);
  k.box(rack, ink, 0, 1.13, 0, 1.37, 2.26, 1.15, 0.084);
  const ports = Array.from({ length: 4 }, (_, i) => {
    const y = 1.82 - i * 0.463;
    k.box(rack, trim, 0, y, 0.586, 1.19, 0.397, 0.141, 0.038);
    for (let j = 0; j < 5; j++) k.box(rack, ink, j * 0.105 - 0.477, y, 0.662, 0.047, 0.236, 0.03, 0, false);
    return k.box(rack, k.glow(0x4dffba), 0.316, y, 0.67, 0.342, 0.083, 0.041, 0, false);
  });
  const siren = group(rack, 0, 2.31, 0);
  k.drum(siren, brass, 0, 0, 0, 0.345, 0.119);
  const cap = k.drum(siren, k.glow(0xff4933), 0, 0.224, 0, 0.245, 0.37, 0.287);
  const beacon = k.ball(siren, k.glow(0xffcd50), 0, 0.22, 0.24, 0.134, 0.162, 0.084);
  beacon.name = "alarm-beacon";
  return (f) => {
    ports.forEach((port, i) => (port.visible = i <= f.index && f.signal !== "off"));
    siren.visible = f.kind === "monitor";
    cap.material = f.alarm ? k.glow(0xff4933) : f.signal === "pass" ? k.glow(0x43e6ce) : k.engine.mat(0x8b94b3);
    beacon.visible = f.alarm;
    siren.rotation.y = f.phase * Math.PI * 4;
  };
}

function printer(root, k) {
  const body = group(root, sideX, 1.25, 0);
  k.box(body, ink, 0, 0.46, 0, 1.42, 0.89, 1.11, 0.09);
  k.box(body, cream, 0, 0.65, 0, 1.46, 0.431, 1.17, 0.058);
  k.box(body, trim, 0, 0.875, -0.13, 1.27, 0.104, 0.37, 0.04);
  k.box(body, ink, 0, 0.593, 0.595, 1, 0.082, 0.04);
  k.box(body, teal, 0, 0.231, 0.56, 0.967, 0.211, 0.1, 0.036);
  const paper = group(body, 0, 0.931, -0.13);
  k.box(paper, cream, 0, 0.63, 0, 1, 1.25, 0.035);
  k.box(paper, teal, 0, 1.1, 0.027, 0.81, 0.137, 0.02, 0, false);
  for (let i = 0; i < 5; i++) k.box(paper, trim, 0, 0.208 + i * 0.154, 0.029, 0.64, 0.048, 0.02, 0, false);
  return (f, count) => {
    const fraction = (f.index + smooth(f.phase * 2)) / count;
    paper.visible = f.index >= 0;
    paper.position.y = 0.93 + 1.25 * (fraction - 1);
    return V(sideX, 2.06 + fraction * 1.25, -0.085);
  };
}

function pipeline(root, k) {
  const press = group(root, sideX, 1.25, 0);
  k.box(press, ink, 0, 0.19, 0, 1.47, 0.38, 0.95, 0.065);
  for (const s of sides) k.drum(press, trim, 0.58 * s, 1.23, -0.39, 0.093, 2.15);
  const trays = Array.from({ length: 4 }, (_, i) => {
    const tray = group(press, 0, 0.53 + 0.415 * i, 0);
    k.box(tray, brass, 0, 0, 0, 0.973, 0.385, 0.77, 0.038);
    k.box(tray, cream, 0, 0, 0.393, 0.74, 0.172, 0.03);
    k.box(tray, ink, -0.194, 0, 0.414, 0.198, 0.057, 0.016, 0, false);
    return tray;
  });
  return (f) => {
    trays.forEach((tray, i) => {
      tray.visible = i <= f.index;
      tray.position.y = 0.53 + 0.415 * i + (i === f.index ? 1 - smooth(f.phase * 2) : 0) * (1.52 - 0.415 * i);
    });
    const tray = trays[f.index];
    if (tray) return V(sideX, 1.25 + tray.position.y + 0.193, 0);
  };
}

function keyboard(root, k) {
  const base = group(root, sideX, 1.25, 0);
  k.box(base, ink, 0, 0.85, 0, 1.39, 1.66, 0.83, 0.08);
  k.box(base, cream, 0, 1.298, 0.439, 1.201, 0.5, 0.093, 0.042);
  k.box(base, 0x207969, 0, 1.298, 0.5, 1.02, 0.342, 0.05, 0.032);
  const keys = Array.from({ length: 9 }, (_, i) =>
    k.box(
      base,
      i % 3 === 2 ? brass : 0x93a8ca,
      ((i % 3) - 1) * 0.361,
      0.83 - 0.282 * Math.floor(i / 3),
      0.472,
      0.322,
      0.229,
      0.176,
      0.045,
    ),
  );
  return (f) => {
    const current = f.index < 0 || f.phase === 1 ? null : keys[Math.floor(f.phase * 9)];
    for (const key of keys) key.position.z = key === current ? 0.35 : 0.472;
    if (current) return current.position.clone().add(V(sideX, 1.25, 0.094));
  };
}

const builds = { safe, server, printer, pipeline, keyboard };
const sets = { workshop, archive, servers: serverRoom };

// The set grows up with the school. The crew plans the website in its own
// workshop, moves into a classroom once there are classrooms, and only gets
// the records room and the server room after they have been built.
export function setFor(index, kind) {
  if (index <= 67) return "workshop";
  const machine = machineFor(kind);
  if (machine === "safe" && index >= 116) return "archive";
  if ((machine === "server" || machine === "pipeline") && index >= 123) return "servers";
  return "classroom";
}

export class Workspace {
  constructor(world) {
    const k = world.site.kit;
    const root = (this.root = group(world.scene, 0, 0, 0));
    root.visible = false;
    this.model = group(root, 0, 0, 0);
    const decor = classroom(this.model, k);
    this.rooms = { classroom: { root: decor } };
    this.reader = reader(this.model, k);
    const { width, height } = SCREEN;
    this.texture = world.engine.track(canvasTexture(width, height, (ctx) => this.draw?.(ctx)));
    this.texture.texture.generateMipmaps = false;
    this.texture.texture.minFilter = THREE.LinearFilter;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(5.35, (5.35 * height) / width),
      new THREE.MeshBasicMaterial({ map: this.texture.texture, toneMapped: false }),
    );
    screen.position.set(0, 2.96, 0.16);
    this.model.add(screen);
    this.machines = {};
    this.operators = {};
    this.kit = k;
    world.engine.addTicker((t) => {
      if (root.visible) this.active?.tick(world.engine.reducedMotion ? 0 : t);
    });
  }

  setup(task) {
    this.active = task;
    const machine = machineFor(task.lesson.kind);
    const set = setFor(task.job.index, task.lesson.kind);
    if (!this.rooms[set]) {
      const root = group(this.model, 0, 0, 0);
      this.rooms[set] = { root, update: sets[set](root, this.kit) };
    }
    for (const [key, item] of Object.entries(this.rooms)) item.root.visible = key === set;
    if (!this.machines[machine]) {
      const root = group(this.model, 0, 0, 0);
      this.machines[machine] = { root, update: builds[machine](root, this.kit) };
    }
    for (const [key, item] of Object.entries(this.machines)) item.root.visible = key === machine;
    this.reader.root.visible = machine === "safe" || machine === "server";
    this.reader.books.visible = !this.reader.root.visible;
    this.update = (frame, count) => {
      this.contact = this.machines[machine].update(frame, count);
      this.rooms[set].update?.(frame, count);
    };
    const role = operatorFor(task.lesson.kind);
    this.operators[role] ??= new Builder(this.root, this.kit, role, 0);
    this.draw = (ctx) => drawLesson(ctx, task.lesson, task.frame, task.id);
    return this.operators[role];
  }
}

export class IndoorTask {
  constructor(world, job) {
    this.job = job;
    this.id = modelFor(job);
    this.lesson = directionFor(job).lesson;
    this.engine = world.engine;
    this.site = world.site;
    this.language = world.language;
    this.room = world.workspace ??= new Workspace(world);
    this.model = this.room.model;
    this.robot = this.room.setup(this);
    this.crew = [this.robot];
    this.state = "waiting";
    this.transit = 0;
    this.jam = 0;
    this.selection = 0;
    this.sample(0);
  }

  // Fit the entire bench between the top caption and the live answer rail.
  shot(mode, frame) {
    const { width: w, height: h, camera, inset = 0 } = this.engine;
    const board = mode === "board";
    const arrive = mode === "arrive";
    const left = board && frame ? frame.rect.x + frame.rect.w + 36 : 0;
    const top = board || arrive ? 64 : w < 930 ? 108 : 63;
    const bottom = board ? 95 : arrive ? Math.min(inset, 110) + 154 : inset + 10;
    const free = Math.max(120, h - top - bottom);
    const units = Math.max((arrive && w > 719 ? 11.9 : 9.54) / (w - left), (arrive ? 5.3 : 3.85) / free);
    const distance = (units * h) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const focus = V(-left * units * 0.5, 2.84 + (top + free / 2 - h / 2) * units, 0.35);
    const offset = V(arrive ? -0.18 : board ? -0.04 : 0.018, 0.073, 1).setLength(distance);
    return { position: focus.clone().add(offset), target: focus, indoor: true };
  }

  preview(value) {
    const count = typeof value === "object" && value ? Object.keys(value).length : Number(Boolean(value));
    this.selection = Math.min(4, count);
  }
  fumble() {
    return this.engine.tween(
      780,
      (t) => {
        this.jam = t === 1 ? 0 : Math.sin(Math.PI * t);
      },
      { tag: "fumble" },
    );
  }
  // The robot comes in from its own side of the picture to its station.
  enter() {
    const { camera, width, height } = this.engine;
    const { position, target } = this.shot("arrive");
    const half = position.distanceTo(target) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (width / height || camera.aspect);
    this.away = Math.max(2.1, half + 1.3 - sideX);
    this.transit = 1;
    this.tick(0);
    return this.engine.tween(
      Math.min(1300, 700 + this.away * 80),
      (_, k) => {
        this.transit = 1 - k;
      },
      { tag: "trip" },
    );
  }
  leave() {
    // Keep the operator at the station beside the test result.
    return this.engine.tween(
      420,
      (_, k) => {
        this.transit = -k * 0.15;
      },
      { tag: "trip" },
    );
  }
  sample(progress) {
    this.frame = lessonFrame(this.lesson, this.language, progress);
    this.room.texture.redraw();
    this.room.update(this.frame, this.lesson.beats.length);
  }
  tick(time) {
    const { frame: f, robot, room, transit, jam } = this;
    const { root, badge, led, stripe } = room.reader;
    const card = robot.role === "C" && root.visible;
    const load = robot.role === "C" && !card;
    const active = this.state === "building" && f.index >= 0;
    const swipe = active ? smooth(f.phase * 4) * (1 - smooth((f.phase - 0.69) * 3.3)) : 0;
    const side = root.visible ? -1 : 1;
    const height = load ? 4.17 : root.visible ? 3.51 : 3.91;
    const at = V(
      side * (sideX + transit * (this.away ?? 2.1)),
      height + 0.27 * transit - 0.34 * swipe + 0.24 * jam - 0.055 * this.selection,
      robot.role === "G" ? 1.28 : 0.52,
    );
    const contact = room.contact?.clone() ?? V(-sideX, 2.03, 0.235);
    let power = swipe,
      grip = 0;
    if (card) {
      contact.set(at.x, at.y - 0.54 - (at.y - 2.32 - 0.54) * swipe, 0.235);
      grip = power = 1;
    } else if (load) {
      // Release the package once its tray reaches the stack.
      power = active ? 1 - smooth((f.phase - 0.54) / 0.4) : 0;
      grip = active && f.phase < 0.54 ? 1 : 0;
    } else if (robot.role === "G") {
      power = active && room.contact ? 1 : 0;
    }
    robot.work = { mode: power ? "measure" : "idle", grip, closed: swipe > 0.85 };
    robot.aim(at, contact, 1.25, -side * 0.19, power, time, jam);
    if (!root.visible) return;
    const guest = (this.id === 138 || this.id === 121) && f.index === 0;
    badge.visible = card && !guest;
    stripe.material = room.kit.engine.mat(f.signal === "deny" ? 0xec6060 : this.id === 148 ? brass : teal);
    badge.position.copy(robot.grip);
    led.scale.x = active ? 1 : 0.21 + 0.13 * this.selection;
    led.material = room.kit.glow(
      jam || f.signal === "deny"
        ? 0xff5252
        : f.signal === "warn"
          ? 0xffb12a
          : active || f.index >= 0
            ? 0x4effbb
            : 0x69cfff,
    );
  }
  async perform(onCue) {
    this.engine.finish("trip");
    this.engine.finish("fumble");
    this.state = "building";
    await this.engine.tween(
      lessonDuration(this.lesson),
      (t) => {
        const before = this.frame.index;
        this.sample(t);
        if (this.frame.index !== before) onCue?.(this.frame.cue);
      },
      { tag: "construction" },
    );
    if (this.room.active === this) this.showComplete();
  }
  showComplete() {
    this.state = "complete";
    this.transit = 0;
    this.sample(1);
    // Campus construction continues in parallel with the indoor work.
    this.site.built.add(this.id);
    this.site.upTo = this.job.index;
    this.site.batch(this.site.built);
    this.site.updateGrounds();
  }
  dispose() {
    for (const tag of ["trip", "construction", "fumble"]) this.engine.cancel(tag);
    this.robot.root.visible = false;
    this.robot.line = this.robot.mood = null;
    this.room.active = null;
    this.room.draw = null;
  }
}
