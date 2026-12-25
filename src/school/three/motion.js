import * as THREE from "three";
import { carrierFor } from "../teams.js";
import { PI, V } from "./kit.js";

export const clamp = (t) => Math.min(1, Math.max(0, t));
export const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const bell = (t) => Math.sin(PI * t);
const sweep =
  (axis, dir = 1) =>
  (p, t) => {
    const progress = smooth(t);
    p.scale[axis] = Math.max(0.002, progress);
    p.position[axis] -= (1 - progress) * ((dir * p.extent[axis]) / 2 + p.offset[axis]);
  };
const grow = sweep("y"),
  across = sweep("x");
const drop = (p, t) => {
  p.position.y += 2 * (1 - t * t) + 0.11 * Math.abs(Math.sin(3 * PI * t)) * bell(t);
};
const slide = (p, t) => {
  p.position.x += 2.5 * (1 - smooth(t));
};
const plant = (p, t) => {
  const k = smooth(t);
  p.scale.setScalar(Math.max(0.001, k + 0.13 * bell(k * 2) * k));
  p.rotation.z += 0.24 * bell(t * 2);
};
const tilt = (p, t) => {
  p.rotation.x += 1.44 * (1 - smooth(t));
};
const brighten = (p, t) => {
  p.scale.setScalar(Math.max(0.001, smooth(t * 2) + 0.2 * bell(t * 3) * bell(t)));
};
const pair = (p, t, i) => {
  p.position.x += (i % 2 ? 1 : -1) * 1.85 * (1 - smooth(t));
  p.position.y += 0.36 * bell(t);
};
const drill = (p, t) => {
  p.rotation.y += PI * 2 * (1 - smooth(t));
  p.position.y += 1 - smooth(t);
};
const arc = (p, t, i) => {
  pair(p, t, i);
  p.position.y += 1.32 * bell(t);
  p.rotation.z += 0.34 * bell(t * 2);
};
const punch = (p, t) => {
  p.position.y += 1.31 * (1 - smooth(t * 1.55)) + 0.17 * bell(clamp((t - 0.65) / 0.35));
};
// Grow a part along one of its own axes. Every solid grows inside its own
// finished outline, so nothing is squashed into the work around it.
const build =
  (axis, dir = 1) =>
  (p, t) => {
    const own = (p.userData.grown ??= outline(p));
    const from = own.box[dir > 0 ? "min" : "max"][axis];
    const to = own.box[dir > 0 ? "max" : "min"][axis];
    const at = from + (to - from) * smooth(t);
    p.userData.edge = { axis, at };
    for (const { child, position, scale, box, round, upright, slopes } of own.children) {
      const near = box[dir > 0 ? "min" : "max"][axis];
      const far = box[dir > 0 ? "max" : "min"][axis];
      const k = Math.max(0.001, clamp((at - near) / (far - near || dir * 0.01)));
      child.visible = k > 0.001;
      child.scale.copy(scale);
      child.position.copy(position);
      if (upright[axis] && !round) {
        child.scale[axis] *= k;
        child.position[axis] = near + (position[axis] - near) * k;
      } else if (round) {
        child.scale.multiplyScalar(k);
        child.position.sub(box.getCenter(point)).multiplyScalar(k).add(point);
      } else {
        // A slope is extended from its foot, along its own length. Anything
        // that tapers grows out of its foot in all directions.
        const { along, foot } = slopes[axis + dir];
        if (along) child.scale[along] *= k;
        else child.scale.multiplyScalar(k);
        child.position.addScaledVector(foot, 1 - k);
      }
    }
  };
