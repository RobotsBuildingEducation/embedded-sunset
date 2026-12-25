import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture } from "./paint.js";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const PI = Math.PI;
export const sides = [-1, 1];
export function group(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// All geometry is shared for the lifetime of this site. Local +Z faces
// the street. Keeping moving assemblies on their own pivots lets the same
// model be used in close-ups, in motion and in the finished campus.
export function makeKit(engine) {
  const cache = new Map();
  const geometry = (key, create) => {
    if (!cache.has(key)) cache.set(key, create());
    return cache.get(key);
  };
  function solid(parent, shape, tone, x, y, z, outline = true) {
    const material = tone.isMaterial ? tone : engine.mat(tone);
    const mesh = engine.inked(shape, material, { outline });
    mesh.position.set(x, y, z);
    mesh.receiveShadow = !material.transparent;
    mesh.castShadow = outline;
    parent.add(mesh);
    return mesh;
  }
  const box = (p, c, x, y, z, w, h, d, radius = 0, ink = true, segments = 1) => {
    const shape = geometry([w, h, d, radius, segments].join(), () =>
      radius ? new RoundedBoxGeometry(w, h, d, segments, radius) : new THREE.BoxGeometry(w, h, d),
    );
    return solid(p, shape, c, x, y, z, ink);
  };
  const drum = (p, c, x, y, z, r, h, base = r, sides = 16, ink = true) =>
    solid(
      p,
      geometry("d" + [r, h, base, sides], () => new THREE.CylinderGeometry(r, base, h, sides)),
      c,
      x,
      y,
      z,
      ink,
    );
  const ball = (p, c, x, y, z, r, height = r, depth = r, ink = true) => {
    const b = solid(
      p,
      geometry("ball", () => new THREE.SphereGeometry(1, 16, 12)),
      c,
      x,
      y,
      z,
      ink,
    );
    b.scale.set(r, height, depth);
    return b;
  };
  // A pill lying along X: a capsule w wide and h tall, flattened to depth d.
  const pill = (p, c, x, y, z, w, h, d, ink = true) =>
    solid(
      p,
      geometry("pl" + [w, h, d], () =>
        new THREE.CapsuleGeometry(h / 2, Math.max(0.001, w - h), 8, 24)
          .rotateZ(PI / 2)
          .scale(1, 1, d / h),
      ),
      c,
      x,
      y,
      z,
      ink,
    );
  const hoop = (p, c, x, y, z, r, width) =>
    solid(
      p,
      geometry("r" + [r, width], () => new THREE.TorusGeometry(r, width, 7, 24)),
      c,
      x,
      y,
      z,
      false,
    );
  // A rod with local Y along the line, also used for articulated tools.
  const bar = (p, c, a, b, r, ink = false) => {
    const rod = drum(p, c, 0, 0, 0, r, 1, r, 8, ink);
    return span(rod, V(...a), V(...b));
  };
  const glow = (color) => engine.mat(color, { emissive: color });
  function print(p, text, x, y, z, w, h, color = "#fffdec") {
    const label = engine.track(
      canvasTexture(512, Math.min(512, Math.max(64, Math.round((512 * h) / w))), (ctx, width, height) => {
        ctx.fillStyle = color;
        ctx.font = "900 " + height * 0.92 + 'px "Avenir Next", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, width / 2, height * 0.46, width * 0.98);
      }),
    );
    const material = new THREE.MeshBasicMaterial({ map: label.texture, transparent: true, depthWrite: false });
    return solid(
      p,
      geometry("p" + [w, h], () => new THREE.PlaneGeometry(w, h)),
      material,
      x,
      y,
      z,
      false,
    );
  }
  return { engine, box, drum, ball, pill, hoop, bar, glow, print };
}

const up = V(0, 1, 0);
export function span(rod, from, to) {
  rod.position.lerpVectors(from, to, 0.5);
  const d = to.clone().sub(from);
  rod.scale.y = Math.max(0.001, d.length());
  rod.quaternion.setFromUnitVectors(up, d.normalize());
  return rod;
}
