import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ease } from "./engine.js";
import { canvasTexture, fitText, MONO, signDraw, signTexture } from "./paint.js";
import { Student } from "./robots.js";

// Stations work like the idea they teach. Each one has a device in front
// that runs the learner's answer and a display rack behind that keeps
// every answer built there.

export const CELL = { w: 1.8, h: 1.42 };
const RACK_Z = -2.3;

const cache = new Map();
const geo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const rbox = (w, h, d, r = 0.05) => geo(`r${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)));
const cyl = (rt, rb, h, seg = 18) => geo(`c${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
const sph = (r) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 16, 12));

const LAMP_ON = new Map();
const lampOn = (color) => {
  if (!LAMP_ON.has(color)) LAMP_ON.set(color, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  return LAMP_ON.get(color);
};

export function rackLayout(count) {
  const cols = count <= 3 ? Math.max(1, count) : count <= 8 ? 4 : 5;
  const rows = Math.max(1, Math.ceil(count / cols));
  return { cols, rows, width: cols * CELL.w, height: rows * CELL.h };
}

const STATION_TONES = {
  shelf: "wood",
  lockers: "steel",
  machine: "orange",
  track: "green",
  console: "night",
  gate: "purple",
  carousel: "pink",
  cabinet: "wood",
  press: "cyan",
  wall: "brick",
  easel: "paper",
  rooms: "yellow",
  tubes: "cyan",
  pylon: "steel",
  safe: "steel",
  stage: "purple",
};

export class Station {
  constructor(engine, id, def, count, language) {
    this.engine = engine;
    this.id = id;
    this.def = def;
    this.kind = def.kind;
    this.count = Math.max(1, count);
    this.tone = STATION_TONES[this.kind] || "paper";
    this.group = new THREE.Group();
    this.lamps = [];
    this.layout = rackLayout(this.count);
    this.width = Math.max(this.layout.width + 0.8, 6);
    this.slots = [];
    this.filled = [];
    this.buildRack();
    this.buildDevice();
    this.buildSign(language);
  }

  add(geometry, tone, position, { rotation, parent = this.group, outline = true, scale } = {}) {
    const mesh = this.engine.inked(geometry, typeof tone === "string" || typeof tone === "number" ? this.engine.mat(tone) : tone, { outline });
    mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    if (scale) mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }

  lamp(position, parent = this.group) {
    const mesh = this.add(sph(0.14), "stone", position, { parent });
    this.lamps.push(mesh);
    return mesh;
  }

  light(mesh, color = 0x6dff9a) {
    mesh.material = lampOn(color);
    this.engine.dirty = true;
  }

  dim(mesh) {
    mesh.material = this.engine.mat("stone");
  }

  /* -------------------------------------------------------- the rack */

  buildRack() {
    const { cols, width, height } = this.layout;
    const rack = new THREE.Group();
    rack.position.set(0, 0, RACK_Z);
    this.group.add(rack);
    this.rack = rack;
    const base = 0.5;
    const style = this.kind;
    const panelTone = style === "wall" ? "brick" : style === "lockers" || style === "safe" ? "steel" : style === "rooms" ? "plank" : "wall";
    this.add(rbox(width + 0.4, height + 0.5, 0.2, 0.06), panelTone, [0, base + height / 2, -0.55], { parent: rack });
    for (let i = 0; i < this.count; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = (col - (cols - 1) / 2) * CELL.w;
      const y = base + 0.12 + row * CELL.h;
      this.slots.push(new THREE.Vector3(x, y + CELL.h * 0.47, RACK_Z + 0.05));
      switch (style) {
        case "shelf":
        case "collections":
          if (col === 0) this.add(rbox(width + 0.3, 0.1, 0.9, 0.02), "wood", [0, y - 0.06, -0.1], { parent: rack });
          break;
        case "lockers": {
          this.add(rbox(CELL.w - 0.12, CELL.h - 0.12, 0.08, 0.02), "night", [x, y + CELL.h / 2 - 0.06, -0.42], { parent: rack, outline: false });
          const hinge = new THREE.Group();
          hinge.position.set(x - CELL.w / 2 + 0.08, y + CELL.h / 2 - 0.06, 0.3);
          rack.add(hinge);
          this.add(rbox(CELL.w - 0.18, CELL.h - 0.2, 0.06, 0.02), "blue", [(CELL.w - 0.18) / 2, 0, 0], { parent: hinge });
          hinge.rotation.y = 0;
          hinge.userData.slot = i;
          (this.doors ||= [])[i] = hinge;
          this.add(rbox(0.6, 0.14, 0.05, 0.02), "yellow", [x, y + CELL.h - 0.2, 0.32], { parent: rack });
          break;
        }
        case "cabinet":
          this.add(rbox(CELL.w - 0.16, 0.38, 0.9, 0.04), "wood", [x, y + 0.12, 0.1], { parent: rack });
          this.add(rbox(0.3, 0.06, 0.06, 0.02), "steel", [x, y + 0.12, 0.58], { parent: rack });
          break;
        case "wall":
          for (const [w, h, dx, dy] of [
            [CELL.w - 0.1, 0.1, 0, CELL.h - 0.1],
            [CELL.w - 0.1, 0.1, 0, 0],
            [0.1, CELL.h - 0.1, -CELL.w / 2 + 0.1, CELL.h / 2],
            [0.1, CELL.h - 0.1, CELL.w / 2 - 0.1, CELL.h / 2],
          ]) {
            this.add(rbox(w, h, 0.25, 0.02), "paper", [x + dx, y + dy - 0.05, -0.3], { parent: rack });
          }
          this.lamp([x, y + CELL.h - 0.02, -0.1], rack);
          break;
        case "easel":
          this.add(rbox(CELL.w - 0.14, CELL.h - 0.14, 0.08, 0.03), "orange", [x, y + CELL.h / 2 - 0.06, -0.42], { parent: rack });
          break;
        case "rooms": {
          const room = new THREE.Group();
          room.position.set(x, y, -0.1);
          rack.add(room);
          this.add(rbox(CELL.w - 0.12, 0.08, 0.95, 0.02), "plank", [0, 0, 0], { parent: room });
          this.add(rbox(0.08, CELL.h - 0.2, 0.95, 0.02), "yellow", [-CELL.w / 2 + 0.1, CELL.h / 2 - 0.1, 0], { parent: room });
          this.add(rbox(0.08, CELL.h - 0.2, 0.95, 0.02), "yellow", [CELL.w / 2 - 0.1, CELL.h / 2 - 0.1, 0], { parent: room });
          this.add(rbox(CELL.w - 0.12, 0.08, 0.95, 0.02), "yellow", [0, CELL.h - 0.2, 0], { parent: room });
          const bulb = this.lamp([0, CELL.h - 0.36, 0.1], room);
          (this.bulbs ||= [])[i] = bulb;
          (this.roomCells ||= [])[i] = room;
          break;
        }
        default:
          this.add(rbox(CELL.w - 0.25, 0.08, 0.5, 0.02), style === "safe" ? "night" : "plank", [x, y - 0.06, -0.2], { parent: rack });
      }
    }
    if (style === "shelf" || style === "collections") {
      this.add(rbox(0.14, height + 0.6, 0.9, 0.03), "wood", [-width / 2 - 0.12, base + height / 2, -0.1], { parent: rack });
      this.add(rbox(0.14, height + 0.6, 0.9, 0.03), "wood", [width / 2 + 0.12, base + height / 2, -0.1], { parent: rack });
    }
  }

  buildSign(language) {
    const sign = signTexture(this.def.name[language] || this.def.name.en, { width: 1024, height: 200 });
    this.engine.track(sign);
    this.signEntry = sign;
    const mesh = new THREE.Mesh(geo("signplane", () => new THREE.PlaneGeometry(3.6, 0.7)), new THREE.MeshBasicMaterial({ map: sign.texture, toneMapped: false }));
    const deviceTop = { machine: 3.2, gate: 3.7, press: 3.7, tubes: 4.0, pylon: 0, carousel: 2.3, console: 2.3, safe: 2.2, stage: 3.8, easel: 2.8 }[this.kind] || 0;
    mesh.position.set(0, Math.max(0.5 + this.layout.height + 0.75, deviceTop + 0.9), RACK_Z - 0.4);
    this.group.add(mesh);
    this.sign = mesh;
  }

  setLanguage(language) {
    this.signEntry.redraw(signDraw(this.def.name[language] || this.def.name.en));
  }

  /* ------------------------------------------------------ the device */

  buildDevice() {
    const d = new THREE.Group();
    d.position.set(0, 0, 0.9);
    this.group.add(d);
    this.device = d;
    const builders = {
      machine: () => {
        this.add(geo("hopper", () => new THREE.CylinderGeometry(0.75, 0.25, 0.9, 4, 1, true)), "steel", [-1.5, 2.5, 0], { parent: d, rotation: [0, Math.PI / 4, 0] });
        this.add(rbox(2.4, 1.6, 1.2, 0.12), this.tone, [0, 1.25, 0], { parent: d });
        this.gears = [
          this.add(cyl(0.5, 0.5, 0.14, 10), "yellow", [-0.45, 1.35, 0.62], { parent: d, rotation: [Math.PI / 2, 0, 0] }),
          this.add(cyl(0.36, 0.36, 0.14, 8), "cyan", [0.5, 1.0, 0.62], { parent: d, rotation: [Math.PI / 2, 0, 0] }),
        ];
        this.add(rbox(1.3, 0.14, 0.6, 0.03), "steel", [1.75, 0.55, 0], { parent: d, rotation: [0, 0, -0.35] });
        this.statusLamp = this.lamp([0.9, 1.85, 0.62], d);
        this.input = new THREE.Vector3(-1.5, 3.4, 0.9);
        this.output = new THREE.Vector3(2.4, 0.5, 0.9);
      },
      track: () => {
        for (const z of [-0.25, 0.25]) this.add(rbox(6.6, 0.08, 0.08, 0.02), "steel", [0, 0.22, z], { parent: d, outline: false });
        this.stops = [-2.4, -0.8, 0.8, 2.4].map((x) => {
          this.add(rbox(0.16, 1.3, 0.16, 0.03), "night", [x, 0.65, -0.6], { parent: d });
          return this.lamp([x, 1.4, -0.6], d);
        });
        this.cart = new THREE.Group();
        this.cart.position.set(-3, 0.42, 0);
        d.add(this.cart);
        this.add(rbox(0.9, 0.3, 0.7, 0.06), this.tone, [0, 0, 0], { parent: this.cart });
        this.input = new THREE.Vector3(-3, 1.3, 0.9);
      },
      gate: () => {
        this.add(rbox(0.32, 3, 0.32, 0.05), this.tone, [-1.3, 1.5, 0], { parent: d });
        this.add(rbox(0.32, 3, 0.32, 0.05), this.tone, [1.3, 1.5, 0], { parent: d });
        this.add(rbox(3, 0.4, 0.4, 0.06), this.tone, [0, 3.05, 0], { parent: d });
        this.statusLamp = this.lamp([0, 3.45, 0], d);
        this.barrier = new THREE.Group();
        this.barrier.position.set(-1.1, 1.05, 0.2);
        d.add(this.barrier);
        this.add(rbox(2.2, 0.12, 0.12, 0.03), "red", [1.1, 0, 0], { parent: this.barrier });
        this.walker = new Student(this.engine, this.id.length);
        this.walker.position.set(0, 0, 2.6);
        d.add(this.walker);
        this.engine.addTicker((t) => this.walker.tick(t));
        this.input = new THREE.Vector3(0, 3.05, 1.2);
      },
      carousel: () => {
        this.add(cyl(1.75, 1.85, 0.3, 28), "stone", [0, 0.15, 0], { parent: d });
        this.platter = new THREE.Group();
        this.platter.position.set(0, 0.38, 0);
        d.add(this.platter);
        this.add(cyl(1.6, 1.6, 0.14, 28), this.tone, [0, 0, 0], { parent: this.platter });
        this.add(cyl(0.1, 0.1, 2, 8), "steel", [0, 1, 0], { parent: this.platter });
        this.add(geo("flagc", () => new THREE.ConeGeometry(0.3, 0.6, 3)), "yellow", [0.25, 1.8, 0], { parent: this.platter, rotation: [0, 0, -Math.PI / 2] });
        this.buckets = [0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 2;
          return this.add(rbox(0.6, 0.4, 0.6, 0.06), ["cyan", "yellow", "green", "purple"][i], [Math.cos(a) * 1.15, 0.27, Math.sin(a) * 1.15], { parent: this.platter });
        });
        this.input = new THREE.Vector3(0, 1.6, 2.1);
      },
      press: () => {
        this.add(rbox(0.3, 3.3, 0.3, 0.05), this.tone, [-1.15, 1.65, 0], { parent: d });
        this.add(rbox(0.3, 3.3, 0.3, 0.05), this.tone, [1.15, 1.65, 0], { parent: d });
        this.add(rbox(2.7, 0.5, 0.8, 0.08), this.tone, [0, 3.3, 0], { parent: d });
        this.head = this.add(rbox(1.7, 0.4, 0.7, 0.06), "steel", [0, 2.5, 0], { parent: d });
        this.add(rbox(1.9, 0.5, 1.0, 0.06), "stone", [0, 0.25, 0], { parent: d });
        this.blueprint = this.add(rbox(1.3, 0.02, 0.7, 0.01), "blue", [0, 3.57, 0], { parent: d, outline: false });
        this.desks = [];
        this.input = new THREE.Vector3(0, 1.15, 0.9);
      },
      tubes: () => {
        this.add(rbox(0.9, 1.3, 0.8, 0.08), "red", [-2.3, 0.65, 0], { parent: d });
        this.add(rbox(1.1, 1.9, 0.9, 0.08), "night", [2.3, 0.95, 0], { parent: d });
        this.serverLamps = [0, 1, 2].map((i) => this.lamp([2.3, 0.5 + i * 0.5, 0.48], d));
        this.tubeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-2.3, 1.3, 0),
          new THREE.Vector3(-1.6, 3, 0),
          new THREE.Vector3(0, 3.6, 0),
          new THREE.Vector3(1.6, 3.1, 0),
          new THREE.Vector3(2.3, 1.9, 0),
        ]);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(this.tubeCurve, 40, 0.24, 12, false), this.engine.mat("glass", { opacity: 0.45 }));
        d.add(tube);
        this.capsule = this.add(geo("capsule", () => new THREE.CapsuleGeometry(0.17, 0.3, 4, 10)), "yellow", [-2.3, 1.3, 0], { parent: d });
        this.capsule.visible = false;
        this.input = new THREE.Vector3(-2.3, 1.7, 0.9);
      },
      console: () => {
        this.add(rbox(2.6, 0.14, 1.1, 0.04), "wood", [0, 1.05, 0], { parent: d });
        for (const x of [-1.15, 1.15]) this.add(rbox(0.12, 1.0, 0.9, 0.03), "wood", [x, 0.5, 0], { parent: d });
        this.add(rbox(1.4, 1.0, 0.9, 0.12), "paper", [0, 1.65, -0.05], { parent: d });
        this.add(rbox(1.2, 0.1, 0.4, 0.03), "night", [0, 1.15, 0.35], { parent: d });
        this.crt = canvasTexture(512, 360, (ctx, w, h) => drawTerminal(ctx, w, h, this.crtLines || ["$ _"]));
        this.engine.track(this.crt);
        const screen = new THREE.Mesh(geo("crt", () => new THREE.PlaneGeometry(1.16, 0.8)), new THREE.MeshBasicMaterial({ map: this.crt.texture, toneMapped: false }));
        screen.position.set(0, 1.66, 0.405);
        d.add(screen);
        this.input = new THREE.Vector3(0, 2.6, 0.9);
      },
      safe: () => {
        this.add(rbox(1.7, 1.7, 1.4, 0.1), "steel", [0, 0.85, 0], { parent: d });
        this.door = new THREE.Group();
        this.door.position.set(-0.75, 0.85, 0.72);
        d.add(this.door);
        this.add(rbox(1.5, 1.5, 0.12, 0.05), "night", [0.75, 0, 0], { parent: this.door });
        this.dial = this.add(cyl(0.22, 0.22, 0.1, 16), "yellow", [0.75, 0.1, 0.1], { parent: this.door, rotation: [Math.PI / 2, 0, 0] });
        this.statusLamp = this.lamp([0.6, 1.85, 0.4], d);
        this.input = new THREE.Vector3(0, 0.9, 0.9);
      },
      stage: () => {
        this.add(cyl(1.1, 1.25, 0.8, 26), this.tone, [0, 0.4, 0], { parent: d });
        this.spots = [-2.2, 2.2].map((x) => {
          this.add(rbox(0.16, 3.6, 0.16, 0.03), "night", [x, 1.8, -0.4], { parent: d });
          const cone = new THREE.Mesh(geo("spot", () => new THREE.ConeGeometry(1.1, 3.4, 18, 1, true)), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0, depthWrite: false }));
          cone.position.set(x * 0.6, 2.0, -0.2);
          cone.rotation.z = x > 0 ? -0.45 : 0.45;
          d.add(cone);
          return cone;
        });
        this.input = new THREE.Vector3(0, 1.4, 0.9);
      },
      shelf: () => {
        this.add(rbox(1.2, 0.9, 0.9, 0.1), this.tone === "wood" ? "orange" : this.tone, [-2.3, 0.45, 0], { parent: d });
        this.add(rbox(0.8, 0.08, 0.2, 0.02), "night", [-2.3, 0.75, 0.42], { parent: d, outline: false });
        this.statusLamp = this.lamp([-1.85, 1.0, 0.3], d);
        this.input = new THREE.Vector3(-2.3, 1.6, 0.9);
      },
      lockers: () => {
        this.add(rbox(2.2, 0.5, 0.7, 0.08), "wood", [0, 0.25, 0], { parent: d });
        this.input = new THREE.Vector3(0, 1.2, 0.9);
      },
      cabinet: () => {
        this.add(rbox(1.4, 0.2, 0.9, 0.04), "steel", [-2.2, 0.7, 0], { parent: d });
        for (const x of [-2.75, -1.65]) this.add(cyl(0.12, 0.12, 0.1, 10), "night", [x, 0.12, 0], { parent: d, rotation: [0, 0, Math.PI / 2] });
        this.add(rbox(0.1, 0.6, 0.1, 0.02), "steel", [-2.85, 1.0, 0], { parent: d });
        this.input = new THREE.Vector3(-2.2, 1.4, 0.9);
      },
      wall: () => {
        this.lift = new THREE.Group();
        this.lift.position.set(0, 0, 0.2);
        d.add(this.lift);
        this.platform = this.add(rbox(1.8, 0.14, 1.0, 0.03), "yellow", [0, 0.5, 0], { parent: this.lift });
        this.add(rbox(2, 0.2, 1.2, 0.04), "night", [0, 0.1, 0], { parent: d });
        this.input = new THREE.Vector3(0, 1.3, 1.1);
      },
      easel: () => {
        this.add(rbox(0.1, 2.6, 0.1, 0.02), "wood", [-0.5, 1.3, 0], { parent: d, rotation: [0, 0, 0.18] });
        this.add(rbox(0.1, 2.6, 0.1, 0.02), "wood", [0.5, 1.3, 0], { parent: d, rotation: [0, 0, -0.18] });
        this.canvasBoard = this.add(rbox(1.6, 1.2, 0.08, 0.02), "paper", [0, 1.75, 0.12], { parent: d });
        this.add(cyl(0.45, 0.45, 0.06, 18), "wood", [1.6, 0.9, 0.2], { parent: d, rotation: [Math.PI / 2.4, 0, 0] });
        ["red", "yellow", "blue", "green"].forEach((tone, i) => this.add(sph(0.07), tone, [1.45 + (i % 2) * 0.25, 1.0 - Math.floor(i / 2) * 0.15, 0.35], { parent: d, outline: false }));
        this.input = new THREE.Vector3(0, 1.8, 1.2);
      },
      rooms: () => {
        this.add(rbox(1.4, 1.6, 0.4, 0.08), "night", [-2.3, 0.8, 0], { parent: d });
        this.lever = new THREE.Group();
        this.lever.position.set(-2.3, 1.0, 0.25);
        d.add(this.lever);
        this.add(rbox(0.1, 0.7, 0.1, 0.02), "steel", [0, 0.35, 0], { parent: this.lever });
        this.add(sph(0.14), "red", [0, 0.72, 0], { parent: this.lever });
        this.lever.rotation.z = 0.6;
        this.input = new THREE.Vector3(-2.3, 2.2, 0.9);
      },
      pylon: () => {
        for (const x of [-0.5, 0.5]) this.add(rbox(0.14, 4.6, 0.14, 0.03), "steel", [x, 2.3, 0], { parent: d, rotation: [0, 0, x > 0 ? 0.06 : -0.06] });
        for (let y = 0.6; y < 4.4; y += 0.9) this.add(rbox(1.1, 0.08, 0.08, 0.02), "steel", [0, y, 0], { parent: d, outline: false });
        this.cloud = new THREE.Group();
        this.cloud.position.set(0, 7.4, -1);
        d.add(this.cloud);
        [
          [0, 0, 0, 0.9],
          [-0.9, -0.2, 0, 0.7],
          [0.9, -0.15, 0, 0.75],
          [0.4, 0.45, 0, 0.6],
        ].forEach(([x, y, z, r]) => this.add(sph(r), "mint", [x, y, z], { parent: this.cloud }));
        this.cableCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 4.6, 0), new THREE.Vector3(0.6, 5.8, -0.4), new THREE.Vector3(0, 6.9, -1)]);
        d.add(new THREE.Mesh(new THREE.TubeGeometry(this.cableCurve, 20, 0.05, 6, false), this.engine.mat("night")));
        this.input = new THREE.Vector3(0, 4.8, 0.9);
      },
    };
    (builders[this.kind] || builders.shelf)();
    this.focus = new THREE.Vector3(0, 1.9, 0);
  }

  /* ----------------------------------------------------- placing work */

  slotWorld(index) {
    const slot = this.slots[Math.min(index, this.slots.length - 1)];
    return this.group.localToWorld(slot.clone());
  }

  // Puts an exhibit in its slot without animation (earlier questions).
  place(exhibit, index) {
    const target = this.slots[Math.min(index, this.slots.length - 1)];
    exhibit.group.position.copy(target);
    exhibit.group.rotation.set(0, 0, 0);
    exhibit.group.scale.setScalar(1);
    this.group.add(exhibit.group);
    this.filled[index] = exhibit;
    this.settle(index, false);
  }

  // State that shows a filled slot: open locker, lit room, desks made...
  settle(index, animate) {
    const ms = animate ? 700 : 0;
    if (this.doors?.[index]) {
      const door = this.doors[index];
      const to = -1.9;
      const from = door.rotation.y;
      this.engine.tween(ms, (_, k) => (door.rotation.y = from + (to - from) * k), { tag: "station" });
    }
    if (this.bulbs?.[index]) this.light(this.bulbs[index], 0xffe066);
    if (this.kind === "wall") {
      const lamp = this.lamps[index];
      if (lamp) this.light(lamp, 0xffe066);
    }
    if (this.kind === "press") this.makeDesk(index, animate);
  }

  makeDesk(index, animate) {
    const desk = new THREE.Group();
    const side = index % 2 ? 1 : -1;
    const row = Math.floor(index / 2);
    desk.position.set(side * (2.2 + (row % 3) * 0.9), 0, 1.2 + Math.floor(row / 3) * 1.0);
    this.add(rbox(0.75, 0.08, 0.5, 0.02), "wood", [0, 0.62, 0], { parent: desk });
    for (const [x, z] of [
      [-0.3, -0.18],
      [0.3, -0.18],
      [-0.3, 0.18],
      [0.3, 0.18],
    ]) {
      this.add(rbox(0.06, 0.6, 0.06, 0.01), "steel", [x, 0.3, z], { parent: desk, outline: false });
    }
    this.device.add(desk);
    this.desks.push(desk);
    if (animate) {
      desk.scale.setScalar(0.01);
      this.engine.tween(500, (_, k) => desk.scale.setScalar(Math.max(0.01, k)), { easing: ease.back, tag: "station" });
    }
  }

  // Moves an object (already in this station) along an arc.
  async carry(object, to, ms = 700, arc = 1.2) {
    const from = object.position.clone();
    const mid = from.clone().lerp(to, 0.5);
    mid.y += arc;
    await this.engine.tween(
      ms,
      (_, k) => {
        const a = from.clone().lerp(mid, k);
        const b = mid.clone().lerp(to, k);
        object.position.copy(a.lerp(b, k));
      },
      { tag: "station" },
    );
  }

  shrink(object, to, ms = 300) {
    const from = object.scale.x;
    return this.engine.tween(ms, (_, k) => object.scale.setScalar(Math.max(0.001, from + (to - from) * k)), { tag: "station" });
  }

  // Stations whose structure is the work itself: the crew installs the
  // result there. Other stations run it through their device.
  get installs() {
    return ["shelf", "lockers", "cabinet", "wall", "easel", "rooms", "safe"].includes(this.kind);
  }

  // The station runs what the crew brought. `crew` are the workers taking
  // part; without them (earlier questions) nothing moves.
  async run(exhibit, index, spec, { crew = [] } = {}) {
    const g = exhibit.group;
    const local = (v) => this.device.localToWorld(v.clone());
    const toLocal = (v) => this.group.worldToLocal(v.clone());
    const at = (v) => toLocal(local(v));
    const slot = this.slots[Math.min(index, this.slots.length - 1)];
    const t = this.engine;
    switch (this.kind) {
      case "machine": {
        await this.carry(g, at(this.input), 600, 0.8);
        await this.carry(g, at(this.input.clone().add(new THREE.Vector3(0, -1.1, 0))), 350, 0);
        await this.shrink(g, 0.05, 250);
        if (this.statusLamp) this.light(this.statusLamp, 0xffd84d);
        await t.tween(1000, (_, k) => {
          this.gears[0].rotation.y = k * Math.PI * 4;
          this.gears[1].rotation.y = -k * Math.PI * 5.5;
        }, { tag: "station" });
        g.position.copy(at(this.output.clone().add(new THREE.Vector3(-0.6, 0.4, 0))));
        await this.shrink(g, 1, 250);
        await this.carry(g, at(this.output), 350, 0);
        if (this.statusLamp) this.light(this.statusLamp, 0x6dff9a);
        break;
      }
      case "track": {
        this.cart.position.x = -3;
        await this.carry(g, at(new THREE.Vector3(-3, 1.1, 0)), 650, 0.8);
        const ride = (x) => {
          this.cart.position.x = x;
          g.position.copy(at(new THREE.Vector3(x, 1.1, 0)));
        };
        for (let i = 0; i < this.stops.length; i += 1) {
          const fromX = i === 0 ? -3 : [-2.4, -0.8, 0.8, 2.4][i - 1];
          const toX = [-2.4, -0.8, 0.8, 2.4][i];
          await t.tween(380, (_, k) => ride(fromX + (toX - fromX) * k), { tag: "station", easing: ease.inOut });
          this.light(this.stops[i], 0x6dff9a);
        }
        await t.wait(200, "station");
        this.engine.tween(600, (_, k) => (this.cart.position.x = 2.4 + (-3 - 2.4) * k), { tag: "station" });
        break;
      }
      case "gate": {
        await this.carry(g, at(this.input), 650, 0.6);
        this.light(this.statusLamp, 0x6dff9a);
        await t.tween(450, (_, k) => (this.barrier.rotation.z = k * 1.35), { tag: "station" });
        const turn = this.id === "decisions" ? (index % 2 ? 1 : -1) * 1.6 : 0;
        if (crew.length) {
          // The crew walks through the gate one by one; decisions split them.
          this.walker.visible = false;
          const gateAt = (x, z) => this.device.localToWorld(new THREE.Vector3(x, 0, z));
          await Promise.all(
            crew.map(async (worker, i) => {
              await t.wait(i * 280, "crew");
              await worker.walkTo(gateAt(0, 1.6));
              const side = this.id === "decisions" ? (i % 2 ? 1 : -1) * 1.8 : (i - (crew.length - 1) / 2) * 0.7;
              await worker.walkTo(gateAt(side, -1.4));
            }),
          );
        } else {
          this.walker.walking = true;
          await t.tween(1300, (_, k) => {
            this.walker.position.z = 2.6 - k * 3.6;
            this.walker.position.x = k > 0.6 ? turn * ((k - 0.6) / 0.4) : 0;
          }, { tag: "station", easing: ease.linear });
          this.walker.walking = false;
        }
        await t.tween(400, (_, k) => (this.barrier.rotation.z = 1.35 * (1 - k)), { tag: "station" });
        this.walker.position.set(0, 0, 2.6);
        break;
      }
      case "carousel": {
        const bucket = this.buckets[0];
        await this.carry(g, at(new THREE.Vector3(0, 1.4, 1.15)), 650, 0.8);
        await this.shrink(g, 0.45, 200);
        const anchor = new THREE.Vector3();
        await t.tween(1400, (_, k) => {
          this.platter.rotation.y = k * Math.PI * 4;
          bucket.getWorldPosition(anchor);
          g.position.copy(this.group.worldToLocal(anchor.add(new THREE.Vector3(0, 0.55, 0))));
        }, { tag: "station", easing: ease.inOut });
        await this.shrink(g, 1, 200);
        break;
      }
      case "press": {
        await this.carry(g, at(this.input), 650, 0.8);
        await t.tween(260, (_, k) => (this.head.position.y = 2.5 - k * 1.05), { tag: "station", easing: ease.in });
        g.scale.set(1.08, 0.86, 1.08);
        await t.tween(380, (_, k) => {
          this.head.position.y = 1.45 + k * 1.05;
          g.scale.set(1.08 - 0.08 * k, 0.86 + 0.14 * k, 1.08 - 0.08 * k);
        }, { tag: "station", easing: ease.out });
        break;
      }
      case "tubes": {
        await this.carry(g, at(this.input), 600, 0.6);
        await this.shrink(g, 0.05, 220);
        this.capsule.visible = true;
        await t.tween(800, (_, k) => this.capsule.position.copy(this.tubeCurve.getPoint(k)), { tag: "station", easing: ease.inOut });
        for (const lamp of this.serverLamps) this.light(lamp, 0x6dff9a);
        await t.wait(250, "station");
        await t.tween(700, (_, k) => this.capsule.position.copy(this.tubeCurve.getPoint(1 - k)), { tag: "station", easing: ease.inOut });
        this.capsule.visible = false;
        await this.shrink(g, 1, 220);
        break;
      }
      case "console": {
        const text = spec?.lines || [];
        this.crtLines = [];
        for (const line of text.slice(0, 5)) {
          for (let i = 1; i <= line.length; i += Math.max(1, Math.ceil(line.length / 14))) {
            this.crtLines = [...this.crtLines.slice(0, -1), line.slice(0, i)];
            if (i === 1) this.crtLines = [...this.crtLines, line.slice(0, 1)];
            this.crt.redraw();
            await t.wait(40, "station");
          }
          this.crtLines[this.crtLines.length - 1] = line;
          this.crt.redraw();
        }
        this.crtLines = [...this.crtLines, "✓ done"];
        this.crt.redraw();
        await this.carry(g, at(this.input), 500, 0.3);
        break;
      }
      case "safe": {
        await t.tween(450, (_, k) => (this.door.rotation.y = -k * 1.8), { tag: "station" });
        await this.carry(g, at(this.input), 600, 0.8);
        await this.shrink(g, 0.3, 200);
        await t.tween(450, (_, k) => (this.door.rotation.y = -1.8 * (1 - k)), { tag: "station" });
        await t.tween(700, (_, k) => (this.dial.rotation.y = k * Math.PI * 3), { tag: "station" });
        this.light(this.statusLamp, 0x6dff9a);
        g.position.copy(slot);
        await this.shrink(g, 1, 300);
        break;
      }
      case "stage": {
        await this.carry(g, at(this.input), 700, 1);
        this.spots.forEach((cone) => t.tween(500, (_, k) => (cone.material.opacity = 0.32 * k), { tag: "station" }));
        await this.confetti(at(new THREE.Vector3(0, 4, 0)));
        break;
      }
      case "wall": {
        const target = slot.clone();
        this.lift.position.x = target.x;
        await this.carry(g, at(new THREE.Vector3(0, 1.2, 0.2).add(new THREE.Vector3(target.x, 0, 0))), 600, 0.6);
        const rise = Math.max(0, target.y - 1.2);
        const start = g.position.clone();
        await t.tween(700, (_, k) => {
          this.platform.position.y = 0.5 + rise * k;
          g.position.set(start.x, start.y + rise * k, start.z);
        }, { tag: "station" });
        await this.carry(g, target, 450, 0);
        this.engine.tween(500, (_, k) => (this.platform.position.y = 0.5 + rise * (1 - k)), { tag: "station" });
        break;
      }
      case "easel": {
        await this.carry(g, at(this.input), 550, 0.6);
        await this.splash(at(this.input));
        break;
      }
      case "rooms": {
        await t.tween(300, (_, k) => (this.lever.rotation.z = 0.6 - 1.2 * k), { tag: "station" });
        break;
      }
      case "pylon": {
        await this.carry(g, at(this.input), 550, 0.4);
        await this.shrink(g, 0.4, 200);
        await t.tween(800, (_, k) => g.position.copy(at(this.cableCurve.getPoint(k))), { tag: "station" });
        this.cloud.children.forEach((puff) => (puff.material = lampOn(0x9dffd4)));
        await t.wait(350, "station");
        this.cloud.children.forEach((puff) => (puff.material = this.engine.mat("mint")));
        await this.shrink(g, 1, 200);
        break;
      }
      case "cabinet":
      case "lockers":
      case "shelf":
      default: {
        await this.carry(g, at(this.input), 550, 0.6);
        if (this.statusLamp) this.light(this.statusLamp, 0x6dff9a);
        await t.tween(260, (_, k) => g.scale.set(1 + 0.15 * Math.sin(k * Math.PI), 1 - 0.12 * Math.sin(k * Math.PI), 1), { tag: "station" });
      }
    }
    if (!this.installs) {
      // The device used it up: it leaves with a little pop.
      await this.shrink(g, 0.001, 260);
      g.visible = false;
      return;
    }
    // The crew installs the result in the station's structure.
    this.onRack?.();
    if (this.kind !== "safe" && this.kind !== "wall") await this.carry(g, slot, 650, 1.1);
    g.rotation.set(0, 0, 0);
    g.scale.setScalar(1);
    this.filled[index] = exhibit;
    this.settle(index, true);
    if (crew.length) {
      const below = this.group.localToWorld(new THREE.Vector3(slot.x, 0, RACK_Z + 1.3));
      await Promise.all(
        crew.slice(0, 3).map(async (worker, i) => {
          await worker.walkTo(below.clone().add(new THREE.Vector3((i - 1) * 0.7, 0, 0.2 + (i % 2) * 0.3)), { face: Math.PI });
          await worker.work(900, "hammer");
        }),
      );
    }
    if (this.kind === "rooms") {
      const room = this.roomCells?.[index];
      if (room) await t.tween(500, (_, k) => room.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.12), { tag: "station" });
      this.engine.tween(300, (_, k) => (this.lever.rotation.z = -0.6 + 1.2 * k), { tag: "station" });
    }
  }

  async splash(at) {
    const tones = ["red", "yellow", "blue", "green", "pink"];
    const drops = tones.map((tone, i) => {
      const m = this.add(sph(0.09), tone, [at.x, at.y, at.z], { outline: false });
      m.userData.v = new THREE.Vector3(Math.cos(i * 1.3) * 1.6, 1 + (i % 3) * 0.6, Math.sin(i * 1.3) * 0.8);
      return m;
    });
    const origin = at.clone();
    await this.engine.tween(700, (t) => {
      drops.forEach((m) => {
        const v = m.userData.v;
        m.position.set(origin.x + v.x * t, origin.y + v.y * t - 3 * t * t, origin.z + v.z * t);
      });
    }, { tag: "station", easing: ease.linear });
    drops.forEach((m) => this.group.remove(m));
  }

  async confetti(at) {
    const tones = ["pink", "yellow", "cyan", "green", "purple", "orange"];
    const bits = Array.from({ length: 22 }, (_, i) => {
      const m = this.add(rbox(0.14, 0.14, 0.03, 0.01), tones[i % tones.length], [at.x, at.y, at.z], { outline: false });
      m.userData.v = new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 2.5, (Math.random() - 0.3) * 2);
      return m;
    });
    const origin = at.clone();
    await this.engine.tween(1600, (t) => {
      bits.forEach((m) => {
        const v = m.userData.v;
        m.position.set(origin.x + v.x * t, origin.y + v.y * t - 4 * t * t, origin.z + v.z * t);
        m.rotation.x += 0.2;
        m.rotation.y += 0.15;
      });
    }, { tag: "station", easing: ease.linear });
    bits.forEach((m) => this.group.remove(m));
  }
}

function drawTerminal(ctx, w, h, lines) {
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(125,255,154,0.08)";
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
  fitText(ctx, lines.slice(-6), { x: w * 0.06, y: h * 0.08, w: w * 0.88, h: h * 0.84, font: MONO, max: 34, min: 14, color: "#7dff9a", align: "left", wrapLines: false, lineGap: 1.4 });
}