const probe = V();
// For growth along each axis: which of a tilted part's own axes climbs that
// way the most, and where its foot is, seen from the part's origin.
function slopesOf(child, own, straight, spin) {
  const slopes = {};
  const corners = [];
  child.traverse((mesh) => {
    const at = !mesh.userData.outline && mesh.geometry?.attributes.position;
    if (!at) return;
    const matrix = child.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
    for (let i = 0; i < at.count; i++)
      corners.push(V().fromBufferAttribute(at, i).applyMatrix4(matrix).multiply(child.scale));
  });
  for (const axis of ["x", "y"]) {
    const rise = {};
    for (const along of ["x", "y", "z"]) {
      const span = V();
      span[along] = (own.max[along] - own.min[along]) * child.scale[along];
      rise[along] = span.applyQuaternion(spin);
    }
    const along = Object.keys(rise).reduce((a, b) => (Math.abs(rise[b][axis]) > Math.abs(rise[a][axis]) ? b : a));
    for (const dir of [1, -1]) {
      const foot = V();
      if (straight(along)) {
        foot[along] = own[rise[along][axis] * dir > 0 ? "min" : "max"][along] * child.scale[along];
        slopes[axis + dir] = { along, foot: foot.applyQuaternion(child.quaternion) };
        continue;
      }
      const height = corners.map((p) => probe.copy(p).applyQuaternion(spin)[axis] * dir);
      const end = height.reduce((least, h) => Math.min(least, h), Infinity);
      const edge = corners.filter((_, i) => height[i] < end + 0.03);
      foot.copy(edge.reduce((sum, p) => sum.add(p), foot).divideScalar(edge.length));
      slopes[axis + dir] = { foot: foot.applyQuaternion(child.quaternion) };
    }
  }
  return slopes;
}
// The parts of a piece and the room each one takes, in the piece's own axes.
function outline(piece) {
  piece.updateWorldMatrix(true, true);
  const inverse = piece.matrixWorld.clone().invert();
  const turned = piece.getWorldQuaternion(new THREE.Quaternion()).invert();
  // The layers of a tilted panel are extended one by one.
  const layered = (child) => child.isGroup && Math.abs(child.quaternion.w) < 0.9999 && child.children.every((c) => c.isMesh);
  const all = piece.children.flatMap((child) => (layered(child) ? child.children.filter((c) => !c.userData.outline) : [child]));
  const children = all.map((child) => {
    const box = new THREE.Box3();
    const own = new THREE.Box3();
    let round = false;
    const shapes = [];
    child.traverse((mesh) => {
      if (!mesh.isMesh || mesh.userData.outline) return;
      round ||= mesh.geometry.type === "SphereGeometry";
      shapes.push(mesh);
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      box.union(mesh.geometry.boundingBox.clone().applyMatrix4(inverse.clone().multiply(mesh.matrixWorld)));
      own.union(mesh.geometry.boundingBox.clone().applyMatrix4(child.matrixWorld.clone().invert().multiply(mesh.matrixWorld)));
    });
    // The same all the way along, so it can be made longer without a bulge.
    const straight = (along) => {
      const { type } = shapes[0]?.geometry ?? {};
      return shapes.length === 1 && shapes[0] === child && (/Box/.test(type) || (along === "y" && type === "CylinderGeometry"));
    };
    const spin = turned.clone().multiply(child.getWorldQuaternion(new THREE.Quaternion()));
    const { x, y, z } = new THREE.Euler().setFromQuaternion(spin);
    const level = child.parent === piece && Math.abs(x) + Math.abs(z) < 0.001;
    const upright = { y: level, x: level && Math.abs(y) < 0.001 };
    const slopes = slopesOf(child, own, straight, spin);
    return { child, position: child.position.clone(), scale: child.scale.clone(), box, round, upright, slopes };
  });
  return { children, box: children.reduce((all, { box }) => all.union(box), new THREE.Box3()) };
}
const rise = build("y");
const turn = (p, t) => {
  p.rotation.z += PI * 2 * (1 - smooth(t));
};
const swing = (p, t) => {
  p.position.y += 1.44 * (1 - smooth(t));
  p.rotation.z += 0.55 * Math.sin(t * 10) * (1 - t);
};
const strobe = (p, t) => {
  p.scale.setScalar(Math.max(0.002, smooth(t * 3) * (0.9 + 0.1 * Math.cos(6 * PI * t))));
};
const unfold = (p, t) => {
  p.rotation.x += PI * 0.5 * (1 - smooth(t));
  p.position.y += 1.8 * (1 - t);
};

