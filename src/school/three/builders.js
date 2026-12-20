import { group, sides, PI, V, span } from "./kit.js";

// Pilots share a language of luminous optics, not a skeleton. Each rig
// takes a position for its chassis and a separate, moving tool target.
export const fleet = {
  P: { name: "Paver", shell: 0xffa517, light: 0x3effeb },
  H: { name: "Helo", shell: 0xfc6542, light: 0xffef72 },
  W: { name: "Wick", shell: 0x17cebc, light: 0x82ffff },
  I: { name: "Inky", shell: 0xff69a1, light: 0x8dfaff },
  S: { name: "Sonar", shell: 0x9982ff, light: 0xc7ff54 },
};
const dark = 0x182840,
  ivory = 0xfff3d4;

export class Builder {
  constructor(parent, kit, role, index) {
    const { box, drum, ball, bar, hoop, glow } = kit;
    const { shell, light, name } = fleet[role];
    this.role = role;
    this.static = kit.engine.reducedMotion;
    this.phase = index * 2.41;
    this.root = group(parent, 0, 0, 0);
    this.root.name = name;
    this.pod = group(this.root, 0, 0, 0);
    const p = this.pod;
    const electric = glow(light);
    // Paver can turn its cab independently of the treads and roller.
    const cab = (this.cab = role === "P" ? group(p, 0, 0, 0) : p);
    this.eyes = [];
    this.rotors = [];
    const eye = (x, y, z, w = 0.061, h = 0.127) => {
      const pupil = ball(cab, electric, x, y, z, w, h, 0.041, false);
      pupil.userData.radius = h;
      this.eyes.push(pupil);
    };
    if (role === "P") {
      // Low crawler with a driven steel drum, four hubs and safety beacon.
      for (const s of sides) {
        box(p, dark, 0, -0.32, s * 0.4, 1.48, 0.52, 0.27, 0.24);
        for (const x of [-0.46, 0, 0.46]) {
          drum(p, shell, x, -0.32, s * 0.54, 0.174, 0.05, 0.174, 12, false).rotation.x = PI / 2;
          drum(p, dark, x, -0.32, s * 0.57, 0.074, 0.04, 0.074, 8, false).rotation.x = PI / 2;
        }
        bar(p, shell, [0.31, -0.05, s * 0.39], [1.02, -0.28, s * 0.39], 0.073, true);
      }
      this.drum = group(p, 1.02, -0.28, 0);
      drum(this.drum, "steel", 0, 0, 0, 0.305, 0.78).rotation.x = PI / 2;
      for (let i = 0; i < 6; i++)
        ball(
          this.drum,
          dark,
          0.19 * Math.sin((i * PI) / 3),
          0.19 * Math.cos((i * PI) / 3),
          0.398,
          0.038,
          0.038,
          0.023,
          false,
        );
      this.casing = box(cab, shell, -0.12, 0.04, 0, 1.28, 0.68, 0.93, 0.18);
      this.visor = box(cab, dark, -0.12, 0.11, 0.433, 0.94, 0.39, 0.19, 0.1);
      for (const s of sides) eye(-0.12 + s * 0.18, 0.12, 0.533);
      drum(cab, dark, -0.46, 0.4, 0, 0.13, 0.12);
      this.beacon = ball(cab, glow(0xff6421), -0.46, 0.52, 0, 0.1, 0.125, 0.1);
      for (let i = 0; i < 3; i++) box(cab, ivory, 0.13 + i * 0.12, 0.39, 0, 0.066, 0.028, 0.59, 0, false);
    } else if (role === "H") {
      // Twin ducted fans and a retractable magnetic winch.
      this.casing = ball(p, shell, 0, 0, 0, 0.57, 0.49, 0.51);
      this.visor = box(p, dark, 0, 0, 0.4, 0.87, 0.48, 0.32, 0.154);
      for (const s of sides) {
        eye(0.164 * s, 0.014, 0.56);
        const fan = group(p, 0.77 * s, 0.26, 0);
        fan.rotation.z = -s * 0.18;
        hoop(fan, ivory, 0, 0, 0, 0.373, 0.076).rotation.x = PI / 2;
        const rotor = group(fan, 0, 0, 0);
        this.rotors.push(rotor);
        for (let j = 0; j < 2; j++) box(rotor, dark, 0, 0, 0, 0.68, 0.033, 0.089, 0.014, false).rotation.y = (j * PI) / 2;
        drum(fan, shell, 0, 0, 0, 0.099, 0.18);
        bar(p, dark, [s * 0.19, -0.19, 0], [s * 0.41, -0.49, 0], 0.054);
        box(p, ivory, s * 0.41, -0.49, 0, 0.13, 0.085, 0.51, 0.04);
      }
      box(p, ivory, 0, 0.435, 0, 0.14, 0.12, 0.55, 0.053);
      drum(p, dark, 0, -0.39, 0, 0.22, 0.25);
    } else if (role === "W") {
      // Turbine welder with a single gimballed iris and folding fins.
      this.casing = ball(p, shell, 0, 0, 0, 0.51, 0.55, 0.46);
      this.visor = drum(p, dark, 0, 0, 0.37, 0.406, 0.26, 0.406, 24);
      this.visor.rotation.x = PI / 2;
      hoop(p, ivory, 0, 0, 0.51, 0.345, 0.043);
      hoop(p, electric, 0, 0, 0.52, 0.218, 0.023);
      eye(0, 0, 0.535, 0.128, 0.128);
      this.glint = ball(p, glow(0xffffff), -0.061, 0.055, 0.56, 0.043, 0.043, 0.028, false);
      for (const s of sides) {
        box(p, ivory, s * 0.477, -0.04, 0, 0.19, 0.49, 0.39, 0.085);
        box(p, shell, s * 0.624, 0.16, 0, 0.16, 0.64, 0.25, 0.08).rotation.z = -s * 0.42;
        drum(p, dark, s * 0.61, -0.25, 0, 0.16, 0.22, 0.12);
        this.rotors.push(drum(p, electric, s * 0.61, -0.449, 0, 0.118, 0.24, 0.023, 9, false));
      }
      bar(p, dark, [0, 0.37, 0], [0.12, 0.76, 0], 0.038);
      ball(p, electric, 0.12, 0.76, 0, 0.08);
    } else if (role === "I") {
      // Floating ink plotter, with transparent-looking pigment cartridges.
      this.casing = drum(p, shell, 0, 0, 0, 0.54, 0.63, 0.37);
      drum(p, ivory, 0, 0.32, 0, 0.62, 0.14);
      drum(p, dark, 0, -0.28, 0, 0.44, 0.17);
      this.visor = box(p, dark, 0, 0.039, 0.425, 0.77, 0.396, 0.2, 0.098);
      for (const s of sides) eye(s * 0.145, 0.05, 0.533, 0.059, 0.103);
      [0x2bd6eb, 0xff4c96, 0xffcc24].forEach((c, i) => {
        const x = (i - 1) * 0.316;
        drum(p, c, x, 0.46, 0, 0.134, 0.31);
        drum(p, dark, x, 0.635, 0, 0.086, 0.067);
        drum(p, c, x, -0.428, 0, 0.113, 0.22, 0.041);
      });
      for (const s of sides) hoop(p, electric, 0, -0.59 + s * 0.04, 0, 0.28, 0.019).rotation.x = PI / 2;
    } else {
      // Survey saucer, pivoting dish, searchlight and three range emitters.
      this.casing = ball(p, shell, 0, 0, 0, 0.57, 0.41, 0.53);
      drum(p, dark, 0, -0.19, 0, 0.68, 0.23, 0.62);
      hoop(p, electric, 0, -0.166, 0, 0.677, 0.026).rotation.x = PI / 2;
      this.visor = box(p, ivory, 0, 0.074, 0.39, 0.99, 0.46, 0.25, 0.117);
      for (const s of sides) {
        drum(p, dark, s * 0.224, 0.08, 0.54, 0.183, 0.083).rotation.x = PI / 2;
        eye(s * 0.224, 0.08, 0.592, 0.095, 0.107);
        ball(p, electric, s * 0.454, -0.37, 0, 0.104);
      }
      this.dish = group(p, 0, 0.37, 0);
      drum(this.dish, dark, 0, 0.07, 0, 0.05, 0.32);
      drum(this.dish, ivory, 0, 0.26, 0, 0.35, 0.19, 0.09);
      drum(this.dish, shell, 0, 0.36, 0, 0.3, 0.022);
      ball(this.dish, electric, 0, 0.48, 0, 0.079);
      drum(p, electric, 0, -0.389, 0, 0.184, 0.16, 0.087);
    }
    this.contact = group(this.root, 0, 0, 0);
    this.tip = group(this.contact, 0, 0, 0);
    this.cable = bar(this.contact, role === "H" ? dark : electric, [0, 0, 0], [0, 1, 0], role === "H" ? 0.026 : 0.032);
    if (role === "H") {
      drum(this.tip, dark, 0, 0.035, 0, 0.19, 0.11);
      drum(this.tip, shell, 0, 0.129, 0, 0.12, 0.12, 0.18);
    } else if (role === "W") {
      // An elbow and a sliding piston reach the seam from the turbine.
      this.arm = bar(this.contact, ivory, [0, 0, 0], [0, 1, 0], 0.069, true);
      this.elbow = ball(this.contact, dark, 0, 0, 0, 0.114);
      this.cable.material = kit.engine.mat(0xf99734);
      drum(this.tip, dark, 0, 0, 0, 0.096, 0.21, 0.047);
      ball(this.tip, electric, 0, -0.068, 0, 0.09);
    } else if (role === "I") {
      this.cable.material = kit.engine.mat(ivory);
      drum(this.tip, shell, 0, 0, 0, 0.089, 0.51).rotation.z = PI / 2;
    } else if (role === "S") {
      this.scan = drum(
        this.contact,
        kit.engine.mat(light, { emissive: light, opacity: 0.18 }),
        0,
        0,
        0,
        0.33,
        1,
        0.023,
        16,
        false,
      );
      this.reticle = hoop(this.tip, electric, 0, 0, 0, 0.23, 0.026);
    } else {
      ball(this.tip, electric, 0, 0, 0, 0.088);
    }
    this.sparks = Array.from({ length: role === "S" || role === "H" ? 0 : 8 }, (_, i) =>
      box(this.tip, i % 2 ? electric : glow(0xffce33), 0, 0, 0, 0.035, 0.114, 0.034, 0, false),
    );
    this.root.visible = false;
  }

