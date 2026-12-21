import * as THREE from "three";
import { Engine } from "./engine.js";
import { makeKit, V } from "./kit.js";
import { Builder, fleet } from "./builders.js";
import { Sprout, Student } from "./robots.js";
import { PaintedSite } from "./painted/paint.js";
import { expression, lightGeometry } from "./painted/lights.js";

// Still pictures of the game's own painted robots, for pages that show the
// crew without running a scene (the landing cards and the course map).
// One hidden renderer paints each requested shot into a cropped PNG, then
// closes once no more shots are waiting.
//
// A cast member is a builder's fleet letter ("P" for Paver, "H" for Helo),
// "sprout", or "student:N" for one of the first class.

const FOV = 30;
// The camera looks from the front, a little to the right and above.
const VIEW = V(0.36, 0.22, 1).normalize();
const GAP = 0.12;

const cache = new Map();
const studios = new Map();

function makeStudio(dark) {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  Object.assign(host.style, {
    position: "fixed",
    left: "-10000px",
    top: "0",
    width: "256px",
    height: "256px",
    pointerEvents: "none",
  });
  document.body.appendChild(host);
  const engine = new Engine(host, { dark, still: true });
  // Builders hold still and stop blinking; tweens finish at once.
  engine.reducedMotion = true;
  engine.scene.background = null;
  engine.scene.fog = null;
  engine.camera.fov = FOV;
  // The construction site's daylight, which the crew's paint is tuned to.
  engine.sun.intensity = dark ? 1.65 : 2.02;
  engine.hemi.intensity = dark ? 1.64 : 1.87;
  engine.renderer.shadowMap.enabled = true;
  engine.sun.castShadow = true;
  engine.sun.shadow.mapSize.setScalar(1024);
  engine.sun.shadow.normalBias = 0.028;
  engine.sun.shadow.bias = -0.00032;
  engine.outlineUniforms.uInk.value.setRGB(...(dark ? [0.044, 0.034, 0.102] : [0.14, 0.084, 0.17]));

  const kit = makeKit(engine);
  // The game's own crew paint, without the campus around it.
  const paint = Object.create(PaintedSite.prototype);
  Object.assign(paint, {
    engine,
    site: { kit },
    dusk: { value: Number(dark) },
    seconds: { value: 0 },
    sunMax: { value: (engine.sun.intensity * engine.sun.color.b) / Math.PI },
    coats: new Map(),
    painted: new WeakSet(),
    lights: engine.track(lightGeometry()),
    ink: engine.track(engine.outlineMaterial.clone()),
  });
  paint.ink.uniforms.uScale = engine.outlineUniforms.uScale;
  paint.ink.uniforms.uInk.value.setRGB(0.103, 0.071, 0.119);

  // A soft round shadow under each robot keeps it standing on the card.
  const blot = document.createElement("canvas");
  blot.width = blot.height = 64;
  const context = blot.getContext("2d");
  const fade = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "rgba(42, 31, 58, 1)");
  fade.addColorStop(0.55, "rgba(42, 31, 58, 0.55)");
  fade.addColorStop(1, "rgba(42, 31, 58, 0)");
  context.fillStyle = fade;
  context.fillRect(0, 0, 64, 64);
  const shadow = engine.track(
    new THREE.MeshBasicMaterial({
      map: engine.track(new THREE.CanvasTexture(blot)),
      transparent: true,
      depthWrite: false,
      opacity: dark ? 0.42 : 0.24,
    }),
  );
  const faint = engine.track(shadow.clone());
  faint.opacity = shadow.opacity * 0.5;
  const ground = engine.track(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));

  return { host, engine, kit, paint, shadow, faint, ground, stage: new THREE.Group(), queue: Promise.resolve(), pending: 0 };
}

function closeStudio(dark) {
  const studio = studios.get(dark);
  if (!studio || studio.pending) return;
  studios.delete(dark);
  studio.engine.dispose();
  studio.engine.renderer.forceContextLoss();
  studio.host.remove();
}

// Builds one robot, posed and painted, standing at the origin.
function cast(studio, member, order, mood) {
  const { engine, kit, paint, stage } = studio;
  if (member === "sprout") {
    const sprout = new Sprout(engine, paint);
    paint.dress(sprout, sprout);
    sprout.idle?.(0);
    expression(sprout, order * 0.43, order, 0, mood);
    stage.add(sprout);
    return { object: sprout, flies: false };
  }
  if (member.startsWith("student")) {
    const index = Number(member.split(":")[1]) || 0;
    const student = new Student(engine, index, paint);
    paint.dress(student, student);
    student.idle?.(0);
    expression(student, order * 0.43, order, 0, mood);
    stage.add(student);
    return { object: student, flies: Boolean(student.hover) };
  }
  if (!fleet[member]) return null;
  const builder = new Builder(stage, kit, member, order);
  paint.dress(builder, builder.root);
  // These rigs place the platform at the floor below the operator.
  // Pose them at working height so the base doesn't hide the cab.
  const height = { M: 1.01, I: 0.98, W: 0.54 }[member] ?? 0;
  builder.aim(V(0, height, 0), V(0, 0.6, -1), 1, 0, 0, 1);
  expression(builder, order * 0.43, order, 0, mood);
  return { object: builder.root, flies: Boolean(builder.spec.flies) };
}

const scratch = new THREE.Box3();
function bounds(object) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  object.traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.userData.outline) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    box.union(scratch.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
  });
  return box;
}

