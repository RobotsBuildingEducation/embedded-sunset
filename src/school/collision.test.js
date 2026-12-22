import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { CHAPTER_ORDER, WINGS_PARTS } from "./campus.js";
import { buildPlan } from "./plan.js";
import { overlaps, placed, shapeOf, swept } from "./three/collide.js";
import { planTrips, viewOf } from "./three/arrivals.js";
import { boxSolid } from "./three/clearance.js";
import { Builder } from "./three/builders.js";
import { lineupFor, sproutAt } from "./three/lineup.js";
import { traveller } from "./three/arrivals.js";
import { Site, Task } from "./three/tasks.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const jobs = buildPlan(
  CHAPTER_ORDER.flatMap((group) => WINGS_PARTS[group].map((part) => ({ group, isConversationReview: part.milestone }))),
).jobs.slice(1);

// The real campus, rigs and timelines. Only lettering, the GPU and the clock
// are stubbed.
function campus(width = 1280, height = 800) {
  const engine = {
    mat: () => new THREE.MeshToonMaterial(),
    inked: (geometry, material) => new THREE.Mesh(geometry, material),
    track: (entry) => entry,
    camera: new THREE.PerspectiveCamera(38, width / height, 0.1, 400),
    look: V(),
    width,
    height,
    sun: new THREE.DirectionalLight(),
    addTicker() {},
    finish() {},
    cancel() {},
    tween: async (_, update) => update(1, 1),
  };
  const before = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ({ setTransform() {}, clearRect() {}, fillText() {} }) }) };
  try {
    return new Site({ engine, scene: new THREE.Scene(), language: "en" });
  } finally {
    if (before === undefined) delete globalThis.document;
    else globalThis.document = before;
  }
}

const SKINS = [0.012, 0.03, 0.06, 0.12, 0.25];
// How deep two solids are in each other, in steps. 1 is deeper than any joint.
const depth = (a, b) => SKINS.find((skin) => !overlaps(a, b, skin)) ?? 1;

const atRest = (piece) =>
  new THREE.Matrix4().makeRotationFromEuler(piece.angles).setPosition(piece.rest.clone().add(piece.parent.position));

// The solids that can be seen under a node, where they are right now.
function solidsOf(root, skip = () => false) {
  const list = [];
  const walk = (node) => {
    if (!node.visible || skip(node)) return;
    if (node.isMesh && !node.userData.outline && node.geometry.attributes.position) {
      const shape = shapeOf(node.geometry);
      if (shape) {
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        list.push(...placed([{ shape, bounds: node.geometry.boundingBox, transform: new THREE.Matrix4() }], node.matrixWorld));
      }
    }
    node.children.forEach(walk);
  };
  walk(root);
  return list;
}

// A robot's body and wheels. Its arms and tools are meant to touch the work.
function bodyOf(bot) {
  const list = solidsOf(bot.pod);
  if (bot.drive?.parent && bot.drive.parent !== bot.pod) list.push(...solidsOf(bot.drive.parent));
  return list;
}

const around = (solids) => solids.reduce((box, solid) => box.union(solid.box), new THREE.Box3());

// The corners of a solid that is still growing, inside its finished self.
function within(solid, finished) {
  const matrix = finished.matrix.clone().invert().multiply(solid.matrix);
  const { shape } = solid;
  const half = shape.kind === "box" ? shape.half : V(Math.max(shape.top, shape.base), shape.half, Math.max(shape.top, shape.base));
  if (shape.kind === "ball") half.setScalar(shape.radius);
  const middle = shape.kind === "box" ? shape.center : V();
  for (let i = 0; i < 8; i++) {
    const corner = V(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).multiply(half).add(middle).applyMatrix4(matrix).sub(middle);
    if (["x", "y", "z"].some((axis) => Math.abs(corner[axis]) > half[axis] + 0.004)) return false;
  }
  return true;
}

test("solids touch, miss and sweep past each other as their real shapes do", () => {
  const solid = (geometry, x, y, z, tilt = 0) => {
    geometry.computeBoundingBox();
    const matrix = new THREE.Matrix4().makeRotationZ(tilt).setPosition(x, y, z);
    return placed([{ shape: shapeOf(geometry), bounds: geometry.boundingBox, transform: new THREE.Matrix4() }], matrix)[0];
  };
  const cube = solid(new THREE.BoxGeometry(1, 1, 1), 0, 0, 0);
  assert.ok(overlaps(cube, solid(new THREE.BoxGeometry(1, 1, 1), 0.9, 0, 0)));
  assert.ok(!overlaps(cube, solid(new THREE.BoxGeometry(1, 1, 1), 1, 0, 0)), "faces that meet are not a collision");
  // Their upright boxes overlap at the corner. The shapes do not.
  assert.ok(!overlaps(cube, solid(new THREE.SphereGeometry(0.5), 0.9, 0.9, 0)));
  assert.ok(!overlaps(cube, solid(new THREE.BoxGeometry(3, 0.1, 1), 1, 1, 0, -Math.PI / 4)), "over a sloping roof");
  assert.ok(overlaps(cube, solid(new THREE.BoxGeometry(3, 0.1, 1), 0.4, 0.4, 0, -Math.PI / 4)));
  // Fast enough to be on either side of a thin wall in two frames.
  const wall = solid(new THREE.BoxGeometry(0.1, 4, 4), 3, 0, 0);
  assert.ok(!overlaps(cube, wall));
  assert.ok(swept([cube], V(6, 0, 0)).some((moving) => overlaps(moving, wall)));
  assert.ok(!swept([cube], V(0, 6, 0)).some((moving) => overlaps(moving, wall)));
});

