import { group, sides, PI, V, span } from "./kit.js";
import { bumper, caution, ear, grille, rearMeter, rotor, visor } from "./hardware.js";
import { wheelDrive, stockCart } from "./drive.js";

const dark = 0x182840;
const bone = 0xfff2d7;
const up = V(0, 1, 0);

export const specialists = {
  V: { name: "Volt", work: "circuit tester", bases: ["A"], flies: true, shell: 0xb288fa, light: 0xebed6b },
  K: { name: "Clamp", work: "glazier", bases: ["A"], flies: true, shell: 0x2acbaf, light: 0xd5ffed },
  G: { name: "Gauge", work: "alignment", bases: ["A"], flies: true, shell: 0xf8c632, light: 0x74ffab },
  R: { name: "Rivet", work: "riveting", bases: ["A"], flies: true, shell: 0xff7149, light: 0xffdf41 },
  D: { name: "Dew", work: "irrigation", bases: ["A"], flies: true, shell: 0x46bbee, light: 0xc7ff85 },
  F: { name: "Spool", work: "paint pump", bases: ["P"], drives: true, shell: 0xf276b9, light: 0x60ede0 },
  T: { name: "Tug", work: "stock trolley", bases: ["T"], drives: true, shell: 0xf6b347, light: 0x6de6ff },
};

// A lightweight instrument platform with a suspended gimbal. The two
// channels of the optical level project a cross on the actual work.
function gauge(ctx) {
  const { b, kit: k, root, p, shell } = ctx;
  b.casing = k.box(p, shell, 0, 0, 0, 0.54, 0.34, 0.39, 0.12);
  k.box(p, shell, 0, 0.155, 0, 0.56, 0.077, 0.43, 0.03);
  visor(b, k, p, -0.002, 0.257, 0.451, 0.219, { curve: 0.3 });
  rearMeter(b, k, p, -0.016, -0.197, 0.334);
  // A torpedo level set into the yellow instrument hood.
  k.box(p, dark, 0, 0.207, 0, 0.346, 0.088, 0.132, 0.038);
  k.pill(p, 0x89e885, 0, 0.217, 0.064, 0.257, 0.056, 0.043, false);
  k.ball(p, bone, 0, 0.219, 0.082, 0.032, 0.021, 0.017, false);
  for (const s of sides) {
    ear(k, p, s, 0.267, 0, 0, 0.089, shell);
    k.box(p, dark, s * 0.044, 0.219, 0.088, 0.009, 0.055, 0.009, 0, false);
  }
  const fans = sides.map((s) => {
    k.bar(p, bone, [0.19 * s, 0.02, -0.04], [s * 0.44, 0.15, 0], 0.036, true);
    return rotor(k, p, s * 0.49, 0.16, 0, 0.197, shell);
  });
  const gimbal = group(p, 0, -0.214, 0);
  k.ball(gimbal, dark, 0, 0, 0, 0.117);
  k.drum(gimbal, bone, 0, 0.11, 0, 0.077, 0.12);
  const light = k.glow(0x4effac);
  k.drum(gimbal, shell, 0, 0.136, 0, 0.091, 0.028);
  k.drum(gimbal, light, 0, 0.175, 0, 0.059, 0.026);
  const beam = k.bar(root, light, [0, 0, 0], [0, 1, 0], 0.015);
  const cross = group(root, 0, 0, 0);
  for (const s of sides) {
    k.box(cross, light, 0.16 * s, 0, 0, 0.21, 0.026, 0.024, 0, false);
    k.box(cross, light, 0, 0.16 * s, 0, 0.026, 0.21, 0.024, 0, false);
  }
  k.ball(cross, light, 0, 0, 0, 0.044);
  return {
    hold: V(0, -0.62, 0),
    update({ pod, end, time, work }) {
      fans.forEach((f, i) => (f.rotation.y = sides[i] * time * 36));
      const pivot = gimbal.position.clone().applyEuler(pod.rotation).add(pod.position);
      const dir = end.clone().sub(pivot).normalize();
      gimbal.quaternion.setFromUnitVectors(up, dir.clone().applyQuaternion(pod.quaternion.clone().invert()));
      beam.visible = cross.visible = work?.mode === "measure";
      if (!beam.visible) return;
      span(beam, pivot.addScaledVector(dir, 0.19), end);
      cross.position.copy(end);
      cross.rotation.x = work.flat ? -PI / 2 : 0;
    },
  };
}