const hinge = (p, t) => {
  p.rotation.y += (p.rest.x < 0 ? 1 : -1) * 1.3 * (1 - smooth(t));
};
const route = (p, t, sign) => {
  p.position.x += sign * bell(t) * 1.13;
  p.position.z += 2.55 * (1 - smooth(t));
};

// Moves are sampled from rest, never integrated from the previous frame.
// This also makes a skipped, interrupted or replayed build deterministic.
export const moves = {
  up: rise,
  down: build("y", -1),
  wipe: build("x"),
  right: build("x"),
  left: build("x", -1),
  tip: tilt,
  hinge,
  unfold,
  slide,
  drop,
  arc,
  pair,
  punch,
  swing,
  print: rise,
  lift(p, t) {
    p.position.y += 2.3 * (1 - smooth(t));
    p.position.z += 1.06 * bell(t);
  },
  slot(p, t) {
    p.position.z += 2 * (1 - smooth(t));
    p.rotation.y += 0.21 * bell(t);
  },
  cap(p, t) {
    drop(p, t);
    p.rotation.y += (PI / 2) * (1 - smooth(t));
  },
  return(p, t) {
    p.position.z += 1.75 * bell(t);
    p.position.x -= 2.42 * (1 - smooth(t));
  },
  stack(p, t) {
    p.position.y += (1 - smooth(t)) * 0.92;
    p.position.x -= 0.91 * (1 - smooth(t * 1.7));
  },
  arrow(p, t) {
    grow(p, t);
    p.rotation.z -= 0.67 * (1 - smooth(t));
  },
  snap(p, t) {
    p.position.z += 1.2 * (1 - smooth(t));
    p.scale.setScalar(1 + 0.17 * bell(t * 2));
  },
  flash: brighten,
  forkL: (p, t) => route(p, t, -1),
  forkR: (p, t) => route(p, t, 1),
  sink(p, t) {
    p.position.y += 0.86 * (1 - smooth(t));
    p.rotation.x -= 0.34 * bell(t);
  },
  guard(p, t) {
    p.position.z += 1.6 * (1 - smooth((t - 0.46) * 1.85));
    p.position.x += 0.18 * bell(clamp(t * 2.3) * 2);
  },
  orbit(p, t) {
    p.position.x += 1.28 * bell(t * 2);
    p.position.z += 0.83 * (1 - Math.cos(2 * t * PI));
    p.position.y += 1.5 * (1 - t);
  },
  scan(p, t) {
    p.scale.x = Math.max(0.002, smooth(t));
  },
  twist: rise,
  pulse: strobe,
  screw: drill,
  center(p, t) {
    p.scale.x = Math.max(0.002, smooth(t));
    p.scale.y = Math.max(0.002, smooth(t * 2));
  },
  jam(p, t) {
    p.position.x += 0.82 * (1 - smooth(t)) + 0.19 * Math.sin(23 * t) * bell(t);
    p.position.z += 1 - smooth(t);
  },
  shift(p, t) {
    p.position.x += p.extent.x * (1 - smooth(t));
  },
  diagonal(p, t) {
    p.rotation.z += 1.33 * (1 - smooth(t));
    p.position.y -= 0.7 * (1 - smooth(t));
  },
  engrave(p, t) {
    across(p, t);
    p.position.z += 0.32 * bell(t);
  },
  rafter(p, t) {
    // A full sheet rolls down onto the ridge under the two slings.
    p.rotation.z += 0.22 * (1 - smooth(t));
  },
  fold(p, t) {
    if (p.angles.z !== 0) p.rotation.z += 1.28 * (1 - smooth(t));
    else p.rotation.z += (p.rest.x < 0 ? 1 : -1) * 1.4 * (1 - smooth(t));
    p.position.y += 1.1 * (1 - t);
  },
  copy(p, t) {
    // Each copy swells from its own middle, where it will stand.
    const k = Math.max(0.002, smooth(t * 1.4));
    p.scale.setScalar(k);
    p.position.addScaledVector(p.offset, 1 - k);
  },
  patch(p, t) {
    p.position.z += 1.14 * (1 - smooth(t));
    p.rotation.z += 0.22 * bell(t * 3);
  },
  step(p, t) {
    p.position.y += 0.46 * bell(t);
    p.position.z += 1.46 * (1 - smooth(t));
  },
  banner(p, t) {
    // It sags from the ceiling until the last hook is up.
    p.scale.x = Math.max(0.002, smooth(t));
    p.position.y -= 0.24 * bell(t) + 0.12 * (1 - smooth((t - 0.8) / 0.2));
  },
  roll(p, t) {
    p.rotation.z -= 0.63 * (1 - smooth(t));
    p.position.x -= 2 * (1 - smooth(t));
    p.position.y += 0.71 * (1 - smooth(t));
  },
  canopy(p, t) {
    p.rotation.x += 1.43 * (1 - smooth(t));
    p.scale.z = Math.max(0.01, smooth(t));
  },
  light: brighten,
  clamp(p, t) {
    p.scale.x = 0.18 + 0.82 * smooth(t) + 0.28 * bell(t) ** 2;
  },
  overflow(p, t) {
    p.scale.x = 1 + 0.6 * (1 - smooth(t));
    p.position.z += 0.24 * (1 - smooth(t));
  },
  spread(p, t) {
    p.scale.x = Math.max(0.002, smooth(t));
    p.position.x -= Math.sign(p.rest.x) * p.extent.x * 0.5 * (1 - smooth(t));
    p.position.z += 0.26 * bell(t);
  },
  type(p, t) {
    p.scale.y = Math.max(0.01, Math.ceil(t * 8) / 8);
    p.position.z += 0.2 * (1 - smooth((t - 0.7) / 0.3));
  },
  erase(p, t) {
    p.scale.x = Math.max(0.002, smooth(t));
    p.position.x += (p.extent.x / 2) * (1 - smooth(t));
  },
  flip(p, t) {
    p.rotation.x += PI * (1 - smooth(t));
    p.position.z += 0.56 * bell(t);
  },
  stamp(p, t) {
    p.position.z += 1.55 * (1 - smooth(t * 1.62)) + 0.11 * bell(clamp((t - 0.62) * 2.63));
  },
  ratchet(p, t) {
    p.rotation.x -= 1.26 * (1 - Math.floor(t * 6) / 6);
  },
  ripple(p, t) {
    p.rotation.x -= 1.45 * (1 - smooth(t));
    p.position.y += 0.56 * bell(t);
  },
  accordion(p, t) {
    p.position.x *= smooth(t);
    p.rotation.y += (1 - smooth(t)) * (p.rest.x < 0 ? 1 : -1) * 1.49;
  },
  sync(p, t) {
    p.rotation.x -= 1.37 * (1 - smooth(t));
    p.scale.z = 0.1 + 0.9 * smooth(t);
  },
  prepend(p, t) {
    p.position.x += 1.25 * (1 - smooth(t));
    p.position.y -= 0.81 * (1 - smooth(t));
  },
  keyed(p, t, i) {
    p.position.x *= 2 * smooth(t) - 1;
    p.position.z += (1 + (i % 3) * 0.75) * bell(t);
  },
  seed: plant,
  bloom(p, t) {
    plant(p, t);
    p.rotation.y += PI * (1 - smooth(t));
  },
  neon(p, t) {
    p.scale.x = Math.max(0.002, smooth(t * 2));
    p.scale.y = 0.09 + 0.91 * smooth((t - 0.35) * 1.54);
  },
  antenna(p, t) {
    rise(p, t);
    p.rotation.y += PI * (1 - t);
  },
  tune(p, t) {
    p.rotation.y += PI * 1.5 * (1 - smooth(t));
    p.rotation.z += 0.43 * bell(4 * t) * (1 - t);
  },
  send: build("y", -1),
  seal(p, t) {
    p.rotation.x -= 1.33 * (1 - smooth(t));
    p.position.z += 0.64 * (1 - smooth(t));
  },
  lock(p, t) {
    turn(p, t);
    p.position.z += 0.47 * (1 - smooth(t));
  },
  rack(p, t) {
    p.position.z += 2.1 * (1 - smooth(t));
    p.position.y -= 0.23 * bell(t);
  },
  catch(p, t) {
    p.position.y += 1.76 * (1 - smooth(t * 1.43));
    p.rotation.z += 0.35 * bell(t * 2);
  },
  gate(p, t) {
    grow(p, t);
    p.rotation.y += (PI / 2) * (1 - smooth(t));
  },
  beacon: strobe,
  bell(p, t) {
    drop(p, t);
    p.position.x += 0.23 * bell(t * 3) * t;
  },
  clock(p, t, i) {
    p.rotation.z += PI * 2 * (i === 1 ? 2 : 1) * (1 - smooth(t));
  },
  wire(p, t) {
    rise(p, t);
    p.rotation.y += 0.8 * bell(t);
  },
  wave(p, t) {
    across(p, t);
    p.rotation.y += 0.47 * Math.sin(4 * PI * t) * bell(t);
  },
  ribbon(p, t, i) {
    if (i < 2) {
      p.rotation.z *= smooth((t - 0.48) * 1.93);
    } else {
      // The balloons fill up one after another along the arch.
      p.scale.setScalar(Math.max(0.001, smooth(t * 2.1 - Math.abs(i - 6) * 0.23)));
    }
  },
  pave(p, t, i) {
    const dir = Math.floor(i / 7) % 2 ? -1 : 1;
    p.scale.x = Math.max(0.002, t);
    p.position.x -= ((1 - p.scale.x) * dir * p.extent.x) / 2;
  },
  puff(p, t) {
    punch(p, t);
    p.scale.x = 1 + 0.14 * bell(t * 2);
  },
  hingeX: tilt,
};

