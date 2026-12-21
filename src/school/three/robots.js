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
    const turns = this.wheels.map((wheel) => wheel.rotation.x);
    await this.engine.tween(
      ms,
      (_, k) => {
        this.position.lerpVectors(from, to, k);
        this.wheels.forEach((wheel, i) => {
          const radius = wheel.geometry?.parameters?.radiusTop ?? 0.22;
          wheel.rotation.x = turns[i] + (k * from.distanceTo(to)) / radius;
        });
        this.body.rotation.y = facing * 0.25 * Math.sin(k * Math.PI);
      },
      { tag: "robot" },
    );
  }

  tick(time) {
    const bob = Math.sin(time * 2.2 + this.seed) * 0.04;
    if (!this.walking && !this.wheels.length) this.body.position.y = (this.hopY || 0) + bob;
    this.idle?.(time);
  }

  // A point above the head, for speech bubbles.
  headPoint() {
    return this.localToWorld(new THREE.Vector3(0, this.headHeight + 0.4, 0));
  }
}

/* ------------------------------------------------------------- Sprout */

// Sprout's head is the wide pill visor from the 2D notes: a navy shell,
// a glass face with two lights set well apart, and a flower off to one side.
const HEAD = { y: 1.42, w: 2.04, h: 0.62, d: 0.56, tilt: 0.07 };
const pillGeometry = (w, h, d) =>
  geo(`pl${w}|${h}|${d}`, () =>
    new THREE.CapsuleGeometry(h / 2, Math.max(0.001, w - h), 8, 24)
      .rotateZ(Math.PI / 2)
      .scale(1, 1, d / h),
  );