// A coaxial fan keeps the underside clear for a telescopic setting gun.
// The brace stays in contact while the inner hammer recoils.
function rivet(ctx) {
  const { b, kit: k, p, root, shell } = ctx;
  b.casing = k.box(p, shell, 0, 0, 0, 0.51, 0.39, 0.43, 0.105);
  visor(b, k, p, 0.028, 0.278, 0.449, 0.21, { curve: 0.285 });
  rearMeter(b, k, p, 0.028, -0.213, 0.3, 0xffac47);
  caution(k, p, 0, -0.147, 0.215, 0.197, 0.058);
  k.box(p, shell, 0, -0.143, 0, 0.5, 0.089, 0.424, 0.033);
  k.drum(p, dark, 0, 0.244, 0, 0.074, 0.21);
  const fans = [rotor(k, p, 0, 0.373, 0, 0.359, shell), rotor(k, p, 0, 0.258, 0, 0.292, 0x586381)];
  for (const s of sides) {
    k.box(p, bone, s * 0.249, -0.026, 0, 0.059, 0.22, 0.16, 0.021);
    k.bar(p, dark, [s * 0.16, -0.12, -0.02], [s * 0.24, -0.27, -0.21], 0.033);
  }
  const segments = [dark, 0xec9c41, bone].map((tone, i) =>
    k.bar(root, tone, [0, 0, 0], [0, 1, 0], 0.077 - i * 0.017, true),
  );
  const tool = group(root, 0, 0, 0);
  k.drum(tool, dark, 0, -0.04, 0, 0.041, 0.08, 0.063);
  const hammer = k.drum(tool, shell, 0, -0.15, 0, 0.082, 0.14);
  k.box(tool, 0x475875, 0.085, -0.19, 0, 0.12, 0.29, 0.101, 0.01);
  for (let j = 0; j < 4; j++) k.box(tool, 0xffbb34, 0.143, -0.09 - j * 0.063, 0, 0.035, 0.033, 0.105, 0, false);
  return {
    hold: V(0, -0.57, 0.15),
    update({ pod, end, time, work }) {
      fans.forEach((fan, i) => (fan.rotation.y = sides[i] * time * 38));
      const start = V(0, -0.154, 0).applyEuler(pod.rotation).add(pod.position);
      const dir = end.clone().sub(start).normalize();
      tool.position.copy(end);
      tool.quaternion.setFromUnitVectors(up, dir);
      const neck = end.clone().addScaledVector(dir, -0.16);
      segments.forEach((bar, j) => span(bar, start.clone().lerp(neck, j / 3), start.clone().lerp(neck, (j + 1) / 3)));
      hammer.position.y = -0.15 - 0.089 * (work?.kick ?? 0);
    },
  };
}

// A garden drone with twin tanks, a swivelling shower head and two pairs
// of short outriggers. The coloured water level drops during each pour.
function dew(ctx) {
  const { b, kit: k, p, root, shell } = ctx;
  b.casing = k.ball(p, shell, 0, 0, 0, 0.34, 0.31, 0.295);
  visor(b, k, p, 0.022, 0.358, 0.437, 0.226, { cheeks: true });
  k.ball(p, bone, 0, -0.146, 0.034, 0.261, 0.162, 0.24, false);
  k.ball(p, 0x2284ca, 0, -0.18, 0.278, 0.041, 0.048, 0.021, false);
  k.drum(p, 0x2284ca, 0, -0.135, 0.277, 0.002, 0.088, 0.041, 8, false);
  k.drum(p, 0x126454, 0, 0.278, 0, 0.108, 0.063, 0.133);
  rearMeter(b, k, p, 0, -0.286, 0.308, 0x33ceff);
  const fans = [],
    tanks = [];
  for (const s of sides) {
    const tank = group(p, s * 0.28, -0.21, 0);
    for (const y of [0, 0.42]) k.drum(tank, bone, 0, y, 0, 0.117, 0.063);
    const water = group(tank, 0, 0, 0);
    k.drum(water, 0x35d5ed, 0, 0.212, 0, 0.098, 0.403);
    for (let i = 0; i < 3; i++)
      k.box(tank, bone, s * 0.032, 0.098 + 0.091 * i, 0.096, i === 1 ? 0.092 : 0.056, 0.018, 0.016, 0, false);
    k.bar(tank, dark, [0, 0, -0.067], [0, 0.42, -0.067], 0.031);
    tanks.push(water);
    for (const z of sides) {
      k.bar(p, dark, [s * 0.24, 0.15, 0], [s * 0.47, 0.22, z * 0.26], 0.037);
      fans.push(rotor(k, p, s * 0.48, 0.225, z * 0.26, 0.21, shell));
    }
    k.ball(p, 0x8bdb65, 0.07 * s, 0.352, 0, 0.109, 0.035, 0.06).rotation.z = s * 0.58;
  }
  const nozzle = group(root, 0, 0, 0);
  k.drum(nozzle, shell, 0, 0.161, 0, 0.045, 0.32);
  k.drum(nozzle, bone, 0, 0.32, 0, 0.155, 0.1, 0.052);
  k.drum(nozzle, 0xe4a23a, 0, 0.356, 0, 0.166, 0.025);
  k.drum(nozzle, dark, 0, 0.381, 0, 0.156, 0.038);
  return {
    hold: V(0, -0.8, 0.05),
    update({ pod, end, time, work }) {
      fans.forEach((fan, i) => (fan.rotation.y = (i === 1 || i === 2 ? -1 : 1) * time * 39));
      tanks.forEach((tank) => (tank.scale.y = 0.04 + 0.96 * (work?.remaining ?? 1)));
      const base = V(0, -0.221, 0).applyEuler(pod.rotation).add(pod.position);
      const aim = end.clone().sub(base).normalize();
      nozzle.position.copy(base);
      nozzle.quaternion.setFromUnitVectors(up, aim);
      return base.addScaledVector(aim, 0.4);
    },
  };
}

