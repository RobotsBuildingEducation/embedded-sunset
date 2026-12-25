import * as THREE from "three";
import { group, sides, PI, V, span } from "./kit.js";
import { specialists, tools } from "./specialists.js";
import { wheelDrive, tracks } from "./drive.js";
import { bumper, caution, ear, grille, rearMeter, rotor, visor } from "./hardware.js";
import { Effects } from "./effects.js";
import { talking } from "../gestures.js";

// The build crew. Each robot's body explains its job and every job is done
// with a tool you can see: forks, a winch, a claw, a torch, a trowel, a
// spray head or a laser. A job's choreography gives each slot a motion
// `base` (P on the paving, H above the work, W, I and S in front of it);
// any robot whose body can be there may fill the slot. Land robots reach
// height on a scissor lift or a mast, the climber on a rope and its feet.

// Lane half-width and chassis envelope for each motion base.
export const envelopes = {
  T: { half: 0.52, radii: [0.49, 0.235, 0.24] },
  A: { half: 0.72, radii: [0.72, 0.48, 0.48] },
  P: { half: 1.14, radii: [0.75, 0.56, 0.53] },
  H: { half: 1.23, radii: [1.13, 0.48, 0.46] },
  W: { half: 0.83, radii: [0.72, 0.56, 0.45] },
  I: { half: 0.68, radii: [0.56, 0.58, 0.51] },
  S: { half: 0.72, radii: [0.65, 0.48, 0.57] },
};

// How far each flyer really reaches from its middle, rotors included. The
// others keep to the envelope of their base.
const wingspans = {
  H: [1.33, 0.55, 1.33],
  K: [0.87, 0.39, 0.86],
  S: [0.86, 0.4, 0.82],
  D: [0.89, 0.48, 0.89],
  C: [0.8, 0.53, 0.8],
  G: [0.76, 0.46, 0.7],
  V: [0.72, 0.47, 0.65],
  R: [0.61, 0.58, 0.66],
};
export const reachOf = (bot) => wingspans[bot.role] ?? envelopes[bot.base].radii;
export const laneOf = (bot) => Math.max(envelopes[bot.base].half, reachOf(bot)[0] + 0.04);

export const fleet = {
  ...specialists,
  B: { name: "Burro", work: "hauler", bases: ["P"], drives: true, shell: 0xe8b83a, light: 0xffe27a },
  P: { name: "Paver", work: "floors", bases: ["P"], drives: true, shell: 0xffa517, light: 0x3effeb },
  M: { name: "Mason", work: "fitter", bases: ["P", "W", "I", "S"], drives: true, shell: 0x4f7fe0, light: 0x9ad8ff },
  I: { name: "Inky", work: "finisher", bases: ["P", "W", "I", "S"], drives: true, shell: 0xff69a1, light: 0x8dfaff },
  W: { name: "Wick", work: "climber", bases: ["W", "I", "S"], climbs: true, shell: 0x17cebc, light: 0x82ffff },
  H: { name: "Helo", work: "lifter", bases: ["H"], flies: true, shell: 0xfc6542, light: 0xffef72 },
  C: { name: "Colibrí", work: "courier", bases: ["H", "W", "I", "S"], flies: true, shell: 0x8fd14f, light: 0xff86c1 },
  S: { name: "Sonar", work: "surveyor", bases: ["H", "W", "I", "S"], flies: true, shell: 0x9982ff, light: 0xc7ff54 },
};

// Material may only grow in place under a real process: Inky prints and
// paints, Paver lays tiles, Wick runs cable and extends masts, Colibrí
// pulls wire. Everything else is carried in and set as a rigid part.
export const grows = {
  I: [
    "up",
    "down",
    "wipe",
    "right",
    "left",
    "print",
    "scan",
    "center",
    "banner",
    "type",
    "erase",
    "wave",
    "neon",
    "engrave",
    "copy",
    "send",
    "spread",
    "twist",
  ],
  P: ["pave", "up", "wipe", "right", "left"],
  W: ["wire", "antenna", "send"],
  C: ["wire"],
};

const dark = 0x182840,
  ivory = 0xfff3d4,
  rope = 0xe6d3a3;
const UP = V(0, 1, 0);

// Shoulder and elbow are rigid links. The inner ram slides out of its
// sleeve instead of leaving the hand behind when a bay is deep.
function limb(kit, parent, colors, radii, lengths) {
  const rod = (color, r) => kit.bar(parent, color, [0, 0, 0], [0, 1, 0], r, true);
  return {
    upper: rod(colors[0], radii[0]),
    lower: rod(colors[1], radii[1]),
    ram: rod(0xb6d6e2, radii[1] * 0.72),
    sleeve: rod(colors[0], radii[1] * 0.87),
    elbow: kit.ball(parent, dark, 0, 0, 0, radii[0] * 1.47),
    pin: kit.ball(parent, colors[0], 0, 0, 0, radii[0] * 0.86),
    hand: group(parent, 0, 0, 0),
    lengths,
  };
}

// `via` is where the elbow has to be to get around a column.
function reach(l, from, to, hint, tip = 0, via = null) {
  const [a, b] = l.lengths;
  const dir = to.clone().sub(from);
  const length = Math.max(0.001, dir.length());
  dir.divideScalar(length);
  // Include the end effector in the solve. Keep a little bend as the
  // piston comes out, leaving leverage when the load settles.
  const lower = Math.max(b + tip, length - a * 0.84);
  const along = THREE.MathUtils.clamp((a * a - lower * lower + length * length) / (2 * length), -a, a);
  const h = Math.sqrt(Math.max(0, a * a - along * along));
  const bend = hint.clone().addScaledVector(dir, -hint.dot(dir));
  if (bend.lengthSq() < 1e-6) bend.set(0, 0, 1);
  const elbow = from.clone().addScaledVector(dir, along).addScaledVector(bend.normalize(), h);
  if (via?.amount) elbow.lerp(via.point, via.amount);
  const axis = to.clone().sub(elbow).normalize();
  const wrist = to.clone().addScaledVector(axis, -tip);
  const extension = elbow.distanceTo(wrist);
  const collar = elbow.clone().lerp(wrist, Math.max(0.37, Math.min(1, b / extension)));
  span(l.upper, from, elbow);
  span(l.lower, elbow, collar);
  l.ram.visible = l.sleeve.visible = extension > b + 0.001;
  if (l.ram.visible) {
    const joint = collar.clone().lerp(wrist, 0.46);
    span(l.sleeve, collar, joint);
    span(l.ram, joint, wrist);
  }
  l.elbow.position.copy(elbow);
  l.pin.position.copy(elbow).z += l.upper.geometry.parameters.radiusTop * 1.1;
  l.hand.position.copy(wrist);
  l.hand.quaternion.setFromUnitVectors(UP, axis);
  return to;
}

