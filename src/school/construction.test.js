import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { CHAPTER_ORDER, WINGS_PARTS } from "./campus.js";
import { buildPlan } from "./plan.js";
import { directions, directionFor } from "./jobs.js";
import { fleet } from "./three/builders.js";
import { moves, sample } from "./three/motion.js";
import { Site, Task, modelFor, readoutFor } from "./three/tasks.js";

const steps = CHAPTER_ORDER.flatMap((group) =>
  WINGS_PARTS[group].map((part) => ({ group, isConversationReview: part.milestone })),
);
const jobs = buildPlan(steps).jobs.slice(1);

test("every build has a bilingual brief, a physical address and a distinct crew choreography", () => {
  const recipes = new Set();
  for (const chapter of CHAPTER_ORDER.slice(1)) {
    assert.equal(directions[chapter].length, WINGS_PARTS[chapter].length);
  }
  for (const job of jobs) {
    const script = directionFor(job);
    assert.equal(modelFor(job), job.index);
    assert.ok(script.en && script.es);
    for (const role of script.crew) assert.ok(fleet[role], role);
    for (const action of script.moves) assert.equal(typeof moves[action], "function", action);
    const signature = [script.crew, ...script.moves].join(" ");
    assert.ok(!recipes.has(signature), job.index + " repeats " + signature);
    recipes.add(signature);
  }
});

test("a learner's sequence drives the display, with a legible fallback for long submissions", () => {
  assert.deepEqual(readoutFor({ ...jobs[3], type: "selectOrder" }, ["first", "second"]), ["first", "second"]);
  assert.deepEqual(readoutFor({ ...jobs[124], type: "codeTracing" }, "1, 4, 3, 2"), ["1", "4", "3", "2"]);
  assert.deepEqual(readoutFor({ ...jobs[31], type: "codeTracing" }, "8"), ["1", "2", "4", "8"]);
  assert.deepEqual(readoutFor({ ...jobs[13], type: "bestImplementation" }, "x".repeat(120)), directionFor(jobs[13]).readout);
});

