import * as THREE from "three";
import { makeKit, V, group } from "./kit.js";
import { buildSite, landscape } from "./site.js";
import { batchCampus } from "./batch.js";
import { Builder } from "./builders.js";
import { clamp, smooth, resetPiece, schedule, contact, sample } from "./motion.js";
import { WorkZone } from "./traffic.js";
import { directionFor } from "../jobs.js";
import { WINGS_PARTS } from "../campus.js";

// Model numbers are stable addresses in the construction plan, independent
// of the language, selected station and answer format.
const addresses = new Map(
  ["tutorial", "1", "2", "3", "4", "5"].flatMap((key) => WINGS_PARTS[key]).map((part, i) => [part, i + 1]),
);
export function modelFor(info) {
  const list = WINGS_PARTS[info?.chapter];
  return list && addresses.get(info.isLast ? list.at(-1) : list[info.position]);
}

export class Site {
  constructor(world) {
    const e = (this.engine = world.engine);
    this.root = new THREE.Group();
    world.scene.add(this.root);
    this.root.visible = false;
    this.kit = makeKit(e);
    this.models = buildSite(this.root, this.kit, world.language);
    this.batch = batchCampus(this.root, this.models, e);
    this.built = new Set();
    this.batch(this.built);
    this.cranes = [];
    this.landscape = landscape(this.root, this.kit, this.cranes);
    this.obstacles = this.landscape.obstacles;
    this.pool = new Map();
    this.effects = group(this.root, 0, 0, 0);
    this.flakes = Array.from({ length: 36 }, (_, i) =>
      this.kit.box(this.effects, ["red", "yellow", "cyan", "pink", "white"][i % 5], 0, 0, 0, 0.11, 0.17, 0.04, 0, false),
    );
    this.dots = Array.from({ length: 6 }, () => this.kit.ball(this.effects, "paper", 0, 0, 0, 0.18, 0.18, 0.18, false));
    this.packet = this.kit.ball(this.effects, this.kit.glow(0xffab28), 0, 0, 0, 0.17);
    this.waves = Array.from({ length: 3 }, () => this.kit.hoop(this.effects, this.kit.glow(0x66fff3), 0, 0, 0, 0.72, 0.027));
    this.outline = new THREE.LineDashedMaterial({
      color: 0x167598,
      dashSize: 0.16,
      gapSize: 0.07,
      transparent: true,
      opacity: 0.77,
    });
    this.ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), this.outline);
    this.ghost.visible = this.effects.visible = false;
    this.root.add(this.ghost);
    e.addTicker((time) => {
      if (!this.root.visible) return;
      const distance = e.camera.position.distanceTo(e.look);
      e.scene.fog.near = Math.max(23, distance + 10);
      e.scene.fog.far = e.scene.fog.near + 45;
      this.task?.tick(e.reducedMotion ? 0 : time);
    });
  }

  show(on) {
    const e = this.engine;
    this.root.visible = on;
    e.renderer.shadowMap.enabled = on;
    e.sun.castShadow = on;
    e.sun.shadow.mapSize.setScalar(e.mobile ? 512 : 1024);
    e.sun.shadow.normalBias = 0.028;
    e.sun.shadow.bias = -0.00032;
    const camera = e.sun.shadow.camera;
    Object.assign(camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.5, far: 66 });
    camera.updateProjectionMatrix();
    e.applyTheme(e.dark);
    if (!on) {
      e.sun.position.set(-12, 20, 14);
      e.sun.target.position.set(0, 0, 0);
      e.outlineUniforms.uThickness.value = e.mobile ? 1.7 : 2.1;
      return;
    }
    const sky = e.dark ? 0x18294f : 0xade8fa;
    e.scene.background.set(sky);
    e.scene.fog = new THREE.Fog(sky, 24, 68);
    e.sun.intensity = e.dark ? 1.65 : 2.02;
    e.hemi.intensity = e.dark ? 1.64 : 1.87;
    e.outlineUniforms.uThickness.value = e.mobile ? 0.82 : 1.18;
    this.guideColor = e.dark ? 0x78f7ff : 0x13658c;
    this.outline.color.set(this.guideColor);
  }

  progress(jobs, upTo) {
    this.upTo = upTo;
    this.built = new Set(
      jobs
        .filter((j) => j.index <= upTo)
        .map(modelFor)
        .filter(Boolean),
    );
    this.batch(this.built, this.task?.model);
    // The cranes stay up while there is building left to do. They are
    // gone by opening day, when only the ribbon remains.
    const ribbon = Math.max(...jobs.map((j) => j.index));
    for (const crane of this.cranes) crane.visible = upTo < ribbon - 1;
  }

  crew(roles) {
    const hired = [];
    for (const role of roles) {
      const key = role + hired.filter((p) => p.role === role).length;
      if (!this.pool.has(key)) this.pool.set(key, new Builder(this.root, this.kit, role, this.pool.size));
      hired.push(this.pool.get(key));
    }
    return hired;
  }
}

