import * as THREE from "three";
import { span, V } from "./kit.js";
import { clamp, smooth } from "./motion.js";
import { HALL_Z, SHED_X } from "./site.js";

// Survey paint follows the actual foundation edges. Each strip is drawn
// from one endpoint, in walking order around that part of the lot.
function chalk(site, model, color, divisions, ink) {
  const group = new THREE.Group();
  site.root.add(group);
  const { x, z } = model.center,
    w = model.size.x / 2,
    d = model.size.z / 2;
  const strip = (x0, z0, x1, z1, width) => {
    const edge = new THREE.Group();
    edge.position.set(x0, 0.025, z0);
    edge.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    const length = Math.hypot(x1 - x0, z1 - z0);
    edge.start = V(x0, 0.055, z0);
    edge.end = V(x1, 0.055, z1);
    if (ink) site.kit.box(edge, ink, length / 2, -0.006, 0, length, 0.018, width * 1.8, 0, false);
    site.kit.box(edge, color, length / 2, 0, 0, length, 0.022, width, 0, false);
    group.add(edge);
  };
  strip(x - w, z + d, x - w, z - d, 0.103);
  strip(x - w, z - d, x + w, z - d, 0.103);
  strip(x + w, z - d, x + w, z + d, 0.103);
  strip(x + w, z + d, x - w, z + d, 0.103);
  for (let i = 1; i < divisions; i++) {
    const at = x - w + (2 * w * i) / divisions;
    strip(at, z + d, at, z - d, 0.054);
  }
  group.visible = false;
  return (value, tip) => {
    group.visible = value > 0;
    group.children.forEach((edge, i) => {
      const t = clamp(value * group.children.length - i);
      if (t > 0 && t < 1) tip.lerpVectors(edge.start, edge.end, t);
      edge.visible = t > 0;
      edge.scale.x = Math.max(0.001, t);
    });
  };
}

// Positions in these shots are measured from the street, facing -Z.
// The dialogue needs the lower part of the frame all the way to the
// handoff to Paver. In portrait, fit the width before pitching down.
function view(e, x, y, z, width, height, pitch, yaw, offset = 0, right = 0) {
  const aspect = e.width / e.height;
  const span = Math.max(height, width / aspect);
  const aim = V(x, y, z);
  const normal = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const side = V(Math.cos(yaw), 0, -Math.sin(yaw));
  aim.addScaledVector(V().crossVectors(normal, side), span * offset);
  aim.addScaledVector(side, span * aspect * right);
  return {
    target: aim,
    position: aim.clone().addScaledVector(normal, span / (2 * Math.tan((e.camera.fov * Math.PI) / 360))),
  };
}

export class Survey {
  constructor(world) {
    this.world = world;
    const { site } = world;
    const paint = world.paint ? new THREE.MeshBasicMaterial({ color: 0xffe998 }) : 0x087e9a;
    const ink = world.paint && new THREE.MeshBasicMaterial({ color: 0x30204c });
    this.stripes = [
      chalk(site, site.models[1], paint, 1, ink),
      chalk(site, site.models[18], paint, 4, ink),
      chalk(site, site.models[107], paint, 2, ink),
    ];
    this.tip = V();
    const cyan = site.kit.glow(0x3feaff);
    this.laser = site.kit.bar(site.root, cyan, [0, 0, 0], [0, 1, 0], 0.023);
    this.dot = site.kit.ball(site.root, cyan, 0, 0, 0, 0.14);
    this.laser.visible = this.dot.visible = false;
    world.engine.addTicker(() => {
      if (!this.laser.visible) return;
      const from = world.sprout.marker.localToWorld(V(0, -0.18, 0));
      span(this.laser, from, this.tip);
      this.dot.position.copy(this.tip);
    });
    this.painted = 0;
  }

  // Survey paint goes down one foundation at a time, in the order Sprout
  // names them. Wait for the camera so the learner sees the lines appear.
  paint(level, { instant = false, delay = 0, ms } = {}) {
    const e = this.world.engine;
    e.cancel("paint");
    this.painting = false;
    const from = this.painted;
    this.laser.visible = this.dot.visible = false;
    const draw = (t) => {
      this.painted = from + (level - from) * t;
      this.stripes.forEach((drawSection, i) => drawSection(clamp(this.painted - i), this.tip));
      this.laser.visible = this.dot.visible = level > from && this.painted % 1 > 0.025 && this.painted % 1 < 0.98;
      this.painting = t < 1;
    };
    if (level === from) return;
    if (instant) {
      draw(1);
      return;
    }
    this.painting = true;
    const time = ms ?? (level > from ? 1100 * (level - from) : 650);
    return e.tween(time, (_, k) => draw(k), { tag: "paint", delay, easing: (t) => t });
  }

