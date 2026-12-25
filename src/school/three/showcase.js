import { Vector3 } from "three";
import { SchoolWorld } from "./scene.js";
import { buildPlan } from "../plan.js";

// The landing page's backdrop: a time-lapse of the crew building the school,
// from the empty lot to opening day. It runs the lessons' real builds on the
// real campus, with no board, sound or learner progress.
// One job from each stretch of the course, in order, so the school grows.
const SCENES = [1, 7, 9, 10, 16, 17, 19, 40, 58, 61, 92, 100, 106, 109, 112, 136, 139, 149];

// How much wider than a lesson's build shot, and the least height of view
// (in metres) so even a floor tile shows the school around it.
const PULL = 1.6;
const MIN_SPAN = 11;

// Width of the crew plus breathing room in each opening portrait,
// measured in multiples of the builder rig's scale.
const PORTRAIT_WIDTH = new Map([
  [1, 3.32],
  [7, 5.55],
  [40, 2.58],
  [106, 4.02],
  [112, 3.48],
]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class Showcase {
  // `frame()` returns the rectangle the sign-in card covers, in the host's
  // pixels, or null when the card is not beside the scene (phones).
  constructor(host, { steps, stepsEn, language, dark, narrow, frame, onFade, painted }) {
    this.plan = buildPlan(steps, stepsEn);
    this.world = new SchoolWorld(host, { plan: this.plan, language, dark, narrow, painted, exteriorOnly: true });
    this.engine = this.world.engine;
    this.paint = this.world.paint;
    // The crew comes and goes past the edges of this wider picture.
    if (this.world.site) this.world.site.framing = (task) => this.shot(task);
    this.frame = frame;
    this.onFade = onFade;
    this.run = 0;
    this.scenes = SCENES.filter((index) => this.plan.jobs[index]);
    // Keep the build beside the card when the window changes size.
    this.engine.onResize = () => {
      if (!this.world.task) return;
      this.engine.cancel("push");
      if (this.portrait) this.portraitShot(this.world.task);
      else this.aim(this.world.task, 0);
    };
  }

  // The lesson's build shot, pulled back to show the campus around the job
  // and slid sideways so the work sits in the space beside the card.
  shot(task) {
    const e = this.engine;
    if (task.id === 149 && task.state === "complete") {
      // Pull back from the ribbon to show the clock, classrooms and
      // schoolyard together in the portion not covered by the card.
      const edge = this.frame?.();
      const aspect = Math.max(0.3, (e.width - (edge ? edge.x + edge.w : 0)) / e.height);
      const inset = Math.min(0.5, (e.inset || 0) / e.height);
      const span = Math.max(26 / (1 - inset), 30 / aspect);
      const back = new Vector3(-0.095, 0.42, 1).setLength(span / (2 * Math.tan((e.camera.fov * Math.PI) / 360)));
      const center = new Vector3(0, 7.4, -3.3);
      const right = new Vector3(0, 1, 0).cross(back).normalize();
      center.addScaledVector(back.clone().cross(right).normalize(), -span * inset / 2);
      return this.frameShot(center, back);
    }
    const base = task.shot("action");
    const back = base.position.clone().sub(base.target);
    const narrow = this.world.narrow;
    let fit = back.length() * (narrow ? 1 : PULL);
    // Keep the ground work readable while leaving room for the skyline.
    if (this.paint && task.id === 1) {
      back.y = Math.hypot(back.x, back.z) * 0.39;
      base.target.y += 1.35;
    }
    if (this.paint && task.id === 40) {
      // Look over the flowers and keep Inky in frame on phones.
      back.y = Math.hypot(back.x, back.z) * 0.23;
    }
    if (this.paint && narrow && (task.id === 40 || task.id === 149)) {
      // The crew is several metres closer than the wall and the ribbon.
      fit *= 1.22;
    }
    const least = (narrow ? MIN_SPAN * 0.6 : MIN_SPAN) / (2 * Math.tan((e.camera.fov * Math.PI) / 360));
    back.setLength(Math.max(fit, least));
    return this.frameShot(base.target, back);
  }

  frameShot(center, back) {
    const e = this.engine;
    const target = center.clone();
    const rect = this.frame?.();
    if (rect && e.width > 0) {
      const span = 2 * back.length() * Math.tan((e.camera.fov * Math.PI) / 360);
      const across = (span * e.width) / Math.max(1, e.height);
      const free = (rect.x + rect.w + e.width) / 2 - e.width / 2;
      const right = new Vector3(0, 1, 0).cross(back).normalize();
      target.addScaledVector(right, (-free / e.width) * across);
    }
    return { position: target.clone().add(back), target };
  }

  aim(task, ms) {
    const { position, target } = this.shot(task);
    return this.engine.fly(position, target, ms);
  }

  // Start close enough to read the lead builder's expression. The same
  // rig stays in the shot as the camera backs out to reveal its job.
  portraitShot(task) {
    const e = this.engine;
    const subject = task.bots[0];
    const center = subject.root.position.clone();
    const paver = (subject.base ?? subject.role) === "P";
    const paired = !paver && task.bots.length === 2;
    if (paired) center.lerp(task.bots[1].root.position, 0.5);
    if (paver) {
      center.x += 0.3 * task.size;
      center.y += (this.world.narrow ? 0.38 : 0.18) * task.size;
    }
    const rect = this.frame?.();
    const freeAspect = Math.max(1, e.width - (rect ? rect.x + rect.w : 0)) / Math.max(1, e.height);
    const width = PORTRAIT_WIDTH.get(task.job.index);
    const span = task.size * Math.max(paired ? 3.75 : 3.24, width / freeAspect);
    const distance = span / (2 * Math.tan((e.camera.fov * Math.PI) / 360));
    // Narrow columns move the camera across the near flower bed at z=9.
    // Lift it over the flowers while keeping the crew's size on screen.
    const lift = Math.max(0, Math.min(1, (distance + center.z - 8.25) / 1.1));
    const angle = paver ? (this.world.narrow ? 0.2 : 0.33) : 0.09;
    const pitch = (paver ? 0.04 : 0.085) + lift * Math.max(0, (3.35 - center.y) / 9);
    const back = new Vector3(angle, pitch, 1).setLength(distance);
    const { position, target } = this.frameShot(center, back);
    e.fly(position, target, 0);
  }

  // A slow push towards the work while the crew builds it.
  closer(task, ms) {
    const { position, target } = this.shot(task);
    return this.engine.fly(position.clone().lerp(target, 0.07), target, ms, { tag: "push" });
  }

  async start() {
    const run = ++this.run;
    const alive = () => this.run === run;
    const w = this.world;
    const last = this.scenes.at(-1);
    if (this.engine.reducedMotion) {
      // One still frame of the finished school.
      w.progress(last, true);
      const task = w.prepareTask(this.plan.jobs[last]);
      if (task) {
        this.engine.finish("trip");
        task.showComplete();
        task.transit = 1;
        task.tick(0);
        this.aim(task, 0);
        if (task.id === 149) await w.parade(task.job.room);
      }
      this.onFade?.(true);
      return;
    }
    while (alive()) {
      for (const index of this.scenes) {
        if (!alive()) return;
        const began = performance.now();
        const job = this.plan.jobs[index];
        w.progress(index, false);
        const task = w.prepareTask(job);
        if (!task) continue;
        this.portrait = this.paint && PORTRAIT_WIDTH.has(index);
        if (this.portrait) {
          this.engine.finish("trip");
          task.tick(this.engine.time / 1000);
          this.portraitShot(task);
          if (index === 1) {
            // Paver looks up at the swinging bird, then settles back
            // onto the wheels before the paving run begins.
            const { cab } = task.bots[0];
            this.engine.tween(
              2250,
              (t) => {
                const tilt = Math.sin(Math.PI * t) ** 2;
                cab.rotation.set(-0.086 * tilt, 0.15 * tilt, 0.048 * tilt);
              },
              { delay: 680, tag: "glance" },
            );
          }
          this.onFade?.(true);
          await this.engine.wait(2050);
          if (!alive()) return;
          this.portrait = false;
          const { position, target } = this.shot(task);
          await this.engine.fly(position, target, 2200, {
            tag: "push",
            easing: (t) => (Math.pow(4, 0.5 - 0.5 * Math.cos(Math.PI * t)) - 1) / 3,
          });
        } else {
          await this.aim(task, 0);
          this.onFade?.(true);
          // Nobody starts work before the whole crew is there.
          await Promise.all([this.engine.wait(1500), task.arrived]);
        }
        if (!alive()) return;
        await Promise.all([w.perform(job, undefined, null), this.closer(task, 5200)]);
        if (!alive()) return;
        if (index === last) {
          await Promise.all([task.leave(), this.aim(task, 1550)]);
          if (!alive()) return;
          await w.parade(job.room);
          await this.engine.wait(2600);
        } else {
          await this.engine.wait(1300);
          await Promise.race([task.leave(), this.engine.wait(1250)]);
        }
        if (!alive()) return;
        this.onFade?.(false);
        // Never spin if a build finished instantly.
        await sleep(Math.max(450, 4000 - (performance.now() - began)));
      }
    }
  }

  setDark(dark) {
    this.world.setDark(dark);
  }

  pause() {
    this.engine.pause();
  }

  resume() {
    this.engine.resume();
  }

  dispose() {
    this.run += 1;
    this.world.dispose();
  }
}
