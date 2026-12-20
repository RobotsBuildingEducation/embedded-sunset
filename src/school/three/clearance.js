import * as THREE from "three";
import { V } from "./kit.js";

const axes = ["x", "y", "z"];

// For each wall, floor or earlier fitting, preserve a separating plane on
// the side where the new piece will be installed. Adjacent moving parts
// split the free space between them. The tools may reach into this cell.
export function bayFor(piece, obstacles, siblings) {
  const home = piece.bounds;
  const bay = new THREE.Box3(V(-Infinity, Math.min(0, home.min.y), -Infinity), V(Infinity, Infinity, Infinity));
  function separate(box, share) {
    if (box === home) return;
    let best = -Infinity,
      axis,
      max;
    for (const a of axes) {
      const positive = box.min[a] - home.max[a],
        negative = home.min[a] - box.max[a];
      if (positive > best) {
        best = positive;
        axis = a;
        max = true;
      }
      if (negative > best) {
        best = negative;
        axis = a;
        max = false;
      }
    }
    // Permit a fastener to enter its socket only to its seated depth.
    const reserve = best < 0 ? best : share ? best * 0.5 : 0;
    if (max) bay.max[axis] = Math.min(bay.max[axis], box.min[axis] - reserve);
    else bay.min[axis] = Math.max(bay.min[axis], box.max[axis] + reserve);
  }
  for (const b of obstacles) separate(b, false);
  for (const p of siblings) separate(p.bounds, true);
  return bay;
}

// World bounds of the moving rigid group. Include child offsets and
// rotations, including assemblies that pivot about an edge. Avoid a
// scene-tree traversal in the animation loop.
const pose = new THREE.Matrix4(),
  part = new THREE.Matrix4(),
  child = new THREE.Box3();
const result = new THREE.Box3(),
  size = V(),
  offset = V();

export function movingBounds(p) {
  pose.compose(offset.copy(p.parent.position).add(p.position), p.quaternion, p.scale);
  result.makeEmpty();
  for (const mesh of p.solids) {
    part.multiplyMatrices(pose, mesh.transform);
    result.union(child.copy(mesh.bounds).applyMatrix4(part));
  }
  return result;
}

export function measure(piece) {
  const inverse = piece.matrixWorld.clone().invert();
  const solids = [];
  piece.traverse((m) => {
    if (!m.isMesh || m.userData.outline) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    solids.push({ bounds: m.geometry.boundingBox, transform: inverse.clone().multiply(m.matrixWorld) });
  });
  return solids;
}

// Some bays are too shallow for a full-size rotating panel. Retract it
// while turning and extend it as it aligns, keeping the actual pivot.
export function constrain(piece, bay) {
  let box = movingBounds(piece);
  box.getSize(size);
  let fit = 1;
  for (const a of axes) {
    if (size[a] > 0.0001) fit = Math.min(fit, (bay.max[a] - bay.min[a]) / size[a]);
  }
  if (fit < 1) {
    piece.scale.multiplyScalar(Math.max(0.001, fit));
    box = movingBounds(piece);
  }
  for (const a of axes) {
    if (box.min[a] < bay.min[a]) piece.position[a] += bay.min[a] - box.min[a];
    else if (box.max[a] > bay.max[a]) piece.position[a] += bay.max[a] - box.max[a];
  }
}