// The floor of a room rolls out from the foot of its wall.
export function rollOut(piece, t) {
  const finish = piece.getObjectByName("finish");
  if (!finish) return;
  finish.visible = t > 0.001;
  finish.scale.z = Math.max(0.001, t);
}

export function resetPiece(piece) {
  piece.visible = true;
  rollOut(piece, 1);
  piece.position.copy(piece.rest);
  piece.rotation.copy(piece.angles);
  piece.scale.setScalar(1);
  if (!piece.userData.edge) return;
  delete piece.userData.edge;
  for (const { child, position, scale } of piece.userData.grown.children) {
    child.position.copy(position);
    child.scale.copy(scale);
    child.visible = true;
  }
}

// Assign parallel runs to physical pilots. Rapid operations (e.g. printing
// floor tiles) have a continuous tool path instead of 42 takeoffs.
export function schedule(model, direction, id) {
  const { moves: sequence, crew } = direction;
  const pieces = model.children,
    count = pieces.length;
  const lanes = Array.from(crew, () => []);
  const common = sequence[0];
  const carrier = carrierFor.get(id);
  const joint = count === 1 || common === "ribbon" || carrier !== undefined;
  const runs = common === "ribbon" ? 1 : joint ? count : Math.ceil(count / crew.length);
  // Leave space for a wrist to release, clear the last socket and take
  // the next piece. Independent lanes can still work simultaneously.
  const duration =
    common === "pave" ? 11300 : id === 6 ? 4150 : Math.min(9300, 2600 + (runs - 1) * (joint ? 1160 : 850));
  pieces.forEach((piece, i) => {
    const move = sequence[Math.min(i, sequence.length - 1)];
    const lane = i % crew.length;
    const at = common === "ribbon" ? 0 : joint ? i : Math.floor(i / crew.length);
    let start = at / runs,
      end = (at + 1) / runs;
    // These traces need the exact cadence of the program. The input
    // value is a physical group of pieces before the update begins.
    if (id === 1) {
      // Lay rows at track speed, reserving time at both ends to change lanes.
      const row = Math.floor(i / 7);
      const column = i % 7;
      start = (row + tileTime(column)) / 6;
      end = (row + tileTime(column + 1)) / 6;
    } else if (id === 6) {
      start = i === 0 ? 0 : 0.36;
      end = i === 0 ? 0.43 : 0.96;
    } else if (id === 32) {
      const pass = Math.ceil(Math.log2(i + 1));
      start = pass / 4;
      end = (pass + 1) / 4;
      if (i >= 4) end = 0.91;
      if (i === 8) {
        start = 0.91;
        end = 1;
      } // cap
    } else if (id === 54) {
      start = [0, 0.23, 0.48][at];
      end = [0.23, 0.46, 0.94][at];
    } else if (id === 61 && (i === 3 || i === 5)) {
      // The sill is laid across all three panels, so it waits for the last.
      start = i === 3 ? 0.58 : 0.77;
      end = i === 3 ? 0.77 : 1;
    } else if (id === 125) {
      start = i / 4;
      end = (i + 1) / 4;
    }
    const track = { piece, i, move, start, end, carrier: carrier ?? lane, relay: carrier !== undefined };
    if (joint) lanes.forEach((l) => l.push(track));
    else lanes[lane].push(track);
  });
  const tracks = [...new Set(lanes.flat())];
  if (id === 32) {
    // Consecutive rings in a doubling pass travel as one threaded bundle.
    // Helo hooks the top, Wick guides the bottom into the socket.
    for (const track of tracks) {
      const pass = tracks.filter((other) => other.start === track.start);
      track.bundled = track !== pass.at(-1);
    }
    lanes.forEach((lane, i) => {
      lanes[i] = lane.filter((track, j) => (i === carrier ? !track.bundled : track.start !== lane[j - 1]?.start));
    });
  }
  return { duration, lanes, tracks };
}