  opening(beat) {
    const world = this.world,
      { engine: e, sprout, site } = world;
    const narrow = e.width / e.height < 0.9;
    if (beat < 3 && world.task) world.prepareTask(world.plan.jobs[0]);
    this.leaving = false;
    // The title shot is the bare lot. Sprout drives in from the service
    // road to introduce itself, and stays on its mark for the rest.
    const road = V(-29.6, 0, 7.9),
      mark = V(SHED_X - 2.82, 0, 1.41);
    if (beat === 0) {
      e.cancel("sprout");
      sprout.position.copy(road);
      sprout.rotation.y = 0;
      sprout.visible = false;
    } else if (!sprout.visible) {
      sprout.position.copy(beat === 1 ? road : mark);
      sprout.rotation.y = 0;
      sprout.visible = true;
    }
    sprout.setMood(beat ? "talk" : "idle");
    if (beat === 1 && sprout.position.distanceTo(mark) > 0.01) this.roll(mark.x, mark.z, 2350);
    // Leave survey paint down. Each foundation will cover its own lines.
    if (beat < 2) this.paint(0, { instant: true });
    else if (beat === 2) this.paint(3, { delay: 1250, ms: 3600 });
    else if (this.painted < 3 && !this.painting) this.paint(3, { ms: 900 });
    if (beat >= 3) {
      world.prepareTask(world.plan.jobs[1]);
      site.ghost.visible = beat >= 4;
    } else {
      // Use the first build's shadow map framing from the opening shot.
      e.sun.target.position.copy(site.models[1].center);
      e.sun.position.copy(e.sun.target.position).add(V(-12, 20, 14));
    }
    const shot = [
      () => view(e, SHED_X + 1.5, 2.65, 0, 18.5, 16.5, 0.24, -0.23, 0.02),
      () => view(e, SHED_X - 2.55, 1.56, 1.56, 6.4, 7.5, 0.15, 0.09, -0.103),
      () => view(e, narrow ? SHED_X + 4 : -1.5, 0, -6, narrow ? 21 : 52, 22, 0.59, -0.28, -0.115),
      () => view(e, SHED_X - 0.35, 0.86, -0.65, 12.9, 9.15, 0.39, -0.17, -0.13),
      () => view(e, SHED_X - 1.27, 1.2, 0.52, 10.2, 7.75, 0.24, -0.11, -0.088),
    ][beat]();
    return world.fly(shot, beat === 2 || beat === 3 ? 1880 : 1340, beat === 2 ? 3.1 : 0.88);
  }

  roll(x, z, ms, leaving = false) {
    const { engine: e, sprout } = this.world;
    e.cancel("sprout");
    const from = sprout.position.clone();
    const to = V(x, 0, z);
    const yaw = Math.atan2(to.x - from.x, to.z - from.z);
    const angle = sprout.rotation.y;
    const start = sprout.wheels.map((w) => w.rotation.x);
    e.tween(
      ms,
      (t) => {
        const k = smooth((t - 0.2) / 0.6);
        sprout.rotation.y =
          THREE.MathUtils.lerp(angle, yaw, smooth(t / 0.2)) * (leaving ? 1 : 1 - smooth((t - 0.8) / 0.2));
        sprout.position.lerpVectors(from, to, k);
        // Differential drive turns on the spot, then rolls straight.
        sprout.wheels.forEach((w, i) => {
          w.rotation.x = start[i] + (k * from.distanceTo(to) - w.position.x * (sprout.rotation.y - angle)) / 0.22;
        });
        if (leaving && t === 1) sprout.visible = false;
      },
      { tag: "sprout" },
    );
  }

  handoff() {
    this.paint(3, { instant: true });
    if (this.world.sprout.visible && !this.leaving) {
      this.leaving = true;
      this.roll(-31.5, 7.6, 1880, true);
    }
  }

  mapShot(room) {
    const e = this.world.engine;
    // Rooms of the map: the campus, the workshop, the hall's three phases,
    // the office, and the campus again on opening day.
    const [x, y, width, h, z] = [
      [1, 3, 61, 26, -5],
      [SHED_X, 2.8, 13, 13, 0],
      [0, 4, 30, 18, HALL_Z],
      [0, 3.7, 29, 16, HALL_Z],
      [0, 5, 31, 18, HALL_Z],
      [20, 4.6, 21, 19, 0],
      [0, 6, 61, 29, -5],
    ][room];
    const mobile = e.width < 720;
    const panel = mobile ? 0 : Math.min(0.46, 397 / e.width);
    // Look into the two storeys at gallery height. A high angle hides
    // the boards under the eaves and the slab between the floors.
    const classrooms = room === 2 || room === 3;
    const pitch = classrooms ? 0.082 : mobile ? 0.29 : 0.33;
    // Keep the camera opposite the lobby as the map panel shifts the
    // framing to one side. Otherwise the piers obscure the end boards.
    const offset = (panel * e.width) / e.height;
    const yaw = classrooms ? -Math.atan(offset * Math.tan(e.camera.fov * Math.PI / 360) / Math.cos(pitch)) : -0.14;
    return view(e, x, y, z, width / (1 - panel), h, pitch, yaw, mobile ? -0.16 : -0.03, panel * 0.5);
  }
}