export class Sprout extends Robot {
  constructor(engine, paint) {
    super(engine, "Sprout");
    this.headHeight = 2.6;
    // Sprout's rolling pen tray. The enamel badge echoes the two
    // leaves on the flower stalk, even in a distant courtyard shot.
    this.part(box(1.3, 0.26, 0.8, 0.08), "board", [0, 0.38, 0]);
    this.part(box(1.27, 0.09, 0.78, 0.04), "mint", [0, 0.488, 0]);
    this.part(box(1.21, 0.074, 0.77, 0.034), "night", [0, 0.26, 0]);
    this.part(cyl(0.108, 0.108, 0.064), "night", [0, 0.376, 0.403], { rotation: [Math.PI / 2, 0, 0] });
    for (const side of [-1, 1]) {
      this.part(sphere(0.056, 10), "green", [side * 0.038, 0.387, 0.444], {
        scale: [0.49, 1.05, 0.22],
        rotation: [0, 0, -side * 0.71],
        outline: false,
      });
      this.part(box(0.169, 0.072, 0.038, 0.018), "yellow", [side * 0.459, 0.376, 0.402], { outline: false });
    }
    for (const x of [-0.48, 0.48]) {
      const wheel = new THREE.Group();
      wheel.position.set(x, 0.22, 0);
      this.body.add(wheel);
      this.part(cyl(0.22, 0.22, 0.16), "night", [0,0,0], {parent:wheel, rotation: [0, 0, Math.PI / 2] });
      this.part(cyl(0.135,0.135,0.02),"yellow",[Math.sign(x)*0.083,0,0],{parent:wheel, rotation:[0,0,Math.PI/2]});
      this.part(box(0.017,0.06,0.03,0.006),"paper",[Math.sign(x)*0.1,0.08,0],{parent:wheel,outline:false});
      this.wheels.push(wheel);
    }
    this.part(cyl(0.11, 0.14, 0.72), "steel", [0, 0.83, 0]);
    this.part(cyl(0.173, 0.2, 0.109), "yellow", [0, 0.582, 0]);
    for (const y of [0.69, 0.94, 1.026]) this.part(cyl(0.147, 0.147, 0.038), "night", [0, y, 0], { outline: false });
    this.head = new THREE.Group();
    this.head.position.set(0, HEAD.y, 0);
    this.head.rotation.z = HEAD.tilt;
    this.body.add(this.head);
    this.casing = this.part(pillGeometry(HEAD.w, HEAD.h, HEAD.d), paint ? "paper" : "blue", [0, 0, 0], { parent: this.head });
    // The glass sits a little inside the shell so only a thin rim shows.
    const glass = { w: HEAD.w - 0.16, h: HEAD.h - 0.12, d: 0.28 };
    if (paint) {
      const face = paint.display(this, glass.w, glass.h, { pill: true, depth: glass.d });
      face.position.set(0, 0, 0.16);
      this.head.add(face);
    } else {
      this.part(pillGeometry(glass.w, glass.h, glass.d), "night", [0, 0, 0.16], { parent: this.head });
      const face = screen(engine, glass.w - glass.h, glass.h * 0.8, "visor");
      face.position.set(0, 0, 0.305);
      this.head.add(face);
      this.faces.push(face);
    }

    // The flower grows from the top of the visor, leaning right, and
    // droops when Sprout is sad.
    this.stalk = new THREE.Group();
    this.stalk.position.set(0.06, HEAD.h / 2 - 0.04, 0);
    this.head.add(this.stalk);
    const stem = new THREE.Mesh(
      tube([
        [0, 0, 0],
        [-0.06, 0.22, 0],
        [0.07, 0.44, 0],
        [0.2, 0.6, 0],
      ], 0.045),
      engine.mat("green"),
    );
    this.stalk.add(stem);
    this.leaf = this.part(sphere(0.12, 10), "green", [-0.13, 0.24, 0], { parent: this.stalk, scale: [1.4, 0.5, 0.6], outline: false });
    this.flower = new THREE.Group();
    this.flower.position.set(0.22, 0.68, 0);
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

    // Arms come out of the ends of the visor; the right one holds a marker
    // for the whiteboard.
    const left = new THREE.Mesh(
      tube([
        [-0.97, HEAD.y - 0.14, 0],
        [-1.16, HEAD.y - 0.42, 0.05],
        [-1.08, HEAD.y - 0.7, 0.1],
      ], 0.05),
      engine.mat("yellow"),
    );
    this.body.add(left);
    const hand = (parent, x, y, z) => {
      this.part(sphere(0.094, 12), "board", [x, y, z], { parent });
      this.part(cyl(0.071, 0.076, 0.063), "paper", [x, y + 0.077, z], { parent, outline: false });
      for (const s of [-1, 1])
        this.part(box(0.066, 0.123, 0.107, 0.032), "yellow", [x + 0.066 * s, y - 0.05, z + 0.013], {
          parent,
          rotation: [0, 0, 0.32 * s],
        });
    };
    hand(this.body, -1.08, HEAD.y - 0.7, 0.1);
    for (const s of [-1, 1]) {
      this.part(cyl(0.143, 0.143, 0.111), "yellow", [0.958 * s, 0, 0], {
        parent: this.head,
        rotation: [0, 0, Math.PI / 2],
      });
      this.part(cyl(0.085, 0.085, 0.026), "board", [1.025 * s, 0, 0], {
        parent: this.head,
        rotation: [0, 0, Math.PI / 2],
        outline: false,
      });
    }
    this.arm = new THREE.Group();
    this.arm.position.set(0.98, HEAD.y + 0.02, 0);
    this.body.add(this.arm);
    const right = new THREE.Mesh(
      tube(
        [
          [0, 0, 0],
          [0.3, -0.2, 0.05],
          [0.42, -0.5, 0.12],
        ],
        0.05,
      ),
      engine.mat("yellow"),
    );
    this.arm.add(right);
    hand(this.arm, 0.42, -0.5, 0.12);
    this.marker = this.part(cyl(0.058, 0.058, 0.246, 12), "blue", [0.44, -0.62, 0.14], {
      parent: this.arm,
      rotation: [0.4, 0, 0.3],
    });
    this.part(cyl(0.061, 0.061, 0.049), "paper", [0, -0.089, 0], { parent: this.marker, outline: false });
    // Keep the nib at the survey line's local start point.
    this.part(cyl(0.05, 0.018, 0.066), "night", [0, -0.147, 0], { parent: this.marker, outline: false });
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
    this.head.position.y = HEAD.y + Math.sin(time * 2.2 + this.seed) * 0.035 + (this.hopY || 0);
    this.head.rotation.z = HEAD.tilt + Math.sin(time * 0.9 + this.seed) * 0.025;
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
// The first class is a crowd of different little robots, on wheels, legs,
// springs and treads, or flying by rotor, balloon, wings and kite.
const STUDENT_KINDS = ["unicycle", "copter", "pogo", "tank", "balloon", "walker", "beetle", "kite"];

export class Student extends Robot {
  constructor(engine, index = 0, paint) {
    super(engine, "Student");
    const kind = (this.kind = STUDENT_KINDS[index % STUDENT_KINDS.length]);
    const tone = STUDENT_TONES[(index * 3 + Math.floor(index / 8)) % STUDENT_TONES.length];
    this.frame = new THREE.Group();
    this.body.add(this.frame);
    const at = (geometry, color, position, options = {}) => this.part(geometry, color, position, { parent: this.frame, ...options });
    const face = (w, h, x, y, z) => {
      const display = paint ? paint.display(this, w, h) : screen(engine, w, h, "sprout");
      display.position.set(x, y, z);
      this.frame.add(display);
      if (!paint) this.faces.push(display);
    };
    this.hover = 0;
    this.headHeight = 1.3;
    if (kind === "unicycle") {
      this.wheels.push(at(cyl(0.2, 0.2, 0.1, 16), "night", [0, 0.2, 0], { rotation: [0, 0, Math.PI / 2] }));
      at(cyl(0.03, 0.03, 0.32, 6), "steel", [0, 0.42, 0], { outline: false });
      at(sphere(0.32), tone, [0, 0.82, 0]);
      face(0.42, 0.28, 0, 0.84, 0.312);
      at(cyl(0.093, 0.067, 0.087), "yellow", [0, 0.496, 0]);
      for (const s of [-1, 1]) {
        at(cyl(0.113, 0.113, 0.025), tone, [s * 0.057, 0.2, 0], { rotation: [0, 0, Math.PI / 2], outline: false });
        at(box(0.035, 0.241, 0.064, 0.017), "steel", [s * 0.073, 0.31, 0], {
          rotation: [0, 0, 0.39 * s],
          outline: false,
        });
        at(sphere(0.084, 12), "paper", [s * 0.288, 0.841, 0.013]);
      }
      at(cyl(0.02, 0.02, 0.26, 6), "night", [0.12, 1.2, 0], { outline: false, rotation: [0, 0, -0.3] });
      at(sphere(0.06), "yellow", [0.17, 1.33, 0]);
    } else if (kind === "copter") {
      this.hover = 0.55;
      at(box(0.6, 0.48, 0.48, 0.14), tone, [0, 0.5, 0]);
      face(0.44, 0.28, 0, 0.52, 0.246);
      at(cyl(0.03, 0.03, 0.2, 6), "night", [0, 0.84, 0], { outline: false });
      this.rotor = new THREE.Group();
      this.rotor.position.set(0, 0.95, 0);
      this.frame.add(this.rotor);
      for (const r of [0, Math.PI / 2])
        this.part(box(0.9, 0.03, 0.08, 0.01), "paper", [0, 0, 0], { parent: this.rotor, rotation: [0, r, 0] });
      at(cyl(0.087, 0.094, 0.066), "yellow", [0, 0.985, 0]);
      for (const x of [-0.2, 0.2]) {
        at(box(0.06, 0.04, 0.5, 0.02), "night", [x, 0.17, 0]);
        for (const z of [-0.136, 0.136]) at(cyl(0.024, 0.024, 0.16, 8), "steel", [x, 0.243, z], { outline: false });
        at(box(0.071, 0.144, 0.148, 0.03), "yellow", [x * 1.47, 0.49, 0]);
      }
      this.headHeight = 1.7;
    } else if (kind === "pogo") {
      at(cyl(0.13, 0.15, 0.06, 14), "night", [0, 0.03, 0]);
      at(cyl(0.04, 0.04, 0.42, 6), "steel", [0, 0.27, 0], { outline: false });
      for (let i = 0; i < 3; i++)
        at(new THREE.TorusGeometry(0.09, 0.025, 6, 14), "orange", [0, 0.16 + i * 0.11, 0], {
          rotation: [Math.PI / 2, 0, 0],
          outline: false,
        });
      at(capsule(0.27, 0.28), tone, [0, 0.82, 0]);
      face(0.4, 0.26, 0, 0.86, 0.268);
      at(cyl(0.237, 0.185, 0.077), "paper", [0, 0.525, 0]);
      at(cyl(0.261, 0.285, 0.084), "orange", [0, 1.079, 0]);
      at(box(0.424, 0.039, 0.237, 0.019), "orange", [0, 1.069, 0.203]);
      this.headHeight = 1.5;
    } else if (kind === "tank") {
      for (const x of [-0.2, 0.2]) {
        at(box(0.15, 0.2, 0.64, 0.08), "night", [x, 0.1, 0]);
        for (const z of [-0.2, 0, 0.2])
          this.wheels.push(
            at(cyl(0.06, 0.06, 0.04, 10), "steel", [x * 1.42, 0.1, z], {
              rotation: [0, 0, Math.PI / 2],
              outline: false,
            }),
          );
      }
      at(box(0.56, 0.42, 0.44, 0.1), tone, [0, 0.42, 0]);
      face(0.42, 0.26, 0, 0.45, 0.226);
      at(cyl(0.035, 0.035, 0.3, 6), "steel", [-0.18, 0.78, 0], { outline: false });
      at(box(0.12, 0.08, 0.14, 0.03), "night", [-0.18, 0.94, 0.03]);
      at(sphere(0.041, 10), "yellow", [-0.18, 0.94, 0.103], { outline: false });
      for (const s of [-1, 1]) at(box(0.129, 0.046, 0.546, 0.018), "orange", [s * 0.212, 0.22, 0]);
    } else if (kind === "balloon") {
      this.hover = 0.42;
      at(sphere(0.3), tone, [0, 0.55, 0]);
      face(0.4, 0.26, 0, 0.57, 0.296);
      at(cyl(0.21, 0.127, 0.108), "paper", [0, 0.307, 0]);
      at(cyl(0.139, 0.159, 0.067), "yellow", [0, 0.233, 0]);
      at(cyl(0.008, 0.008, 0.5, 4), "night", [0.04, 1.08, 0], { outline: false, rotation: [0, 0, -0.1] });
      this.balloon = at(sphere(0.25), "red", [0.08, 1.48, 0], { scale: [1, 1.15, 1] });
      at(box(0.06, 0.06, 0.06, 0.01), "red", [0.07, 1.2, 0], { outline: false });
      at(sphere(0.046, 10), "paper", [-0.019, 1.612, 0.204], {
        scale: [0.7, 1.34, 0.25],
        rotation: [0, 0, -0.59],
        outline: false,
      });
      this.headHeight = 1.9;
    } else if (kind === "walker") {
      this.legs = [-0.13, 0.13].map((x) => {
        const hip = new THREE.Group();
        hip.position.set(x, 0.34, 0);
        this.frame.add(hip);
        this.part(cyl(0.05, 0.05, 0.28, 8), "night", [0, -0.15, 0], { parent: hip });
        this.part(box(0.14, 0.06, 0.2, 0.02), "paper", [0, -0.31, 0.04], { parent: hip });
        return hip;
      });
      at(box(0.5, 0.5, 0.4, 0.12), tone, [0, 0.6, 0]);
      face(0.4, 0.26, 0, 0.64, 0.206);
      at(box(0.363, 0.388, 0.172, 0.067), "orange", [0, 0.52, -0.212]);
      at(box(0.288, 0.064, 0.035, 0.013), "yellow", [0, 0.61, -0.297], { outline: false });
      for (const s of [-1, 1]) {
        at(box(0.058, 0.203, 0.095, 0.021), "orange", [s * 0.139, 0.445, 0.161], { outline: false });
        at(box(0.061, 0.049, 0.02, 0.01), "paper", [s * 0.139, 0.441, 0.21], { outline: false });
      }
      for (const x of [-0.3, 0.3]) at(sphere(0.07), tone, [x, 0.56, 0]);
    } else if (kind === "beetle") {
      this.hover = 0.6;
      at(sphere(0.3), tone, [0, 0.5, 0], { scale: [1.15, 0.85, 1] });
      face(0.38, 0.22, 0, 0.5, 0.309);
      for (const s of [-1, 1]) {
        at(sphere(0.049, 10), "pink", [s * 0.15, 0.967, 0.196]);
        for (const y of [0.432, 0.547]) at(sphere(0.04, 10), "night", [s * 0.277, y, 0.163], { outline: false });
      }
      this.wings = [-1, 1].map((s) => {
        const hinge = new THREE.Group();
        hinge.position.set(s * 0.14, 0.72, -0.06);
        this.frame.add(hinge);
        this.part(sphere(0.2, 12), "paper", [s * 0.18, 0.04, 0], {
          parent: hinge,
          scale: [1.1, 0.12, 0.7],
          outline: false,
        });
        return hinge;
      });
      for (const s of [-1, 1])
        at(cyl(0.012, 0.012, 0.26, 4), "night", [s * 0.1, 0.86, 0.14], {
          outline: false,
          rotation: [0.5, 0, -s * 0.4],
        });
      this.headHeight = 1.6;
    } else {
      this.hover = 0.7;
      at(box(0.56, 0.56, 0.06, 0.04), tone, [0, 0.5, 0], { rotation: [0, 0, Math.PI / 4] });
      at(box(0.04, 0.78, 0.07, 0.01), "night", [0, 0.5, 0.01], { outline: false });
      face(0.34, 0.22, 0, 0.52, 0.077);
      for (const s of [-1, 1]) {
        at(box(0.103, 0.103, 0.029, 0.011), "yellow", [s * 0.273, 0.5, 0.044], {
          rotation: [0, 0, Math.PI / 4],
          outline: false,
        });
      }
      this.tail = new THREE.Group();
      this.tail.position.set(0, 0.1, 0);
      this.frame.add(this.tail);
      for (let i = 0; i < 4; i++)
        this.part(
          box(0.12, 0.07, 0.03, 0.01),
          ["yellow", "pink", "cyan", "orange"][i],
          [0.03 * Math.sin(i), -0.12 - i * 0.14, 0],
          {
            parent: this.tail,
            rotation: [0, 0, 0.5],
            outline: false,
          },
        );
      this.part(cyl(0.008, 0.008, 0.56, 4), "night", [0, -0.3, -0.01], { parent: this.tail, outline: false });
      this.headHeight = 1.8;
    }
    this.seed = index * 1.7;
  }

  idle(time) {
    const t = time + this.seed;
    const walk = this.walking ? 1 : 0;
    this.frame.position.y = this.hover ? this.hover + 0.07 * Math.sin(t * 2.6) : 0;
    if (this.kind === "pogo") this.frame.position.y = Math.abs(Math.sin(t * 5.2)) * (walk ? 0.34 : 0.14);
    else if (!this.hover && this.walking && !this.wheels.length) this.body.position.y = Math.abs(Math.sin(time * 10 + this.seed)) * 0.08;
    for (const wheel of this.wheels) wheel.rotation.x = this.position.z / (this.kind === "tank" ? 0.06 : 0.2);
    if (this.rotor) this.rotor.rotation.y = t * 22;
    if (this.balloon) this.frame.rotation.z = 0.08 * Math.sin(t * 1.3);
    if (this.wings) this.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.2 + 0.5 * Math.abs(Math.sin(t * 24)))));
    if (this.legs) this.legs.forEach((leg, i) => (leg.rotation.x = walk * 0.6 * Math.sin(t * 10 + i * Math.PI)));
    if (this.tail) this.tail.rotation.z = 0.25 * Math.sin(t * 2.2);

  }
}