// The pump follows the printer. The hose sags under its own weight and
// feeds out from a drum according to the distance to the print carriage.
function spool(ctx) {
  const { b, kit: k, p, root, shell } = ctx;
  b.casing = k.box(p, shell, 0, -0.14, 0, 1.18, 0.42, 0.68, 0.08);
  b.drive = wheelDrive(k, p, shell, [-0.41, 0.41], 0.327, -0.585, 0.169, 0.137);
  const cab = (b.driver = group(p, -0.31, 0, 0));
  k.box(cab, shell, 0, 0.053, 0, 0.53, 0.33, 0.66, 0.09);
  visor(b, k, cab, 0.067, 0.401, 0.449, 0.219, { cheeks: true });
  bumper(k, p, -0.22, -0.34, 1.062);
  grille(k, p, -0.309, -0.189, 0.342, 0.253, 0.081, 5);
  const inks = [0x1dc9ed, 0xf45491, 0xffc93a];
  const levels = inks.map((c, i) => {
    const x = i * 0.176 - 0.49;
    k.box(p, c, x + 0.56, -0.214, 0.345, 0.121, 0.073, 0.026, 0.013, false);
    const tank = group(p, x, 0.215, -0.08);
    k.drum(tank, c, 0, 0.122, 0, 0.083, 0.26);
    k.drum(tank, dark, 0, 0.261, 0, 0.083, 0.044);
    return tank;
  });
  const reel = group(p, 0.263, 0.183, 0);
  k.drum(reel, 0x3d3a61, 0, 0, 0, 0.252, 0.46).rotation.x = PI / 2;
  for (const s of sides) {
    k.drum(reel, shell, 0, 0, s * 0.246, 0.299, 0.046).rotation.x = PI / 2;
    k.drum(reel, dark, 0, 0, s * 0.276, 0.084, 0.036).rotation.x = PI / 2;
    for (let j = 0; j < 3; j++)
      k.box(
        reel,
        bone,
        0.177 * Math.sin((j * 2 * PI) / 3),
        0.177 * Math.cos((j * 2 * PI) / 3),
        s * 0.273,
        0.051,
        0.109,
        0.018,
        0,
        false,
      ).rotation.z = (-j * 2 * PI) / 3;
  }
  const hose = Array.from({ length: 14 }, (_, i) =>
    k.bar(root, i === 0 || i === 13 ? 0xffb124 : 0x292648, [0, 0, 0], [0, 1, 0], 0.033),
  );
  return {
    hold: V(0, 0, 0),
    update({ end, work }) {
      const start = V(0.26, 0.422, 0);
      const len = start.distanceTo(end);
      reel.rotation.z = -len / 0.252;
      levels.forEach((t) => (t.scale.y = 0.18 + 0.82 * (work?.remaining ?? 1)));
      let last = start;
      hose.forEach((bar, i) => {
        const t = (i + 1) / hose.length;
        const next = start.clone().lerp(end, t);
        next.y -= Math.min(0.74, len * 0.21) * 4 * t * (1 - t);
        span(bar, last, next);
        last = next;
      });
    },
  };
}

