import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Engine, ease } from "./engine.js";
import { canvasTexture, whenFontsReady } from "./paint.js";
import { Sprout, Student } from "./robots.js";
import { Site, Task, modelFor } from "./tasks.js";
import { IndoorTask } from "./workspace.js";
import { directionFor } from "../jobs.js";
import { Builder } from "./builders.js";
import { planTrips, traveller, viewOf } from "./arrivals.js";
import { boxSolid } from "./clearance.js";
import { lineupFor, sproutAt } from "./lineup.js";
import { boardDrawing } from "./exhibits.js";
import { sample } from "./motion.js";
import { V } from "./kit.js";
import { PaintedSite } from "./painted/paint.js";
import { Survey } from "./survey.js";
import { ENTRY_Z, HALL_Z, SHED_X } from "./site.js";
import { recess, recessSpots } from "./schoolyard.js";

const BOARD_BOTTOM = 0.95;
const TILT = 0.26;
const FOV = 38;
const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 2, r);

// There is one fixed campus. The introduction, the board and the look around
// the school are camera positions on it.
export class SchoolWorld {
  constructor(host, { plan, language = "en", dark = false, narrow = false, painted = true, exteriorOnly = false }) {
    this.exteriorOnly = exteriorOnly;
    this.plan = plan;
    this.language = language;
    this.narrow = narrow;
    const e = (this.engine = new Engine(host, { dark, mobile: narrow }));
    e.camera.fov = FOV;
    e.camera.updateProjectionMatrix();
    e.reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    this.scene = e.scene;
    this.scene.add(e.camera);
    this.site = new Site(this);
    this.site.show(true);
    this.paint = painted ? new PaintedSite(this) : null;
    this.students = [];
    this.cast = new Map();
    this.party = [];
    this.guests = [];
    this.buildBoard();
    this.board.visible = false;
    // A camera-mounted easel must stay in front of even a close-up
    // of a robot. Scale position and board together to keep alignment.
    const foreground = new THREE.Group();
    foreground.scale.setScalar(0.23);
    foreground.add(this.board);
    e.camera.add(foreground);
    this.sprout = new Sprout(e, this.paint);
    this.paint?.actor(this.sprout);
    this.sprout.visible = false;
    this.site.root.add(this.sprout);
    e.addTicker((t) => {
      if (this.sprout.visible) this.sprout.tick(e.reducedMotion ? 0 : t);
      if (this.recessAt !== undefined && !e.reducedMotion)
        recess(this.students, this.site.landscape.basketball, Math.max(0, t - this.recessAt));
    });
    e.addTicker((t) => this.cheerOn(e.reducedMotion ? 0 : t));
    this.survey = new Survey(this);
    whenFontsReady().then(() => (e.dirty = true));
  }

