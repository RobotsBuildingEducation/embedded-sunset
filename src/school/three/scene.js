import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Engine, ease } from "./engine.js";
import { canvasTexture, whenFontsReady } from "./paint.js";
import { Sprout, Student } from "./robots.js";
import { Site, Task, modelFor } from "./tasks.js";
import { IndoorTask } from "./workspace.js";
import { directionFor } from "../jobs.js";
import { boardDrawing } from "./exhibits.js";
import { exhibitFor } from "../plan.js";
import { sample } from "./motion.js";
import { V } from "./kit.js";
import { PaintedSite } from "./painted/paint.js";
import { Survey } from "./survey.js";
import { HALL_Z, SHED_X } from "./site.js";
import { recess, recessSpots } from "./schoolyard.js";

const BOARD_BOTTOM = 0.95;
const TILT = 0.26;
const FOV = 38;
const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 2, r);

// There is one fixed campus. The introduction, board and map are camera
// positions on it. The station index still groups the learner's answers.
export class SchoolWorld {
  constructor(host, { plan, steps, language = "en", dark = false, narrow = false, painted = true, exteriorOnly = false }) {
    this.exteriorOnly = exteriorOnly;
    this.plan = plan;
    this.steps = steps;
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
    this.exhibits = new Map();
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
    this.site.progress(this.plan.jobs, cutoff);
    if (stepIndex > 0) this.survey.paint(3, { instant: true });
    this.shownUpTo = cutoff;
  }

  prepareTask(job) {
    if (this.task?.job.index !== job.index) {
      this.clearStudents();
      this.task?.dispose();
      const indoor = !this.exteriorOnly && directionFor(job)?.lesson;
      this.task = indoor ? new IndoorTask(this, job) : modelFor(job) ? new Task(this.site, job) : null;
      this.paint?.prepare(this.task);
      this.task?.enter();
    }
    return this.task;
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
    this.exhibits.set(job.index, exhibitFor(this.steps[job.index], answer));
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

  clearStudents() {
    this.endRecess();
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