test("in all 149 builds, nothing passes through finished work, another part or a robot", async () => {
  const site = campus();
  const { engine } = site;
  site.root.updateMatrixWorld(true);
  const finished = new Map(
    Object.entries(site.models).map(([id, model]) => [Number(id), model.children.flatMap((piece) => placed(piece.solids, atRest(piece)))]),
  );
  const scenery = [...site.cranes, site.supply.root].flatMap((root) => solidsOf(root)).filter((solid) => solid.box.max.y > 0.1);
  for (const job of jobs) {
    site.progress(jobs, job.index - 1);
    const task = new Task(site, job);
    const { tracks } = task.schedule;
    const range = task.model.size.length() / 2 + 16;
    const near = [...site.built].flatMap((id) => finished.get(id)).concat(scenery).filter((s) => s.box.distanceToPoint(task.center) < range);
    // Lettering has no thickness to bump into.
    const shapes = new Map(tracks.map((track) => [track, track.piece.solids.filter((solid) => solid.shape)]));
    const rest = new Map(tracks.map((track) => [track, placed(shapes.get(track), atRest(track.piece))]));
    // A joint is as deep on the way as it is in the finished building.
    const joints = new Map();
    const joint = (track, i, other, solid) => {
      const key = track.i + "/" + i;
      if (!joints.has(key)) joints.set(key, new Map());
      const own = joints.get(key);
      if (!own.has(other)) own.set(other, depth(rest.get(track)[i], solid));
      return own.get(other);
    };
    const check = (when) => {
      const label = "job " + job.index + ", " + when + ": ";
      site.root.updateMatrixWorld(true);
      const parts = [];
      for (const track of tracks) {
        const { piece, proxy } = track;
        const node = proxy?.visible && !task.model.visible ? proxy : task.model.visible && piece.visible ? piece : null;
        if (!node || (node === proxy && proxy.parent === task.rack && !task.rack.visible)) continue;
        // Grown parts change shape, so read them off the meshes.
        const grown = !track.pickup;
        const solids = [];
        shapes.get(track).forEach((solid, i) => {
          let shown = true;
          if (grown) for (let at = solid.mesh; at && at !== piece; at = at.parent) shown &&= at.visible;
          if (!shown) return;
          const [now] = placed([grown ? { ...solid, transform: new THREE.Matrix4() } : solid], grown ? solid.mesh.matrixWorld : node.matrixWorld);
          solids.push({ ...now, i, done: grown ? within(now, rest.get(track)[i]) : piece.position.distanceTo(piece.rest) < 1e-4 });
        });
        if (solids.length) parts.push({ track, solids, box: around(solids) });
      }
      for (const { track, solids, box } of parts)
        for (const other of near) {
          if (!box.intersectsBox(other.box)) continue;
          for (const solid of solids) {
            if (solid.done) continue;
            const deep = joint(track, solid.i, other, other);
            assert.ok(deep === 1 || !overlaps(solid, other, deep + 0.004), label + "part " + track.i + " goes through finished work");
          }
        }
      // The two halves of the ribbon are one ribbon until it is cut.
      if (job.index !== 149)
        parts.forEach((one, n) => {
          for (const two of parts.slice(n + 1)) {
            if (!one.box.intersectsBox(two.box)) continue;
            for (const a of one.solids)
              for (const b of two.solids) {
                if ((a.done && b.done) || !overlaps(a, b, 0.02)) continue;
                const deep = joint(one.track, a.i, two.track.i + "+" + b.i, rest.get(two.track)[b.i]);
                assert.ok(deep === 1 || !overlaps(a, b, deep + 0.01), label + "part " + one.track.i + " goes through part " + two.track.i);
              }
          }
        });
      const crew = [];
      for (const bot of task.crew) {
        if (!bot.root.visible) continue;
        const body = bodyOf(bot);
        const box = around(body);
        const name = bot.spec.name;
        const hits = (solids, skin) => solids.some((other) => box.intersectsBox(other.box) && body.some((solid) => overlaps(solid, other, skin)));
        // Wheels climb kerbs.
        assert.ok(!hits(near.filter((solid) => solid.box.max.y > 0.12), job.index === 4 ? 0.07 : 0.02), label + name + " goes through finished work");
        for (const { track, solids } of parts) assert.ok(!hits(solids, 0.02), label + name + " goes through part " + track.i);
        for (const other of crew) assert.ok(!hits(other.body, 0.02), label + name + " goes through " + other.name);
        crew.push({ name, body });
      }
    };
    engine.tween = async (ms, update, { tag } = {}) => {
      const frames = tag === "construction" ? 24 : 12;
      for (let frame = 0; frame <= frames; frame++) {
        const t = frame / frames;
        update(t, t);
        task.tick((ms * t) / 1000);
        check((tag === "construction" ? "building " : task.state === "complete" ? "leaving " : "arriving ") + t.toFixed(2));
      }
    };
    await task.enter();
    await task.perform();
    await task.leave();
    task.dispose();
  }
});

