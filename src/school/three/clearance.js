import * as THREE from "three";
import { V } from "./kit.js";
import { overlaps, placed, shapeOf, swept } from "./collide.js";
import { hoistHeight, phase, resetPiece, sample } from "./motion.js";

// World bounds of the moving rigid group. Include child offsets and
// rotations, including assemblies that pivot about an edge. Avoid a
// scene-tree traversal in the animation loop.
const pose = new THREE.Matrix4(),
  part = new THREE.Matrix4(),
  child = new THREE.Box3();
const result = new THREE.Box3(),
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
  // A floor finish is rolled out in place, so it is not part of the load.
  const finish = piece.getObjectByName("finish");
  piece.traverse((m) => {
    if (!m.isMesh || m.userData.outline || m.parent === finish) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    solids.push({
      mesh: m,
      bounds: m.geometry.boundingBox,
      shape: shapeOf(m.geometry),
      transform: inverse.clone().multiply(m.matrixWorld),
    });
  });
  return solids;
}

// A load may come as close to its neighbours as it ends up, and no closer.
const DEPTHS = [0.012, 0.03, 0.06, 0.12, 0.25];
const rest = new WeakMap();
const at = new THREE.Matrix4();
const still = new THREE.Matrix4();

export function restSolids(piece) {
  if (!rest.has(piece)) {
    at.makeRotationFromEuler(piece.angles).setPosition(offset.copy(piece.parent.position).add(piece.rest));
    rest.set(piece, placed(piece.solids, at));
  }
  return rest.get(piece);
}

function around(solids) {
  const box = new THREE.Box3();
  for (const solid of solids) box.union(solid.box);
  return box;
}

const homes = new WeakMap();
function homeBox(piece) {
  if (!homes.has(piece)) homes.set(piece, around(restSolids(piece)));
  return homes.get(piece);
}

// Everywhere a part gets to on its way in, with a little to spare. Nothing
// outside it needs a closer look.
function roomOf({ piece, pickup }) {
  const room = homeBox(piece).clone();
  if (!pickup) return room;
  for (const point of pickup.route ?? []) room.union(homeBox(piece).clone().translate(point));
  if (pickup.offset) room.union(homeBox(piece).clone().translate(pickup.offset));
  room.expandByScalar(0.3 + (pickup.bow?.length() ?? 0) + (pickup.turn ? piece.extent.length() / 2 : 0));
  room.max.y += pickup.rise || pickup.lift || 0;
  return room;
}

// The room a job has to move its loads in.
export class Space {
  constructor(task, solids) {
    this.tracks = task.schedule.tracks;
    this.solids = solids;
    this.joints = new Map();
    this.planned = [];
    this.pose = [];
    this.rival = [];
    this.stills = [{ pose: [], at: V(), turn: new THREE.Quaternion() }, { pose: [], at: V(), turn: new THREE.Quaternion() }];
  }

  // The finished work within reach of a load on any of its ways in.
  near(piece) {
    if (this.reach?.piece !== piece) {
      const swing = piece.extent.length() / 2;
      const region = new THREE.Box3().setFromCenterAndSize(piece.bounds.getCenter(V()), V(swing, swing, swing).multiplyScalar(2));
      region.expandByVector(V(3.1, 2, 4.2));
      this.reach = { piece, solids: this.solids.filter((solid) => solid.box.intersectsBox(region)) };
    }
    return this.reach.solids;
  }

  // Whether two solids are deeper into each other than in the finished work.
  clash(a, b, homeA, homeB) {
    if (!overlaps(a, b)) return false;
    let joints = this.joints.get(homeA);
    if (!joints) this.joints.set(homeA, (joints = new Map()));
    let depth = joints.get(homeB);
    if (depth === undefined) {
      depth = DEPTHS.find((skin) => !overlaps(homeA, homeB, skin)) ?? Infinity;
      joints.set(homeB, depth);
    }
    return depth === DEPTHS[0] || (depth < Infinity && overlaps(a, b, depth + 0.003));
  }

  hits(piece, pose, solids, homes = solids, box = around(pose)) {
    let own;
    for (let j = 0; j < solids.length; j++) {
      const solid = solids[j];
      if (!box.intersectsBox(solid.box)) continue;
      own ??= restSolids(piece);
      for (let i = 0; i < pose.length; i++) if (this.clash(pose[i], solid, own[i], homes[j])) return true;
    }
    return false;
  }

  place(track, into = []) {
    const { piece } = track;
    at.compose(offset.copy(piece.parent.position).add(piece.position), piece.quaternion, piece.scale);
    return placed(piece.solids, at, into);
  }

  // The load at one moment, drawn out to where it is at the next.
  stretch(track, t, next) {
    const { route } = track.pickup;
    const kept = this.stills.find((still) => still.track === track && still.t === t && still.route === route);
    const now = kept ?? this.still(track, t, this.stills[0]);
    const then = this.still(track, next, this.stills.find((still) => still !== now));
    now.track = null;
    if (now.turn.angleTo(then.turn) > 0.001) return now.pose;
    const sweep = then.at.clone().sub(now.at);
    for (const solid of now.pose) {
      solid.sweep = sweep;
      solid.box.union(child.copy(solid.box).translate(sweep));
    }
    return now.pose;
  }

