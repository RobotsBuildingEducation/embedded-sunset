import { Vector3 } from "three";
import { SchoolWorld } from "./scene.js";
import { buildPlan } from "../plan.js";

// The landing page's backdrop: a time-lapse of the crew building the school,
// from the empty lot to opening day. It runs the lessons' real builds on the
// real campus, with no board, sound or learner progress.
// One job from each stretch of the course, in order, so the school grows.
const SCENES = [1, 7, 17, 19, 40, 58, 61, 100, 106, 109, 112, 136, 139, 149];

// How much wider than a lesson's build shot, and the least height of view
// (in metres) so even a floor tile shows the school around it.
const PULL = 1.6;
const MIN_SPAN = 11;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class Showcase {
  // `frame()` returns the rectangle the sign-in card covers, in the host's
  // pixels, or null when the card is not beside the scene (phones).
  constructor(host, { steps, stepsEn, language, dark, narrow, frame, onFade }) {
    this.plan = buildPlan(steps, stepsEn);
    this.world = new SchoolWorld(host, { plan: this.plan, steps, language, dark, narrow });
    this.engine = this.world.engine;
    this.frame = frame;
    this.onFade = onFade;
    this.run = 0;
    this.scenes = SCENES.filter((index) => this.plan.jobs[index]);
    // Keep the build beside the card when the window changes size.
    this.engine.onResize = () => {
      if (!this.world.task) return;
      this.engine.cancel("push");
      this.aim(this.world.task, 0);
    };
  }

  // The lesson's build shot, pulled back to show the campus around the job
  // and slid sideways so the work sits in the space beside the card.
  shot(task) {
    const e = this.engine;
    const base = task.shot("action");
    const back = base.position.clone().sub(base.target);
    // Portrait shots are already wide enough to show the campus.
    const narrow = this.world.narrow;
    const fit = base.position.distanceTo(base.target) * (narrow ? 1 : PULL);
    const least = (narrow ? MIN_SPAN * 0.6 : MIN_SPAN) / (2 * Math.tan((e.camera.fov * Math.PI) / 360));
    back.setLength(Math.max(fit, least));
    const target = base.target.clone();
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
      task?.showComplete();
      if (task) this.aim(task, 0);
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
        await this.aim(task, 0);
        this.onFade?.(true);
        // The crew arrives at the dashed outline, then builds.
        await this.engine.wait(1500);
        if (!alive()) return;
        await Promise.all([w.perform(job, undefined, null), this.closer(task, 5200)]);
        if (!alive()) return;
        if (index === last) {
          await w.parade(job.room, 12);
          await this.engine.wait(2600);
        } else {
          await this.engine.wait(1300);
          task.leave();
          await this.engine.wait(700);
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