// Fits the camera to the box, with `pad` of the frame left around it.
function frame(engine, box, pad = 0.06) {
  const camera = engine.camera;
  const right = V(0, 1, 0).cross(VIEW).normalize();
  const up = VIEW.clone().cross(right).normalize();
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (1 - pad);
  const tanH = tanV * camera.aspect;
  const center = box.getCenter(V());
  let distance = 0;
  for (let i = 0; i < 8; i++) {
    const corner = V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(center);
    const z = corner.dot(VIEW);
    distance = Math.max(distance, z + Math.abs(corner.dot(right)) / tanH, z + Math.abs(corner.dot(up)) / tanV);
  }
  camera.position.copy(center).addScaledVector(VIEW, distance);
  camera.near = Math.max(0.05, distance / 50);
  camera.far = distance * 4;
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  // Light from the game's sun direction, with a shadow box around the cast.
  const size = box.getSize(V()).length();
  engine.sun.target.position.copy(center);
  engine.sun.position.copy(center).add(V(-12, 20, 14).setLength(size * 3));
  Object.assign(engine.sun.shadow.camera, {
    left: -size,
    right: size,
    top: size,
    bottom: -size,
    near: 0.1,
    far: size * 6,
  });
  engine.sun.shadow.camera.updateProjectionMatrix();
}

// Copies the canvas, trimmed to what was drawn.
function crop(canvas) {
  const { width, height } = canvas;
  const copy = document.createElement("canvas");
  copy.width = width;
  copy.height = height;
  const context = copy.getContext("2d", { willReadFrequently: true });
  context.drawImage(canvas, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < 10) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  if (right < left) return null;
  const margin = Math.round(height * 0.01);
  left = Math.max(0, left - margin);
  top = Math.max(0, top - margin);
  right = Math.min(width - 1, right + margin);
  bottom = Math.min(height - 1, bottom + margin);
  const out = document.createElement("canvas");
  out.width = right - left + 1;
  out.height = bottom - top + 1;
  out.getContext("2d").drawImage(copy, left, top, out.width, out.height, 0, 0, out.width, out.height);
  return new Promise((resolve) => out.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : null), "image/png"));
}

function shoot(studio, { members, moods, width, height, line }) {
  const { engine, paint, stage } = studio;
  engine.scene.add(stage);
  // Line up the cast left to right, standing on the floor; flyers hover.
  const actors = members.map((member, i) => cast(studio, member, i, moods[i] ?? "happy")).filter(Boolean);
  // Land robots stand in a row. A flyer hovers just behind the robot
  // before it, its rotors over that robot's shoulder.
  const boxes = actors.map(({ object }) => bounds(object));
  const tall = (box) => box.max.y - box.min.y;
  const wide = (box) => box.max.x - box.min.x;
  const tallest = Math.max(0, ...boxes.filter((_, i) => !actors[i].flies).map(tall));
  let cursor = 0;
  let left = Infinity;
  let right = -Infinity;
  actors.forEach(({ object, flies }, i) => {
    const box = boxes[i];
    const after = i > 0;
    const x = flies && after && tallest ? cursor - wide(box) * 0.3 : cursor + (after ? GAP * Math.max(tallest, tall(box)) : 0);
    object.position.x += x - box.min.x;
    object.position.y += (flies ? (tallest ? tallest * 0.55 : tall(box) * 0.12) : 0) - box.min.y;
    if (flies && tallest) object.position.z -= 0.6;
    // Its shadow sits on the floor below it, fainter under a flyer.
    const blot = new THREE.Mesh(studio.ground, flies ? studio.faint : studio.shadow);
    blot.scale.set(wide(box) * (flies ? 0.6 : 1.05), 1, (box.max.z - box.min.z) * (flies ? 0.6 : 1.1));
    blot.position.set(x + wide(box) / 2, 0.002, (box.min.z + box.max.z) / 2 + (flies && tallest ? -0.6 : 0));
    blot.renderOrder = -1;
    stage.add(blot);
    cursor = x + wide(box);
    left = Math.min(left, x);
    right = Math.max(right, cursor);
  });
  for (const child of stage.children) child.position.x -= (left + right) / 2;

  studio.host.style.width = width + "px";
  studio.host.style.height = height + "px";
  engine.resize();
  // Pen lines `line` pixels wide at the size the picture is shown.
  paint.ink.uniforms.uThickness.value = line;
  engine.outlineUniforms.uThickness.value = line;
  frame(engine, bounds(stage));
  engine.renderer.render(engine.scene, engine.camera);
  const picture = crop(engine.renderer.domElement);
  for (const child of [...stage.children]) stage.remove(child);
  engine.scene.remove(stage);
  return picture;
}

// Resolves to an object URL of a transparent PNG, or null.
// `height` is the picture's height on the page, in CSS pixels.
export function robotPortrait({ cast: members, moods = [], aspect = 1, height = 120, dark = false }) {
  const key = [members.join(","), moods.join(","), aspect.toFixed(3), height, dark].join("|");
  if (cache.has(key)) return cache.get(key);
  const scale = Math.min(4, Math.max(2, (window.devicePixelRatio || 1) * 1.5));
  const shot = {
    members,
    moods,
    height: Math.round(height * scale),
    width: Math.round(height * scale * aspect),
    line: 1.15 * scale,
  };
  let studio = studios.get(dark);
  if (!studio) studios.set(dark, (studio = makeStudio(dark)));
  studio.pending += 1;
  const picture = (studio.queue = studio.queue
    .then(() => shoot(studio, shot))
    .catch((error) => {
      console.warn("A robot portrait could not be drawn.", error);
      return null;
    })
    .finally(() => {
      studio.pending -= 1;
      if (!studio.pending) setTimeout(() => closeStudio(dark), 2000);
    }));
  cache.set(key, picture);
  return picture;
}
