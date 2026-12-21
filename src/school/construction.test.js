import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { CHAPTER_ORDER, WINGS_PARTS } from "./campus.js";
import { buildPlan } from "./plan.js";
import { directions, directionFor } from "./jobs.js";
import { HALL_Z, ENTRY_Z } from "./three/site.js";
import { envelopes, fleet, grows } from "./three/builders.js";
import { carrierFor, teamFor } from "./teams.js";
import { moves, sample, contact } from "./three/motion.js";
import { Site, Task, modelFor, readoutFor } from "./three/tasks.js";
import { IndoorTask } from "./three/workspace.js";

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
    for (const base of script.crew) assert.ok(envelopes[base], base);
    // Every slot is filled by a robot whose body can work there.
    const team = teamFor(job.index);
    assert.equal(team?.length, script.crew.length, job.index + " has a robot per slot");
    [...team].forEach((role, i) =>
      assert.ok(fleet[role]?.bases.includes(script.crew[i]), job.index + ": " + role + " on " + script.crew[i]),
    );
    for (const action of script.moves) assert.equal(typeof moves[action], "function", action);
    const signature = [script.crew, ...script.moves].join(" ");
    assert.ok(!recipes.has(signature), job.index + " repeats " + signature);
    recipes.add(signature);
  }
});

function makeRigSite() {
  const engine = {
    mat: () => new THREE.MeshToonMaterial(),
    inked: (geo, mat) => new THREE.Mesh(geo, mat),
    track: (entry) => entry,
    camera: new THREE.PerspectiveCamera(38, 1, 0.1, 400),
    sun: new THREE.DirectionalLight(),
    addTicker() {},
    finish() {},
    cancel() {},
  };
  const ctx = { setTransform() {}, clearRect() {}, fillText() {} };
  const documentBefore = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  try {
    return new Site({ engine, scene: new THREE.Scene(), language: "en" });
  } finally {
    if (documentBefore === undefined) delete globalThis.document;
    else globalThis.document = documentBefore;
  }
}

test("indoor operators use the right equipment and leave the campus ready for the next job", async (t) => {
  const site = makeRigSite();
  const world = { site, scene: site.root.parent, engine: site.engine, language: "en" };
  const ctx = { setTransform() {}, clearRect() {}, fillText() {}, beginPath() {}, roundRect() {}, fill() {}, lineTo() {}, stroke() {} };
  const before = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  t.after(() => {
    world.workspace?.texture.dispose();
    if (before === undefined) delete globalThis.document;
    else globalThis.document = before;
  });
  for (const job of jobs.filter((job) => directionFor(job).lesson)) {
    const task = new IndoorTask(world, job);
    const { room, robot } = task;
    const door = room.model.getObjectByName("records-door");
    const beacon = room.model.getObjectByName("alarm-beacon");
    const cues = [];
    assert.equal(task.frame.index, -1);
    assert.equal(Object.values(room.machines).filter((item) => item.root.visible).length, 1);
    site.engine.tween = async (ms, update) => {
      for (let i = 0; i <= 20; i++) {
        update(i / 20);
        task.tick(i * ms / 20000);
        assert.ok(robot.grip.toArray().every(Number.isFinite), job.index);
        if (task.lesson.kind === "access") {
          if (!task.frame.unlock) assert.equal(door.rotation.y, 0, job.index);
          if (task.frame.unlock === 1) assert.ok(door.rotation.y > Math.PI / 2, job.index);
        }
        if (task.lesson.kind === "monitor") assert.equal(beacon.visible, task.frame.alarm);
      }
    };
    await task.perform((cue) => cues.push(cue));
    assert.equal(cues.length, task.lesson.beats.length);
    assert.ok(site.built.has(job.index));
    task.dispose();
    assert.equal(robot.root.visible, false);
  }
  assert.equal(site.landscape.play.visible, true, "the playground is ready for opening day");
});

