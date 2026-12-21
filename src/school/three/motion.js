import { carrierFor } from "../teams.js";
import { constrain } from "./clearance.js";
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
const spin = (p, t) => {
  grow(p, t);
  p.rotation.y += 2 * PI * (1 - smooth(t));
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
const print = (p, t) => {
  grow(p, t);
  p.scale.x = 0.1 + 0.9 * smooth(t * 2);
};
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
  up: grow,
  down: sweep("y", -1),
  wipe: across,
  right: across,
  left: sweep("x", -1),
  tip: tilt,
  hinge,
  unfold,
  slide,
  drop,
  arc,
  pair,
  punch,
  swing,
  print,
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
    p.rotation.y += 0.48 * bell(t);
  },
  twist: spin,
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
    p.position.x -= 1.5 * (1 - smooth(t));
    p.scale.setScalar(Math.max(0.002, smooth(t * 2)));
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
    p.scale.x = Math.max(0.002, smooth(t));
    p.position.y += 0.47 * bell(t);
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
    p.position.y += 0.3 * bell(t);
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
    grow(p, t);
    p.rotation.y += PI * (1 - t);
  },
  tune(p, t) {
    p.rotation.y += PI * 1.5 * (1 - smooth(t));
    p.rotation.z += 0.43 * bell(4 * t) * (1 - t);
  },
  send: sweep("y", -1),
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
    grow(p, t);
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
      p.position.y -= 3 * (1 - smooth(t));
      p.position.x += 0.34 * bell(t * 2);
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

export function resetPiece(piece) {
  piece.visible = true;
  piece.position.copy(piece.rest);
  piece.rotation.copy(piece.angles);
  piece.scale.setScalar(1);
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
    p.visible = t >= pickup.from;
    if (pickup.rack) {
      const up = smooth(travel / 0.37);
      const across = smooth((travel - 0.18) / 0.7);
      p.position.addScaledVector(pickup.offset, 1 - across);
      p.position.z = p.rest.z + pickup.offset.z * (1 - smooth((travel - 0.09) / 0.54));
      p.position.y = p.rest.y + (pickup.offset.y + up * pickup.lift) * (1 - smooth((travel - 0.73) / 0.27));
    } else p.position.addScaledVector(pickup.offset, 1 - travel);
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
  if (track.bay) constrain(p, track.bay);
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
  if (["up", "print", "wire", "antenna", "gate"].includes(track.move)) local.y = p.offset.y + extent.y * 0.5;
  if (["scan", "wipe", "right", "engrave", "left", "erase"].includes(track.move))
    local.x += ((["left", "erase"].includes(track.move) ? -1 : 1) * extent.x) / 2;
  // The bounding box was measured in the rest orientation.
  local.applyQuaternion(p.quaternion.clone().setFromEuler(p.angles).invert());
  local.multiply(p.scale).applyQuaternion(p.quaternion);
  return V().copy(p.parent.position).add(p.position).add(local);
}
