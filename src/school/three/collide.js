import * as THREE from "three";

// Exact overlap tests for the solids the campus is made of. A bounding box
// is far too large for a pitched roof, a gable or a leaning ladder, so parts
// are compared by their real shape. Each shape only has to say which of its
// points lies furthest in a direction, and GJK does the rest.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// The convex shape of a mesh in its own coordinates. Lettering is a decal on
// a face, not something to bump into.
export function shapeOf(geometry) {
  const { type, parameters: p } = geometry;
  if (type === "PlaneGeometry") return null;
  if (type === "CylinderGeometry") return { kind: "drum", top: p.radiusTop, base: p.radiusBottom, half: p.height / 2, sides: p.radialSegments };
  if (type === "SphereGeometry") return { kind: "ball", radius: p.radius };
  const box = geometry.boundingBox ?? (geometry.computeBoundingBox(), geometry.boundingBox);
  return { kind: "box", center: box.getCenter(V()), half: box.getSize(V()).multiplyScalar(0.5) };
}

const local = V();
// Furthest point of a solid in world direction d. `skin` is taken off the
// outside first, so solids that merely touch or press together don't count.
function support(solid, d, skin, out) {
  const m = solid.matrix.elements;
  const { shape, scale } = solid;
  local.set(
    m[0] * d.x + m[1] * d.y + m[2] * d.z,
    m[4] * d.x + m[5] * d.y + m[6] * d.z,
    m[8] * d.x + m[9] * d.y + m[10] * d.z,
  );
  const trim = (length, axis) => Math.max(length * 0.15, length - skin / scale[axis]);
  if (shape.kind === "box") {
    const { center, half } = shape;
    out.set(
      center.x + Math.sign(local.x || 1) * trim(half.x, 0),
      center.y + Math.sign(local.y || 1) * trim(half.y, 1),
      center.z + Math.sign(local.z || 1) * trim(half.z, 2),
    );
  } else if (shape.kind === "ball") {
    out.copy(local).normalize();
    out.set(out.x * trim(shape.radius, 0), out.y * trim(shape.radius, 1), out.z * trim(shape.radius, 2));
  } else {
    // Three- and four-sided drums are the gables and the spire.
    const { top, base, half, sides } = shape;
    const angle = Math.atan2(local.x, local.z);
    const step = (2 * Math.PI) / sides;
    const near = sides > 8 ? angle : Math.round(angle / step) * step;
    const x = Math.sin(near);
    const z = Math.cos(near);
    const across = local.x * x + local.z * z;
    const h = trim(half, 1);
    const inset = skin / Math.min(scale[0], scale[2]) / Math.cos(Math.PI / Math.max(3, sides));
    const cut = (r) => Math.max(r * 0.15, r - inset);
    const up = across * cut(top) + local.y * h >= across * cut(base) - local.y * h;
    const r = cut(up ? top : base);
    out.set(x * r, up ? h : -h, z * r);
  }
  out.applyMatrix4(solid.matrix);
  return solid.sweep && solid.sweep.dot(d) > 0 ? out.add(solid.sweep) : out;
}

// The same solids drawn out along a straight move, for one exact test of the
// whole way instead of many along it.
export function swept(solids, sweep) {
  return solids.map((solid) => ({ ...solid, sweep, box: solid.box.clone().union(solid.box.clone().translate(sweep)) }));
}

const a = V(), b = V(), ab = V(), ac = V(), ad = V(), ao = V(), n = V(), dir = V(), centre = V();
const cross = (u, v) => n.crossVectors(u, v);

export function overlaps(one, two, skin = 0.012) {
  if (!one.box.intersectsBox(two.box)) return false;
  const far = () => support(one, dir, skin, a).sub(support(two, dir.negate(), skin, b)).clone();
  one.box.getCenter(dir).sub(two.box.getCenter(centre));
  if (dir.lengthSq() < 1e-9) dir.set(1, 0, 0);
  let simplex = [far()];
  dir.copy(simplex[0]).negate();
  for (let i = 0; i < 32; i++) {
    if (dir.lengthSq() < 1e-14) return true;
    const heading = dir.clone();
    const next = far();
    if (next.dot(heading) < 0) return false;
    simplex.unshift(next);
    simplex = nearest(simplex);
    if (!simplex) return true;
  }
  return false;
}

