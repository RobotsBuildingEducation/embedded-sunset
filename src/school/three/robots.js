import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { faceTexture } from "./paint.js";

// The crew in 3D, built from simple shapes with pen outlines. Each robot
// has a screen face that changes with its mood.

const geometryCache = new Map();
const geo = (key, make) => {
  if (!geometryCache.has(key)) geometryCache.set(key, make());
  return geometryCache.get(key);
};
const box = (w, h, d, r = 0.08) => geo(`rb${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r));
const cyl = (rt, rb, h, seg = 18) => geo(`cy${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
const sphere = (r, seg = 18) => geo(`sp${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)));
const capsule = (r, h) => geo(`ca${r}|${h}`, () => new THREE.CapsuleGeometry(r, h, 6, 14));

function tube(points, radius = 0.06) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.TubeGeometry(curve, 24, radius, 8, false);
}

function screen(engine, w, h, style) {
  const face = faceTexture(style);
  engine.track(face);
  const mesh = new THREE.Mesh(
    geo(`pl${w}|${h}`, () => new THREE.PlaneGeometry(w, h)),
    new THREE.MeshBasicMaterial({ map: face.texture, toneMapped: false }),
  );
  mesh.userData.face = face;
  return mesh;
}

class Robot extends THREE.Group {
  constructor(engine, name) {
    super();
    this.engine = engine;
    this.name = name;
    this.mood = "idle";
    this.body = new THREE.Group();
    this.add(this.body);
    this.faces = [];
    this.wheels = [];
    this.headHeight = 2.4;
    this.seed = Math.random() * 10;
    this.rolling = 0;
  }

  part(geometry, tone, position = [0, 0, 0], { outline = true, rotation, parent = this.body, scale } = {}) {
    const mesh = this.engine.inked(geometry, this.engine.mat(tone), { outline });
    mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    if (scale) mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }

  setMood(mood) {
    if (mood === this.mood) return;
    this.mood = mood;
    this.faces.forEach((face) => face.userData.face.setMood(mood === "talk" ? "talk" : mood));
    this.onMood?.(mood);
    if (mood === "happy") this.hop();
    if (mood === "sad") this.shake();
    this.engine.dirty = true;
  }

  hop() {
    this.engine.tween(
      700,
      (t) => {
        this.hopY = Math.abs(Math.sin(t * Math.PI * 2)) * 0.35 * (1 - t * 0.4);
      },
      { tag: "robot" },
    );
  }

  shake() {
    this.engine.tween(
      500,
      (t) => {
        this.body.rotation.z = Math.sin(t * Math.PI * 6) * 0.08 * (1 - t);
      },
      { tag: "robot" },
    );
  }

  // Rolls to a spot on the floor.
  async moveTo(target, ms = 1200) {
    const from = this.position.clone();
    const to = target.clone();
    const facing = Math.atan2(to.x - from.x, to.z - from.z);
    if (from.distanceTo(to) < 0.05) return;
    this.rolling = 1;
    await this.engine.tween(
      ms,
      (_, k) => {
        this.position.lerpVectors(from, to, k);
        this.body.rotation.y = facing * 0.25 * Math.sin(k * Math.PI);
      },
      { tag: "robot" },
    );
    this.rolling = 0;
  }

  tick(time) {
    const bob = Math.sin(time * 2.2 + this.seed) * 0.04;
    if (!this.walking) this.body.position.y = (this.hopY || 0) + bob;
    this.wheels.forEach((wheel) => {
      if (this.rolling) wheel.rotation.x += 0.25;
    });
    this.idle?.(time);
  }

  // A point above the head, for speech bubbles.
  headPoint() {
    return this.localToWorld(new THREE.Vector3(0, this.headHeight + 0.4, 0));
  }
}

/* ------------------------------------------------------------- Sprout */

export class Sprout extends Robot {
  constructor(engine, paint) {
    super(engine, "Sprout");
    this.headHeight = 3.1;
    this.part(box(1.3, 0.26, 0.8, 0.08), "steel", [0, 0.38, 0]);
    for (const x of [-0.48, 0.48]) {
      const wheel = this.part(cyl(0.22, 0.22, 0.16), "night", [x, 0.22, 0.1], { rotation: [0, 0, Math.PI / 2] });
      this.wheels.push(wheel);
    }
    this.part(cyl(0.11, 0.14, 0.5), "steel", [0, 0.72, 0]);
    this.head = new THREE.Group();
    this.head.position.set(0, 1.62, 0);
    this.body.add(this.head);
    this.casing = this.part(box(1.7, 1.32, 0.5, 0.16), "paper", [0, 0, 0], { parent: this.head });
    const face = paint ? paint.display(this, 1.42, 1.04) : screen(engine, 1.42, 1.04, "sprout");
    face.position.set(0, 0, 0.256);
    this.head.add(face);
    if (!paint) this.faces.push(face);

    // The flower grows out of the antenna and droops when Sprout is sad.
    this.stalk = new THREE.Group();
    this.stalk.position.set(0.05, 0.66, 0);
    this.head.add(this.stalk);
    const stem = new THREE.Mesh(
      tube([
        [0, 0, 0],
        [-0.08, 0.3, 0],
        [0.08, 0.6, 0],
        [0.2, 0.82, 0],
      ], 0.045),
      engine.mat("green"),
    );
    this.stalk.add(stem);
    this.leaf = this.part(sphere(0.12, 10), "green", [-0.14, 0.32, 0], { parent: this.stalk, scale: [1.4, 0.5, 0.6], outline: false });
    this.flower = new THREE.Group();
    this.flower.position.set(0.22, 0.9, 0);
    this.stalk.add(this.flower);
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      const petal = this.part(sphere(0.15, 12), "pink", [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], {
        parent: this.flower,
        scale: [1, 0.72, 0.42],
      });
      petal.rotation.z = a;
    }
    this.part(sphere(0.11, 12), "yellow", [0, 0, 0.04], { parent: this.flower });

    // Arms: the right one holds a marker for the whiteboard.
    const left = new THREE.Mesh(
      tube([
        [-0.86, 1.55, 0],
        [-1.06, 1.25, 0.05],
        [-1.0, 0.95, 0.1],
      ], 0.05),
      engine.mat("yellow"),
    );
    this.body.add(left);
    this.arm = new THREE.Group();
    this.arm.position.set(0.86, 1.6, 0);
    this.body.add(this.arm);
    const right = new THREE.Mesh(
      tube([
        [0, 0, 0],
        [0.3, -0.2, 0.05],
        [0.42, -0.5, 0.12],
      ], 0.05),
      engine.mat("yellow"),
    );
    this.arm.add(right);
    this.marker = this.part(cyl(0.05, 0.05, 0.36, 10), "blue", [0.44, -0.62, 0.14], { parent: this.arm, rotation: [0.4, 0, 0.3] });
    this.writing = 0;
  }

  onMood(mood) {
    const droop = mood === "sad" ? 0.95 : 0;
    const from = this.stalk.rotation.z;
    this.engine.tween(
      600,
      (_, k) => {
        this.stalk.rotation.z = from + (droop - from) * k;
      },
      { easing: (t) => 1 - Math.pow(1 - t, 3), tag: "robot" },
    );
  }

  idle(time) {
    const happy = this.mood === "happy";
    this.flower.rotation.z = happy ? time * 4 : Math.sin(time * 1.6 + this.seed) * 0.18;
    this.stalk.rotation.x = Math.sin(time * 1.3) * 0.05;
    this.arm.rotation.z = this.writing ? -0.9 + Math.sin(time * 18) * 0.15 : Math.sin(time * 1.8) * 0.06;
    this.arm.rotation.x = this.writing ? -0.5 + Math.cos(time * 14) * 0.12 : 0;
  }
}

/* -------------------------------------------------------------- crew */

export class Hoist extends Robot {
  constructor(engine) {
    super(engine, "Hoist");
    this.headHeight = 3.4;
    this.part(box(1.9, 0.42, 1.1, 0.2), "steel", [0, 0.3, 0]);
    for (const x of [-0.65, -0.22, 0.22, 0.65]) {
      this.wheels.push(this.part(cyl(0.16, 0.16, 1.16, 14), "night", [x, 0.3, 0], { rotation: [Math.PI / 2, 0, 0], outline: false }));
    }
    this.part(box(1.5, 1.0, 1.0, 0.14), "yellow", [0, 1.0, 0]);
    this.part(box(0.95, 0.75, 0.7, 0.12), "yellow", [-0.2, 1.85, 0]);
    const face = screen(engine, 0.7, 0.52, "sprout");
    face.position.set(-0.2, 1.85, 0.356);
    this.body.add(face);
    this.faces.push(face);
    this.boom = new THREE.Group();
    this.boom.position.set(0.5, 1.6, 0);
    this.body.add(this.boom);
    this.part(box(0.22, 2.6, 0.22, 0.05), "orange", [0.55, 1.15, 0], { parent: this.boom, rotation: [0, 0, -0.45] });
    this.part(cyl(0.02, 0.02, 0.8, 6), "night", [1.1, 1.85, 0], { parent: this.boom, outline: false });
    this.part(new THREE.TorusGeometry(0.14, 0.04, 8, 16, Math.PI * 1.3), "steel", [1.1, 1.42, 0], { parent: this.boom });
    this.part(sphere(0.12), "orange", [-0.35, 2.32, 0], { outline: false });
  }

  idle(time) {
    this.boom.rotation.z = Math.sin(time * 0.9 + this.seed) * 0.06 + (this.mood === "happy" ? 0.15 : 0);
  }
}

export class Stencil extends Robot {
  constructor(engine) {
    super(engine, "Stencil");
    this.headHeight = 2.7;
    for (const x of [-0.42, 0.42]) {
      this.part(cyl(0.07, 0.07, 0.6), "night", [x, 0.3, 0]);
      this.part(box(0.36, 0.12, 0.5, 0.04), "night", [x, 0.04, 0.08]);
    }
    this.part(box(1.6, 1.3, 1.0, 0.14), "cyan", [0, 1.25, 0]);
    this.part(box(1.75, 0.22, 1.1, 0.06), "steel", [0, 2.0, 0]);
    this.part(cyl(0.08, 0.1, 0.4), "steel", [0, 2.3, 0]);
    this.part(sphere(0.12), "pink", [0, 2.55, 0]);
    const face = screen(engine, 1.1, 0.55, "sprout");
    face.position.set(0, 1.5, 0.51);
    this.body.add(face);
    this.faces.push(face);
    this.part(box(0.9, 0.08, 0.2, 0.02), "night", [0, 0.92, 0.48], { outline: false });
    this.paper = this.part(box(0.7, 0.5, 0.03, 0.01), "paper", [0, 0.7, 0.55]);
  }

  idle(time) {
    this.paper.position.y = 0.7 + Math.sin(time * 3) * 0.03;
  }
}

export class Pixel extends Robot {
  constructor(engine) {
    super(engine, "Pixel");
    this.headHeight = 3.1;
    this.wheels.push(this.part(cyl(0.32, 0.32, 0.22), "night", [0, 0.32, 0], { rotation: [0, 0, Math.PI / 2] }));
    this.part(capsule(0.42, 0.7), "purple", [0, 1.28, 0]);
    this.part(sphere(0.62, 22), "pink", [0, 2.35, 0]);
    const face = screen(engine, 0.82, 0.46, "visor");
    face.position.set(0, 2.36, 0.58);
    this.body.add(face);
    this.faces.push(face);
    ["yellow", "cyan", "green"].forEach((tone, i) => this.part(box(0.2, 0.2, 0.2, 0.04), tone, [-0.3 + i * 0.3, 3.02, 0]));
    this.roller = new THREE.Group();
    this.roller.position.set(0.5, 1.5, 0);
    this.body.add(this.roller);
    this.part(cyl(0.05, 0.05, 1.1, 8), "steel", [0.3, 0.45, 0.1], { parent: this.roller, rotation: [0, 0, -0.5] });
    this.part(cyl(0.14, 0.14, 0.62, 14), "yellow", [0.58, 1.0, 0.1], { parent: this.roller, rotation: [0, 0, Math.PI / 2] });
  }

  idle(time) {
    this.roller.rotation.z = Math.sin(time * 1.4 + this.seed) * 0.2 + (this.mood === "happy" ? Math.sin(time * 12) * 0.3 : 0);
  }
}

export class Relay extends Robot {
  constructor(engine) {
    super(engine, "Relay");
    this.headHeight = 3.2;
    for (const x of [-0.32, 0.32]) {
      this.part(cyl(0.08, 0.08, 0.7), "night", [x, 0.35, 0]);
      this.part(box(0.34, 0.12, 0.46, 0.04), "night", [x, 0.05, 0.06]);
    }
    this.part(box(1.2, 1.0, 0.8, 0.14), "steel", [0, 1.2, 0]);
    this.part(box(0.5, 0.36, 0.2, 0.05), "paper", [0.3, 1.1, 0.45]);
    this.part(box(1.05, 0.85, 0.85, 0.16), "green", [0, 2.2, 0]);
    const face = screen(engine, 0.82, 0.4, "visor");
    face.position.set(0, 2.25, 0.43);
    this.body.add(face);
    this.faces.push(face);
    this.dish = new THREE.Group();
    this.dish.position.set(0, 2.85, 0);
    this.body.add(this.dish);
    this.part(cyl(0.04, 0.04, 0.3, 6), "steel", [0, 0.1, 0], { parent: this.dish, outline: false });
    this.part(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), "paper", [0, 0.25, 0], {
      parent: this.dish,
      rotation: [Math.PI, 0, 0],
    });
  }

  idle(time) {
    this.dish.rotation.y = time * 0.8;
  }
}

export class Volt extends Robot {
  constructor(engine) {
    super(engine, "Volt");
    this.headHeight = 3.0;
    for (const x of [-0.3, 0.3]) this.part(sphere(0.22), "night", [x, 0.18, 0.05], { scale: [1.2, 0.6, 1.4] });
    this.part(cyl(0.62, 0.62, 2.1, 22), "yellow", [0, 1.35, 0]);
    this.part(cyl(0.22, 0.22, 0.2), "steel", [0, 2.5, 0]);
    ["green", "green", "green"].forEach((tone, i) => this.part(cyl(0.64, 0.64, 0.14, 22), tone, [0, 0.6 + i * 0.22, 0], { outline: false }));
    const face = screen(engine, 0.9, 0.56, "sprout");
    face.position.set(0, 1.75, 0.6);
    this.body.add(face);
    this.faces.push(face);
    this.bolt = new THREE.Group();
    this.bolt.position.set(0, 2.62, 0);
    this.body.add(this.bolt);
    [
      [0.0, 0.18, -0.4],
      [0.08, 0.42, 0.5],
      [0.0, 0.66, -0.4],
    ].forEach(([x, y, r]) => this.part(box(0.12, 0.34, 0.1, 0.03), "yellow", [x, y, 0], { parent: this.bolt, rotation: [0, 0, r] }));
  }

  idle(time) {
    this.bolt.rotation.y = Math.sin(time * 2) * 0.3;
    this.bolt.position.y = 2.62 + (this.mood === "happy" ? Math.abs(Math.sin(time * 9)) * 0.12 : 0);
  }
}

const CREW_CLASSES = { hoist: Hoist, stencil: Stencil, pixel: Pixel, relay: Relay, volt: Volt };

export function makeCrew(engine, crew) {
  const Kind = CREW_CLASSES[crew];
  return Kind ? new Kind(engine) : null;
}

/* ------------------------------------------------------------ students */

const STUDENT_TONES = ["pink", "cyan", "yellow", "green", "purple", "orange", "blue", "mint"];

export class Student extends Robot {
  constructor(engine, index = 0, paint) {
    super(engine, "Student");
    this.headHeight = 1.3;
    const tone = STUDENT_TONES[index % STUDENT_TONES.length];
    this.part(capsule(0.34, 0.4), tone, [0, 0.62, 0]);
    const face = paint ? paint.display(this, 0.48, 0.32) : screen(engine, 0.44, 0.3, "sprout");
    face.position.set(0, 0.72, 0.335);
    this.body.add(face);
    if (!paint) this.faces.push(face);
    this.part(cyl(0.025, 0.025, 0.3, 6), "night", [0, 1.15, 0], { outline: false });
    this.part(sphere(0.07), tone, [0, 1.32, 0]);
    this.seed = index * 1.7;
  }

  idle(time) {
    if (this.walking) this.body.position.y = Math.abs(Math.sin(time * 10 + this.seed)) * 0.12;
  }
}