// The low motorised trolley carries a rack at deck height. Its blue
// status lamps count the remaining ladder rungs.
function tug(ctx) {
  const { b, kit: k, root, p, shell } = ctx;
  const deck = group(p, 0, 0.24, 0);
  b.casing = k.box(deck, shell, 0, -0.198, 0, 0.94, 0.269, 0.414, 0.048);
  const screen = (b.driver = group(p, 0, 0, 0));
  visor(b, k, screen, 0.04, 0.273, 0.397, 0.194, { curve: 0.32 });
  bumper(k, deck, -0.187, -0.211, 0.801);
  // Rail lips and corner buffers on both ends of the stock bed.
  k.box(deck, dark, 0, -0.054, 0.204, 0.701, 0.067, 0.019, 0.007, false);
  for (const s of sides) {
    const x = s * 0.346;
    k.box(deck, bone, x, -0.187, 0.208, 0.161, 0.094, 0.04, 0.016, false);
    k.box(deck, k.glow(0xffa130), x, -0.187, 0.234, 0.096, 0.044, 0.016, 0, false);
    k.box(deck, dark, s * 0.442, -0.306, 0, 0.089, 0.078, 0.457, 0.024);
    k.box(deck, shell, s * 0.442, -0.044, 0, 0.072, 0.079, 0.393, 0.014);
  }
  const roll = stockCart(k, deck, 0.98, 0.4);
  const lamps = Array.from({ length: 7 }, (_, j) =>
    k.box(deck, k.glow(0x45e7ff), (j - 3) * 0.087, -0.048, 0.21, 0.068, 0.039, 0.018, 0, false),
  );
  return {
    hold: V(),
    update({ work }) {
      roll(root.position, b.heading);
      lamps.forEach((lamp, i) => (lamp.visible = i < (work?.remaining ?? 0)));
    },
  };
}

// Two contact probes connect a lamp. The meter changes from amber to
// green when the circuit closes. Both probes fold under the belly in flight.
function volt(ctx) {
  const { b, kit: k, root, p, shell } = ctx;
  b.casing = k.drum(p, shell, 0, 0, 0, 0.29, 0.419, 0.195, 8);
  k.drum(p, shell, 0, 0.202, 0, 0.31, 0.067, 0.32, 8);
  visor(b, k, p, 0.017, 0.302, 0.465, 0.225, { rim: 0xe2cfff });
  rearMeter(b, k, p, 0.018, -0.25, 0.314);
  // Twin insulated terminals and a split brass collar mark the two probes.
  k.drum(p, dark, 0, -0.171, 0, 0.238, 0.063, 0.212, 8);
  k.drum(p, 0xffbd42, 0, -0.163, 0, 0.24, 0.026, 0.237, 8, false);
  for (const s of sides) {
    ear(k, p, s, 0.241, -0.016, 0.057, 0.115, bone);
    k.drum(p, dark, s * 0.127, 0.246, -0.05, 0.049, 0.046);
    k.drum(p, s < 0 ? 0xff5255 : 0x384967, s * 0.125, -0.201, 0.063, 0.067, 0.092, 0.053);
  }
  const fans = sides.map((s) => {
    k.bar(p, dark, [0, 0.11, 0], [0.46 * s, 0.03, -0.05], 0.053, true);
    k.bar(p, shell, [s * 0.103, 0.19, -0.05], [s * 0.17, 0.397, -0.05], 0.024);
    k.ball(p, k.glow(0xffed64), s * 0.17, 0.399, -0.05, 0.044);
    return rotor(k, p, s * 0.462, 0.05, -0.052, 0.179, shell);
  });
  const meter = [0xff9d29, 0x55ffbf].map((c) => k.drum(p, k.glow(c), 0, 0.27, 0, 0.091, 0.12));
  const contacts = sides.map((s) => ({
    outer: k.bar(root, s < 0 ? 0xf75a45 : 0x354675, [0, 0, 0], [0, 1, 0], 0.038, true),
    wire: k.bar(root, bone, [0, 0, 0], [0, 1, 0], 0.021),
    tip: k.bar(root, 0xffba26, [0, 0, 0], [0, 1, 0], 0.032),
  }));
  return {
    hold: V(0, -0.46, 0.15),
    update({ pod, end, time, work }) {
      fans.forEach((f, i) => (f.rotation.y = time * sides[i] * 44));
      meter[0].visible = !work?.closed;
      meter[1].visible = !!work?.closed;
      contacts.forEach(({ outer, wire, tip }, i) => {
        const base = V(sides[i] * 0.126, -0.16, 0.06)
          .applyEuler(pod.rotation)
          .add(pod.position);
        const point = end.clone().add(V(sides[i] * 0.051, 0, 0));
        const knee = base
          .clone()
          .lerp(point, 0.44)
          .add(V(sides[i] * 0.13, -0.11, 0.09));
        const socket = point.clone().lerp(knee, Math.min(0.82, 0.096 / point.distanceTo(knee)));
        span(outer, base, knee);
        span(wire, knee, socket);
        span(tip, socket, point);
      });
    },
  };
}

