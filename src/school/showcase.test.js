import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { Showcase } from "./three/showcase.js";
import { expression, lightGeometry, lightUp } from "./three/painted/lights.js";
import { PaintedSite } from "./three/painted/paint.js";
import { glaze } from "./three/painted/pigment.js";
import { Strokes } from "./three/painted/strokes.js";
import { Builder, fleet } from "./three/builders.js";
import { makeKit, V } from "./three/kit.js";
import { Sprout, Student } from "./three/robots.js";

test("painted strokes keep their full footprint when the camera culls a batch", () => {
  const parent = new THREE.Group();
  const brush = new Strokes(parent, { value: 0 });
  brush.line(-18, 6, -12, -12, 2, -14, 0.8, 0xffcc66);
  brush.dab(-17, 2, -13, 1.6, 0.6, Math.PI / 4, 0x113355);
  brush.dab(-19, 0, 7, 1.2, 0.4, 0.7, 0xffffff);
  brush.flush();
  assert.deepEqual(
    parent.children.map(({ geometry }) => geometry.instanceCount),
    [2, 1],
  );
  for (const { geometry } of parent.children) {
    const { center, axis, spread } = geometry.attributes;
    const read = (attr, i) => new THREE.Vector3().fromBufferAttribute(attr, i);
    for (let i = 0; i < geometry.instanceCount; i++) {
      for (const x of [-1, 1]) {
        for (const y of [-1, 1]) {
          const corner = read(center, i).addScaledVector(read(axis, i), x).addScaledVector(read(spread, i), y);
          assert.ok(geometry.boundingSphere.distanceToPoint(corner) < 1e-5);
        }
      }
    }
  }
});