// Use the learner's values and sequence when they fit on the crew's
// display. Longer submissions remain on the review board and in the map.
export function readoutFor(job, answer) {
  const fallback = directionFor(job).readout;
  if (!answer || job.type === "conversationReview") return fallback;
  const short = (text) => String(text).trim().replace(/\s+/g, " ");
  let cues = [];
  if (job.type === "matchPairs") {
    cues = Object.entries(answer).map(([key, value]) => key + " → " + short(value));
  } else if (job.type === "relevantLine") {
    cues = [answer].flat().map((line) => "L" + line);
  } else if (job.type === "fillCodeBlanks") {
    cues = Object.values(answer).map(short);
  } else if (Array.isArray(answer)) {
    cues = answer.map(short);
  } else if (job.type === "codeTracing" && typeof answer === "string") {
    if (modelFor(job) === 125) return answer.split(",").map(short);
    cues = [...fallback.slice(0, -1), short(answer)];
  } else if (typeof answer === "string" && job.type !== "openResponse") {
    cues = answer
      .split("\n")
      .map(short)
      .filter((line) => line.length > 1);
  }
  return cues.length && cues.length <= 6 && cues.every((text) => text.length > 0 && text.length <= 28) ? cues : fallback;
}

// One cancellable timeline per job, including all pilots, their tools,
// moving assemblies, effects and the code readout.
export class Task {
  constructor(site, job) {
    this.job = job;
    this.site = site;
    this.id = modelFor(job);
    this.model = site.models[this.id];
    this.script = directionFor(job);
    this.schedule = schedule(this.model, this.script, this.id);
    this.bots = site.crew(this.script.crew);
    this.engine = site.engine;
    this.center = this.model.center.clone();
    const size = this.model.size;
    this.size = clamp(Math.max(size.x, size.y) / 8) * 0.53 + 0.69;
    if (this.id === 6) this.size = 0.79;
    this.zone = new WorkZone(this);
    this.transit = 0;
    this.width = Math.max(size.x + 3.5 * this.size, 5.4);
    this.height = Math.max(size.y + 3 * this.size + size.z * 0.31, 4.6);
    const approach = this.zone.lift ? this.zone.cruise - this.center.y : this.zone.clearance - this.center.z;
    this.height = Math.max(this.height, this.zone.lift ? approach * 1.97 : 4.2 + Math.max(0, approach - 1.7) * 0.85);
    this.aim = this.center.clone();
    this.aim.y += this.id === 1 ? 0.63 : 0.32;
    this.aim.z += size.z * 0.21;
    this.progress = 0;
    this.previewStrength = 0;
    this.state = "waiting";
    this.site.task = this;
    this.engine.sun.target.position.copy(this.center);
    this.engine.sun.position.copy(this.center).add(V(-12, 20, 14));
    this.site.batch(site.built, this.model);
    this.model.visible = false;
    const ghost = site.ghost;
    ghost.visible = true;
    ghost.position.copy(this.model.center);
    ghost.scale.copy(size).addScalar(0.045);
    // Scale the dashes with the actual dimensions of each construction.
    const position = ghost.geometry.attributes.position;
    const distances = [];
    for (let i = 0; i < position.count; i += 2) {
      distances.push(
        0,
        V()
          .fromBufferAttribute(position, i)
          .sub(V().fromBufferAttribute(position, i + 1))
          .multiply(ghost.scale)
          .length(),
      );
    }
    const attribute = ghost.geometry.getAttribute("lineDistance");
    if (attribute) {
      attribute.array.set(distances);
      attribute.needsUpdate = true;
    } else ghost.geometry.setAttribute("lineDistance", new THREE.Float32BufferAttribute(distances, 1));
    this.site.effects.visible = false;
    this.tick(0);
  }