test("the gallery, classroom seats and full courtyard walk connect to the front doors", () => {
  const site = makeRigSite();
  const { models, landscape } = site;
  const center = new THREE.Vector3(0, 1.6, HALL_Z);
  for (const pier of models[21].children) assert.ok(!pier.bounds.containsPoint(center), "no column in the entrance");
  for (let i = 0; i < 8; i++) {
    const [board, ...desks] = models[40 + i * 2].children;
    assert.equal(desks.length, i === 7 ? 8 : 6);
    assert.equal(new Set(desks.map((desk) => desk.rest.z)).size, 2);
    for (const desk of desks) {
      assert.ok(desk.bounds.min.z > board.bounds.max.z);
      assert.ok(desk.bounds.max.z < HALL_Z - 1.4, "clear passage to the stairs");
      assert.ok(desk.getObjectByName("chair-back").position.z > 0, "faces its board");
    }
  }
  let edge = models[58].center.z + models[58].size.z / 2;
  for (const id of [141, 142, 143]) {
    const { center, size } = models[id];
    assert.ok(Math.abs(center.z - size.z / 2 - edge) < 0.04);
    edge = center.z + size.z / 2;
  }
  assert.ok(Math.abs(edge - ENTRY_Z) < 0.04);
  site.progress(jobs, 148);
  assert.ok(landscape.grounds.visible && landscape.play.visible);
  site.setCutaway(true);
  assert.ok(!models[21].visible && !models[30].visible && !models[57].visible);
  assert.ok(!landscape.play.visible && !site.students.visible);
  site.setCutaway(false);
  assert.ok(landscape.play.visible && site.students.visible);
  site.progress(jobs, 0);
  assert.ok(!landscape.grounds.visible && !landscape.play.visible);
});

test("the lot stays bare for Paver and gains paving only with the entrance walk", async () => {
  const site = makeRigSite();
  const halfDepth = site.landscape.yard.geometry.parameters.depth / 2;
  const start = site.pavedTo.value;
  assert.ok(start < -halfDepth);
  const first = new Task(site, jobs[0]);
  assert.equal(site.pavedTo.value, start, "the crew arriving does not repaint the lot");
  first.showComplete();
  assert.equal(site.pavedTo.value, start, "the workshop floor covers only its own footprint");
  first.dispose();
  site.progress(jobs, 140);
  assert.equal(site.pavedTo.value, start);

  for (const id of [141, 142, 143]) {
    const task = new Task(site, jobs[id - 1]);
    const before = site.pavedTo.value;
    let midway;
    site.engine.tween = async (_, update) => {
      update(0.48);
      midway = site.pavedTo.value;
      update(1);
    };
    await task.perform();
    const after = site.pavedTo.value;
    assert.ok(before < midway && midway < after);
    task.dispose();
    site.progress(jobs, id);
    assert.equal(site.pavedTo.value, after, "a direct visit restores the same paving");
  }
  assert.ok(site.pavedTo.value > halfDepth);
  site.progress(jobs, 0);
  assert.equal(site.pavedTo.value, start, "returning to the introduction restores bare earth");
});

test("rigid parts are carried in whole; only real processes grow under their tool", () => {
  const site = makeRigSite();
  let rigid = 0,
    grown = 0;
  for (const job of jobs) {
    site.progress(jobs, job.index - 1);
    const task = new Task(site, job);
    task.schedule.lanes.forEach((lane, i) => {
      const role = task.bots[i].role;
      for (const track of lane) {
        if (track.rigid) {
          rigid++;
          if (track.pickup) {
            sample(track, track.pickup.until);
            assert.ok(
              track.piece.position.distanceTo(track.piece.rest) > task.size * 0.1,
              "job " + job.index + " leaves room to carry the part into place",
            );
          }
          for (let j = 0; j <= 10; j++) {
            sample(track, track.start + ((track.end - track.start) * j) / 10);
            const s = track.piece.scale;
            assert.ok(
              Math.abs(s.x - 1) + Math.abs(s.y - 1) + Math.abs(s.z - 1) < 1e-6,
              "job " + job.index + " " + track.move + " stays whole",
            );
          }
        } else if (i === 0 || !task.schedule.lanes[0].includes(track)) {
          grown++;
          assert.ok(grows[role]?.includes(track.move), "job " + job.index + ": " + role + " cannot grow " + track.move);
        }
      }
    });
    task.dispose();
  }
  assert.ok(rigid > 300 && grown > 50, rigid + " rigid, " + grown + " grown");
});