// The first and last half tile absorb acceleration and braking. The
// remaining portion of the pass is reserved for indexing the next row.
const rowTime = 12.6;
const tileTime = (edge) => (edge === 0 ? 0 : edge === 7 ? 8 : edge + 0.5) / rowTime;
export function pavingDistance(t) {
  const u = clamp((t * rowTime) / 8) * 8;
  if (u < 1) return 0.5 * u * u;
  if (u > 7) return 7 - 0.5 * (8 - u) ** 2;
  return u - 0.5;
}

// Straight passes alternate direction. Stop, raise the drum, steer all
// wheels a quarter turn, move one row, square the wheels, lower the drum.
export function pavingPass(t) {
  const row = Math.min(5, Math.floor(t * 6));
  const u = t * 6 - row;
  const run = pavingDistance(u);
  const cross = clamp((u * rowTime - 8) / (rowTime - 8));
  const turn = row < 5 ? smooth(cross / 0.28) * smooth((1 - cross) / 0.28) : 0;
  const shift = row < 5 ? smooth((cross - 0.28) / 0.44) : 0;
  return {
    row,
    shift,
    turn,
    x: ((row % 2 ? 7 - run : run) - 3.5) * 1.04,
    z: (row + shift - 2.5) * 0.78,
    lift: smooth(cross / 0.19) * (row === 5 ? 1 : smooth((1 - cross) / 0.19)),
    flow: cross === 0,
    remaining: 1 - (row * 7 + run) / 42,
  };
}

