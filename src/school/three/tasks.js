import * as THREE from "three";
import { makeKit, V, group } from "./kit.js";
import { buildSite, landscape, HALL_Z, SHED_X, ENTRY_Z, CUTAWAY, PAVER_DEPTH } from "./site.js";
import { batchCampus } from "./batch.js";
import { Builder, grows, fleet } from "./builders.js";
import { assist, circuits } from "./support.js";
import { teamFor, supportFor } from "../teams.js";
import { clamp, smooth, resetPiece, rollOut, schedule, contact, sample, phase, pavingPass, hoistHeight } from "./motion.js";
import { hoist, stockStand } from "./rigging.js";
import { boxSolid, measure, restSolids } from "./clearance.js";
import { placed } from "./collide.js";
import { WorkZone } from "./traffic.js";
import { lastThrough, planTrips, traveller, viewOf } from "./arrivals.js";
import { supplyYard } from "./yard.js";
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

const pathJobs = [141, 142, 143];

export class Site {
  constructor(world) {
    const e = (this.engine = world.engine);
    this.root = new THREE.Group();
    world.scene.add(this.root);
    this.root.visible = false;
    this.language = world.language;
    this.kit = makeKit(e);
    this.models = buildSite(this.root, this.kit, world.language);
    this.batch = batchCampus(this.root, this.models, e);
    this.built = new Set();
    this.batch(this.built);
    this.cranes = [];
    this.landscape = landscape(this.root, this.kit, this.cranes);
    // Snap each section of courtyard paving to a full tile row beside
    // the new path. The last section continues out to the street.
    const { yard } = this.landscape;
    const halfDepth = yard.geometry.parameters.depth / 2;
    const boundary = (id) => {
      const slab = this.models[id];
      const end = slab.center.z + slab.size.z / 2 - yard.position.z;
      return Math.round(end / PAVER_DEPTH) * PAVER_DEPTH;
    };
    this.pavingEdges = [-halfDepth - PAVER_DEPTH, ...pathJobs.slice(0, -1).map(boundary), halfDepth + PAVER_DEPTH];
    this.pavedTo = { value: this.pavingEdges[0] };
    this.students = group(this.root, 0, 0, 0);
    this.obstacles = this.landscape.obstacles;
    this.supply = supplyYard(this.root, this.kit);
    this.root.updateMatrixWorld(true);
    // The cranes and the supply yard, as things to steer around.
    this.scenery = [...this.cranes, this.supply.root].map((root) => {
      const solids = placed(measure(root), root.matrixWorld);
      return { root, solids, box: solids.reduce((box, solid) => box.union(solid.box), new THREE.Box3()) };
    });
    this.pool = new Map();
    this.hooks = [];
    this.effects = group(this.root, 0, 0, 0);
    this.flakes = Array.from({ length: 36 }, (_, i) =>
      this.kit.box(
        this.effects,
        ["red", "yellow", "cyan", "pink", "white"][i % 5],
        0,
        0,
        0,
        0.11,
        0.17,
        0.04,
        0,
        false,
      ),
    );
    this.dots = Array.from({ length: 6 }, () => this.kit.ball(this.effects, "paper", 0, 0, 0, 0.18, 0.18, 0.18, false));
    this.packet = this.kit.ball(this.effects, this.kit.glow(0xffab28), 0, 0, 0, 0.17);
    this.waves = Array.from({ length: 3 }, () =>
      this.kit.hoop(this.effects, this.kit.glow(0x66fff3), 0, 0, 0, 0.72, 0.027),
    );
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
    this.supply.update(this.built.size / Math.max(1, jobs.length));
    this.cutaway = false;
    this.updateGrounds();
    // The cranes stay up while there is building left to do. They are
    // gone by opening day, when only the ribbon remains.
    const ribbon = Math.max(...jobs.map((j) => j.index));
    for (const crane of this.cranes) crane.visible = upTo < ribbon - 1;
  }

  updateGrounds() {
    // Landscaping follows the flag. Equipment goes in after the lamps.
    this.landscape.grounds.visible = this.built.has(140);
    const sections = pathJobs.filter((id) => this.built.has(id)).length;
    this.pavedTo.value = this.pavingEdges[sections];
    this.landscape.play.visible = this.built.has(148) && !this.cutaway;
    this.students.visible = !this.cutaway;
  }