test("the crew takes each load before its carrier releases, then works at the seated seam", async () => {
  const site = makeRigSite();
  const engine = site.engine;
  for (const [id, carrier] of carrierFor) {
    if (id === 1) continue;
    const receiver = 1 - carrier;
    site.progress(jobs, id - 1);
    const task = new Task(site, jobs[id - 1]);
    const { lanes, tracks } = task.schedule;
    const load = task.bots[carrier],
      installer = task.bots[receiver];
    const start = tracks.filter((t) => t.proxy).map((t) => [t, t.proxy.getWorldPosition(new THREE.Vector3())]);
    const label = "job " + id;
    engine.tween = async (ms, update) => {
      const pose = (k) => {
        const t = 0.1 + k * 0.76;
        update(t);
        task.tick((t * ms) / 1000);
      };
      pose(0);
      for (const [track, position] of start) {
        assert.ok(!track.proxy.visible && track.piece.visible, label + " shows one copy");
        assert.ok(
          track.piece.getWorldPosition(new THREE.Vector3()).distanceTo(position) < 1e-5,
          label + " stays in the grip",
        );
      }
      for (const [i, track] of lanes[carrier].entries()) {
        const partner = lanes[receiver][i];
        const step = (fraction) => pose(track.start + (track.end - track.start) * fraction);
        step(0.48);
        assert.equal(load.work.grip, 1, label + " still supported");
        assert.equal(installer.work.grip, 1, label + " second grip closed");
        for (const [bot, piece, index] of [
          [load, track, carrier],
          [installer, partner, receiver],
        ]) {
          const socket = contact(piece, task.socket(piece, bot, index));
          assert.ok(bot.grip.distanceTo(socket) < 1e-5, label + " tools meet the load");
        }
        if (track.pickup.door) continue;
        step(0.82);
        assert.equal(load.work.grip, 0, label + " free to return");
        assert.ok(track.piece.position.distanceTo(track.piece.rest) < 1e-6, label + " fully seated");
        assert.equal(installer.work.mode, "fasten", label);
        assert.ok(installer.effects.points.visible, label + " tool fires");
      }
      pose(1);
    };
    await task.perform();
    task.dispose();
    assert.ok(site.hooks.every((hook) => !hook.root.visible));
    assert.ok(!task.rack?.parent);
    assert.ok(tracks.every((track) => !track.proxy?.parent));
  }
});

test("Burro feeds Paver across every row and the live tile edge stays under the drum", async () => {
  const site = makeRigSite();
  site.progress(jobs, 0);
  const task = new Task(site, jobs[0]);
  const [paver, truck] = task.bots;
  const counts = [];
  site.engine.tween = async (ms, update) => {
    let remaining = 1;
    for (const { start, end, piece, i } of task.schedule.tracks) {
      const t = 0.1 + (0.76 * (start + end)) / 2;
      update(t);
      task.tick((t * ms) / 1000);
      assert.equal(truck.work.mode, "supply");
      assert.ok(truck.work.flow && truck.work.remaining < remaining);
      remaining = truck.work.remaining;
      const drum = paver.drum.getWorldPosition(new THREE.Vector3());
      const edge = piece.getWorldPosition(new THREE.Vector3());
      const direction = Math.floor(i / 7) % 2 ? -1 : 1;
      edge.x += (direction * piece.extent.x * piece.scale.x) / 2;
      assert.ok(Math.abs(drum.x - edge.x) < 0.01 && Math.abs(drum.z - edge.z) < 0.01);
    }
    update(1);
  };
  await task.perform((cue) => counts.push(cue), "42");
  assert.equal(counts.at(-1), "42 / 42");
  task.dispose();
});