test("paint hooks bind to Three’s toon shader without changing the original material", () => {
  const original = new THREE.MeshToonMaterial();
  const dusk = { value: 0 };
  const programs = new Set([original.customProgramCacheKey()]);
  const pavedTo = { value: -12 };
  const seconds = { value: 0 };
  const crew = ["CREW", "CASING", "VISOR", "EYE"];
  const types = [...crew, "PIECE", "WALL", "GRASS", "YARD", "ROAD"];
  for (const type of types) {
    const material = original.clone();
    glaze(material, type, dusk, seconds, { pavedTo });
    const shader = { ...THREE.ShaderLib.toon, uniforms: {} };
    material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.dusk, dusk);
    assert.equal(shader.uniforms.pavedTo, type === "YARD" ? pavedTo : undefined);
    assert.equal(shader.uniforms.focus, undefined);
    assert.equal(shader.uniforms.seconds, crew.includes(type) ? seconds : undefined);
    assert.match(shader.vertexShader, /vPaint = /);
    assert.match(shader.fragmentShader, /gl_FragColor.rgb = pigment\(/);
    assert.doesNotMatch(shader.fragmentShader, /#include <lights_toon_fragment>/);
    programs.add(material.customProgramCacheKey());
  }
  assert.equal(programs.size, types.length + 1);
  assert.equal(original.onBeforeCompile, THREE.Material.prototype.onBeforeCompile);
});

test("Paver's portrait clears the foreground flowers and stays beside the card on tall screens", () => {
  const center = new THREE.Vector3(-17.1, 0.71, 1.4);
  const task = { job: { index: 1 }, size: 1.22, bots: [{ role: "P", root: { position: center } }] };
  for (const [width, height, edge] of [
    [1280, 800, 535],
    [915, 1000, 452],
    [390, 506, 0],
  ]) {
    const camera = new THREE.PerspectiveCamera(38, width / height);
    const show = Object.create(Showcase.prototype);
    show.engine = {
      width,
      height,
      camera,
      fly(position, target) {
        camera.position.copy(position);
        camera.lookAt(target);
        camera.updateMatrixWorld();
      },
    };
    show.frame = () => (edge ? { x: 0, w: edge } : null);
    show.world = { narrow: !edge };
    show.portraitShot(task);
    for (const x of [-0.74, 1.325]) {
      const point = center
        .clone()
        .add(new THREE.Vector3(x, 0, 0.54).multiplyScalar(task.size))
        .project(camera);
      const screenX = ((point.x + 1) * width) / 2;
      assert.ok(screenX > edge && screenX < width);
    }
    if (camera.position.z > 9) {
      const t = (9 - center.z) / (camera.position.z - center.z);
      assert.ok(center.clone().lerp(camera.position, t).y > 2.5);
    }
  }
});

test("the lights smile, wink and reopen independently while sharing one shape", () => {
  const shape = lightGeometry();
  const eye = (x) => {
    const mesh = new THREE.Mesh();
    mesh.position.x = x;
    return mesh;
  };
  const first = { eyes: [eye(0)], glint: { visible: true } };
  const next = { eyes: [eye(-0.16), eye(0.16)] };
  lightUp(first, shape);
  lightUp(next, shape);
  assert.equal(first.glint.visible, false);
  assert.ok(shape.morphAttributes.position[0].array.every(Number.isFinite));

  const pose = (time) => {
    expression(first, time, 0);
    expression(next, time, 1);
    return [...first.eyes, ...next.eyes].map((light) => light.morphTargetInfluences[0]);
  };
  assert.deepEqual(pose(0), [0, 0, 0]);
  assert.deepEqual(pose(0.94), [1, 0, 0]);
  assert.deepEqual(pose(1.4), [1, 1, 1]);
  assert.deepEqual(pose(1.9), [1, 1, 0]);
  pose(3.14);
  assert.ok(first.eyes[0].scale.y < first.eyes[0].userData.radius * 0.25);
  assert.deepEqual(pose(6), [0, 0, 0]);
  assert.equal(first.eyes[0].scale.y, first.eyes[0].userData.radius);
});

test("a missed answer interrupts a smile and a happy student keeps it after the build", () => {
  const eye = new THREE.Mesh();
  const bot = { eyes: [eye] };
  lightUp(bot, lightGeometry());
  expression(bot, 1, 0, 1);
  assert.equal(eye.morphTargetInfluences[0], 0);
  assert.ok(eye.scale.y < eye.userData.radius / 2);
  expression(bot, 5, 0, 0, "happy");
  assert.equal(eye.morphTargetInfluences[0], 1);
});

test("every painted robot keeps its eyes separate and visible in front and three-quarter views", () => {
  const material = new THREE.MeshBasicMaterial();
  const engine = {
    reducedMotion: true,
    mat: () => material,
    inked: (geometry, tone) => new THREE.Mesh(geometry, tone),
  };
  const kit = makeKit(engine);
  const paint = Object.assign(Object.create(PaintedSite.prototype), { site: { kit } });
  const shape = lightGeometry();
  const crew = Object.keys(fleet).map((role) => {
    const bot = new Builder(new THREE.Group(), kit, role, 0);
    // The mast and scissor lift stand on the floor below the cab.
    const height = bot.spec.drives ? 1 : bot.spec.climbs ? 0.54 : 0;
    bot.aim(V(0, height, 0), V(), 1, 0, 0, 0);
    return bot;
  });
  crew.push(new Sprout(engine, paint), ...Array.from({ length: 8 }, (_, i) => new Student(engine, i, paint)));
  for (const bot of crew) {
    const root = bot.root ?? bot;
    const label = bot.spec?.name || bot.kind || bot.name;
    bot.idle?.(0);
    lightUp(bot, shape);
    root.updateMatrixWorld(true);
    const parts = [];
    root.traverseVisible((part) => {
      if (part.isMesh) parts.push(part);
    });
    for (const eye of bot.eyes) {
      if (bot.eyes.length === 2) {
        assert.ok(Math.abs(eye.position.x) > eye.scale.x * 1.4, label + " has room between its lights");
      }
      // Trace from the camera to each light. A helmet, rail or tool
      // covering the eye will be the first surface hit instead.
      const center = eye.getWorldPosition(V());
      for (const from of [V(0, 0, 1), V(-0.36, 0.22, 1), V(0.36, 0.22, 1)]) {
        const ray = new THREE.Raycaster(center.clone().addScaledVector(from, 5), from.negate().normalize());
        assert.equal(ray.intersectObjects(parts, false)[0]?.object, eye, label + " has a clear line of sight");
      }
    }
  }
});

test("changing jobs restores campus materials and reuses the paint on a revisit", () => {
  const paint = Object.assign(Object.create(PaintedSite.prototype), {
    engine: { track: (material) => material },
    coats: new Map(),
    pieces: new Map(),
    seconds: { value: 0 },
    dusk: { value: 0 },
  });
  const wall = new THREE.MeshToonMaterial();
  const first = { model: new THREE.Mesh(undefined, wall), bots: [] };
  const second = { model: new THREE.Mesh(undefined, wall), bots: [] };
  paint.prepare(first);
  const active = first.model.material;
  assert.notEqual(active, wall);
  assert.equal(second.model.material, wall);
  paint.seconds.value = 4;
  paint.prepare(second);
  assert.equal(paint.seconds.value, 0);
  assert.equal(first.model.material, wall);
  assert.equal(second.model.material, active);
  paint.prepare(first);
  assert.equal(first.model.material, active);
  paint.prepare(null);
  assert.equal(first.model.material, wall);
  assert.equal(paint.pieces.size, 0);
});