  shot(mode = "action", frame) {
    const { width: w, height: h } = this.engine;
    const board = mode === "board" && frame;
    const room = mode === "complete" && this.job.isLast;
    const focus = this.aim.clone();
    let pitch = [1, 18, 24, 25, 26, 27, 33, 34, 35, 36, 58, 129, 130, 131, 132, 141, 142, 143].includes(this.id)
      ? 0.49
      : 0.21;
    let angle = this.id === 2 ? -0.5 : this.id === 3 ? 0.49 : this.id % 2 ? -0.16 : 0.16;
    if (mode === "action") {
      angle += 0.12;
      if (this.id === 2) angle = -0.84;
      if (this.bots.some((b) => b.role === "H")) focus.y += 0.56;
    }
    if (this.id >= 39 && this.id <= 54) {
      pitch = 0.075;
      // In portrait the plotter waits several metres in front of the wall.
      if (w < h) angle *= 0.2;
    }
    if (this.id >= 90 && this.id <= 97) pitch = 0.03;
    if (this.id === 6 && mode === "action") {
      angle = -0.49;
      pitch = 0.28;
      focus.y += 0.66;
    }
    if (this.id === 135 || this.id === 136) pitch = 0.035;
    if (mode === "action" && [4, 7, 16, 19, 20, 21, 22, 23, 28, 29, 30, 31, 32].includes(this.id)) focus.y += 0.54;
    if (board) {
      angle = 0.04;
      focus.z += this.model.size.z * 0.4;
      focus.y += 0.18;
    }
    if (mode === "complete") angle -= 0.11;
    let width = this.width,
      height = this.height;
    if (room) {
      // Centre, width and height of each finished wing, measured from its
      // built parts plus a little ground; the last one is the whole campus.
      const [x, y, span, tall] = {
        tutorial: [-18, 3.6, 12, 9.5],
        1: [0, 4, 30, 10],
        2: [0, 4, 30, 10],
        3: [0, 4.7, 31, 11.5],
        4: [19, 5.5, 19, 12.5],
        5: [3.8, 7.6, 55, 17],
      }[this.job.chapter];
      focus.set(x, y, 0);
      width = span;
      height = tall;
      if (this.id === 149) angle = 0.058;
      pitch = 0.145;
    }
    const aspect = w / h;
    const usable = board ? (w - frame.rect.x - frame.rect.w - 44) / w : 1;
    const vertical = board ? 0.67 : mode === "arrive" ? 0.76 : mode === "complete" ? 0.56 : 0.69;
    let span = Math.max(width / (aspect * usable * 0.91), height / vertical);
    if (board) span = Math.max(6.3, span * 0.91);
    if (mode === "arrive") span *= 1.16;
    if (mode === "complete" && !room) span *= 1.08;
    if (mode === "action" && [2, 6, 21, 57, 60, 61, 68, 70, 72, 90, 92, 124, 135].includes(this.id)) span *= 1.15;
    if (mode === "action" && aspect < 0.82) span *= 1.11;
    if (this.id === 130) span *= 1.18;
    if (this.id === 4) pitch = 0.44;
    if (this.id === 2) focus.y += 0.64;
    if ([5, 9, 17].includes(this.id)) focus.y += 0.66;
    // The app's action bar covers the bottom of the screen; frame the shot
    // in the part above it. The board shot already keeps clear of it.
    const inset = board ? 0 : Math.min(0.5, Math.max(0, (this.engine.inset || 0) / h));
    // A finished wing fills the band between the caption at the top and the
    // answer report at the bottom: as wide as the screen allows, or as tall
    // as that band. Only its height has to clear the report.
    let band = 0;
    if (room) {
      const top = (w < 720 ? 132 : 146) / h;
      const bottom = Math.min(0.62, ((this.engine.inset || 0) + 14) / h);
      const free = Math.max(0.24, 1 - top - bottom);
      span = Math.max(width / (aspect * 0.94), height / (free * 0.95));
      band = (top - bottom) / 2;
    } else span /= 1 - inset;
    const distance = span / (2 * Math.tan((this.engine.camera.fov * Math.PI) / 360));
    const shift = mode === "arrive" ? -0.136 : board ? -0.044 : mode === "complete" ? -0.044 : -0.031;
    const elevation = span * (room ? band : shift - inset / 2);
    // On tall screens the dialogue and report can push a low camera
    // below the painted ground. Keep its line of sight over the verge.
    const minRise = distance * 0.16 - focus.y - Math.min(elevation, 0);
    if (minRise > 0) pitch = Math.max(pitch, Math.asin(Math.min(1, minRise / distance)));
    const normal = V(Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), Math.cos(angle) * Math.cos(pitch));
    const right = V(Math.cos(angle), 0, -Math.sin(angle));
    const up = V().crossVectors(normal, right);
    if (board) focus.addScaledVector(right, -span * aspect * (1 - usable) * 0.49);
    focus.addScaledVector(up, elevation);
    return { position: focus.clone().addScaledVector(normal, distance), target: focus };
  }

  preview(value) {
    const count = value && typeof value === "object" ? Object.keys(value).length : value ? 1 : 0;
    this.previewStrength = Math.min(count, 5);
    this.choice = typeof value === "string" ? value : "";
  }

  fumble() {
    if (this.state !== "waiting") return;
    return this.engine.tween(
      960,
      (t) => {
        if (this.site.task !== this || this.state !== "waiting") return;
        this.jam = t === 1 ? 0 : Math.sin(t * Math.PI);
        this.site.outline.color.set(t < 0.9 ? 0xff463a : this.site.guideColor);
      },
      { tag: "fumble" },
    );
  }

  enter() {
    this.engine.cancel("trip");
    this.transit = 1;
    this.tick(0);
    return this.engine.tween(
      1180,
      (t) => {
        this.transit = 1 - t;
      },
      { tag: "trip" },
    );
  }

  leave() {
    this.engine.cancel("trip");
    const start = this.transit;
    return this.engine.tween(
      1060,
      (t) => {
        this.transit = start + (1 - start) * t;
      },
      { tag: "trip" },
    );
  }

  showComplete() {
    this.state = "complete";
    this.model.visible = true;
    this.site.ghost.visible = false;
    this.site.effects.visible = false;
    this.model.children.forEach(resetPiece);
    this.site.built.add(this.id);
    this.site.upTo = Math.max(this.site.upTo, this.job.index);
  }

  async perform(onCue, answer) {
    this.engine.finish("fumble");
    this.engine.finish("trip");
    this.state = "building";
    this.progress = 0;
    // Never render a rest pose between the work outline and the first sample.
    for (const track of this.schedule.tracks) sample(track, 0);
    this.model.visible = true;
    this.site.ghost.visible = false;
    this.site.effects.visible = true;
    const cues = readoutFor(this.job, answer);
    const count = this.id === 1 ? Number(answer) || this.model.children.length : 0;
    let last;
    await this.engine.tween(
      this.engine.reducedMotion ? 0 : this.schedule.duration,
      (t) => {
        if (this.site.task !== this) return;
        this.progress = t;
        const k = clamp((t - 0.1) / 0.76);
        for (const track of this.schedule.tracks) sample(track, k);
        let cue = cues[Math.min(cues.length - 1, Math.floor(k * cues.length))];
        if (this.id === 1) cue = this.schedule.tracks.filter((track) => k >= track.end).length + " / " + count;
        if (this.id === 4 && k > 0.88) cue = "3";
        if (this.id === 9 && k > 0.88) cue = "Hello!";
        if (cue !== last) onCue?.(cue);
        last = cue;
      },
      { tag: "construction" },
    );
    if (this.site.task !== this) return;
    this.showComplete();
  }

  tick(time) {
    const running = this.state === "building";
    const t = this.progress;
    const k = clamp((t - 0.1) / 0.76);
    const { size, model, center } = this;
    const pulse = running ? smooth(t / 0.1) * smooth((1 - t) / 0.14) : 0;
    const active = this.state === "waiting" ? Math.min(0.39, this.previewStrength * 0.21) : 0;
    this.bots.forEach((bot, i) => {
      const lane = this.schedule.lanes[i];
      const side = i % 2 ? 1 : -1;
      const h = bot.role === "H";
      const ground = bot.role === "P";
      const rest = center.clone();
      const spacing = Math.max(size * 1.36, Math.min(model.size.x * 0.46 + 0.43, 2.77));
      rest.x += side * (spacing + (this.jam || 0) * 0.25 - active * 0.33);
      if (this.bots.length === 3 && i === 2) rest.x = center.x;
      if (this.id === 1) rest.x = center.x - 1.6;
      if (this.id === 125) rest.x = center.x - 2.58;
      rest.z += model.size.z * 0.5 + size * (0.96 + (i > 1 ? 0.87 : 0));
      rest.y = ground ? 0.58 * size : Math.max(size * 0.83, center.y + (i > 1 ? 1.49 : -0.2) * size + active);
      if (this.bots.length === 1 && !ground) rest.y += 0.3;
      if (this.id === 6) rest.y = 5.56 + (i === 2 ? 1.01 : i * -0.71);
      if (this.id >= 39 && this.id <= 54) rest.z = Math.max(rest.z, 1.15);
      if (this.id >= 90 && this.id <= 97) rest.z = 1.72;
      if (this.id === 135) rest.z = 0.7;
      if (this.id === 2 || this.id === 3) rest.z -= 0.57;
      this.zone.park(rest, bot, i);
      if (!running || !lane.length) {
        if (this.transit >= 1) {
          bot.root.visible = false;
          return;
        }
        this.zone.travel(rest, bot, i, this.transit);
        // Allow a dry run over the measured edge without giving away
        // the result. Every selection moves the tool, right or wrong.
        const aims = this.state === "waiting" && this.previewStrength > i && !this.jam;
        const reach = center.clone();
        const selected = this.choice?.length || this.previewStrength;
        reach.x += model.size.x * 0.38 * Math.sin(selected * 2.4 + i);
        reach.z += model.size.z * 0.5;
        if (h) reach.y += model.size.y * 0.22;
        bot.aim(
          rest,
          aims ? this.zone.reach(rest, reach) : reach,
          size,
          ground ? 0 : -side * (0.23 + active),
          aims && !this.transit ? 0.66 : 0,
          time,
          this.jam,
        );
        return;
      }
      let cursor = lane.findIndex((track) => k <= track.end);
      if (cursor < 0) cursor = lane.length - 1;
      const item = lane[cursor];
      let target = contact(item, bot.role);
      const start = cursor ? lane[cursor - 1].end : item.start;
      const local = clamp((k - start) / Math.max(0.01, item.end - start));
      const follow = target.clone();
      if (this.id === 1) {
        // Reverse at each end, shift one row, then run back over the
        // adjacent strip. Use exactly the tile spacing from the model.
        const row = Math.min(5, Math.floor(k * 6)),
          local = k * 6 - row;
        const travel = clamp((local * 8) / 7);
        const laneZ = row + (row < 5 ? smooth(local * 8 - 7) : 0);
        const drum = model.position.x + ((row % 2 ? 1 - travel : travel) - 0.5) * 7.28;
        const z = model.position.z + (laneZ - 2.5) * 0.78;
        follow.set(drum - 1.02 * size, 0.585 * size + 0.26, z);
        target.set(drum, 0.26, z);
        // Roll off the last row before turning back to the service road.
        if (t > 0.86) {
          const off = smooth((t - 0.86) / 0.055);
          follow.z += (rest.z - follow.z) * off;
          follow.y -= 0.26 * smooth((off-.8)/.2);
        }
      } else if (this.id === 149) {
        if (i === 0) target.set(0, 1.62, 1.12);
        else {
          const progress = (i - 1) * 3 + k * 2;
          const from = Math.floor(progress);
          target
            .copy(contact(lane[2 + from], bot.role))
            .lerp(contact(lane[2 + Math.min(8, from + 1)], bot.role), smooth(progress - from));
        }
        follow.set(side * (i < 2 ? 1.46 : 3.16), i === 0 ? 2 : 4.4 + (i % 2) * 1.3, 2.53);
      } else {
        if (this.schedule.tracks.length === 1 && this.bots.length > 1) target.x += side * item.piece.extent.x * 0.38;
        const lead = cursor ? lane[cursor - 1] : null;
        if (lead) {
          const prev = contact(lead, bot.role);
          // Change tools from the last contact at the actual handoff.
          // Overlapping tracks may already be halfway through their run.
          const handoff = lane[cursor - 1].end;
          const span = Math.max(0.01, (item.end - handoff) * 0.48);
          target.lerp(prev, 1 - smooth((k - handoff) / span));
        }
        follow.copy(target);
        if (h) {
          follow.y += size * (1.11 + 0.29 * Math.cos(k * 6));
          follow.z += size * 0.24;
        } else {
          follow.x += side * size * (0.89 + 0.27 * Math.sin(Math.PI * local));
          follow.z += size * 0.97;
          follow.y += size * (0.64 + 0.32 * bellCurve(local));
        }
        // Keep the pilots on the street side of the work. Telescoping
        // tools can reach through a doorway where a rotor can't fit.
        if (this.id >= 39 && this.id <= 54) {
          follow.z = Math.max(1.3, follow.z);
          follow.y = Math.min(center.y + 1.09, follow.y);
        }
        if (this.id === 2 || this.id === 3) follow.x += (this.id === 2 ? -1 : 1) * 0.85;
        if (this.id === 5 || this.id === 6) follow.z += 1;
        if (this.id === 135) {
          follow.z = 0.94;
          follow.x -= 1.22;
          follow.y = center.y + 0.62 + 0.31 * Math.sin(k * 8);
        }
        if (this.id === 7 || this.id === 16) follow.y = Math.min(follow.y, 3.9);
        if (this.id >= 90 && this.id <= 97) {
          follow.z = Math.max(2.2, follow.z);
          follow.y = Math.min(center.y + 1.52, follow.y);
        }
        if (this.bots.length > 1 && this.id !== 37) {
          const rank = i - (this.bots.length - 1) / 2;
          const spread = ground ? 1.88 : h ? 2.28 : 1.66;
          const laneX = center.x + rank * Math.max(size * spread, model.size.x / this.bots.length);
          follow.x = laneX + THREE.MathUtils.clamp((follow.x - laneX) * 0.42, -size * 0.32, size * 0.32);
          if (this.id === 2) follow.x -= 0.55;
        }
        if (this.id === 6) {
          // Three pickup points along the sloping rafters.
          const panel = item.piece;
          target
            .set((1.03 + i) * panel.scale.x, 0.18, 0)
            .applyQuaternion(panel.quaternion)
            .add(panel.position)
            .add(model.position);
          follow.copy(target).add(V(0.36 * (i - 1), 1.5 - i * 0.16, 0.21));
          follow.x += (1 - panel.scale.x) * (i + 0.32);
          follow.y = Math.max(follow.y, 6.88 - i * 0.39);
          if (i > 0) {
            const approach = smooth((k - 0.19) / 0.17);
            follow.lerp(rest, 1 - approach);
            target.lerp(follow, 1 - approach);
          }
        }
        if (ground) follow.y = 0.58 * size;
        // Long lifts and slide-ins can start well outside the final
        // footprint. Reach with the tool, keeping the chassis in the shot.
        const reach = this.width * 0.35;
        follow.x = THREE.MathUtils.clamp(follow.x, center.x - reach, center.x + reach);
        if (!ground) {
          follow.y = THREE.MathUtils.clamp(
            follow.y,
            Math.max(size * 0.61, center.y - this.height * 0.31),
            center.y + this.height * 0.48,
          );
        }
      }
      rest.lerp(follow, this.id === 1 && t > 0.86 ? smooth((1 - t) / 0.085) : pulse);
      this.zone.steer(rest, bot, i, k);
      const yaw = ground ? 0 : -side * (0.23 + pulse * 0.26);
      const ready = this.id === 6 && i > 0 ? smooth((k - 0.19) / 0.17) : 1;
      bot.aim(rest, this.zone.reach(rest, target), size, yaw, pulse * ready, time);
    });
    if (!running) return;
    const packet = this.site.packet;
    packet.visible = this.id >= 117 && this.id <= 119 && t > 0.76;
    if (packet.visible) {
      const progress = smooth((t - 0.76) / 0.24) - 0.5;
      packet.position
        .copy(center)
        .add(V(this.id === 117 ? progress * model.size.x : 0, this.id === 117 ? 0 : -progress * model.size.y, 0.18));
    }
    this.site.flakes.forEach((flake, i) => {
      flake.visible = this.job.isLast && t > 0.53;
      if (!flake.visible) return;
      const a = i * 2.399,
        q = clamp((t - 0.53) / 0.47);
      flake.position.copy(center).add(V(q * 4.9 * Math.sin(a), q * (6 + (i % 5) - 10 * q), 1 + Math.cos(a) * q * 1.4));
      flake.rotation.set(a + t * 12, a, q * 13);
      flake.scale.setScalar(1 - q * q);
    });
    this.site.dots.forEach((dot, i) => {
      const q = clamp((t - 0.61 - i * 0.032) / 0.24);
      dot.visible = this.id === 9 && q > 0 && q < 1;
      dot.position.copy(center).add(V(q * 0.65, 1 + q * 1.9, 0));
      dot.scale.setScalar(0.31 * bellCurve(q));
    });
    this.site.waves.forEach((wave, i) => {
      const q = clamp((t - 0.44 - i * 0.11) / 0.34);
      wave.visible = [111, 112, 128, 135, 137, 147].includes(this.id) && q > 0 && q < 1;
      wave.position.copy(center).add(V(0, model.size.y * 0.42, 0.5));
      wave.scale.setScalar(q * 2.1);
    });
  }

  dispose() {
    this.engine.finish("fumble");
    this.site.task = null;
    this.engine.cancel?.("trip");
    this.engine.cancel?.("rewind");
    this.engine.finish("construction");
    this.model.children.forEach(resetPiece);
    this.model.visible = this.site.built.has(this.id);
    this.bots.forEach((bot) => (bot.root.visible = false));
    this.site.effects.visible = false;
    this.site.ghost.visible = false;
  }
}
const bellCurve = (t) => Math.sin(t * Math.PI);