test("running gear stays on the surface and points along the direction of travel", async () => {
  const site = makeRigSite();
  let turns = 0,
    forward = 0,
    reverse = 0;
  for (const job of jobs) {
    site.progress(jobs, job.index - 1);
    const task = new Task(site, job);
    const drivers = task.crew.filter((b) => b.drive);
    const last = new Map();
    site.engine.tween = async (ms, update) => {
      for (let frame = 0; frame <= 240; frame++) {
        const t = frame / 240;
        update(t, t);
        task.tick((ms * t) / 1000);
        for (const bot of drivers) {
          if (!bot.root.visible) {
            last.delete(bot);
            continue;
          }
          const { drive } = bot;
          const unit = drive.units[0];
          const size = bot.root.scale.x;
          const pos = drive.parent.getWorldPosition(new THREE.Vector3());
          const yaw = unit.pivot?.rotation.y ?? drive.parent.rotation.y;
          const roll = unit.hub?.rotation.z;
          const before = last.get(bot);
          last.set(bot, { pos, yaw, roll });
          const label = bot.spec.name + " on job " + job.index;
          // The flatbed and paver are carried directly on their wheels.
          // The moving deck of a lift has its own independent support.
          const y = unit.pivot ? unit.pivot.getWorldPosition(new THREE.Vector3()).y - drive.radius * size : pos.y;
          assert.ok(Math.abs(y - task.zone.floorAt(pos.x, pos.z, bot.root.position.y)) < 1e-5, label + " is grounded");
          if (!before) continue;
          const { x, z } = pos.clone().sub(before.pos);
          const distance = Math.hypot(x, z);
          if (distance < 1e-7) continue;
          // A sample may include the end of a stationary steering phase.
          const lateral = (a) => Math.abs(x * Math.sin(a) + z * Math.cos(a));
          assert.ok(Math.min(lateral(yaw), lateral(before.yaw)) < 1e-5, label + " avoids sideways sliding");
          if (!unit.hub || Math.abs(yaw - before.yaw) > 1e-6) continue;
          const travel = x * Math.cos(yaw) - z * Math.sin(yaw);
          assert.ok(Math.abs(travel + (roll - before.roll) * drive.radius * size) < 1e-5, label + " rolls by distance");
          if (job.index === 1 && bot.role === "P") {
            if (Math.abs(z) > 0.01 && Math.abs(x) < 1e-6) {
              turns++;
              assert.ok(bot.work.lift > 0.99 && !bot.work.flow);
            }
            if (x > 0.03) forward++;
            if (x < -0.03) reverse++;
          }
        }
      }
    };
    if (drivers.length) {
      await task.enter();
      await task.perform();
      await task.leave();
    }
    task.dispose();
  }
  assert.ok(turns && forward && reverse);
});

test("specialists work at the glass, lamp, paint inlet, bolt, soil, stock rack and slab", async () => {
  const site = makeRigSite();
  for (const [id, role, k, mode] of [
    [8, "K", 0.11, "steady"],
    [92, "V", 0.28, "test"],
    [75, "F", 0.48, "feed"],
    [10, "R", 0.8, "punch"],
    [100, "D", 0.72, "water"],
    [16, "T", 0.48, "stock"],
    [1, "G", 0.44, "measure"],
  ]) {
    site.progress(jobs, id - 1);
    const task = new Task(site, jobs[id - 1]);
    const bot = task.helpers.find((b) => b.role === role);
    assert.ok(bot, role);
    site.engine.tween = async (ms, update) => {
      const pose = (u) => {
        const t = 0.1 + 0.76 * u;
        update(t);
        task.tick((ms * t) / 1000);
      };
      pose(k);
      assert.equal(bot.work.mode, mode);
      assert.ok(bot.root.visible);
      if (role === "K") assert.equal(bot.work.grip, 1);
      if (role === "V") {
        const { bulbs } = task.circuits;
        assert.ok(bulbs.every(({ bulb }) => !bulb.visible));
        pose(bulbs[0].on + 0.001);
        assert.ok(bot.work.closed && bulbs[0].bulb.visible && !bulbs[1].bulb.visible);
        assert.equal(bot.power, 1);
      }
      if (role === "R") {
        assert.equal(task.helpers.length, 2);
        assert.ok(task.helpers.every((b) => b.effects.points.visible));
        assert.ok(Math.abs(task.helpers[0].grip.distanceTo(task.helpers[1].grip) - 3.42) < 1e-5);
      }
      if (role === "G") {
        const drum = task.bots[0].drum.getWorldPosition(new THREE.Vector3());
        assert.ok(Math.abs(bot.grip.x - drum.x) < 1e-5);
      }
      if (role === "F") assert.ok(bot.grip.distanceTo(task.bots[0].root.position) < 0.32 * task.size);
      if (role === "D") assert.ok(bot.effects.points.visible && bot.work.remaining < 1);
      if (role === "T") assert.ok(bot.work.remaining > 0 && bot.work.remaining < 7);
      pose(1);
    };
    await task.perform();
    task.dispose();
    assert.ok(task.crew.every((b) => !b.root.visible));
    assert.ok(!task.model.getObjectByName("unpowered"));
  }
});