export function phase(track, t) {
  return clamp((t - track.start) / (track.end - track.start));
}

export function hoistHeight(pickup, t) {
  return pickup.rise * (1 - smooth((t - pickup.from) / (pickup.until - pickup.from)));
}

// Both the wrist and the cargo use this clock. The receiving tool closes
// before the delivery hook peels away. The last few cm are a slow press.
export function placement(track, k) {
  const pick = track.start === 0 ? 0 : 0.22;
  const run = clamp((k - pick) / (0.72 - pick));
  return 0.91 * smooth(run / 0.78) + 0.09 * smooth((run - 0.72) / 0.28);
}

// A point on the way from the hold to the socket, by distance travelled.
// Averaging a short stretch either side rounds the corners off.
const point = V();
function onRoute(route, t) {
  const legs = route.slice(1).map((to, i) => to.distanceTo(route[i]));
  let left = t * legs.reduce((sum, leg) => sum + leg, 0);
  let i = 0;
  while (i < legs.length - 1 && left > legs[i]) left -= legs[i++];
  return point.lerpVectors(route[i], route[i + 1], legs[i] ? Math.min(1, left / legs[i]) : 1);
}
export function along(route, t) {
  const at = V();
  if (route.length === 2) return at.copy(onRoute(route, t));
  const reach = Math.min(0.09, t, 1 - t);
  for (const step of [-1, -0.5, 0, 0.5, 1]) at.addScaledVector(onRoute(route, t + step * reach), 0.2);
  return at;
}