  aim(at, target, size, yaw, power, time, jam = 0) {
    const { root, pod, phase, role } = this;
    root.visible = true;
    root.position.copy(at);
    root.scale.setScalar(size);
    const t = time + phase;
    pod.position.y = role === "P" ? 0 : 0.073 * Math.sin(t * 3.57);
    pod.rotation.y = yaw + (role === "P" ? 0 : 0.081 * Math.sin(t * 2.2));
    pod.rotation.z = jam * 0.36 * Math.cos(t * 24) + (role === "P" ? 0 : 0.047 * Math.sin(t * 2.7));
    pod.rotation.x = role === "P" ? 0 : -0.08 + 0.29 * power;
    if (this.dish) this.dish.rotation.z = 0.64 * Math.sin(t * 2.49);
    if (this.drum) this.drum.rotation.z = (-at.x * 3) / size;
    this.rotors.forEach((r, i) => {
      if (role === "H") r.rotation.y = (i ? 1 : -1) * time * (power ? 42 : 18);
      else r.scale.y = 1 + 0.23 * Math.sin(t * 29);
    });
    for (const eye of this.eyes)
      eye.scale.y = eye.userData.radius * (!this.static && Math.cos(t * 1.84) > 0.993 ? 0.09 : jam ? 0.46 : 1);
    this.contact.visible = power > 0;
    if (!this.contact.visible) return;
    const end = target.clone().sub(at).divideScalar(size);
    const start = V(0, role === "P" ? -0.32 : -0.4, 0);
    end.lerp(start, 1 - power);
    if (this.elbow) {
      const joint = this.elbow.position.lerpVectors(start, end, 0.5);
      joint.y += 0.32;
      joint.z += 0.28;
      span(this.arm, start, joint);
      span(this.cable, joint, end);
    } else span(this.cable, start, end);
    if (this.scan) {
      span(this.scan, start, end);
      this.reticle.scale.setScalar(1 + 0.29 * Math.sin(time * 12));
    }
    this.tip.position.copy(end);
    this.sparks.forEach((spark, i) => {
      spark.visible = power > 0.78;
      const k = (time * 3.4 + i * 0.379) % 1,
        a = i * 2.4;
      spark.position.set(0.42 * k * Math.cos(a), k * (0.96 - k + 0.36 * Math.sin(a)), 0.24 * k * Math.sin(a));
      spark.rotation.z = a + k * 2;
      spark.scale.setScalar(1 - k);
    });
  }
}