test("skipping a lift midway clears the hoists, stock and tools before the next job", async () => {
  const site = makeRigSite();
  site.progress(jobs, 15);
  const task = new Task(site, jobs[15]);
  site.engine.tween = async (_, update) => {
    update(0.18);
    task.tick(1);
    task.dispose();
  };
  await task.perform();
  assert.ok(!site.built.has(16));
  assert.ok(!task.rack.parent && site.hooks.every((hook) => !hook.root.visible));
  assert.ok(task.bots.every((bot) => !bot.root.visible));
  site.engine.reducedMotion = true;
  const revisit = new Task(site, jobs[15]);
  site.engine.tween = async (ms, update) => {
    assert.equal(ms, 0);
    update(1);
  };
  await revisit.perform();
  revisit.tick(0);
  assert.ok(site.built.has(16) && revisit.model.visible);
  assert.ok(revisit.bots.every((bot) => !bot.effects.points.visible && !bot.work));
  revisit.dispose();
});

test("a learner's sequence drives the display, with a legible fallback for long submissions", () => {
  assert.deepEqual(readoutFor({ ...jobs[3], type: "selectOrder" }, ["first", "second"]), ["first", "second"]);
  assert.deepEqual(readoutFor({ ...jobs[124], type: "codeTracing" }, "1, 4, 3, 2"), ["1", "4", "3", "2"]);
  assert.deepEqual(readoutFor({ ...jobs[31], type: "codeTracing" }, "8"), ["1", "2", "4", "8"]);
  assert.deepEqual(
    readoutFor({ ...jobs[13], type: "bestImplementation" }, "x".repeat(120)),
    directionFor(jobs[13]).readout,
  );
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
    // Chassis envelopes (fleet radii) exclude the familiars, which
    // deliberately reach the surface. Moving assemblies use real geometry.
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
              (p) =>
                !p.visible || !p.position.equals(p.rest) || p.scale.lengthSq() < 2.99 || !p.rotation.equals(p.angles),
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
          task.crew.forEach((bot, i) => {
            if (!bot.root.visible) return;
            const position = bot.root.position.clone();
            assert.ok(position.toArray().every(Number.isFinite), label + " finite position");
            const size = new THREE.Vector3(...envelopes[bot.base].radii).multiplyScalar(2 * bot.root.scale.x);
            const body = new THREE.Box3().setFromCenterAndSize(position, size);
            assert.ok(!bodies.some((b) => body.intersectsBox(b)), label + " keeps separate lanes");
            assert.ok(!nearby.some((b) => body.intersectsBox(b)), label + " clears the site during " + tag);
            assert.ok(!parts.some((b) => body.intersectsBox(b)), label + " clears moving pieces during " + tag);
            bodies.push(body);
            if (!building) return;
            if (t >= 0.1 && t <= 0.86) {
              // A cab can turn independently of the wheels. Check the
              // actual eye positions, including Wick's cylindrical visor.
              const eyes = bot.eyes.reduce((p, eye) => p.add(eye.getWorldPosition(new THREE.Vector3())), new THREE.Vector3());
              eyes.divideScalar(bot.eyes.length);
              const head = (bot.driver ?? bot.pod).getWorldPosition(new THREE.Vector3());
              assert.ok(eyes.z < head.z, label + " " + bot.spec.name + " faces the school throughout the build");
            }
            paths[i]?.push(position);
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
        task.crew.every((b) => !b.root.visible),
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
    assert.ok(
      site.cranes.every((c) => c.visible),
      "cranes stay up while parts remain",
    );
    site.progress(jobs, 148);
    assert.ok(
      site.cranes.every((c) => !c.visible),
      "cranes are down for the ribbon cutting",
    );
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