// Use real Three geometry, bounding boxes, rigs and timelines in Node.
// Only canvas lettering, the GPU and the real-time clock are stubbed.
test("all 149 assemblies and pilots move, finish at their model transforms and release on departure", async () => {
  const resources = [];
  const material = new THREE.MeshToonMaterial();
  const engine = {
    mat: () => material,
    inked: (geo, mat) => new THREE.Mesh(geo, mat),
    track: (entry) => {
      resources.push(entry);
      return entry;
    },
    camera: new THREE.PerspectiveCamera(38, 1, 0.1, 400),
    sun: new THREE.DirectionalLight(),
    addTicker() {},
    finish() {},
    cancel() {},
  };
  const ctx = { setTransform() {}, clearRect() {}, fillText() {} };
  const documentBefore = globalThis.document;
  try {
    globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
    const site = new Site({ engine, scene: new THREE.Scene(), language: "en" });
    assert.equal(Object.keys(site.models).length, jobs.length);
    // Chassis envelopes exclude articulated tools, which deliberately
    // touch the surface. Use actual Three geometry for moving assemblies.
    const radii = {
      P: [0.75, 0.56, 0.53],
      H: [1.13, 0.48, 0.46],
      S: [0.65, 0.48, 0.57],
      W: [0.72, 0.56, 0.45],
      I: [0.56, 0.58, 0.51],
    };
    const existing = [...site.obstacles];
    const clips = [];
    for (const job of jobs) {
      const label = "job " + job.index;
      site.progress(jobs, job.index - 1);
      const task = new Task(site, job);
      const { model, schedule } = task;
      const nearby = existing.filter((box) => box.distanceToPoint(task.center) < model.size.length() + 7);
      assert.equal(site.built.size, job.index - 1, label + " keeps the preceding work");
      assert.ok(!site.built.has(job.index), label + " has no copy in a finished batch");
      assert.equal(model.visible, false, label + " starts unbuilt");
      assert.equal(schedule.tracks.length, model.children.length, label);
      assert.ok(
        schedule.lanes.every((l) => l.length > 0),
        label + " uses every pilot",
      );
      const started = (t) => schedule.tracks.filter((track) => track.start <= t).length;
      if (job.index === 6) assert.deepEqual([0.01, 0.37].map(started), [1, 3], "lift one panel, then two");
      if (job.index === 32)
        assert.deepEqual([0.01, 0.26, 0.51, 0.76].map(started), [1, 2, 4, 8], "double the stack on each pass");
      const seen = new Set();
      for (const track of schedule.tracks) {
        assert.ok(!seen.has(track.piece), label + " has one driver per piece");
        seen.add(track.piece);
        sample(track, track.start + (track.end - track.start) * 0.43);
        track.piece.updateMatrix();
        assert.ok(track.piece.matrix.elements.every(Number.isFinite), label);
      }
      // Dialogue and the answer report reserve part of the viewport.
      // Even the lowest classroom camera must clear the painted verge.
      for (const [width, height, inset] of [
        [320, 820, 194],
        [932, 430, 158],
        [1280, 800, 162],
      ]) {
        Object.assign(engine, { width, height, inset });
        for (const mode of ["arrive", "action", "complete", "board"]) {
          const frame = width > 960 ? { rect: { x: 20, w: width * 0.55 } } : null;
          const { position } = task.shot(mode, frame);
          assert.ok(position.y > Math.max(0.4, 0.11 * position.z), label + " clears the verge on " + mode);
        }
      }
      delete engine.inset;
      const paths = task.bots.map(() => []);
      const shots = [
        [1280, 800],
        [390, 844],
      ].map(([width, height]) => {
        Object.assign(engine, { width, height });
        const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 400);
        const { position, target } = task.shot();
        camera.position.copy(position);
        camera.lookAt(target);
        camera.updateMatrixWorld();
        return camera;
      });
      // The app's answer report covers the bottom of a phone; the build is
      // framed in the part of the screen above it.
      if (job.index % 7 === 0) {
        Object.assign(engine, { width: 390, height: 844, inset: 340 });
        const camera = new THREE.PerspectiveCamera(38, 390 / 844, 0.1, 400);
        const { position, target } = task.shot("action");
        camera.position.copy(position);
        camera.lookAt(target);
        camera.updateMatrixWorld();
        const y = ((1 - task.center.clone().project(camera).y) / 2) * 844;
        assert.ok(y > 40 && y < (844 - 340) * 0.75, label + " is framed above the answer report");
        delete engine.inset;
      }
      engine.tween = async (ms, update, { tag }) => {
        const building = tag === "construction";
        if (building)
          assert.ok(
            model.children.some(
              (p) => !p.visible || !p.position.equals(p.rest) || p.scale.lengthSq() < 2.99 || !p.rotation.equals(p.angles),
            ),
            label + " first frame does not flash the completed assembly",
          );
        for (let frame = 0; frame <= 60; frame++) {
          const t = frame / 60;
          update(t, t);
          task.tick((ms * t) / 1000);
          const bodies = [];
          const parts = [];
          if (model.visible)
            for (const piece of model.children) {
              if (!piece.visible) continue;
              const box = new THREE.Box3().setFromObject(piece);
              parts.push(box);
              assert.ok(box.min.y >= Math.min(0, piece.bounds.min.y) - 0.001, label + " stays above grade");
              if (!building) continue;
              // Allow the designed contact at the seam, including bolts.
              const interior = box.clone().expandByScalar(-0.005);
              const joint = piece.bounds.clone().expandByScalar(-0.005);
              assert.ok(
                !nearby.some((other) => other.intersectsBox(interior) && !other.intersectsBox(joint)),
                label + " avoids finished work",
              );
            }
          task.bots.forEach((bot, i) => {
            if (!bot.root.visible) return;
            const position = bot.root.position.clone();
            assert.ok(position.toArray().every(Number.isFinite), label + " finite position");
            const size = new THREE.Vector3(...radii[bot.role]).multiplyScalar(2 * task.size);
            const body = new THREE.Box3().setFromCenterAndSize(position, size);
            assert.ok(!bodies.some((b) => body.intersectsBox(b)), label + " keeps separate lanes");
            assert.ok(!nearby.some((b) => body.intersectsBox(b)), label + " clears the site during " + tag);
            assert.ok(!parts.some((b) => body.intersectsBox(b)), label + " clears moving pieces during " + tag);
            bodies.push(body);
            if (!building) return;
            paths[i].push(position);
            if (t > 0.14 && t < 0.86)
              for (const camera of shots) {
                const v = position.clone().project(camera);
                if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || v.z >= 1) clips.push(job.index);
              }
          });
        }
      };
      await task.enter();
      assert.ok(!model.visible, label + " has no finished part on arrival");
      await task.perform();
      assert.ok(
        paths.every((path) => path.some((point) => point.distanceTo(path[0]) > 0.1)),
        label + " pilots moved",
      );
      assert.equal(task.state, "complete");
      for (const piece of model.children) {
        assert.ok(piece.visible && piece.position.equals(piece.rest) && piece.rotation.equals(piece.angles), label);
        assert.deepEqual(piece.scale.toArray(), [1, 1, 1], label);
      }
      await task.leave();
      assert.ok(
        task.bots.every((b) => !b.root.visible),
        label + " crew leaves under its own power",
      );
      existing.push(...model.children.map((p) => p.bounds));
      task.dispose();
      assert.ok(
        task.bots.every((bot) => !bot.root.visible),
        label + " releases pilots",
      );
    }
    site.progress(jobs, 0);
    assert.equal(site.built.size, 0);
    assert.ok(
      Object.values(site.models).every((m) => !m.visible),
      "returning to the prologue clears the campus",
    );
    assert.ok(site.cranes.length > 0 && site.cranes.every((c) => c.visible), "cranes stand over the empty lot");
    site.progress(jobs, 147);
    assert.ok(site.cranes.every((c) => c.visible), "cranes stay up while parts remain");
    site.progress(jobs, 148);
    assert.ok(site.cranes.every((c) => !c.visible), "cranes are down for the ribbon cutting");
    site.progress(jobs, 5);
    const visit = new Task(site, jobs[5]);
    assert.ok(
      !visit.model.visible && site.models[5].visible && !site.models[7].visible,
      "a revisit keeps the earlier roof half only",
    );
    visit.dispose();
    assert.deepEqual([...new Set(clips)], [], "pilots stay in the shot");
  } finally {
    for (const item of resources) item.dispose();
    if (documentBefore === undefined) delete globalThis.document;
    else globalThis.document = documentBefore;
  }
});