export function sample(track, t) {
  const { piece: p, i, move, start, pickup } = track;
  const k = phase(track, t);
  resetPiece(p);
  p.visible = t >= start;
  if (k === 1) return k;
  if (move === "pave") {
    p.visible = t > start;
    const row = Math.floor(i / 7);
    moves.pave(p, clamp(pavingDistance(t * 6 - row) - (i % 7)), i);
    return k;
  }
  if (pickup) {
    const travel = placement(track, k);
    rollOut(p, smooth((k - 0.72) / 0.28));
    p.visible = t >= pickup.from;
    if (pickup.rack) {
      const up = smooth(travel / 0.37);
      const across = smooth((travel - 0.18) / 0.7);
      p.position.addScaledVector(pickup.offset, 1 - across);
      // Over to the ladder first, then in between its rails.
      if (pickup.offset.z) p.position.x = p.rest.x + pickup.offset.x * (1 - smooth((travel - 0.08) / 0.4));
      p.position.z = p.rest.z + pickup.offset.z * (1 - smooth((travel - 0.4) / 0.4));
      p.position.y = p.rest.y + (pickup.offset.y + up * pickup.lift) * (1 - smooth((travel - 0.73) / 0.27));
    } else p.position.add(along(pickup.route, travel));
    p.position.y += hoistHeight(pickup, t);
    if (pickup.turn) {
      // Apply just the joint rotation. The lift owns the translation.
      const at = p.position.clone();
      if (pickup.door) {
        // Seat the hinge pin, then swing the leaf out and latch it.
        p.rotation.y -= 0.94 * Math.sin(PI * smooth((k - 0.52) / 0.4));
      } else moves[move](p, travel, i);
      p.position.copy(at);
    }
    if (pickup.bow) p.position.addScaledVector(pickup.bow, Math.sin(PI * travel));
    return k;
  }
  // Printing, cable laying, compaction and the opening ceremony.
  moves[move](p, k, i);
  return k;
}

// World-space tool contact. For growing material follow the live edge,
// for carried material track its pivot through the actual rotation.
export function contact(track, base) {
  const p = track.piece;
  if (track.pickup) {
    const socket = track.pickup.sockets[base] ?? track.pickup.sockets.face;
    return socket.clone().applyQuaternion(p.quaternion).add(p.position).add(p.parent.position);
  }
  const local = p.offset.clone();
  const extent = p.extent;
  const high = base === "H";
  local.y += high ? extent.y * 0.5 : 0;
  if (!high) local.z += extent.z * 0.5;
  if (["scan", "engrave", "erase"].includes(track.move)) local.x += ((track.move === "erase" ? -1 : 1) * extent.x) / 2;
  // The bounding box was measured in the rest orientation.
  local.applyQuaternion(p.quaternion.clone().setFromEuler(p.angles).invert());
  if (p.userData.edge) local[p.userData.edge.axis] = p.userData.edge.at;
  local.multiply(p.scale).applyQuaternion(p.quaternion);
  return V().copy(p.parent.position).add(p.position).add(local);
}