  // Looking inside the hall lifts its street face away to show the classrooms.
  setCutaway(on) {
    if (this.cutaway === on) return;
    this.cutaway = on;
    this.updateGrounds();
    // The lobby piers and braces would mask the boards in the middle
    // classrooms. Leave them visible during the frame chapter.
    const lifted = (id) => CUTAWAY.has(id) || (this.built.has(39) && [21, 30, 37].includes(id));
    const shown = on ? new Set([...this.built].filter((id) => !lifted(id))) : this.built;
    this.batch(shown, this.task?.model);
    const active = this.task && lifted(this.task.id) ? this.task.model : null;
    if (active && on) {
      this.hiddenActive = active.visible;
      active.visible = false;
    } else if (active && this.hiddenActive !== undefined) active.visible = this.hiddenActive;
    if (!on) this.hiddenActive = undefined;
  }

  // Everything standing on the lot, part by part.
  standing() {
    const blocks = this.scenery.filter((item) => item.root.visible);
    for (const box of this.obstacles) blocks.push({ box, solids: [boxSolid(box)] });
    for (const id of this.built)
      for (const piece of this.models[id].children) blocks.push({ box: piece.bounds, solids: restSolids(piece) });
    return blocks;
  }

  // One robot per slot. The slot's letter is its motion; the team names
  // the robot that fills it (by default the robot of the same letter).
  crew(bases, team) {
    const hired = [];
    [...bases].forEach((base, i) => {
      const role = team?.[i] ?? base;
      const key = role + hired.filter((p) => p.role === role).length;
      if (!this.pool.has(key)) this.pool.set(key, new Builder(this.root, this.kit, role, this.pool.size));
      const bot = this.pool.get(key);
      bot.base = base;
      bot.heading = 0;
      bot.floor = () => 0;
      bot.wall = () => null;
      hired.push(bot);
    });
    return hired;
  }
}

// Use the learner's values and sequence when they fit on the crew's
// display. Longer submissions remain on the review board.
export function readoutFor(job, answer, language = "en") {
  const written = directionFor(job).readout;
  if (!written) return [];
  const fallback = Array.isArray(written) ? written : written[language];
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
  return cues.length && cues.length <= 6 && cues.every((text) => text.length > 0 && text.length <= 28)
    ? cues
    : fallback;
}

// A load as it waits, before its floor is rolled out.
function stock(piece) {
  const load = piece.clone(true);
  rollOut(load, 0);
  return load;
}