test("a load that waits in a room stands on its floor", () => {
  const site = campus();
  let waiting = 0;
  for (const job of jobs) {
    site.progress(jobs, job.index - 1);
    const task = new Task(site, job);
    task.enter();
    for (const track of task.schedule.tracks) {
      if (!track.staged) continue;
      waiting++;
      const box = around(placed(track.piece.solids, track.proxy.matrixWorld.multiplyMatrices(track.proxy.parent.matrixWorld, new THREE.Matrix4().compose(track.proxy.position, track.proxy.quaternion, V(1, 1, 1)))));
      const middle = box.getCenter(V());
      const floor = task.zone.floorAt(middle.x, middle.z, box.min.y + 0.15);
      assert.ok(Math.abs(box.min.y - floor) < 0.15, "job " + job.index + " part " + track.i + " floats " + (box.min.y - floor).toFixed(2));
    }
    task.dispose();
  }
  assert.ok(waiting > 20);
});

for (const [name, width, height] of [
  ["desktop", 1280, 800],
  ["phone", 390, 844],
])
  test("on a " + name + " every robot starts and ends outside the picture and has a clear way through", () => {
    const site = campus(width, height);
    for (const job of jobs) {
      site.progress(jobs, job.index - 1);
      const task = new Task(site, job);
      for (const leaving of [false, true]) {
        if (leaving) task.showComplete();
        leaving ? task.leave() : task.enter();
        const view = viewOf(task.shot(leaving ? "complete" : "arrive"), 38, width / height);
        const sides = new Set();
        for (const trip of task.trips.values()) {
          const label = "job " + job.index + (leaving ? " leaving: " : " arriving: ") + (trip.who.bot?.spec.name ?? "rack");
          assert.ok(!trip.forced, label + " has no clear way");
          if (!["descend"].includes(trip.way.name)) sides.add(trip.side);
          for (const { box } of trip.frame(leaving ? 1 : 0)) {
            // Not the climber's rope, which hangs from out of sight.
            if (box.max.y >= 40) continue;
            const corners = Array.from({ length: 8 }, (_, i) =>
              V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(view.matrixWorldInverse),
            );
            // Beyond the same edge of the picture with every corner.
            const high = Math.tan((view.fov * Math.PI) / 360);
            const wide = high * view.aspect;
            const edges = [(p) => p.x < p.z * wide, (p) => p.x > -p.z * wide, (p) => p.y > -p.z * high];
            assert.ok(edges.some((edge) => corners.every((p) => p.z > 0 || edge(p))), label + " is in the picture by " + trip.way.name);
          }
          assert.ok(trip.at(leaving ? 0 : 1).offset.length() < 1e-9, label + " starts work where it stands");
        }
        assert.ok(sides.size <= 1, "job " + job.index + " comes and goes from one side");
      }
      task.dispose();
    }
  });

test("the line-up at the end of a chapter drives in from the side, around the porch and past each other", () => {
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
  ]) {
    const site = campus(width, height);
    for (const job of jobs.filter((one) => one.isLast && lineupFor(one.chapter))) {
      site.progress(jobs, job.index);
      const task = new Task(site, job);
      const { spots, size, front } = lineupFor(job.chapter);
      const crew = [...spots].map(([role, spot]) => traveller(new Builder(site.root, site.kit, role, 0), spot, size));
      crew.push(sproutAt(front));
      const views = [viewOf(task.shot("complete"), 38, width / height)];
      const blocks = site.standing();
      for (const who of crew)
        assert.ok(!blocks.some((block) => block.solids.some((solid) => overlaps(boxSolid(who.body), solid, 0.03))), job.chapter + ": " + (who.bot?.role ?? "Sprout") + " stands clear");
      for (const leaving of [false, true]) {
        const { trips } = planTrips(crew, { views, blocks, leaving });
        assert.equal(trips.size, crew.length);
        for (const trip of trips.values()) assert.ok(!trip.forced, "chapter " + job.chapter + " " + (trip.who.bot?.role ?? "Sprout"));
      }
      task.dispose();
    }
  }
});