// Keep the feature of the simplex closest to the origin and aim at it. The
// newest point comes first. Null means the origin is inside.
function nearest(s) {
  const p = s[0];
  ao.copy(p).negate();
  if (s.length === 2) {
    ab.subVectors(s[1], p);
    if (ab.dot(ao) > 0) {
      dir.copy(cross(ab, ao)).cross(ab);
      if (dir.lengthSq() < 1e-14) dir.set(ab.y, -ab.x, 0).lengthSq() < 1e-14 && dir.set(0, ab.z, -ab.y);
      return s;
    }
    dir.copy(ao);
    return [p];
  }
  if (s.length === 3) return triangle(p, s[1], s[2]);
  const [, q, r, t] = s;
  for (const [u, v, w] of [[q, r, t], [r, t, q], [t, q, r]]) {
    ab.subVectors(u, p);
    ac.subVectors(v, p);
    ad.subVectors(w, p);
    cross(ab, ac);
    if (n.dot(ad) > 0) n.negate();
    if (n.dot(ao) > 0) return triangle(p, u, v);
  }
  return null;
}

function triangle(p, q, r) {
  ab.subVectors(q, p);
  ac.subVectors(r, p);
  const face = cross(ab, ac).clone();
  if (V().crossVectors(face, ac).dot(ao) > 0) {
    if (ac.dot(ao) > 0) {
      dir.crossVectors(ac, ao).cross(ac);
      return [p, r];
    }
  } else if (V().crossVectors(ab, face).dot(ao) <= 0) {
    if (face.dot(ao) > 0) {
      dir.copy(face);
      return [p, q, r];
    }
    dir.copy(face).negate();
    return [p, r, q];
  }
  if (ab.dot(ao) > 0) {
    dir.crossVectors(ab, ao).cross(ab);
    return [p, q];
  }
  dir.copy(ao);
  return [p];
}

// The upright box around a box that has been turned and moved: its middle, and
// how far it reaches along each axis.
function boxAround({ min, max }, e, into) {
  const x = (min.x + max.x) / 2, y = (min.y + max.y) / 2, z = (min.z + max.z) / 2;
  const a = (max.x - min.x) / 2, b = (max.y - min.y) / 2, c = (max.z - min.z) / 2;
  const mx = e[0] * x + e[4] * y + e[8] * z + e[12];
  const my = e[1] * x + e[5] * y + e[9] * z + e[13];
  const mz = e[2] * x + e[6] * y + e[10] * z + e[14];
  const rx = Math.abs(e[0]) * a + Math.abs(e[4]) * b + Math.abs(e[8]) * c;
  const ry = Math.abs(e[1]) * a + Math.abs(e[5]) * b + Math.abs(e[9]) * c;
  const rz = Math.abs(e[2]) * a + Math.abs(e[6]) * b + Math.abs(e[10]) * c;
  into.min.set(mx - rx, my - ry, mz - rz);
  into.max.set(mx + rx, my + ry, mz + rz);
}

// Place the solids of a part (see `measure` in clearance.js) for one pose.
// Pass the last result back in to move the same solids again.
const column = V();
const length = (e, i) => Math.max(1e-6, column.set(e[i], e[i + 1], e[i + 2]).length());
export function placed(solids, pose, into = []) {
  let n = 0;
  for (const { shape, bounds, transform } of solids) {
    if (!shape) continue;
    const solid = (into[n++] ??= { matrix: new THREE.Matrix4(), scale: [1, 1, 1], box: new THREE.Box3() });
    solid.shape = shape;
    solid.sweep = null;
    const e = solid.matrix.multiplyMatrices(pose, transform).elements;
    solid.scale[0] = length(e, 0);
    solid.scale[1] = length(e, 4);
    solid.scale[2] = length(e, 8);
    boxAround(bounds, e, solid.box);
  }
  into.length = n;
  return into;
}