  buildBoard() {
    const e = this.engine;
    this.board = new THREE.Group();

    this.boardSize = { w: 4.6, h: 3.1 };
    this.boardContent = { title: "", text: "", progress: 1 };
    this.boardTexture = canvasTexture(1024, 690, (ctx, w, h) =>
      boardDrawing({ ...this.boardContent, chalk: this.engine.dark })(ctx, w, h),
    );
    this.engine.track(this.boardTexture);
    this.surface = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: this.boardTexture.texture, toneMapped: false }),
    );
    this.boardPanel = new THREE.Group();
    this.boardPanel.position.set(0, BOARD_BOTTOM, 0);
    this.boardPanel.rotation.x = -TILT;
    this.board.add(this.boardPanel);
    this.boardPanel.add(this.surface);
    this.boardFrame = new THREE.Group();
    this.board.add(this.boardFrame);
    this.panelFrame = new THREE.Group();
    this.boardPanel.add(this.panelFrame);
    this.layoutBoard(this.boardSize.w, this.boardSize.h);
  }

  layoutBoard(w, h) {
    this.boardSize = { w, h };
    const e = this.engine;
    this.surface.scale.set(w, h, 1);
    this.surface.position.set(0, h / 2, 0.06);
    for (const group of [this.boardFrame, this.panelFrame]) {
      group.children.slice().forEach((child) => {
        group.remove(child);
        child.traverse((o) => o.geometry?.dispose());
      });
    }
    const t = 0.12;
    this.frameMat = this.paint ? this.paint.coat(e.mat(e.dark ? 0x4564a3 : 0x278184), "PIECE") : e.mat("steel");
    const add = (geometry, x, y, z, tone = this.frameMat, parent = this.panelFrame) => {
      const mesh = e.inked(geometry, typeof tone === "string" ? e.mat(tone) : tone);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    add(rbox(w + t * 2, h + t * 2, 0.1, 0.05), 0, h / 2, 0, this.engine.dark ? "night" : "paper");
    add(rbox(w + t * 2, t, 0.16, 0.03), 0, h + t / 2, 0.04);
    add(rbox(w + t * 2, t, 0.16, 0.03), 0, -t / 2, 0.04);
    add(rbox(t, h + t * 2, 0.16, 0.03), -w / 2 - t / 2, h / 2, 0.04);
    add(rbox(t, h + t * 2, 0.16, 0.03), w / 2 + t / 2, h / 2, 0.04);
    add(rbox(w * 0.6, 0.1, 0.32, 0.03), 0, -0.16, 0.18);
    ["red", "blue", "green"].forEach((tone, i) => {
      const marker = add(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8), -w * 0.2 + i * 0.22, -0.08, 0.26, tone);
      marker.rotation.z = Math.PI / 2;
    });
    // An easel stand behind the leaning board.
    const lean = Math.sin(TILT) * h * 0.55;
    for (const side of [-1, 1]) {
      const post = add(
        rbox(0.12, BOARD_BOTTOM + h * 0.55, 0.12, 0.03),
        side * (w / 2 + 0.12),
        (BOARD_BOTTOM + h * 0.55) / 2,
        -lean * 0.5,
        this.frameMat,
        this.boardFrame,
      );
      post.rotation.x = -TILT * 0.9;
      add(rbox(0.12, 0.12, 1.6, 0.03), side * (w / 2 + 0.12), 0.18, -0.3, this.frameMat, this.boardFrame);
      for (const z of [-0.95, 0.4])
        add(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 10), side * (w / 2 + 0.12), 0.1, z, "night", this.boardFrame);
    }
    // The canvas keeps the board's shape so writing is not stretched.
    const cw = 1024;
    const ch = Math.round(Math.min(2048, Math.max(400, (cw * h) / w)));
    if (this.boardTexture.canvas.height !== ch) {
      this.boardTexture.canvas.height = ch;
      this.boardTexture.texture.dispose();
      const texture = new THREE.CanvasTexture(this.boardTexture.canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      this.boardTexture.texture = texture;
      this.surface.material.map = texture;
      this.surface.material.needsUpdate = true;
    }
    this.boardTexture.redraw();
    this.engine.dirty = true;
  }

  write(content) {
    this.boardContent = { ...this.boardContent, ...content };
    this.boardTexture.redraw();
    this.engine.dirty = true;
  }

  // The timeline is local to the lesson. A saved high-water mark is
  // useful in the archive but must never put tomorrow's windows over
  // today's interior work, even for the first frame of a revisit.
  progress(stepIndex, solved) {
    const cutoff = stepIndex - (solved ? 0 : 1);
    this.looking = null;
    this.site.progress(this.plan.jobs, cutoff);
    if (stepIndex > 0) this.survey.paint(3, { instant: true });
    this.shownUpTo = cutoff;
  }

  // Look around the school, at everything built so far. On a visit to an
  // earlier question that is more than the site is showing, so the job at
  // hand makes way for the finished campus until `endLook`.
  async look(place, upTo, inset) {
    const { site, engine: e } = this;
    if (!this.looking) {
      this.looking = { sun: e.sun.position.clone(), target: e.sun.target.position.clone(), upTo: site.upTo };
      if (upTo > site.upTo) {
        this.looking.outdoors = this.task?.meanwhile && this.task.job;
        this.clearStudents();
        this.clearParty();
        this.task?.dispose();
        this.task = null;
        this.paint?.prepare(null);
        site.progress(this.plan.jobs, upTo);
        this.looking.replaced = true;
      }
    }
    this.untie(true);
    site.setCutaway(place === "classrooms");
    const shot = this.survey.lookShot(place, inset);
    const box = place === "campus" ? null : this.survey.standing(place === "classrooms" ? "hall" : place);
    if (box) {
      // Shadows are drawn around one spot: the building being looked at.
      box.getCenter(e.sun.target.position).y = 0;
      e.sun.position.copy(e.sun.target.position).add(V(-12, 20, 14));
    }
    await this.fly(shot, 1000, 3);
  }

  endLook() {
    if (!this.looking) return;
    const { sun, target, upTo, replaced, outdoors } = this.looking;
    this.looking = null;
    this.engine.sun.position.copy(sun);
    this.engine.sun.target.position.copy(target);
    if (replaced) {
      this.site.progress(this.plan.jobs, upTo);
      if (outdoors) this.outdoors(outdoors);
    } else this.site.setCutaway(false);
    this.untie(false);
  }

  untie(on) {
    for (const bot of this.task?.crew ?? []) bot.untied = on;
  }

  // `finished` keeps the outdoor half of an indoor job on screen; any other
  // visit to the job goes back to its workstation.
  prepareTask(job, finished = false) {
    if (this.task?.job.index !== job.index || (this.task.meanwhile && !finished)) {
      if (this.task?.meanwhile && this.task.job.index === job.index) this.site.built.delete(this.task.id);
      const party = this.clearStudents();
      this.task?.dispose();
      const indoor = !this.exteriorOnly && directionFor(job)?.lesson;
      this.task = indoor ? new IndoorTask(this, job) : modelFor(job) ? new Task(this.site, job) : null;
      this.paint?.prepare(this.task);
      const { camera, look } = this.engine;
      const outside = this.visited && this.site.root.visible;
      // The line-up clears the lane before the next crew comes along it.
      this.task?.enter(outside ? { position: camera.position, target: look } : null, party ? 800 : 0);
      if (party) {
        const sprout = this.sprout.visible ? this.sprout.position.clone().setY(0) : null;
        const views = this.task?.framing ? [this.arrival()] : [];
        this.gather({ guests: this.guests, sprout, leaving: true, ms: 1600, views, crew: false });
      }
      // A line can start a moment before its robot is on site.
      if (this.lines?.length) this.talk(...this.lines);
    }
    return this.task;
  }

  // While the crew was indoors, the same job was being built on the site.
  // Once the lesson is over, go and see its last few seconds.
  meanwhile(job) {
    if (!this.task?.lesson || this.exteriorOnly || !modelFor(job)) return null;
    this.task.dispose();
    return this.outdoors(job);
  }

  outdoors(job) {
    this.site.built.delete(modelFor(job));
    this.task = new Task(this.site, job);
    this.task.meanwhile = true;
    this.site.updateGrounds();
    this.paint?.prepare(this.task);
    return this.task;
  }

  // The robots with the floor nod along with their lines.
  talk(...lines) {
    this.lines = lines;
    for (const bot of this.talkers ?? []) bot.line = null;
    this.talkers = [];
    for (const line of lines) {
      if (!line) continue;
      const bot =
        line.role === "sprout"
          ? this.sprout
          : (this.party.length ? this.party.map((guest) => guest.bot) : (this.task?.crew ?? [])).find(
              (one) => one.role === line.role,
            );
      if (!bot) continue;
      bot.line = line;
      this.talkers.push(bot);
    }
  }

  // Everyone who worked on the part, once each, in the order they stand.
  roles() {
    return [...new Set((this.task?.bots ?? this.task?.crew ?? []).map((bot) => bot.role))];
  }

  smile(on = true) {
    for (const bot of this.task?.crew ?? []) bot.mood = on ? "happy" : null;
  }

  preview(value) {
    this.task?.preview(value);
  }
  fumble() {
    return this.task?.fumble();
  }

  endRecess() {
    this.recessAt = undefined;
    // Leave the ball on the court if a replay interrupts a pass.
    this.site.landscape.basketball.position.y = 0.34;
  }

  async rewind(task) {
    this.endRecess();
    const start = this.students.filter((s) => s.visible).map((s) => [s, s.position.z]);
    await Promise.all([
      this.fly(task.shot("action"), 1100, 1),
      this.engine.tween(
        1050,
        (t, k) => {
          for (const [student, z] of start) {
            student.position.z = z + k * 40;
            student.walking = true;
            student.visible = t < 1;
          }
          for (const track of task.schedule.tracks) sample(track, 1 - k);
        },
        { tag: "rewind" },
      ),
      task.enter(),
    ]);
  }

  async perform(job, answer, onCue) {
    const task = this.prepareTask(job);
    if (!task) return;
    await task.perform(onCue, answer);
    if (this.task !== task) return;
    this.shownUpTo = job.index;
  }

  async siteBoard(job, rect, view, wide) {
    const task = this.prepareTask(job);
    if (!task) return;
    const shot = task.shot("board", wide ? { rect } : null);
    const h = 3.1;
    const units = h / rect.h;
    const w = rect.w * units;
    const distance = (units * view.h) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    if (Math.abs(this.boardSize.w - w) > 0.01 || this.boardSize.h !== h) this.layoutBoard(w, h);
    this.engine.cancel("board");
    const wasVisible = this.board.visible;
    this.board.rotation.x = TILT;
    this.board.visible = true;
    const x = (rect.x + rect.w / 2 - view.w / 2) * units;
    const y = (view.h / 2 - rect.y - rect.h / 2) * units - h / 2 - BOARD_BOTTOM * Math.cos(TILT);
    const z = -distance - BOARD_BOTTOM * Math.sin(TILT) - 0.06;
    this.parkedX = -(view.w * units + w) / 2 - 0.6;
    const destination = V(x, y, z);
    const start = wasVisible ? this.board.position.clone() : V(this.parkedX, y, z);
    this.board.position.copy(start);
    await Promise.all([
      this.fly(shot, wasVisible ? 330 : 820, 0.25),
      this.engine.tween(wasVisible ? 320 : 690, (_, k) => this.board.position.lerpVectors(start, destination, k), {
        tag: "board",
      }),
    ]);
  }

  // `delay` gives the HTML writing on top time to fade off, so the easel
  // leaves blank, the way it arrived.
  hideBoard(delay = 0) {
    if (!this.board.visible) return;
    const e = this.engine;
    e.cancel("board");
    const x = this.board.position.x;
    return e.tween(
      470,
      (t, k) => {
        this.board.position.x = x + (this.parkedX - x) * k;
        if (t === 1) this.board.visible = false;
      },
      { tag: "board", delay },
    );
  }

  fly(shot, ms = 1200, arc = 1) {
    const e = this.engine;
    // Cut at the doorway. The classroom is a close-up set with its own
    // coordinates, so a flight between sets would pass through a wall.
    const indoor = Boolean(shot.indoor);
    if (this.site.root.visible === indoor) {
      this.site.root.visible = !indoor;
      if (this.workspace) this.workspace.root.visible = indoor;
      this.visited = false;
    }
    if (indoor) {
      e.sun.target.position.set(0, 2, 0);
      e.sun.position.set(-8, 15, 12);
      e.scene.fog.near = 100;
      e.scene.fog.far = 200;
    }
    const distance = e.camera.position.distanceTo(shot.position);
    // Pull back to clear the facades only when the focus crosses the
    // site. Moving between shots of one job is a dolly, not a zoom out.
    const travel = e.look.distanceTo(shot.target);
    const start = this.visited;
    this.visited = true;
    return e.fly(shot.position, shot.target, start && distance > 0.005 ? ms : 0, {
      arc: Math.min(arc, distance * 0.42),
      back: Math.max(0, Math.min(10, (travel - 9) * 0.45)),
    });
  }

  // The end of a chapter: the crew that built this wing lines up in front of
  // it with Sprout. The children only come on opening day.
  async celebrate(job) {
    const lineup = lineupFor(job.chapter);
    if (!lineup) return;
    const e = this.engine;
    e.cancel("party");
    e.cancel("sprout");
    const { size, spots, front } = lineup;
    this.party = [...spots].map(([role, spot], i) => {
      if (!this.cast.has(role)) {
        const bot = new Builder(this.site.root, this.site.kit, role, 20 + i);
        this.cast.set(role, bot);
        this.paint?.dress(bot, bot.root);
      }
      const bot = this.cast.get(role);
      bot.work = null;
      bot.stock = 0;
      bot.workTurn = 0;
      bot.mood = "happy";
      return { bot, size, spot };
    });
    this.guests = this.party;
    if (this.paint) this.paint.party = this.party.map((guest) => guest.bot);
    this.survey.leaving = false;
    this.sprout.setMood("happy");
    await this.gather({ guests: this.guests, sprout: front, ms: 1900 });
  }

  // Everyone in the line-up, and Sprout, on their way in or out. They come
  // from outside the picture and keep clear of the buildings and each other,
  // just as they do at work.
  gather({ guests = [], sprout = null, leaving = false, ms, side, views = [], crew: working = true }) {
    const e = this.engine;
    const crew = guests.map(({ bot, spot, size }) => traveller(bot, spot, size));
    if (sprout) crew.push(sproutAt(sprout));
    const now = viewOf({ position: e.camera.position, target: e.look }, e.camera.fov, e.width / e.height || e.camera.aspect);
    const blocks = this.site.standing();
    // Whoever is at work on the next job is in the way as well.
    if (working && this.task?.trips && !this.task.leaving)
      for (const { who } of this.task.trips.values()) blocks.push({ box: who.box, solids: [boxSolid(who.box)] });
    const { trips } = planTrips(crew, { views: [now, ...views], blocks, leaving, side });
    for (const guest of guests) Object.assign(guest, { trip: trips.get(guest.bot), at: 0 });
    const ride = (this.ride = sprout ? trips.get(null) : null);
    if (ride) this.sprout.visible = true;
    return e.tween(
      ms,
      (t) => {
        for (const guest of guests) guest.at = t;
        if (ride && this.ride === ride) this.drive(ride, t);
        if (t < 1 || !leaving) return;
        for (const { bot } of guests) bot.root.visible = false;
        if (this.guests === guests) this.guests = [];
        if (ride && this.ride === ride) this.sprout.visible = false;
        if (this.paint && !this.guests.length) this.paint.party = [];
      },
      { tag: "party", easing: ease.linear },
    );
  }

  // Sprout on its two wheels: they turn with the ground it covers, and
  // against each other when it turns on the spot.
  drive(trip, t) {
    const { sprout } = this;
    const before = sprout.position.clone();
    const yaw = sprout.rotation.y;
    sprout.position.copy(trip.who.spot).add(trip.at(t).offset);
    sprout.rotation.y = trip.facing(t);
    const step = sprout.position.clone().sub(before);
    if (step.length() > 3) return;
    const forward = step.x * Math.sin(sprout.rotation.y) + step.z * Math.cos(sprout.rotation.y);
    for (const wheel of sprout.wheels) wheel.rotation.x += (forward - wheel.position.x * (sprout.rotation.y - yaw)) / 0.22;
  }

  cheerOn(time) {
    for (const { bot, spot, size, trip, at: when = 0 } of this.guests) {
      const at = spot.clone();
      if (trip && when < (trip.leaving ? 2 : 1)) trip.carry(at, bot, when);
      else bot.look = bot.walk = bot.heading = 0;
      // Each one jumps when it is its turn to cheer.
      at.y += 0.42 * size * (bot.talk || 0) * (bot.line ? 1 : 0);
      bot.aim(at, at.clone().add(V(0, 0, -1)), size, bot.look, 0, time);
    }
  }

  // The line-up breaks up when the next job starts, and leaves by the side
  // the camera is not turning to.
  endParty() {
    if (!this.party.length) return false;
    for (const { bot } of this.party) bot.line = null;
    this.party = [];
    this.survey.leaving = true;
    this.engine.cancel("party");
    return true;
  }

  // What the learner sees when they arrive at the current job.
  arrival() {
    const { camera, width, height } = this.engine;
    return viewOf(this.task.framing("arrive"), camera.fov, width / height || camera.aspect);
  }

  // Sprout started the school with the learner, so it is there to open it.
  host(job) {
    if (this.exteriorOnly || job.index !== 149) return false;
    // The right of the gate: Wick works on the left.
    const mark = V(3.95, 0, ENTRY_Z + 0.85);
    if (this.sprout.visible && this.hosting) return true;
    this.hosting = true;
    this.survey.leaving = false;
    this.survey.paint(3, { instant: true });
    this.engine.cancel("sprout");
    this.sprout.setMood("talk");
    this.gather({ sprout: mark, ms: 1900, side: 1, views: [this.arrival()] });
    return true;
  }

  // Sprout leaves the crew to it.
  sendOff() {
    this.gather({ sprout: this.sprout.position.clone().setY(0), leaving: true, ms: 1880, side: -1 });
  }

  // Everyone in the line-up is gone at once, for when nobody sees them go.
  clearParty() {
    this.engine.cancel("party");
    for (const { bot } of this.guests) bot.root.visible = false;
    this.guests = [];
    this.sprout.visible = false;
    if (this.paint) this.paint.party = [];
  }

  clearStudents() {
    this.endRecess();
    const party = this.endParty();
    this.hosting = false;
    this.engine.cancel("parade");
    const leaving = this.students.filter((s) => s.visible).map((s) => [s, s.position.z]);
    if (leaving.length)
      this.engine.tween(
        1180,
        (t, k) => {
          for (const [s, z] of leaving) {
            s.walking = true;
            s.rotation.y = 0;
            s.position.z = z + 42 * k;
            s.visible = t < 1;
          }
        },
        { tag: "parade" },
      );
    return party;
  }

  async parade(roomIndex) {
    const x = roomIndex === 1 ? SHED_X : roomIndex === 5 ? 20 : 0;
    const spots = this.task?.id === 149 ? recessSpots(HALL_Z) : null;
    const count = spots?.length ?? 7;
    this.recessAt = undefined;
    const yard = roomIndex >= 2 && roomIndex <= 4 ? HALL_Z - 0.6 : 0;
    const engine = this.engine;
    for (let i = this.students.length; i < count; i++) {
      const student = new Student(engine, i, this.paint);
      this.paint?.actor(student, i);
      this.students.push(student);
      this.site.students.add(student);
      engine.addTicker((t) => student.visible && student.tick(engine.reducedMotion ? 0 : t));
    }
    const start = spots ? 9 : Math.max(14, engine.camera.position.z);
    const walk = (t) =>
      this.students.slice(0, count).forEach((s, i) => {
        const side = i % 2 ? 1 : -1;
        const k = ease.out(Math.min(1, Math.max(0, (t - i * 0.018) / 0.8)));
        s.visible = true;
        s.walking = k < 1;
        if (spots) {
          const [dx, dz, face, approach = dx] = spots[i];
          const turn = THREE.MathUtils.smoothstep(k, 0.72, 1);
          const z = THREE.MathUtils.lerp(start, dz, k);
          const y = Math.abs(dx) < 2 || z > -2.4 ? 0.086 : 0.02;
          s.position.set(THREE.MathUtils.lerp(approach, dx, turn), y, z);
          s.rotation.y = THREE.MathUtils.lerp(face < 0 ? -Math.PI : Math.PI, face, turn);
        } else {
          s.position.set(x + side * (0.97 + Math.floor(i / 2) * 1.14), 0, yard + 3.22 + (i % 3) * 0.32 + (1 - k) * start);
          s.rotation.y = Math.PI * (1 - THREE.MathUtils.smoothstep(k, 0.84, 1));
        }
        if (k === 1) s.setMood("happy");
      });
    walk(0);
    await engine.tween(spots ? 3100 : 2200, walk, { tag: "parade" });
    if (spots && this.students.every((s) => !s.walking)) this.recessAt = engine.time / 1000;
  }

  setDark(dark) {
    this.engine.dark = dark;
    this.site.show(true);
    this.site.root.visible = !this.workspace?.root.visible;
    this.paint?.setDark(dark);
    this.boardTexture.redraw();
    this.layoutBoard(this.boardSize.w, this.boardSize.h);
  }

  dispose() {
    this.task?.dispose();
    this.engine.sun.shadow.dispose();
    this.engine.dispose();
  }
}