// Parallel jaws with rubber pads. Local +Y points out of the wrist.
function claw(kit, hand) {
  kit.drum(hand, dark, 0, 0.035, 0, 0.073, 0.07);
  kit.box(hand, 0xffb733, 0, 0.064, 0, 0.19, 0.042, 0.085, 0.012);
  const fingers = sides.map((s) => {
    const finger = group(hand, s * 0.05, 0.067, 0);
    kit.box(finger, ivory, 0, 0.047, 0, 0.036, 0.104, 0.063, 0.012);
    kit.box(finger, dark, -s * 0.015, 0.091, 0, 0.046, 0.039, 0.074, 0.007);
    return finger;
  });
  return (grip = 0) =>
    fingers.forEach((f, i) => {
      f.position.x = sides[i] * (0.087 - grip * 0.04);
      f.rotation.z = -sides[i] * 0.32 * (1 - grip);
    });
}

const designs = {
  ...tools,
  // Six-wheeled hauler: flatbed, cab and a telescoping boom with forks.
  B({ b, kit: k, p, root, shell }) {
    k.box(p, dark, -0.02, -0.32, 0, 1.49, 0.23, 0.73, 0.07);
    k.box(p, shell, -0.02, -0.21, 0, 1.5, 0.14, 0.82, 0.04);
    const cab = (b.driver = group(p, 0.48, 0, 0));
    b.casing = k.box(cab, shell, 0, 0.12, 0, 0.49, 0.56, 0.74, 0.11);
    visor(b, k, cab, 0.15, 0.427, 0.415, 0.225, { curve: 0.31 });
    grille(k, cab, 0, -0.073, 0.375, 0.19, 0.07);
    for (const s of sides) {
      k.box(cab, k.glow(0xffcb72), s * 0.16, -0.072, 0.362, 0.073, 0.065, 0.04, 0.013, false);
      k.box(cab, ivory, s * 0.222, 0.322, 0, 0.04, 0.045, 0.57, 0.01, false);
      k.box(p, ivory, 0.71, -0.096, s * 0.29, 0.065, 0.065, 0.14, 0.015);
    }
    k.box(cab, shell, 0, 0.4, 0, 0.53, 0.06, 0.8, 0.03);
    for (let i = -1; i <= 1; i++) k.box(cab, dark, 0, 0.16 + i * 0.061, -0.37, 0.27, 0.026, 0.025);
    k.drum(p, dark, 0.45, 0.45, 0, 0.073, 0.06);
    k.ball(p, k.glow(0xff8a2a), 0.45, 0.51, 0, 0.059);
    b.drive = wheelDrive(k, p, shell, [-0.53, -0.055, 0.49], 0.407, -0.585, 0.182, 0.142);
    const bed = group(p, -0.255, -0.135, 0);
    k.box(bed, 0x4e6481, 0, 0, 0, 0.93, 0.055, 0.75, 0.01);
    for (const s of sides) {
      k.box(bed, shell, 0, 0.13, s * 0.372, 0.93, 0.25, 0.05, 0.015);
      k.box(bed, shell, s * 0.44, 0.13, 0, 0.05, 0.25, 0.72, 0.015);
      for (const x of [-0.33, 0, 0.33]) k.box(bed, 0xd78534, x, 0.125, s * 0.405, 0.036, 0.25, 0.03);
    }
    bumper(k, bed, 0.125, -0.406, 0.844);
    caution(k, bed, 0, 0.125, 0.428, 0.26, 0.107);
    const mix = group(bed, 0, 0.03, 0);
    k.box(mix, 0xbdbbcc, 0, 0.15, 0, 0.81, 0.3, 0.69, 0.03);
    for (let j = 0; j < 6; j++)
      k.ball(
        mix,
        j % 2 ? 0xd8e1de : 0x9aaac1,
        ((j % 3) - 1) * 0.24,
        0.308,
        j < 3 ? -0.15 : 0.15,
        0.16,
        0.08,
        0.14,
        false,
      );
    const pivot = V(-0.55, 0.12, -0.31);
    k.drum(p, dark, ...pivot.toArray(), 0.107, 0.15).rotation.x = PI / 2;
    const rod = (tone, r) => k.bar(root, tone, [0, 0, 0], [0, 1, 0], r, true);
    const outer = rod(shell, 0.081),
      inner = rod(0x415873, 0.063),
      piston = rod(ivory, 0.044);
    const forks = group(root, 0, 0, 0);
    k.box(forks, dark, 0, 0.045, 0.21, 0.52, 0.19, 0.06, 0.01);
    for (const s of sides) k.box(forks, ivory, s * 0.18, -0.019, 0, 0.062, 0.038, 0.46, 0.01);
    const spout = group(root, 0, 0, 0);
    k.drum(spout, shell, 0, 0.03, 0, 0.116, 0.18, 0.083);
    k.drum(spout, dark, 0, -0.06, 0, 0.083, 0.056);
    const feed = Array.from({ length: 6 }, () => k.ball(spout, 0xd9e1de, 0, 0, 0, 0.047, 0.057, 0.04, false));
    return {
      hold: V(-0.33, 0.32, 0.18),
      update({ pod, end, work, time, power }) {
        const supply = work?.mode === "supply";
        mix.visible = supply && work.remaining > 0;
        mix.scale.y = work?.remaining ?? 0;
        forks.visible = !supply;
        spout.visible = supply;
        const base = pivot.clone().applyEuler(pod.rotation).add(pod.position);
        const tip = end.clone().add(supply ? V(0, 0.29, 0) : V(0, 0.055, 0.21));
        const a = base.clone().lerp(tip, 0.42),
          c = base.clone().lerp(tip, 0.74);
        span(outer, base, a);
        span(inner, a, c);
        span(piston, c, tip);
        forks.position.copy(end);
        spout.position.copy(tip);
        feed.forEach((piece, j) => {
          piece.visible = power > 0.96 && work?.flow;
          piece.position.set(0.032 * Math.sin(j * 3.6), -0.09 - 0.28 * ((time * 5 + j / 6) % 1), 0);
        });
      },
    };
  },

  // Paver drives on the unlaid strip, with a side-mounted roller. The
  // hydraulic yoke raises the drum before the truck indexes to a new row.
  P({ b, kit: k, p, root, shell }) {
    b.drive = wheelDrive(k, p, shell, [-0.46, 0.46], 0.385, -0.585, 0.216, 0.209);
    k.box(p, dark, 0, -0.185, 0, 1.34, 0.178, 0.82, 0.045);
    for (const s of sides) {
      k.box(p, shell, 0, -0.106, s * 0.41, 1.48, 0.083, 0.24, 0.028);
      k.box(p, ivory, s * 0.65, -0.018, 0.429, 0.085, 0.064, 0.04, 0.009);
    }
    const yoke = sides.map((side) => ({
      side,
      pivot: V(0.45, -0.06, side * 0.32),
      beam: k.bar(p, shell, [0, 0, 0], [0, 1, 0], 0.066, true),
      ram: k.bar(p, ivory, [0, 0, 0], [0, 1, 0], 0.039),
    }));
    b.drum = group(p, 1.02, -0.28, 0);
    k.drum(b.drum, "steel", 0, 0, 0, 0.305, 0.78).rotation.x = PI / 2;
    for (let i = 0; i < 6; i++)
      k.ball(
        b.drum,
        dark,
        0.19 * Math.sin((i * PI) / 3),
        0.19 * Math.cos((i * PI) / 3),
        0.398,
        0.038,
        0.038,
        0.023,
        false,
      );
    const chute = k.bar(p, 0x546384, [0, 0, 0], [0, 1, 0], 0.105, true);
    // The cab turns on its own, independently of the wheels and roller.
    b.driver = group(p, -0.12, 0, 0);
    // The landing page also tilts the cab for Paver's upward glance.
    const cab = (b.cab = group(b.driver, 0, 0, 0));
    b.casing = k.box(cab, shell, 0, 0.04, 0, 1.28, 0.68, 0.93, 0.18);
    visor(b, k, cab, 0.135, 0.551, 0.934, 0.341, { curve: 0.46 });
    grille(k, cab, 0, -0.187, 0.465, 0.341, 0.076, 5);
    for (const s of sides) {
      k.box(cab, ivory, s * 0.411, -0.168, 0.456, 0.142, 0.069, 0.038, 0.014, false);
      k.box(cab, dark, s * 0.624, 0.028, 0, 0.055, 0.254, 0.34, 0.024, false);
      for (let j = -1; j <= 1; j++) k.box(cab, shell, s * 0.652, 0.028 + j * 0.062, 0, 0.02, 0.028, 0.24, 0, false);
    }
    bumper(k, cab, -0.118, -0.461, 0.973);
    caution(k, p, -0.2, 0.53, 0.198, 0.287, 0.073).rotation.x = 0.434;
    k.ball(cab, k.glow(0xff6421), -0.5, 0.46, 0, 0.08);
    for (let i = -2; i <= 2; i++) k.box(cab, dark, i * 0.12, 0.1, -0.464, 0.065, 0.22, 0.025, 0.01);
    // Auger throat and the steel screed just ahead of the roller.
    const hopper = k.drum(p, shell, -0.2, 0.52, -0.08, 0.47, 0.29, 0.28, 4);
    hopper.rotation.y = PI / 4;
    k.drum(p, dark, -0.2, 0.667, -0.08, 0.41, 0.015, 0.41, 4).rotation.y = PI / 4;
    const mix = k.drum(p, 0xbfc8d6, -0.2, 0.679, -0.08, 0.36, 0.017, 0.36, 4);
    mix.rotation.y = PI / 4;
    k.box(p, shell, 0.62, -0.052, 0, 0.18, 0.24, 0.76, 0.032);
    const arm = limb(k, root, [ivory, dark], [0.063, 0.045], [0.53, 0.53]);
    const jaws = claw(k, arm.hand);
    const shoulder = V(0.41, 0.31, 0.22);
    return {
      hold: V(0.91, 0.088, 0.31),
      update({ pod, end, work, step, time, size }) {
        const drum = b.drum.position;
        drum.set(0.97, -0.28 + 0.18 * (work?.lift ?? 1), 0);
        if (work?.mode === "pave") {
          drum.z = -1.11;
          drum.y += 0.26 / size;
          if (work.flow) b.drum.rotation.z -= step.x / 0.305;
        }
        for (const { side, pivot, beam, ram } of yoke) {
          const joint = drum.clone().add(V(0, 0, side * 0.398));
          const elbow = pivot.clone().lerp(joint, 0.62);
          span(beam, pivot, joint);
          span(ram, V(0.42, 0.25, side * 0.34), elbow);
        }
        span(chute, V(0, 0.48, -0.24), drum.clone().add(V(-0.16, 0.18, 0)));

        mix.visible = work?.remaining !== 0;
        mix.position.y = 0.68 + (work?.flow ? Math.sin(time * 26) * 0.013 : 0);
        const pave = work?.mode === "pave";
        const at = pave ? drum.clone().add(V(0, 0, 0.41)) : end;
        reach(arm, shoulder.clone().applyEuler(pod.rotation).add(pod.position), at, V(1, 1, 0.25), 0.174);
        jaws(pave ? 1 : work?.grip);
        return at;
      },
    };
  },

  // The fitter has a turret on a scissor lift, a tracked base, a gripper
  // arm and a trowel arm, a pallet of bricks on the deck.
  M({ b, kit: k, p, root, shell }) {
    b.casing = k.box(p, shell, 0, 0, 0, 0.63, 0.45, 0.49, 0.1);
    visor(b, k, p, 0.04, 0.299, 0.498, 0.243);
    grille(k, p, 0, -0.151, 0.248, 0.159, 0.051);
    for (const s of sides) ear(k, p, s, 0.307, 0.017, -0.009, 0.106, shell);
    k.ball(p, 0xffc23a, 0, 0.24, 0, 0.24, 0.1, 0.22);
    k.box(p, 0xffc23a, 0, 0.21, 0.06, 0.5, 0.03, 0.4, 0.01);
    k.box(p, ivory, 0, 0.276, 0, 0.068, 0.134, 0.43, 0.032, false);
    k.ball(p, k.glow(0xff6421), 0, 0.34, 0, 0.04);
    k.drum(p, "steel", 0, 0.04, -0.269, 0.12, 0.28);
    rearMeter(b, k, p, 0.04, -0.385, 0.267);
    for (const s of sides) k.box(p, ivory, 0.228 * s, -0.012, -0.244, 0.046, 0.178, 0.018, 0, false);
    k.drum(p, dark, 0, -0.24, 0, 0.17, 0.07);
    const deck = group(root, 0, 0, 0);
    k.box(deck, ivory, 0, 0, 0, 0.9, 0.06, 0.62, 0.02);
    // The operator looks over the low front edge. The back rail
    // fences in the brick pallet as the scissor lift rises.
    for (const sz of sides) {
      const height = sz > 0 ? 0.118 : 0.3;
      for (const sx of sides) k.bar(deck, shell, [sx * 0.43, 0.03, sz * 0.29], [sx * 0.43, height, sz * 0.29], 0.015);
      k.bar(deck, shell, [-0.43, height, sz * 0.29], [0.43, height, sz * 0.29], 0.015);
    }
    const bricks = [];
    for (let i = 0; i < 6; i++)
      bricks.push(
        k.box(
          deck,
          i % 2 ? 0xc8693a : 0xd97a45,
          -0.28 + (i % 3) * 0.16,
          0.07 + Math.floor(i / 3) * 0.075,
          -0.16,
          0.15,
          0.07,
          0.1,
          0.01,
        ),
      );
    const scissor = sides.map(() =>
      Array.from({ length: 8 }, () => k.bar(root, 0xffc23a, [0, 0, 0], [0, 1, 0], 0.022, true)),
    );
    const base = group(root, 0, 0, 0);
    b.drive = tracks(k, base, shell);
    k.drum(base, "steel", 0, 0.26, 0, 0.226, 0.052);
    const pins = scissor[0].slice(0, 4).map(() => k.drum(root, dark, 0, 0, 0.253, 0.049, 0.047));
    k.box(base, shell, 0, 0.23, 0, 0.76, 0.08, 0.44, 0.03);
    const grip = limb(k, root, [shell, dark], [0.073, 0.057], [0.63, 0.55]);
    const fingers = claw(k, grip.hand);
    const trowel = limb(k, root, [ivory, dark], [0.04, 0.03], [0.42, 0.42]);
    k.drum(trowel.hand, shell, 0, 0.056, 0, 0.046, 0.112);
    k.box(trowel.hand, "steel", 0, 0.124, 0, 0.21, 0.025, 0.13, 0.008);
    const shoulders = [V(0.32, 0.04, 0.08), V(-0.32, 0.04, 0.08)];
    return {
      hold: V(0.488, -0.13, 0.41),
      update({ pod, end, fix, floor, work, stock, via }) {
        const deckY = pod.position.y - 0.28;
        deck.position.set(0, deckY, 0);
        base.position.set(0, floor, 0);

        const bottom = floor + 0.27,
          height = Math.max(0.02, deckY - 0.03 - bottom),
          h = height / 4;
        const half = Math.sqrt(Math.max(0.25, 0.81 - h * h)) * 0.5;
        pins.forEach((pin, j) => {
          pin.position.y = bottom + (j + 0.5) * h;
          pin.rotation.x = PI / 2;
        });
        scissor.forEach((bars, s) => {
          const z = (s ? 1 : -1) * 0.22;
          for (let j = 0; j < 4; j++) {
            const y = bottom + j * h;
            span(bars[j * 2], V(-half, y, z), V(half, y + h, z));
            span(bars[j * 2 + 1], V(half, y, z), V(-half, y + h, z));
          }
        });
        bricks.forEach((brick, i) => (brick.visible = i < (stock ?? 6)));
        const [sg, st] = shoulders.map((s) => s.clone().applyEuler(pod.rotation).add(pod.position));
        reach(grip, sg, end, V(0.44, 1, 0.25).applyEuler(pod.rotation), 0.176, via);
        fingers(work?.grip);
        const spread = st
          .clone()
          .add(V(-0.17, -0.23, 0.33).applyEuler(pod.rotation))
          .lerp(fix, work?.tool ?? 0);
        reach(trowel, st, spread, V(-0.46, 1, 0.18).applyEuler(pod.rotation), 0.136);
        return work?.mode === "fasten" ? spread : end;
      },
    };
  },

  // The finisher: a print and spray carriage on a telescoping mast, on a
  // cart of paint. A suction pad on the head sets printed parts.
  I({ b, kit: k, p, root, shell, electric }) {
    b.casing = k.drum(p, shell, 0, 0, 0, 0.32, 0.44, 0.26);
    k.drum(p, ivory, 0, 0.22, 0, 0.36, 0.08);
    visor(b, k, p, 0.028, 0.343, 0.449, 0.225, { cheeks: true });
    k.drum(p, shell, 0, -0.166, 0, 0.301, 0.072, 0.286);
    rearMeter(b, k, p, 0.027, -0.295, 0.336);
    const inks = [0x2bd6eb, 0xff4c96, 0xffcc24];
    inks.forEach((c, i) => {
      k.ball(p, c, (i - 1) * 0.089, -0.166, 0.298, 0.032, 0.026, 0.018, false);
      k.box(p, c, (i - 1) * 0.093, -0.124, -0.267, 0.067, 0.048, 0.047, 0.011, false);
      k.drum(p, c, (i - 1) * 0.18, 0.34, 0, 0.07, 0.16);
      k.drum(p, dark, (i - 1) * 0.18, 0.44, 0, 0.045, 0.04);
    });
    k.drum(p, dark, 0, -0.27, 0, 0.12, 0.1);
    const cart = group(root, 0, 0, 0);
    k.box(cart, shell, 0, 0.2, 0, 0.7, 0.12, 0.5, 0.03);
    b.drive = wheelDrive(k, cart, shell, [-0.25, 0.25], 0.237, 0, 0.096, 0.085);
    inks.forEach((c, i) => k.drum(cart, c, (i - 1) * 0.2, 0.33, -0.12, 0.07, 0.14));
    const masts = [
      [shell, 0.065],
      [ivory, 0.05],
      [dark, 0.038],
    ].map(([c, r]) => k.bar(root, c, [0, 0, 0], [0, 1, 0], r, true));
    const arm = limb(k, root, [ivory, dark], [0.04, 0.03], [0.44, 0.44]);
    k.drum(arm.hand, "steel", 0, 0.05, 0, 0.028, 0.1);
    k.drum(arm.hand, dark, 0, 0.12, 0, 0.05, 0.05, 0.02);
    k.drum(arm.hand, electric, 0, 0.15, 0, 0.03, 0.01);
    const shoulder = V(0.24, -0.04, 0.16);
    return {
      hold: V(0.3, -0.12, 0.46),
      paint: inks,
      update({ pod, end, floor, work, via }) {
        cart.position.set(0, floor, 0);

        const from = V(0, floor + 0.27, 0);
        const to = V(0, -0.32, 0).applyEuler(pod.rotation).add(pod.position);
        const gap = to.clone().sub(from);
        [
          [0, 0.44],
          [0.34, 0.76],
          [0.66, 1],
        ].forEach(([a, c], i) =>
          span(masts[i], from.clone().addScaledVector(gap, a), from.clone().addScaledVector(gap, c)),
        );
        const s = shoulder.clone().applyEuler(pod.rotation).add(pod.position);
        // Spray from a hand's width off the surface; touch it to set a part.
        const nozzle = work?.mode === "grow" ? end.clone().addScaledVector(s.clone().sub(end).normalize(), 0.24) : end;
        return reach(arm, s, nozzle, V(0, 1, 0.2), 0.155, via);
      },
    };
  },

  // The climber: a round body on four suction feet, a rope to the anchor
  // above when it is off the ground, a torch and driver on its arm.
  W({ b, kit: k, p, root, shell, electric }) {
    b.casing = k.ball(p, shell, 0, 0, 0, 0.42, 0.38, 0.36);
    b.visor = k.drum(p, dark, 0, 0, 0.29, 0.3, 0.18, 0.3, 24);
    b.visor.rotation.x = PI / 2;
    k.hoop(p, ivory, 0, 0, 0.39, 0.26, 0.035);
    k.hoop(p, electric, 0, 0, 0.4, 0.16, 0.02);
    const lens = k.ball(p, electric, 0, 0, 0.405, 0.122, 0.127, 0.028, false);
    lens.userData.radius = lens.scale.y;
    b.eyes.push(lens);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      const tick = k.box(
        p,
        i % 2 ? ivory : shell,
        Math.sin(a) * 0.204,
        Math.cos(a) * 0.204,
        0.388,
        0.022,
        0.041,
        0.013,
        0,
        false,
      );
      tick.rotation.z = -a;
    }
    b.glint = k.ball(p, k.glow(0xffffff), -0.05, 0.045, 0.43, 0.035, 0.035, 0.022, false);
    k.box(p, shell, 0, 0.04, -0.3, 0.36, 0.3, 0.18, 0.06);
    for (let i = 0; i < 3; i++) k.drum(p, i % 2 ? ivory : dark, -0.1 + i * 0.1, 0.24, -0.3, 0.025, 0.1);
    rearMeter(b, k, p, 0.071, -0.393, 0.29, 0xffbf51);
    grille(k, p, 0, -0.044, -0.392, 0.185, 0.044);
    k.hoop(p, "steel", 0, 0.42, 0, 0.06, 0.016);
    const tether = k.bar(root, rope, [0, 0, 0], [0, 1, 0], 0.014);
    const legs = [
      [-0.29, 0.15, -0.09],
      [0.29, 0.15, -0.09],
      [-0.29, -0.18, -0.08],
      [0.29, -0.18, -0.08],
    ].map((hip) => {
      k.ball(p, dark, ...hip, 0.082);
      const link = limb(k, root, [shell, dark], [0.055, 0.039], [0.47, 0.47]);
      k.drum(link.hand, ivory, 0, 0.029, 0, 0.097, 0.058, 0.061);
      k.drum(link.hand, dark, 0, 0.067, 0, 0.1, 0.023);
      return { hip: V(...hip), link };
    });
    // Separate load clamp and torch. Wick can brace a piece before
    // releasing the carrier, and never tries to lift it with the nozzle.
    const brace = limb(k, root, [shell, dark], [0.061, 0.049], [0.52, 0.52]);
    const jaws = claw(k, brace.hand);
    const arm = limb(k, root, [ivory, dark], [0.057, 0.043], [0.5, 0.5]);
    k.drum(arm.hand, 0xf19542, 0, 0.074, 0, 0.064, 0.148);
    k.drum(arm.hand, "steel", 0, 0.168, 0, 0.026, 0.062, 0.054);
    const flame = k.ball(arm.hand, k.glow(0xffe8a3), 0, 0.202, 0, 0.069);
    for (const s of sides) k.box(p, shell, s * 0.365, -0.012, 0.07, 0.126, 0.28, 0.2, 0.045);
    const reel = k.drum(p, shell, 0, 0.32, -0.18, 0.12, 0.25);
    reel.rotation.z = PI / 2;
    return {
      hold: V(-0.32, -0.28, 0.38),
      legs,
      update({ pod, end, fix, floor, wall, power, work, at, size, walk, via }) {
        const shoulder = (s) =>
          V(s * 0.35, -0.04, 0.13)
            .applyEuler(pod.rotation)
            .add(pod.position);
        const setting = work?.mode === "fasten";
        const cutting = work?.mode === "grow";
        const grip = work?.grip ?? 0;
        const from = shoulder(1);
        const torch = from
          .clone()
          .add(V(0.24, -0.24, 0.33).applyEuler(pod.rotation))
          .lerp(fix, cutting ? 1 : (work?.tool ?? 0));
        reach(arm, from, torch, V(0.7, 1, 0.1).applyEuler(pod.rotation), 0.2);
        reach(brace, shoulder(-1), end, V(-0.7, 0.85, 0.18).applyEuler(pod.rotation), 0.176, via);
        jaws(grip);
        flame.visible = power > 0.97 && setting;
        // A pair of diagonal feet remains locked to world coordinates
        // while the other pair lifts clear and advances one pitch.
        let supported = false;
        legs.forEach(({ hip: mount, link }, i) => {
          const hip = mount.clone().applyEuler(pod.rotation).add(pod.position);
          const upper = i < 2 ? 1 : -1;
          const side = sides[i % 2] * (Math.cos(pod.rotation.y) < 0 ? -1 : 1);
          let foot;
          const normal = V(0, 0, -1);
          if (walk > 0.5) {
            // On foot: diagonal pairs take turns, and a planted foot stays
            // where it is on the ground while the body passes over it.
            const stride = 0.6;
            const u = at.x / (size * stride) + (i === 0 || i === 3 ? 0 : 0.5);
            const beat = u - Math.floor(u);
            const lift = THREE.MathUtils.smoothstep(beat, 0.5, 1);
            foot = V(side * 0.52 + (lift - beat + 0.25) * stride, floor + 0.17 * Math.sin(PI * lift), upper * 0.37);
            normal.set(0, -1, 0);
            supported = true;
          } else if (work?.ladder || work?.column || (wall !== null && hip.z - wall < 1.36 && hip.z > wall)) {
            const ladder = work?.ladder;
            const pitch = ladder ? 0.47 : 0.38 * size;
            const stagger = i === 0 || i === 3 ? 0 : 0.5;
            const u = at.y / pitch + stagger;
            const lift = THREE.MathUtils.smoothstep(u % 1, 0.52, 1);
            const y = (Math.floor(u) + lift - stagger) * pitch + upper * 0.32 * size;
            const step = Math.sin(PI * lift) * 0.2;
            if (ladder) {
              const height = THREE.MathUtils.clamp(y, 0.08, 3.36);
              const pad = V(ladder.x + side * 0.33, height, ladder.z + 0.065 - height * 0.298);
              foot = pad.sub(at).divideScalar(size);
              normal.set(0, -0.29, -0.957).normalize();
            } else if (work?.column) {
              const column = work.column;
              foot = V(column.x + side * 0.136, Math.max(column.y, y), column.z + 0.25)
                .sub(at)
                .divideScalar(size);
            } else foot = V(side * 0.46, (y - at.y) / size, wall);
            foot.z += step;
            supported = true;
          } else if (hip.y - floor < 0.94) {
            foot = V(side * 0.52, floor, upper * 0.37);
            normal.set(0, -1, 0);
            supported = true;
          } else {
            foot = hip.clone().add(V(side * 0.22, upper * 0.21 - 0.18, -0.38));
          }
          reach(link, hip, foot.addScaledVector(normal, -0.078), V(side, upper * 0.45, 0.4));
          link.hand.quaternion.setFromUnitVectors(UP, normal);
        });
        // It leaves the picture at the top, so a wide view goes without it.
        tether.visible = !b.untied && (!supported || floor < -1);
        if (tether.visible) {
          const top = V(0, 0.44, 0).applyEuler(pod.rotation).add(pod.position);
          span(tether, top, top.clone().add(V(0, 40, 0)));
        }
        return setting || cutting ? torch : end;
      },
    };
  },

  // The lifter: four ducted rotors, a winch, a hook and spreader bar.
  H({ b, kit: k, p, root, shell }) {
    b.casing = k.box(p, shell, 0, 0, 0, 0.94, 0.62, 0.77, 0.22);
    k.box(p, shell, 0, 0.236, 0, 0.87, 0.105, 0.76, 0.05);
    for (const s of sides) {
      k.box(p, shell, s * 0.448, -0.012, 0, 0.096, 0.354, 0.46, 0.045);
      for (let j = 0; j < 3; j++) k.box(p, dark, s * 0.496, j * 0.068 - 0.067, 0, 0.014, 0.028, 0.26);
      k.box(p, ivory, s * 0.305, -0.215, 0.322, 0.12, 0.051, 0.091, 0.017);
    }
    visor(b, k, p, 0.02, 0.433, 0.625, 0.272, { curve: 0.32 });
    grille(k, p, 0, -0.201, 0.363, 0.218, 0.056, 4);
    caution(k, p, 0, 0.235, 0.389, 0.257, 0.068);
    rearMeter(b, k, p, 0.003, -0.381, 0.469);
    for (const s of sides) k.ball(p, k.glow(0xff4531), s * 0.339, -0.037, -0.362, 0.049, 0.04, 0.044, false);
    const blades = [];
    for (const sx of sides)
      for (const sz of sides) {
        k.bar(p, dark, [sx * 0.3, 0.1, sz * 0.16], [sx * 0.8, 0.18, sz * 0.342], 0.059, true);
        blades.push(rotor(k, p, sx * 0.8, 0.2, sz * 0.342, 0.286, shell));
      }
    k.ball(p, k.glow(0xff6421), 0, 0.36, 0, 0.06);
    for (const s of sides) {
      for (const x of [-0.2, 0.2]) k.bar(p, dark, [x, -0.26, s * 0.2], [x * 1.2, -0.4, s * 0.24], 0.02);
      k.bar(p, ivory, [-0.42, -0.4, s * 0.24], [0.42, -0.4, s * 0.24], 0.025, true);
    }
    k.drum(p, dark, 0, -0.32, 0, 0.1, 0.3).rotation.z = PI / 2;
    const winch = V(0, -0.405, 0);
    // A cable when the load hangs below. Reaching in under a ceiling it is
    // a boom with one joint.
    const cable = [0, 1].map(() => k.bar(root, dark, [0, 0, 0], [0, 1, 0], 0.022));
    const joint = k.ball(root, dark, 0, 0, 0, 0.022);
    const hook = group(root, 0, 0, 0);
    k.box(hook, shell, 0, 0.31, 0, 0.18, 0.158, 0.15, 0.032);
    k.drum(hook, dark, 0, 0.315, 0.081, 0.05, 0.022).rotation.x = PI / 2;
    k.ball(hook, ivory, 0, 0.315, 0.094, 0.023, 0.023, 0.01, false);
    const cross = k.box(hook, 0xffc048, 0, 0.085, 0, 1, 0.065, 0.09, 0.016);
    const pads = sides.map(() => ({
      strap: k.bar(hook, dark, [0, 0, 0], [0, 1, 0], 0.016),
      pad: k.drum(hook, dark, 0, 0.04, 0, 0.048, 0.084, 0.086),
    }));
    return {
      hold: V(0, -0.94, 0),
      update({ pod, end, time, work, size, via }) {
        blades.forEach((r, i) => (r.rotation.y = (i === 0 || i === 3 ? 1 : -1) * time * 36));
        const load = work?.load;
        const depth = load && load.z > load.x;
        const wide = load ? Math.min(1.25, (Math.max(load.x, load.z) * 0.29) / size) : 0.23;
        const half = 0.23 + (wide - 0.23) * (work?.grip ?? 0);
        hook.position.copy(end);
        hook.rotation.y = depth ? PI / 2 : 0;
        hook.rotation.z = depth ? 0 : (work?.slope ?? 0);
        cross.scale.x = half * 2 + 0.07;
        pads.forEach(({ strap, pad }, i) => {
          pad.position.x = sides[i] * half;
          span(strap, V(sides[i] * 0.04, 0.27, 0), V(pad.position.x, 0.105, 0));
        });
        const block = V(0, 0.38, 0).applyEuler(hook.rotation).add(end);
        const from = winch.clone().applyEuler(pod.rotation).add(pod.position);
        const middle = from.clone().lerp(block, 0.5);
        if (via.amount) middle.lerp(via.point, via.amount);
        const across = Math.hypot(block.x - from.x, block.z - from.z);
        const stiff = 1 + 1.7 * THREE.MathUtils.smoothstep(across / Math.max(0.1, from.y - block.y), 0.6, 1.2);
        span(cable[0], from, middle);
        span(cable[1], middle, block);
        for (const part of cable) part.scale.x = part.scale.z = stiff;
        joint.position.copy(middle);
        joint.scale.setScalar(0.022 * (stiff + (stiff > 1.01 ? 0.9 : 0)));
      },
    };
  },

  // The courier: a small quadcopter with a parts bin and a claw on a line.
  C({ b, kit: k, p, root, shell }) {
    // A lime flight helmet, swept tail feathers and an envelope satchel.
    // Lift the aft rotors above the front pair so all four read head-on.
    const green = 0x178d7b;
    b.casing = k.ball(p, green, 0, -0.015, -0.023, 0.331, 0.243, 0.305);
    k.ball(p, shell, 0, 0.097, -0.018, 0.333, 0.192, 0.313);
    k.pill(p, shell, 0, 0.161, 0.16, 0.518, 0.111, 0.28, false);
    visor(b, k, p, 0.017, 0.313, 0.497, 0.239, { curve: 0.47, cheeks: true });
    const blades = [];
    for (const s of sides) {
      ear(k, p, s, 0.316, 0.008, 0.058, 0.102, ivory);
      const plume = k.ball(p, s < 0 ? green : shell, s * 0.056, 0.306, -0.056, 0.054, 0.158, 0.054);
      plume.rotation.set(-0.71, 0, -s * 0.55);
      k.box(p, green, s * 0.128, 0.055, -0.32, 0.061, 0.224, 0.204, 0.03).rotation.x = -0.53;
      for (const z of sides) {
        const y = z < 0 ? 0.247 : 0.083;
        k.bar(p, green, [s * 0.214, 0.031, z * 0.13], [s * 0.464, y - 0.036, z * 0.277], 0.044, true);
        blades.push(rotor(k, p, s * 0.464, y, z * 0.277, 0.159, shell));
      }
      k.ball(p, k.glow(s < 0 ? 0xff4737 : 0x45ffc4), s * 0.464, 0.071, 0.441, 0.033, 0.03, 0.029, false);
    }
    // A curved tail light and two illuminated tabs between the fins.
    k.box(p, dark, 0, 0, -0.316, 0.205, 0.173, 0.075, 0.034);
    for (const s of sides) {
      k.bar(p, k.glow(0xff658e), [0, -0.046, -0.358], [s * 0.069, 0.015, -0.358], 0.015);
      k.ball(p, ivory, s * 0.121, 0.115, -0.34, 0.039, 0.052, 0.045, false);
    }
    k.box(p, 0xf5a12f, 0, -0.221, 0.048, 0.31, 0.142, 0.332, 0.043);
    k.box(p, ivory, 0, -0.217, 0.218, 0.218, 0.108, 0.03, 0.012, false);
    for (const s of sides) k.bar(p, 0xb94b39, [0, -0.234, 0.234], [s * 0.101, -0.173, 0.234], 0.011);
    k.drum(p, dark, 0, -0.296, 0, 0.083, 0.048, 0.067);
    const line = k.bar(root, dark, [0, 0, 0], [0, 1, 0], 0.014);
    const hand = group(root, 0, 0, 0);
    hand.rotation.x = PI;
    const fingers = claw(k, hand);
    return {
      hold: V(0, -0.545, 0.04),
      update({ pod, end, time, work }) {
        blades.forEach((r, i) => (r.rotation.y = (i % 2 ? 1 : -1) * time * 48));
        const grip = end.clone().add(V(0, 0.176, 0));
        span(line, V(0, -0.31, 0).applyEuler(pod.rotation).add(pod.position), grip);
        hand.position.copy(grip);
        fingers(work?.grip);
      },
    };
  },

  // The surveyor: a quadcopter with a spinning lidar puck and a laser
  // level that draws a line across the work. It sets sensors with a claw.
  S({ b, kit: k, p, root, shell, electric }) {
    b.casing = k.ball(p, shell, 0, 0, 0, 0.4, 0.26, 0.38);
    visor(b, k, p, 0.039, 0.407, 0.517, 0.233, { rim: 0xb7caff });
    for (const s of sides) ear(k, p, s, 0.38, 0, 0, 0.123, shell);
    k.drum(p, ivory, 0, 0.222, 0, 0.195, 0.046, 0.228);
    rearMeter(b, k, p, 0, -0.363, 0.318);
    for (const s of sides) k.ball(p, ivory, 0.224 * s, 0, -0.309, 0.031, 0.071, 0.031, false);
    const lidar = group(p, 0, 0.3, 0);
    k.drum(lidar, dark, 0, 0, 0, 0.12, 0.12);
    k.hoop(lidar, electric, 0, 0, 0, 0.124, 0.02).rotation.x = PI / 2;
    k.box(lidar, electric, 0.12, 0, 0, 0.02, 0.06, 0.05, 0, false);
    const blades = [];
    for (const sx of sides)
      for (const sz of sides) {
        k.bar(p, dark, [sx * 0.2, 0.06, sz * 0.14], [sx * 0.5, 0.12, sz * 0.3], 0.028, true);
        blades.push(rotor(k, p, sx * 0.5, 0.14, sz * 0.3, 0.17, shell));
      }
    const lens = V(0, -0.146, 0.329);
    k.drum(p, dark, ...lens.toArray(), 0.066, 0.08).rotation.x = PI / 2;
    k.ball(p, electric, 0, lens.y, 0.369, 0.039, 0.039, 0.023, false);
    const line = k.bar(root, dark, [0, 0, 0], [0, 1, 0], 0.008);
    const hand = group(root, 0, 0, 0);
    hand.rotation.x = PI;
    const fingers = claw(k, hand);
    const beam = new THREE.MeshBasicMaterial({
      color: 0x7dff9a,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const fan = new THREE.Mesh(new THREE.BufferGeometry(), beam);
    fan.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
    fan.frustumCulled = false;
    root.add(fan);
    const mark = new THREE.Mesh(new THREE.BoxGeometry(1, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: 0x9dffb0 }));
    root.add(mark);
    k.engine.track?.(fan.geometry);
    return {
      hold: V(0, -0.36, 0.06),
      update({ pod, end, time, power, jam, work }) {
        lidar.rotation.y = time * 6;
        blades.forEach((r, i) => (r.rotation.y = (i % 2 ? 1 : -1) * time * 44));
        const grip = end.clone().add(V(0, 0.176, 0));
        span(line, V(0, -0.31, 0).applyEuler(pod.rotation).add(pod.position), grip);
        hand.position.copy(grip);
        fingers(work?.grip);
        // The laser sweeps a level line up and down over the work.
        const on = power > 0.3;
        fan.visible = mark.visible = on;
        if (!on) return;
        const red = jam > 0.05;
        beam.color.setHex(red ? 0xff5a4a : 0x7dff9a);
        mark.material.color.setHex(red ? 0xff7a6a : 0xb6ffc4);
        const sweep = end.clone().add(V(0, 0.35 * Math.sin(time * 2.4) + (work?.mode === "check" ? 0 : 0.1), 0.02));
        const width = 0.9;
        const from = lens.clone().applyEuler(pod.rotation).add(pod.position);
        fan.geometry.attributes.position.array.set([
          ...from.toArray(),
          sweep.x - width / 2,
          sweep.y,
          sweep.z,
          sweep.x + width / 2,
          sweep.y,
          sweep.z,
        ]);
        fan.geometry.attributes.position.needsUpdate = true;
        mark.position.copy(sweep);
        mark.scale.set(width, 1, 1);
      },
    };
  },
};