  still(track, t, into) {
    sample(track, t);
    into.at.copy(track.piece.position);
    into.turn.copy(track.piece.quaternion);
    this.place(track, into.pose);
    return Object.assign(into, { track, t, route: track.pickup.route });
  }

  // A part that is made in place is only in the way as far as it has got.
  made({ piece }) {
    piece.updateWorldMatrix(true, true);
    const rest = restSolids(piece);
    const solids = [];
    const homes = [];
    piece.solids
      .filter((solid) => solid.shape)
      .forEach((solid, i) => {
        for (let at = solid.mesh; at && at !== piece; at = at.parent) if (!at.visible) return;
        solids.push(placed([{ ...solid, transform: still }], solid.mesh.matrixWorld)[0]);
        homes.push(rest[i]);
      });
    return { solids, homes };
  }

  // Whether the load clears the finished work on a straight way in.
  glides(track, points) {
    const { piece } = track;
    const legs = [...points, V()];
    for (let i = legs.length - 1; i > 0; i--) {
      const from = legs[i];
      const sweep = legs[i - 1].clone().sub(from);
      at.makeRotationFromEuler(piece.angles).setPosition(offset.copy(piece.parent.position).add(piece.rest).add(from));
      const way = swept(placed(piece.solids, at, this.pose), sweep);
      if (this.hits(piece, way, this.near(piece))) return false;
    }
    return true;
  }

  // Clear of the finished work all the way from the hold to the socket.
  fits(track) {
    const { piece, pickup, start, end } = track;
    const { from, rise } = pickup;
    pickup.from = pickup.rise = 0;
    const { route = [V(), V()] } = pickup;
    const length = route.slice(1).reduce((sum, to, i) => sum + to.distanceTo(route[i]), 0);
    const steps = Math.round(Math.min(46, Math.max(16, length / 0.08)));
    const floor = Math.min(0, piece.bounds.min.y) - 0.002;
    const room = roomOf(track);
    const near = this.near(piece).filter((solid) => solid.box.intersectsBox(room));
    const check = (i) => {
      // It is on its way from the pickup until three quarters.
      const from = start ? 0.21 : 0;
      const at = (n) => start + (end - start) * (from + (0.74 - from) * (Math.min(steps, n) / steps));
      const pose = this.stretch(track, at(i), at(i + 1));
      return !pose.some((solid) => solid.box.min.y < floor) && !this.hits(piece, pose, near);
    };
    // Similar ways in tend to fail at the same point, so look there first.
    let clear = check(Math.round((this.tight ?? 0) * steps));
    for (let i = 0; clear && i <= steps; i++) {
      clear = check(i);
      if (!clear) this.tight = i / steps;
    }
    resetPiece(piece);
    Object.assign(pickup, { from, rise });
    return clear;
  }

  // Open sky over the hold, for the load and for the cable that brings it.
  open(track) {
    const { piece, pickup, start } = track;
    sample(track, start);
    piece.position.y -= hoistHeight(pickup, start);
    const pose = this.place(track, this.pose);
    const box = around(pose);
    const way = swept(pose, V(0, pickup.rise));
    resetPiece(piece);
    const middle = box.getCenter(offset);
    const cable = new THREE.Box3(
      V(middle.x - 0.05, box.max.y + 0.02, middle.z - 0.05),
      V(middle.x + 0.05, box.max.y + 30, middle.z + 0.05),
    );
    const standing = [...this.solids];
    for (const other of this.planned) if (other.end <= start) standing.push(...restSolids(other.piece));
    return !standing.some((solid) => overlaps(boxSolid(cable), solid)) && !this.hits(piece, way, standing);
  }

  // Clear of the job's other loads, for as long as both are on screen.
  meets(track) {
    const { piece, pickup, end } = track;
    const room = roomOf(track);
    const others = this.planned.filter((other) => other !== track && roomOf(other).intersectsBox(room));
    if (!others.length) return true;
    let clear = true;
    const steps = Math.ceil(20 + 76 * (end - pickup.from));
    for (let i = 0; clear && i <= steps; i++) {
      const t = pickup.from + ((end - pickup.from) * i) / steps;
      const pose = this.stretch(track, t, Math.min(end, t + (end - pickup.from) / steps));
      const box = around(pose);
      for (const other of others) {
        if ((other.pickup?.from ?? other.start) > t) continue;
        let homes = restSolids(other.piece);
        let solids = homes;
        const moving = phase(other, t) < 1;
        if (moving) {
          sample(other, t);
          if (other.pickup) solids = this.place(other, this.rival);
          else ({ solids, homes } = this.made(other));
          resetPiece(other.piece);
        }
        if (!moving && !box.intersectsBox(homeBox(other.piece))) continue;
        if (this.hits(piece, pose, solids, homes, box)) {
          clear = false;
          break;
        }
      }
    }
    resetPiece(piece);
    return clear;
  }
}

export function boxSolid(box) {
  return {
    shape: { kind: "box", center: box.getCenter(V()), half: box.getSize(V()).multiplyScalar(0.5) },
    matrix: new THREE.Matrix4(),
    scale: [1, 1, 1],
    box,
  };
}