// A vacuum frame on a hydraulic arm. The cups ride a sliding rail and
// swivel with the glass, including on the pitched solar array.
function clampFrame(ctx) {
  const { b, kit: k, root, p, shell } = ctx;
  b.casing = k.box(p, shell, 0, 0, 0, 0.64, 0.35, 0.42, 0.09);
  k.box(p, shell, 0, 0.153, 0, 0.69, 0.089, 0.44, 0.031);
  visor(b, k, p, 0, 0.274, 0.453, 0.211, { curve: 0.29 });
  rearMeter(b, k, p, -0.015, -0.209, 0.333);
  // A little dial above the face shows the vacuum on the glazing pads.
  k.drum(p, dark, 0, 0.239, 0.053, 0.102, 0.093).rotation.x = PI / 2;
  k.drum(p, bone, 0, 0.239, 0.106, 0.077, 0.021, 0.077, 16, false).rotation.x = PI / 2;
  const needle = group(p, 0, 0.224, 0.12);
  k.box(needle, 0xdd5032, 0, 0.029, 0, 0.019, 0.088, 0.014, 0, false);
  const fans = [];
  for (const s of sides) {
    k.box(p, dark, s * 0.308, 0, 0.07, 0.037, 0.203, 0.039, 0.01, false);
    k.drum(p, bone, s * 0.306, 0, 0, 0.065, 0.371);
    k.bar(p, dark, [s * 0.21, 0.11, 0], [s * 0.48, 0.19, 0], 0.062);
    for (const z of sides) fans.push(rotor(k, p, s * 0.485, 0.194, z * 0.245, 0.198, shell));
  }
  const ram = k.bar(root, shell, [0, 0, 0], [0, 1, 0], 0.061, true);
  const shaft = k.bar(root, 0x64758b, [0, 0, 0], [0, 1, 0], 0.046, true);
  const head = group(root, 0, 0, 0);
  const rail = k.box(head, 0xffba33, 0, 0, 0.16, 1, 0.052, 0.055);
  k.ball(head, dark, 0, 0, 0.165, 0.075);
  const pads = sides.map(() => {
    const pad = group(head, 0, 0, 0);
    k.drum(pad, bone, 0, 0, 0.119, 0.04, 0.085).rotation.x = PI / 2;
    k.drum(pad, dark, 0, 0, 0.041, 0.049, 0.077, 0.118).rotation.x = PI / 2;
    k.hoop(pad, shell, 0, 0, 0.018, 0.104, 0.015);
    return pad;
  });
  return {
    hold: V(0, -0.51, 0.135),
    update({ pod, end, work, time }) {
      fans.forEach((r, i) => (r.rotation.y = (i === 0 || i === 3 ? 1 : -1) * time * 36));
      needle.rotation.z = 0.85 - 1.7 * (work?.grip ?? 0);
      head.position.copy(end);
      head.rotation.x = work?.pitch ?? 0;
      const gap = work?.gap ?? 0.14;
      pads.forEach((pad, i) => (pad.position.x = sides[i] * gap));
      rail.scale.x = gap * 2 + 0.076;
      const mount = V(0, -0.12, 0).applyEuler(pod.rotation).add(pod.position);
      const grip = V(0, 0, 0.165).applyEuler(head.rotation).add(end);
      const elbow = mount
        .clone()
        .lerp(grip, 0.48)
        .add(V(0, -0.14, 0.21));
      span(ram, mount, elbow);
      span(shaft, elbow, grip);
    },
  };
}

export const tools = { G: gauge, R: rivet, D: dew, F: spool, T: tug, V: volt, K: clampFrame };