export class Builder {
  constructor(parent, kit, role, index) {
    const spec = fleet[role];
    this.spec = spec;
    this.role = role;
    this.base = spec.bases[0];
    this.static = kit.engine.reducedMotion;
    this.heading = 0;
    // On the way in or out: where it looks, and whether it is on foot.
    this.look = this.walk = 0;
    this.workTurn = 0;
    this.phase = index * 2.41;
    this.root = group(parent, 0, 0, 0);
    this.root.name = spec.name;
    this.pod = group(this.root, 0, 0, 0);
    // What is below and behind the robot, from the work zone.
    this.floor = () => 0;
    this.wall = () => null;
    this.work = null;
    this.stock = undefined;
    const electric = kit.glow(spec.light);
    this.eyes = [];
    this.rig = designs[role]({ b: this, kit, p: this.pod, root: this.root, shell: spec.shell, electric });
    this.effects = new Effects(this.root);
    this.grip = V();
    this.root.visible = false;
  }

  aim(at, target, size, yaw, power, time, jam = 0) {
    const { root, pod, base, spec } = this;
    this.power = power;
    this.setMeter?.(this.work?.remaining ?? power);
    const step = root.visible && !this.static ? at.clone().sub(root.position).divideScalar(size) : V();
    this.drive?.update(step, this.heading, !root.visible || this.static);
    const dt = time - this.previousTime;
    this.previousTime = time;
    // A short roll into a lateral move, with a slower recovery under load.
    const speed = dt > 0 && dt < 0.25 ? THREE.MathUtils.clamp(step.x / dt, -4, 4) : 0;
    const bank = root.visible && dt > 0 ? THREE.MathUtils.lerp(this.bank ?? 0, speed, 1 - Math.exp(-dt * 8)) : 0;
    this.bank = bank;
    root.visible = true;
    root.position.copy(at);
    root.scale.setScalar(size);
    const t = time + this.phase;
    const goal = target.clone().sub(at).divideScalar(size);
    // Flyers hover and bank. Land robots stay level; front workers turn
    // toward the work while they do it, and face the street while waiting.
    const idle = this.static ? 0 : 1 - 0.72 * (this.work?.grip ?? 0);
    pod.position.y = spec.flies ? idle * 0.053 * Math.sin(t * 3.57) : 0;
    // The visor looks down local +Z. Work is toward -Z, with a small
    // bias toward the wall when a hook is directly beneath the pilot.
    // Keep the wet roller, hopper, running gear and stock rack fixed.
    const turn = Math.abs(this.workTurn);
    const gaze = Math.atan2(goal.x, Math.max(0, -goal.z) + (spec.flies ? 0.55 : 0.22));
    const head = this.driver ?? pod;
    const limit = this.driver ? 0.36 : spec.flies ? 0.82 : 1.22;
    head.rotation.y = yaw * (1 - turn) + PI * this.workTurn - turn * THREE.MathUtils.clamp(gaze, -limit, limit);
    pod.rotation.z =
      (base === "P" ? 0 : jam) * 0.3 * Math.cos(t * 24) +
      (spec.flies ? idle * 0.033 * Math.sin(t * 2.7) - bank * 0.052 : 0);
    pod.rotation.x = spec.flies ? -0.04 - 0.12 * turn : spec.climbs ? -0.1 * turn : 0;
    // Nod along with its line (school/gestures.js), and hop at good news.
    const level = this.static ? 0 : talking(this.line, performance.now());
    this.talk = (this.talk ?? 0) + (level - (this.talk ?? 0)) * 0.55;
    const beat = this.line ? (Math.floor((performance.now() - this.line.started) / 260) % 2 ? 1 : -1) : 0;
    this.nod = (this.nod ?? 0) + (beat * this.talk - (this.nod ?? 0)) * 0.3;
    if (this.driver) this.driver.rotation.z = 0.085 * this.nod;
    else {
      pod.position.y += 0.05 * this.talk;
      pod.rotation.z += 0.07 * this.nod;
    }
    for (const eye of this.eyes)
      eye.scale.y = eye.userData.radius * (!this.static && Math.cos(t * 1.84) > 0.993 ? 0.09 : jam ? 0.46 : 1) * (1 + 0.4 * this.talk);
    const hold = this.rig.hold.clone().applyEuler(pod.rotation).add(pod.position);
    const end = hold.clone().lerp(goal, power);
    const floor = (this.floor(at.x, at.z, at.y) - at.y) / size;
    const wallZ = this.wall(at.x, at.y, at.z);
    const wall = wallZ === null ? null : (wallZ - at.z) / size;
    const fix = this.work?.fix?.clone().sub(at).divideScalar(size) ?? end;
    // Swing the elbow over to its detour and back, rather than jump there.
    const detour = this.work?.via;
    const ease = dt > 0 ? 1 - Math.exp(-dt * 9) : 1;
    this.bend = THREE.MathUtils.lerp(this.bend ?? 0, detour ? 1 : 0, ease);
    if (detour) this.elbow = this.bend > ease + 0.01 && this.elbow ? this.elbow.lerp(detour, ease) : detour.clone();
    const via = { amount: this.elbow ? this.bend : 0, point: this.elbow?.clone().sub(at).divideScalar(size) };
    const tip =
      this.rig.update({
        pod,
        end,
        fix,
        via,
        at,
        size,
        floor,
        wall,
        time,
        power,
        jam,
        step,
        work: this.work,
        stock: this.stock,
        walk: this.walk,
      }) || end;
    this.grip.copy(end).multiplyScalar(size).add(at);
    // Sparks at the torch, mist at the spray head, dust at the trowel.
    const mode = this.work?.mode;
    const kind =
      power < 0.97
        ? null
        : mode === "punch" || (mode === "fasten" && this.role === "W")
          ? "sparks"
          : mode === "water"
            ? "water"
            : mode === "grow" && this.role === "I"
              ? "mist"
              : mode === "fasten"
                ? "dust"
                : null;
    const paint = this.rig.paint?.[Math.floor(time * 0.7) % 3];
    this.effects.update(kind, tip, end, kind ? Math.min(1, (power - 0.6) / 0.3) : 0, time, size, paint);
  }
}