// The exact outline of a load where it waits.
function standingLoad({ piece, proxy }) {
  proxy.updateWorldMatrix(true, false);
  const solids = placed(piece.solids, proxy.matrixWorld);
  return { box: solids.reduce((box, solid) => box.union(solid.box), new THREE.Box3()), solids };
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
    this.bots = site.crew(this.script.crew, teamFor(this.id));
    const support = supportFor(this.id);
    this.helpers = site.crew(
      [...support].map((role) => fleet[role].bases[0]),
      support,
    );
    this.crew = [...this.bots, ...this.helpers];
    // Only real processes grow a piece in place, under the right tool.
    // Everything else is a rigid part carried in by its robot.
    for (const track of this.schedule.tracks) {
      const bot = this.bots[track.carrier];
      track.rigid = !(grows[bot.role] ?? []).includes(track.move);
    }
    this.engine = site.engine;
    this.center = this.model.center.clone();
    const size = this.model.size;
    this.size = clamp(Math.max(size.x, size.y) / 8) * 0.53 + 0.69;
    if (this.id === 6) this.size = 0.79;
    this.zone = new WorkZone(this);
    for (const bot of this.bots) {
      bot.floor = (x, z, top) => (bot.spec.drives ? this.zone.groundFor(x, z, top) : this.zone.floorAt(x, z, top));
      bot.wall = (x, y, z) => this.zone.wallAt(x, y, z);
    }
    // The model is hidden during the briefing. Hold the first loads in
    // precisely the poses the real pieces take on the first build frame.
    let hook = 0;
    for (const track of this.schedule.tracks) {
      if (!track.pickup || track.bundled) continue;
      if (track.pickup.rack) {
        this.rack ??= stockStand(this);
        track.proxy = stock(track.piece);
        track.proxy.position.copy(track.pickup.position).add(this.model.position).sub(this.rack.position);
        this.rack.add(track.proxy);
      } else if (track.pickup.waiting) {
        track.proxy = stock(track.piece);
        track.proxy.visible = false;
        site.root.add(track.proxy);
      } else {
        if (!track.pickup.rise) {
          // No crane reaches under a ceiling. This part is standing ready
          // on the floor of the room before the crew gets there.
          track.staged = true;
          track.proxy = stock(track.piece);
          track.proxy.position.copy(track.pickup.position).add(this.model.position);
          track.proxy.quaternion.copy(track.pickup.quaternion);
          site.root.add(track.proxy);
          continue;
        }
        track.hook = site.hooks[hook] ??= hoist(site);
        track.hook.update(track, 0);
        hook++;
      }
    }
    if (support.includes("V")) this.circuits = circuits(this);
    this.rackHome = this.rack?.position.clone();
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
      if (this.bots.some((b) => b.base === "H")) focus.y += 0.56;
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
    if (this.id === 149) pitch = 0.29;
    if (mode === "action" && this.id === 16) {
      angle = 0.36;
      focus.x -= w < h ? 0.98 : 0.58;
    }
    if (this.id === 55 && !board) {
      // The stair climbs the hall's west end, seen from the courtyard.
      angle = 0.45; pitch = 0.33; if (w < h) focus.add(V(-0.4, 0, 0.8));
    }
    if (mode === "action" && this.id === 1) angle = -0.15;
    if (mode === "action" && this.id === 7) focus.y -= 0.24;
    if (mode === "action" && [4, 7, 16, 19, 20, 21, 22, 23, 28, 29, 30, 31, 32].includes(this.id)) focus.y += 0.54;
    if (board) {
      angle = 0.04;
      focus.z += this.model.size.z * 0.4;
      focus.y += 0.18;
    }
    // Helo works to the left of the railing here, past the edge of a phone.
    if (mode === "action" && this.id === 66 && w < h) focus.x -= 0.2;
    if (mode === "complete") angle -= 0.11;
    let width = this.width,
      height = this.height;
    if (room) {
      // Centre, width and height of each finished wing, measured from its
      // built parts plus a little ground; the last one is the whole campus.
      const [x, y, span, tall, z] = {
        tutorial: [SHED_X, 3.6, 12, 9.5, 0],
        1: [0, 4, 30, 10, HALL_Z],
        2: [0, 4, 30, 10, HALL_Z],
        3: [0, 4.9, 31, 12, HALL_Z],
        4: [19, 5.5, 19, 12.5, 0],
        5: [0, 7.65, w < h ? 31 : 57, 21.6, -3],
      }[this.job.chapter];
      focus.set(x, y, z);
      width = span;
      height = tall;
      if (this.id === 149) angle = -0.06;
      // Look down into the courtyard so the hall reads set back behind it;
      // the whole campus on opening day from higher still.
      pitch = { 5: 0.39, 1: 0.19, 2: 0.12, 3: 0.19 }[this.job.chapter] ?? 0.145;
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
    if (this.id === 7 && mode === "action") span *= 1.08;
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
      const top = (w < 720 ? 132 : w < 930 ? 154 : 100) / h;
      const bottom = Math.min(0.62, ((this.engine.inset || 0) + 14) / h);
      const free = Math.max(0.24, 1 - top - bottom);
      span = Math.max(width / (aspect * 0.94), height / (free * 0.95));
      band = (top - bottom) / 2;
    } else if (mode === "action" && aspect < 0.82 && inset) {
      // On phones the answer sheet only consumes vertical space. Keep
      // the full width available to the machinery and bring it closer.
      span = Math.max(span, height / (vertical * (1 - inset)));
      band = 0.045;
    } else span /= 1 - inset;
    const distance = span / (2 * Math.tan((this.engine.camera.fov * Math.PI) / 360));
    const shift = mode === "arrive" ? -0.136 : board ? -0.044 : mode === "complete" ? -0.044 : -0.031;
    const elevation = span * (room ? band : shift + band - inset / 2);
    // On tall screens the dialogue and report can push a low camera
    // below the painted ground. Keep its line of sight over the verge.
    const minRise = distance * 0.16 - focus.y - Math.min(elevation, 0);
    if (minRise > 0) pitch = Math.max(pitch, Math.asin(Math.min(1, minRise / distance)));
    const normal = V(Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), Math.cos(angle) * Math.cos(pitch));
    const right = V(Math.cos(angle), 0, -Math.sin(angle));
    const up = V().crossVectors(normal, right);
    if (board) focus.addScaledVector(right, -span * aspect * (1 - usable) * 0.49);
    focus.addScaledVector(up, elevation);
    if (mode === "arrive") return this.keepCrewIn(focus, normal, up, distance);
    return { position: focus.clone().addScaledVector(normal, distance), target: focus };
  }

  // Whoever gives the briefing has to be in the picture. Where a hovering
  // robot would be cut off, look up a little and step back a little.
  keepCrewIn(focus, normal, up, distance) {
    const reach = Math.tan((this.engine.camera.fov * Math.PI) / 360);
    const limit = 1 - (2 * 70) / this.engine.height;
    for (let pass = 0; pass < 6; pass++) {
      let over = 0;
      for (const spot of this.parked ?? []) {
        const from = spot.clone().addScaledVector(up, 0.6 * this.size).sub(focus);
        over = Math.max(over, from.dot(up) / ((distance - from.dot(normal)) * reach) - limit);
      }
      if (over < 0.004) break;
      focus.addScaledVector(up, over * distance * reach * 0.62);
      distance *= 1 + over * 0.4;
    }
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

  // The shot the learner will be looking at, unless the page has its own.
  framing(mode) {
    return this.site.framing?.(this, mode) ?? this.shot(mode);
  }

  // Work out everyone's way in or out from where they are to stand.
  route(leaving, from) {
    const { camera, width, height } = this.engine;
    const aspect = width / height || camera.aspect;
    const views = [viewOf(this.framing(leaving ? "complete" : "arrive"), camera.fov, aspect)];
    // Nobody may pop up in the picture the camera is leaving either.
    if (from) views.push(viewOf(from, camera.fov, aspect));
    const crew = this.crew.map((bot, i) => {
      if (bot.role === "T") {
        const load = new THREE.Box3().setFromObject(this.rack).union(new THREE.Box3().setFromObject(bot.root));
        return traveller(bot, this.rackHome, 1, { kind: "cart", load });
      }
      const spot = bot.root.position;
      const track = this.schedule.lanes[i]?.[0];
      const holding = !leaving && track?.pickup?.waiting && track.carrier === i && !track.staged;
      const { box: load, solids: cargo } = holding ? standingLoad(track) : { box: null };
      const floor = this.zone.floorAt(spot.x, spot.z, spot.y);
      const middle = load?.getCenter(V());
      const over = load ? this.zone.floorAt(middle.x, middle.z, load.min.y + 0.1) : 0;
      const stands = Boolean(load) && load.min.y - over < 0.08;
      return traveller(bot, spot, bot.root.scale.x, { load, cargo, floor, over, stands });
    });
    if (this.rack && this.id === 9) {
      crew.push(traveller(null, this.rackHome, 1, { kind: "hung", load: new THREE.Box3().setFromObject(this.rack) }));
    }
    const plan = (shots) => planTrips(crew, { views: shots, leaving, blocks: this.site.standing() });
    let { trips, far, missed } = plan(views);
    if (missed >= 1 && from) ({ trips, far } = plan(views.slice(0, 1)));
    this.trips = trips;
    this.leaving = leaving;
    if (leaving) return far;
    this.bots.forEach((bot, i) => {
      if (trips.get(bot)?.who.standing) this.schedule.lanes[i][0].staged = true;
    });
    // Parts are set down one after another as the crew comes in, each as
    // soon as nobody has to come through there any more.
    for (const track of this.schedule.tracks)
      if (track.staged) track.ready = Math.min(0.86, Math.max(0.12 + 0.07 * (track.i % 7), lastThrough(trips, standingLoad(track))));
    return far;
  }

  // Take a robot from its spot to where it is on the way in or out.
  travel(bot, p) {
    const trip = this.trips?.get(bot);
    if (!trip || !this.transit) {
      if (bot) bot.look = bot.walk = bot.heading = 0;
      return null;
    }
    return trip.carry(p, bot ?? {}, this.leaving ? this.transit : 1 - this.transit);
  }

  // `from` is the view the camera is flying in from.
  enter(from, delay = 0) {
    this.engine.cancel("trip");
    this.trips = null;
    this.transit = 0;
    this.tick(0);
    const far = this.route(false, from);
    this.transit = 1;
    this.tick(0);
    this.arrived = this.engine.tween(
      clamp((700 + far * 95) / 2600) * 2600,
      (t) => {
        this.transit = 1 - t;
      },
      { tag: "trip", delay },
    );
    return this.arrived;
  }

  leave() {
    this.engine.cancel("trip");
    const start = this.transit;
    const far = start ? 10 : this.route(true);
    return this.engine.tween(
      clamp((560 + far * 72) / 2200) * 2200,
      (t) => {
        this.transit = start + (1 - start) * t;
      },
      { tag: "trip" },
    );
  }

  showComplete() {
    this.state = "complete";
    this.publishNotices(1);
    this.circuits?.update(Infinity);
    for (const track of this.schedule.tracks) {
      if (track.proxy) track.proxy.visible = false;
      if (track.hook) track.hook.root.visible = false;
    }
    this.model.visible = true;
    this.site.ghost.visible = false;
    this.site.effects.visible = false;
    this.model.children.forEach(resetPiece);
    this.site.built.add(this.id);
    this.site.updateGrounds();
    this.site.upTo = Math.max(this.site.upTo, this.job.index);
  }

  // Two calls to the same service post independent notices to one board.
  publishNotices(time) {
    if (this.id !== 146) return;
    this.model.getObjectByName("art").visible = time >= 0.71;
    this.model.getObjectByName("chess").visible = time >= 0.88;
  }

  // `limit` caps the running time, for a build seen in passing.
  async perform(onCue, answer, limit = Infinity) {
    this.engine.finish("fumble");
    this.engine.finish("trip");
    this.state = "building";
    for (const bot of this.crew) bot.heading = bot.look = bot.walk = 0;
    this.progress = 0;
    this.publishNotices(0);
    // Never render a rest pose between the work outline and the first sample.
    for (const track of this.schedule.tracks) {
      if (track.proxy) track.proxy.visible = false;
      sample(track, 0);
    }
    this.model.visible = true;
    this.site.ghost.visible = false;
    this.site.effects.visible = true;
    const pathSection = pathJobs.indexOf(this.id);
    const cues = readoutFor(this.job, answer, this.site.language === "es" ? "es" : "en");
    const count = this.id === 1 ? Number(answer) || this.model.children.length : 0;
    let last;
    await this.engine.tween(
      this.engine.reducedMotion ? 0 : Math.min(limit, this.schedule.duration),
      (t) => {
        if (this.site.task !== this) return;
        this.progress = t;
        const k = clamp((t - 0.1) / 0.76);
        if (pathSection !== -1) {
          const edges = this.site.pavingEdges;
          this.site.pavedTo.value = THREE.MathUtils.lerp(edges[pathSection], edges[pathSection + 1], k);
        }
        for (const track of this.schedule.tracks) {
          sample(track, k);
          track.hook?.update(track, k);
        }
        let cue = cues[Math.min(cues.length - 1, Math.floor(k * cues.length))];
        if (this.id === 1) cue = this.schedule.tracks.filter((track) => k >= track.end).length + " / " + count;
        if (this.id === 4 && k > 0.88) cue = "3";
        if (this.id === 9 && k > 0.88) cue = "Puff!";
        if (this.id === 146) {
          const es = this.site.language === "es";
          this.publishNotices(t);
          cue = t < 0.56 ? "Firestore · addDoc()" : t < 0.8
            ? (es ? 'crearAviso("Arte")' : 'addNotice("Art")')
            : (es ? 'crearAviso("Ajedrez")' : 'addNotice("Chess")');
        }
        if (cue && cue !== last) onCue?.(cue);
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
    // Turn once per build, not once per grip. A retracted tool or a
    // handoff shouldn't make the pilot glance back at the learner.
    this.crew.forEach((bot, i) => {
      bot.workTurn = (i % 2 ? -1 : 1) * pulse;
    });
    const active = this.state === "waiting" ? Math.min(0.39, this.previewStrength * 0.21) : 0;
    if (this.rack) {
      this.rack.visible = this.transit < 1 && (this.state !== "complete" || this.transit > 0 || this.progress === 1);
      this.rack.position.copy(this.rackHome);
      this.travel(this.helpers.find((bot) => bot.role === "T") ?? null, this.rack.position);
    }
    for (const track of this.schedule.tracks) {
      if (!track.staged || this.state !== "waiting") continue;
      const x = clamp((1 - this.transit - (track.ready ?? 0)) / 0.14);
      track.proxy.visible = x > 0;
      track.proxy.scale.setScalar(Math.max(0.01, 1 - (1 - x) ** 3));
    }
    this.bots.forEach((bot, i) => {
      const side = i % 2 ? 1 : -1;
      const ground = bot.base === "P";
      const rest = center.clone();
      const spacing = Math.max(size * 1.36, Math.min(model.size.x * 0.46 + 0.43, 2.77));
      rest.x += side * (spacing + (bot.spec.drives ? 0 : (this.jam || 0) * 0.25 - active * 0.33));
      if (this.bots.length === 3 && i === 2) rest.x = center.x;
      if (this.id === 125) rest.x = center.x - 2.58;
      rest.z += model.size.z * 0.5 + size * (0.96 + (i > 1 ? 0.87 : 0));
      rest.y = ground ? 0.58 * size : Math.max(size * 0.83, center.y + (i > 1 ? 1.49 : -0.2) * size + active);
      if (this.bots.length === 1 && !ground) rest.y += 0.3;
      if (this.id >= 39 && this.id <= 54) rest.z = Math.max(rest.z, 1.15 + HALL_Z);
      if (this.id >= 90 && this.id <= 97) rest.z = 1.72 + HALL_Z;
      if (this.id === 135) rest.z = 0.7 + HALL_Z;
      this.zone.park(rest, bot, i);
      const first = this.schedule.lanes[i][0];
      if (bot.spec.flies && first.pickup?.waiting && first.carrier === i) {
        const grip = first.pickup.sockets[this.socket(first, bot, i)].clone().applyQuaternion(first.pickup.quaternion);
        const top = grip.add(first.pickup.position).y + model.position.y;
        rest.y = Math.max(rest.y, top + size * (bot.role === "H" ? 1.12 : 0.76));
      }
      (this.parked ??= [])[i] = rest.clone();
      if (!running) {
        const aims = this.state === "waiting" && this.previewStrength > i && !this.jam;
        this.standby(bot, i, rest, time, aims);
      } else if (this.id === 1) this.pave(bot, i, rest, time, k, pulse);
      else this.operate(bot, i, rest, time, k, pulse);
    });
    this.helpers.forEach((bot, index) => assist(this, bot, index, k, pulse, time));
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
      flake.visible = this.job.isLast && t > 0.8;
      if (!flake.visible) return;
      const a = i * 2.399,
        q = clamp((t - 0.8) / 0.2);
      flake.position.copy(center).add(V(q * 4.9 * Math.sin(a), q * (6 + (i % 5) - 10 * q), 1 + Math.cos(a) * q * 1.4));
      flake.rotation.set(a + t * 12, a, q * 13);
      flake.scale.setScalar(1 - q * q);
    });
    this.site.dots.forEach((dot, i) => {
      const q = clamp((t - 0.8 - i * 0.016) / 0.12);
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

  // Separate the carrier's supporting grip from the installer's working
  // edge. Both sample the same object, including during a hinged swing.
  socket(track, bot, i) {
    const role = bot.role;
    if (this.id === 3) return i ? "near" : "far";
    if (role === "B") return "B";
    // Under a ceiling a flyer works from the open side of the room.
    if (bot.spec.flies) return this.id >= 39 && this.id <= 54 ? "face" : "H";
    if (track.relay) return i ? "right" : "left";
    return "face";
  }

  standby(bot, i, rest, time, aims) {
    const track = this.schedule.lanes[i][0];
    const cargo = track.proxy;
    const ground = bot.base === "P";
    const side = i % 2 ? 1 : -1;
    const shift = rest.clone().negate();
    const trip = this.travel(bot, rest);
    shift.add(rest);
    const holding = track.pickup?.waiting && track.carrier === i && this.state === "waiting";
    // Take hold of a part that is standing ready once the wheels stop.
    const reach = track.staged ? smooth(1 - (trip?.away ?? 0) / 0.2) : 1;
    bot.work = null;
    bot.stock = this.state === "complete" ? 0 : this.schedule.lanes[i].length;
    const target = this.center.clone();
    const selected = this.choice?.length || this.previewStrength;
    target.x += this.model.size.x * 0.38 * Math.sin(selected * 2.4 + i);
    target.z += this.model.size.z * 0.5;
    if (bot.base === "H") target.y += this.model.size.y * 0.22;
    if (holding) {
      const { pickup } = track;
      cargo.position.copy(pickup.position).add(this.model.position);
      if (!track.staged) {
        cargo.visible = this.transit < 1;
        cargo.position.add(shift);
        if (trip) cargo.position.y += trip.lift;
      }
      cargo.quaternion.copy(pickup.quaternion);
      target
        .copy(pickup.sockets[this.socket(track, bot, i)])
        .applyQuaternion(cargo.quaternion)
        .add(cargo.position);
      bot.work = { mode: "carry", grip: reach, load: track.piece.extent, slope: cargo.rotation.z };
      if ((!this.transit || reach > 0) && this.id >= 7) bot.work.via = this.zone.detour(rest, target);
    } else if (aims) this.zone.reach(rest, target);
    if (this.id === 1)
      bot.work = { mode: i ? "supply" : "pave", remaining: this.state === "complete" ? 0 : 1, flow: false, lift: 1 };
    if (this.transit >= 1) {
      bot.root.visible = false;
      return;
    }
    bot.aim(
      rest,
      target,
      this.size,
      (ground ? 0 : -side * 0.23) * (1 - Math.min(1, Math.abs(bot.look))) + bot.look,
      holding ? reach : aims && !this.transit ? 0.66 : 0,
      time,
      this.jam,
    );
  }

  // The trailing supply truck meters mix into the hopper. Both vehicles
  // brake before the row change and reverse together, keeping the discharge
  // over the hopper for the entire pass.
  pave(bot, i, rest, time, k, pulse) {
    const { size, model, progress: t } = this;
    const pass = pavingPass(k);
    const drum = model.position.x + pass.x;
    const z = model.position.z + pass.z;
    const follow = V(drum - 0.97 * size, 0.585 * size, z + 1.11 * size);
    if (i) {
      // The boom covers the final stretch where a cone blocks the truck.
      follow.x = Math.min(SHED_X + 3.69, follow.x + 1.83 * size);
      follow.z += 1.34 * size;
    }
    const approach = t < 0.1 ? t / 0.1 : clamp((1 - t) / 0.14);
    bot.heading = (-pass.turn * Math.PI) / 2;
    if (approach < 1) {
      // Roll diagonally into position with the roller clear of the ground.
      const angle = Math.atan2(rest.z - follow.z, follow.x - rest.x);
      bot.heading =
        (angle - Math.round(angle / Math.PI) * Math.PI) * smooth(approach / 0.16) * smooth((1 - approach) / 0.16);
    }
    rest.lerp(follow, smooth((approach - 0.16) / 0.68));
    const target = i
      ? this.bots[0].root.position.clone().add(V(-0.2, 0.77, -0.08).multiplyScalar(size))
      : V(drum, 0.26, z);
    bot.work = {
      mode: i ? "supply" : "pave",
      remaining: pass.remaining,
      flow: pass.flow && approach === 1,
      lift: Math.max(pass.lift, smooth((1 - approach) / 0.16)),
    };
    bot.aim(rest, target, size, 0, pulse, time);
  }

  operate(bot, i, rest, time, k, pulse) {
    const { size, id, center, model } = this;
    const lane = this.schedule.lanes[i];
    const side = i % 2 ? 1 : -1;
    const cursor = lane.findIndex((track) => k <= track.end);
    const index = cursor < 0 ? lane.length - 1 : cursor;
    const item = lane[index];
    const local = phase(item, k);
    const receiver = item.relay && item.carrier !== i;
    const carrying = !!item.pickup && !receiver;
    const key = item.pickup ? this.socket(item, bot, i) : bot.base;
    const target = contact(item, key);
    const loaded = item.pickup?.waiting;
    const ready = loaded && carrying ? 1 : smooth((local - (receiver ? 0.16 : 0)) / (receiver ? 0.27 : 0.19));
    const clear = item.pickup?.door ? 0.94 : carrying && item.relay ? 0.76 : 0.89;
    const reach = ready * (1 - smooth((local - clear) / (1 - clear)));
    const grip = smooth((ready - 0.7) / 0.3) * (1 - smooth((local - clear + 0.05) / 0.08));
    // Aim at the transfer height, never chase the incoming hoist.
    if (item.pickup?.rise) target.y -= hoistHeight(item.pickup, k);
    const follow = target.clone();
    if (index) {
      const previous = lane[index - 1];
      follow.lerp(
        contact(previous, previous.pickup ? this.socket(previous, bot, i) : bot.base),
        1 - smooth(local / 0.44),
      );
    }
    // Let the arm absorb the short pickup and seating strokes. Drive
    // the heavier base and deck in one eased move per new workstation.
    if (bot.spec.drives && item.pickup && lane.length > 1) {
      const station = ({ piece }) => piece.rest.clone().add(piece.offset).add(model.position);
      const current = station(item);
      const prev = index ? station(lane[index - 1]) : current;
      follow.copy(prev).lerp(current, smooth(local / 0.73));
    }
    if (this.schedule.tracks.length === 1 && this.bots.length > 1 && !item.relay) {
      target.x += side * item.piece.extent.x * 0.32;
    }
    if (bot.spec.flies) {
      follow.y += size * (1.04 + (bot.role === "H" ? 0.24 : 0) + 0.24 * (1 - grip));
      follow.z += size * 0.18;
    } else {
      follow.x += side * size * 0.93;
      follow.z += size * 0.94;
      follow.y += size * 0.37;
    }
    if (id >= 39 && id <= 54) {
      follow.z = Math.max(1.3 + HALL_Z, follow.z);
      follow.y = Math.min(center.y + 1.09, follow.y);
    }
    if (id === 135) {
      follow.z = 0.94 + HALL_Z;
      follow.x -= 1.22;
      follow.y = center.y + 0.62 + 0.31 * Math.sin(k * 8);
    }
    if (id === 7 || id === 16) follow.y = Math.min(follow.y, 3.9);
    if (id >= 90 && id <= 97) {
      follow.z = Math.max(2.2 + HALL_Z, follow.z);
      follow.y = Math.min(center.y + 1.52, follow.y);
    }
    if (id === 149) {
      if (i === 0) target.set(0, 1.62, ENTRY_Z);
      else {
        const progress = (i - 1) * 3 + k * 2;
        const from = Math.floor(progress);
        target
          .copy(contact(lane[2 + from], bot.base))
          .lerp(contact(lane[2 + Math.min(8, from + 1)], bot.base), smooth(progress - from));
      }
      follow.set(side * (i < 2 ? 1.46 : 3.16), i === 0 ? 2 : 4.4 + (i % 2) * 1.3, ENTRY_Z + 1.41);
    }

    const range = this.width * 0.35;
    follow.x = THREE.MathUtils.clamp(follow.x, center.x - range, center.x + range);
    follow.y = THREE.MathUtils.clamp(
      follow.y,
      Math.max(size * 0.68, center.y - this.height * 0.31),
      center.y + this.height * 0.48,
    );
    this.zone.steer(follow, bot, i, k);
    rest.lerp(follow, pulse);
    // Keep a taut cable above a suspended load, even during the briefing
    // and the handoff. The carrier can descend once the line is reeled in.
    if (carrying && bot.spec.flies) {
      rest.y = Math.max(rest.y, target.y + size * (bot.role === "H" ? 1.12 : 0.76) * reach);
    }
    const finish =
      item.pickup &&
      !item.pickup.door &&
      local > 0.72 &&
      local < 0.89 &&
      (receiver || !item.relay) &&
      ["W", "M", "B"].includes(bot.role);
    const mode = bot.role === "S" ? "check" : !item.rigid ? "grow" : finish ? "fasten" : receiver ? "brace" : "carry";
    bot.work = {
      fix: item.pickup ? contact(item, id === 3 ? key : "seam") : null,
      tool: smooth((local - 0.52) / 0.19) * (1 - smooth((local - 0.89) / 0.11)),
      slope: item.piece.rotation.z,
      mode,
      grip,
      load: carrying ? item.piece.extent : null,
      // Reach the installed rails, climbing one rung behind the fitter.
      ladder: id === 16 && i === 1 && index >= 2 && pulse > 0.95 ? model.position : null,
      column: [19, 20, 28, 30, 32].includes(id) && index > 0 && pulse > 0.95
        ? model.position.clone().add(V(id === 30 ? item.piece.rest.x || 1.65 : 0))
        : null,
    };
    if (id >= 7 && id !== 149) bot.work.via = this.zone.detour(rest, target);
    bot.stock = lane.length - index - Number(local > 0.22);
    let power = item.pickup ? reach * (loaded && carrying ? 1 : pulse) : pulse;
    // Travel between consecutive contacts on a clear arc, with the jaws
    // open. Do not whip the arm all the way back into the cab each time.
    const previous = lane[index - 1];
    const next = lane[index + 1];
    if (item.pickup && next?.pickup && local > clear) {
      const retreat = smooth((local - clear) / (1 - clear));
      const nextKey = this.socket(next, bot, i);
      const to = next.pickup.sockets[nextKey]
        .clone()
        .applyQuaternion(next.pickup.quaternion)
        .add(next.pickup.position)
        .add(model.position);
      target.lerp(to, 0.45 * retreat);
      target[bot.spec.flies ? "y" : "z"] += retreat * 0.38 * size;
      power = pulse;
    } else if (item.pickup && previous?.pickup && ready < 1) {
      const prev = contact(previous, this.socket(previous, bot, i));
      target.lerp(prev, 0.55 * (1 - ready));
      target[bot.spec.flies ? "y" : "z"] += (1 - ready) * 0.38 * size;
      power = pulse;
    } else if (!item.rigid && id !== 149) {
      if (previous) target.lerp(contact(previous, bot.base), 1 - smooth(local / 0.2));
      power *= smooth(local / 0.11) * smooth((1 - local) / 0.1);
    }
    bot.aim(rest, target, size, bot.base === "P" ? 0 : -side * 0.23, power, time);
  }

  dispose() {
    this.publishNotices(1);
    this.circuits?.dispose();
    this.rack?.removeFromParent();
    for (const track of this.schedule.tracks) {
      track.proxy?.removeFromParent();
      if (track.hook) track.hook.root.visible = false;
    }
    this.engine.finish("fumble");
    this.site.task = null;
    this.engine.cancel?.("trip");
    this.engine.cancel?.("rewind");
    this.engine.finish("construction");
    this.model.children.forEach(resetPiece);
    this.model.visible = this.site.built.has(this.id);
    this.crew.forEach((bot) => {
      bot.root.visible = false;
      bot.line = bot.mood = null;
    });
    this.site.effects.visible = false;
    this.site.ghost.visible = false;
  }
}
const bellCurve = (t) => Math.sin(t * Math.PI);
