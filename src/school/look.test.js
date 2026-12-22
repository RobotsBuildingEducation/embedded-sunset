import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { CHAPTER_ORDER, WINGS_PARTS, buildCampus, standingBuildings } from "./campus.js";
import { buildPlan } from "./plan.js";
import { UI } from "./story.js";
import { Site } from "./three/tasks.js";
import { Survey } from "./three/survey.js";

const steps = CHAPTER_ORDER.flatMap((group) =>
  WINGS_PARTS[group].map((part) => ({ group, isConversationReview: part.milestone })),
);
const jobs = buildPlan(steps).jobs.slice(1);
// What LookAround leaves for its Back button (LOOK_INSET in shared.jsx).
const INSET = 84;
const SCREENS = [
  [1280, 800],
  [375, 667],
  [844, 390],
];

// The real campus. Only the GPU, the clock and the lettering are stubbed.
function makeWorld(width, height) {
  const engine = {
    width,
    height,
    mat: () => new THREE.MeshToonMaterial(),
    inked: (geometry, material) => new THREE.Mesh(geometry, material),
    track: (entry) => entry,
    camera: new THREE.PerspectiveCamera(38, width / height, 0.1, 400),
    sun: new THREE.DirectionalLight(),
    addTicker() {},
    finish() {},
    cancel() {},
    toScreen(point) {
      const at = point.clone().project(this.camera);
      return { x: (at.x * 0.5 + 0.5) * width, y: (-at.y * 0.5 + 0.5) * height };
    },
  };
  const before = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => ({ setTransform() {}, clearRect() {}, fillText() {} }) }) };
  try {
    const site = new Site({ engine, scene: new THREE.Scene(), language: "en" });
    const survey = new Survey({ engine, site, sprout: { visible: false } });
    const stand = (place) => {
      const { position, target } = survey.lookShot(place, INSET);
      engine.camera.position.copy(position);
      engine.camera.lookAt(target);
      engine.camera.updateMatrixWorld();
    };
    return { engine, site, survey, stand };
  } finally {
    if (before === undefined) delete globalThis.document;
    else globalThis.document = before;
  }
}

for (const [width, height] of SCREENS) {
  test(`a look around the school fits ${width}x${height}`, () => {
    const { engine, site, survey, stand } = makeWorld(width, height);
    site.progress(jobs, 149);
    for (const [place, buildings] of [
      ["campus", ["workshop", "hall", "office"]],
      ["workshop", ["workshop"]],
      ["hall", ["hall"]],
      ["office", ["office"]],
    ]) {
      stand(place);
      for (const id of buildings) {
        const { min, max } = survey.standing(id);
        const middle = (min.z + max.z) / 2;
        for (const x of [min.x, max.x])
          for (const y of [0, max.y]) {
            const at = engine.toScreen(new THREE.Vector3(x, y, middle));
            const where = `${id} from ${place}: ${Math.round(at.x)},${Math.round(at.y)}`;
            assert.ok(at.x > -8 && at.x < width + 8, where);
            assert.ok(at.y > -4 && at.y < height - INSET + 4, where);
          }
      }
    }
    stand("campus");
    const spots = survey.spots("campus");
    assert.deepEqual(spots.map((spot) => spot.to), ["workshop", "hall", "office"]);
    for (const spot of spots) {
      assert.ok(spot.width >= 48 && spot.height >= 48, `${spot.id} is big enough to tap`);
      assert.ok(spot.left >= 0 && spot.left + spot.width <= width && spot.top >= 0 && spot.top + spot.height <= height);
      // The middle of each building is its own, not a neighbor's.
      const x = spot.left + spot.width / 2;
      const y = spot.top + spot.height / 2;
      const under = spots.filter((o) => x >= o.left && x <= o.left + o.width && y >= o.top && y <= o.top + o.height);
      assert.deepEqual(under.map((o) => o.id), [spot.id]);
    }
  });
}

test("only what is standing can be looked at up close", () => {
  const { site, survey, stand } = makeWorld(1280, 800);
  const flat = buildCampus([{ group: "introduction" }, ...steps.slice(1)]);
  stand("campus");
  for (const [job, buildings, inside] of [
    [1, ["workshop"], false],
    [17, ["workshop"], false],
    [18, ["workshop", "hall"], false],
    [39, ["workshop", "hall"], true],
    [107, ["workshop", "hall", "office"], true],
  ]) {
    site.progress(jobs, job);
    assert.deepEqual(survey.spots("campus").map((spot) => spot.id), buildings, `after job ${job}`);
    assert.deepEqual(survey.spots("hall").map((spot) => spot.to), inside ? ["classrooms"] : [], `the hall after job ${job}`);
    assert.deepEqual(standingBuildings(flat, job).map((spot) => spot.id), buildings, `the sketch after job ${job}`);
  }
  for (const place of ["workshop", "classrooms", "office"]) assert.deepEqual(survey.spots(place), []);
  for (const language of ["en", "es"])
    for (const place of ["workshop", "hall", "classrooms", "office"]) assert.ok(UI[language].places[place]);
});
