import * as THREE from "three";
import { V } from "./kit.js";
import { envelopes, reachOf } from "./builders.js";
import { boxSolid } from "./clearance.js";
import { overlaps, swept } from "./collide.js";
import { clamp, smooth } from "./motion.js";

// How the crew gets to a job and away again. Everybody starts outside the
// picture and comes in from the same side, the way they move: vehicles roll
// along the lane they will work in, flyers come over the rooftops and settle
// in front of the work, and the climber walks, or comes down its rope when
// the work is high. When the part is up they carry on out of the other side.
// Each way in is checked against the campus and the rest of the crew, and a
// blocked one gives way to the next.

const SAMPLES = 34;
// The street's own flower beds: nobody drives through them.
const BEDS = [
  [-28, -3.4, 6.3, 6.6],
  [3.4, 28, 6.3, 6.6],
  [-60, 60, 9.2, 10.2],
].map(([x0, x1, z0, z1]) => {
  const solid = boxSolid(new THREE.Box3(V(x0, 0.02, z0), V(x1, 0.7, z1)));
  return { box: solid.box, solids: [solid], bed: true };
});

// A camera standing where a shot will be taken from.
export function viewOf({ position, target }, fov, aspect) {
  const view = new THREE.PerspectiveCamera(fov, aspect, 0.1, 400);
  view.position.copy(position);
  view.lookAt(target);
  view.updateMatrixWorld();
  return view;
}

const probe = V();
// Outside a view's top edge, or one of its sides, down to the last corner.
function outside(view, box, axis, way) {
  const height = Math.tan((view.fov * Math.PI) / 360);
  const edge = axis === "y" ? height : height * view.aspect;
  for (let i = 0; i < 8; i++) {
    probe.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
    probe.applyMatrix4(view.matrixWorldInverse);
    // Behind the camera nothing shows.
    if (-probe.z > 0.2 && probe[axis] * way < -probe.z * edge) return false;
  }
  return true;
}

// How far someone has to be moved along an axis to be out of every view,
// from their place or from a lane beside it.
function distance(who, axis, way, views, lane = null) {
  const box = who.box.clone().expandByScalar(0.1);
  // It travels with its deck down.
  if (who.low !== undefined) box.min.y -= Math.max(0, who.spot.y - who.low);
  if (who.wheels) box.union(who.wheels);
  const step = V();
  step[axis] = way * 0.5;
  if (lane) box.translate(lane);
  box.translate(step.clone().multiplyScalar(8));
  let d = 4;
  for (; d < 44 && !views.every((view) => outside(view, box, axis, way)); d += 0.5) box.translate(step);
  return d;
}

// The ways in, as an offset from the spot at u = 0 (out of the picture) to
// u = 1 (in place). Everybody brakes evenly to a stop.
const brake = (u) => (1 - u) ** 2;

const roll = (side, far, stop = 1) => ({
  name: "roll",
  turn: [stop, 1 - stop],
  at: (u, to) => {
    to.offset.x = side * far * brake(clamp(u / stop));
    to.low = 1 - smooth((u - 0.52) / 0.48);
  },
});

// Along a clear lane nearer the street, a quarter turn while the deck goes
// up, then straight in.
const turnIn = (side, far, lane) => ({
  name: "turn in",
  turn: [0.44, 0.1],
  at: (u, to) => {
    to.offset.x = side * far * brake(clamp(u / 0.44));
    to.offset.z = lane * (1 - smooth((u - 0.62) / 0.28));
    to.heading = (Math.PI / 2) * smooth((u - 0.44) / 0.1) * (1 - smooth((u - 0.9) / 0.09));
    to.low = 1 - smooth((u - 0.44) / 0.18);
  },
});

// Only where the site leaves no lane at all.
const straightIn = (far) => ({
  name: "straight in",
  at: (u, to) => {
    to.offset.z = far * brake(clamp(u / 0.9));
    to.heading = (Math.PI / 2) * (1 - smooth((u - 0.9) / 0.1));
    to.low = 1 - smooth((u - 0.6) / 0.4);
  },
});

const glide = (side, far, height, settle, out) => ({
  name: "glide",
  at: (u, to) => {
    const away = brake(u);
    const high = smooth(away / settle);
    to.offset.set(side * far * away, height * high, out * high);
  },
});

// Across in front of the building first, then in with the load, for a socket
// that can only be reached from the front. `past` is a step around a pier
// and `dip` a duck under a lintel.
const swing = (side, far, height, out, past = 0, dip = 0) => ({
  name: "swing",
  at: (u, to) => {
    const end = past ? 0.84 : 0.98;
    const beside = 1 - smooth((u - 0.82) / 0.18);
    to.offset.set(
      side * far * brake(clamp(u / 0.6)) + past * beside,
      height * (1 - smooth((u - 0.32) / 0.28)) - dip * beside,
      out * (1 - smooth((u - 0.56) / (end - 0.56))),
    );
  },
});

const descend = (height, out) => ({
  name: "descend",
  at: (u, to) => {
    const away = brake(u);
    to.offset.set(0, height * away, out * smooth(away / 0.3));
  },
});

function* ways(who, side, least, high, views) {
  const { kind, rise } = who;
  // Nearer to the camera, or higher up, the edge of the picture is elsewhere.
  const known = new Map();
  const reach = (out, height = 0) => {
    const key = out + "/" + height;
    if (!known.has(key)) known.set(key, Math.max(least, distance(who, "x", side, views, V(0, height, out))));
    return known.get(key);
  };
  const far = reach(0);
  if (kind === "hung") {
    for (const out of [0, 1, 2]) yield descend(high, out);
    return;
  }
  if (kind === "air") {
    for (const out of [0, 1.3, 2.6])
      for (const height of [1.3, 2.4, 4, 6, 8.5, 11.5])
        for (const settle of [0.8, 0.42, 0.2]) yield glide(side, reach(out, height), height, settle, out);
    // Not close up past the lens, unless there is no other way.
    const near = views[0].position.clone().sub(who.spot).length() * 0.42;
    const outs = [2.4, 3.8, 5.4, 7];
    for (const out of outs.filter((z) => z <= near))
      for (const height of [0, 1.3, 3]) yield swing(side, reach(out, height), height, out);
    for (const past of [0.9, -0.9])
      for (const dip of [0, 0.4])
        for (const out of [6.4, 5.5, 4.4].filter((z) => z <= near || z === 5.5))
          for (const height of [0, 1.3, 3]) yield swing(side, reach(out, height - dip) + 0.9, height, out, past, dip);
    for (const out of outs.filter((z) => z > near))
      for (const height of [0, 1.3, 3]) yield swing(side, reach(out, height), height, out);
    return;
  }
  // Sprout turns on the spot to face the street once it has stopped.
  if (kind === "host") for (const stop of [0.84, 0.9]) yield roll(side, far, stop);
  if (kind === "climb" && rise > 1.4) for (const out of [0, 0.7, 1.5, 2.4]) yield descend(high, out);
  if (kind !== "host") yield roll(side, far);
  if (kind === "climb" && rise <= 1.4) for (const out of [0, 0.7, 1.5, 2.4]) yield descend(high, out);
  // Sprout is wide: between the supply yard and the flowers it just fits.
  if (kind === "host") yield turnIn(side, reach(1.1), 1.1);
  for (let z = Math.ceil(who.spot.z + 1); z <= 8.4; z += 0.8) yield turnIn(side, reach(z - who.spot.z), z - who.spot.z);
}

class Trip {
  constructor(who, way, { side, delay, spread, leaving }) {
    Object.assign(this, { who, way, side, delay, spread, leaving });
    this.pose = { offset: V(), heading: 0, low: 0, away: 1 };
  }

  // `t` runs from 0 to 1 over the whole crew's move.
  at(t) {
    const { pose, delay, spread, leaving } = this;
    const own = clamp((t - delay) / (1 - spread));
    const u = leaving ? 1 - own : own;
    pose.offset.set(0, 0, 0);
    pose.heading = pose.low = 0;
    pose.away = 1 - u;
    this.way.at(u, pose);
    return pose;
  }

  // Move a robot from its spot to where it is now.
  carry(p, bot, t) {
    const pose = this.at(t);
    const { who, side, leaving, way } = this;
    p.add(pose.offset);
    if (who.low !== undefined) p.y += (Math.min(p.y, who.low) - p.y) * pose.low;
    pose.lift = this.lift(pose.offset.y, pose.low);
    bot.heading = pose.heading;
    // Eyes on the road, then a turn to the work or to the learner.
    const along = way.name === "descend" || way.name === "straight in" ? 0 : leaving ? side : -side;
    // Helo has no nose to point: it flies sideways as it is.
    bot.look = along * (bot.role === "H" ? 0.2 : 1.15) * smooth(pose.away / (leaving ? 0.16 : 0.34));
    bot.walk = who.kind === "climb" && way.name !== "descend" ? smooth(pose.away / 0.1) : 0;
    return pose;
  }

  // Which way a robot with a front is facing: along the road, then the street.
  facing(t) {
    const { side, leaving, way } = this;
    if (!way.turn) return 0;
    const [from, time] = way.turn;
    const left = 1 - smooth((1 - this.at(t).away - from) / time);
    return (Math.PI / 2) * (leaving ? side : -side) * left;
  }

  // Everything that moves at time t: its box, how far it is from its place,
  // and the solids it is made of when they are in place.
  frame(t) {
    const { who } = this;
    const { offset, low } = this.at(t);
    const lower = this.lower(low);
    const list = [];
    const add = (box, shift, solids = null) => list.push({ box: box.clone().translate(shift), shift, solids });
    const ride = V(offset.x, offset.y + lower, offset.z);
    add(who.body, ride, who.frame);
    if (who.wheels) {
      const mast = who.wheels.clone();
      mast.max.y = Math.max(mast.max.y, who.body.min.y + ride.y);
      add(mast, V(offset.x, 0, offset.z));
    }
    if (who.load) add(who.load, ride.clone().add(V(0, this.lift(offset.y, low))), who.cargo);
    // The climber's rope runs up out of the picture.
    if (who.kind === "climb" && who.body.min.y + ride.y > 1)
      add(new THREE.Box3(V(who.body.min.x + 0.3, who.body.max.y, who.body.min.z + 0.2), V(who.body.max.x - 0.3, 40, who.body.max.z - 0.2)), ride);
    return list;
  }

  lower(low) {
    const { who } = this;
    return who.low === undefined ? 0 : (Math.min(who.spot.y, who.low) - who.spot.y) * low;
  }

  // A load on a lowered deck rides clear of the ground and of any kerb.
  lift(y, low) {
    const { who } = this;
    if (!who.load || who.kind === "air") return 0;
    return Math.max(0, who.over - who.load.min.y - y - this.lower(low)) * low;
  }
}

// Someone on the move: where they will stand and how much room they take.
export function traveller(bot, spot, size, { load = null, cargo = null, kind, floor = 0, over = 0, stands = false } = {}) {
  const { flies, climbs } = bot?.spec ?? {};
  const radii = V(...(bot ? reachOf(bot) : envelopes.T.radii)).multiplyScalar(size);
  kind ??= flies ? "air" : climbs ? "climb" : "ground";
  const who = { bot, spot: spot.clone(), size, kind, load, cargo, stands, over: over + 0.13 * size };
  if (kind === "hung" || kind === "cart" || kind === "host") {
    who.body = load.clone();
    who.load = null;
  } else {
    who.body = new THREE.Box3(spot.clone().sub(radii), spot.clone().add(radii));
    if (kind === "air") {
      // An empty hook hangs down.
      if (!load) who.body.min.y = spot.y + (bot.rig.hold.y - 0.1) * size;
    }
  }
  if (kind === "ground" && bot.base === "P") who.body.min.y = Math.min(who.body.min.y, floor + 0.12);
  else if (kind === "ground") {
    who.low = floor + 0.65 * size;
    who.wheels = new THREE.Box3(
      V(spot.x - 0.5 * size, floor + 0.12, spot.z - 0.36 * size),
      V(spot.x + 0.5 * size, floor + 0.4 * size, spot.z + 0.36 * size),
    );
  } else if (kind === "climb") {
    who.low = floor + 0.78 * size;
    who.rise = spot.y - who.low;
  }
  who.box = who.body.clone();
  if (who.load) who.box.union(who.load);
  return who;
}

const bounds = new THREE.Box3();
const span = new THREE.Box3();

// Overlapping by more than the slack in the boxes themselves.
function touching(a, b) {
  return ["x", "y", "z"].every((axis) => Math.min(a.max[axis], b.max[axis]) - Math.max(a.min[axis], b.min[axis]) > 0.02);
}

// The solids of a moving thing where it is now, drawn out to where it is next.
function moving({ box, shift, solids }, next = null) {
  const sweep = next ? next.shift.clone().sub(shift) : V();
  if (!solids) return swept([boxSolid(box)], sweep);
  const moved = solids.map((solid) => {
    const matrix = solid.matrix.clone();
    matrix.elements[12] += shift.x;
    matrix.elements[13] += shift.y;
    matrix.elements[14] += shift.z;
    return { ...solid, matrix, box: solid.box.clone().translate(shift) };
  });
  return swept(moved, sweep);
}

function clear(trip, crew, blocks) {
  const { who } = trip;
  const frames = Array.from({ length: SAMPLES + 1 }, (_, i) => trip.frame(i / SAMPLES));
  bounds.makeEmpty();
  for (const frame of frames) for (const { box } of frame) bounds.union(box);
  const parked = frames[trip.leaving ? 0 : SAMPLES];
  const near = [];
  for (const block of blocks) {
    if (!block.box.intersectsBox(bounds)) continue;
    if (block.bed && who.kind === "air") continue;
    for (const solid of block.solids) if (solid.box.intersectsBox(bounds)) near.push(solid);
  }
  // Where it stands to work is already settled. What it touches there it may
  // touch on the way too, but no deeper.
  const settled = parked.map((item) =>
    moving(item).map((part) => new Map(near.filter((solid) => overlaps(part, solid)).map((solid) => [solid, depth(part, solid)]))),
  );
  // Two that work shoulder to shoulder may already touch where they stand.
  const pairs = [];
  for (const other of crew)
    parked.forEach((one, a) =>
      other.parked.forEach((two, b) => {
        const exact = Boolean(one.solids && two.solids);
        if (!touching(one.box, two.box)) pairs.push({ other, a, b });
        else if (exact) {
          const own = moving(one);
          const theirs = moving(two);
          pairs.push({ other, a, b, joints: own.map((part) => theirs.map((rest) => (overlaps(part, rest) ? depth(part, rest) : undefined))) });
        }
      }),
    );
  for (let i = 0; i < SAMPLES; i++) {
    for (let m = 0; m < frames[i].length; m++) {
      const item = frames[i][m];
      const next = frames[i + 1][m] ?? item;
      span.copy(item.box).union(next.box);
      const hits = near.filter((solid) => solid.box.intersectsBox(span));
      if (!hits.length) continue;
      const parts = moving(item, next);
      for (let p = 0; p < parts.length; p++)
        for (const solid of hits) if (overlaps(parts[p], solid, settled[m]?.[p]?.get(solid))) return false;
    }
    for (const { other, a, b, joints } of pairs) {
      const one = frames[i][a];
      const two = other.frames[i][b];
      if (one && two && touching(one.box, two.box) && (!joints || meet(one, two, joints))) return false;
    }
  }
  trip.frames = frames;
  trip.parked = parked;
  return true;
}

function meet(one, two, joints) {
  const others = moving(two);
  return moving(one).some((part, p) => others.some((other, q) => overlaps(part, other, joints[p][q])));
}

const DEPTHS = [0.012, 0.03, 0.06, 0.12, 0.25, 0.5];
const depth = (one, two) => (DEPTHS.find((skin) => !overlaps(one, two, skin)) ?? 1) + 0.004;

// The last moment anyone in the crew passes through a spot on their way in.
export function lastThrough(trips, block) {
  for (let i = SAMPLES - 1; i >= 0; i--)
    for (const trip of trips.values())
      for (let m = 0; m < trip.frames[i].length; m++) {
        const item = trip.frames[i][m];
        const next = trip.frames[i + 1][m] ?? item;
        if (!span.copy(item.box).union(next.box).intersectsBox(block.box)) continue;
        if (trip.parked[m]?.box.intersectsBox(block.box) && i > SAMPLES * 0.8) continue;
        if (moving(item, next).some((part) => block.solids.some((solid) => overlaps(part, solid)))) return (i + 1) / SAMPLES;
      }
  return 0;
}

// Plan the whole crew's way in, or out. `views` are the shots nobody may pop
// up in, and `blocks` everything that stands on the lot.
export function planTrips(crew, { views, blocks, leaving = false, side: preferred }) {
  const solid = [...blocks, ...BEDS];
  const first = preferred ?? (leaving ? 1 : -1);
  let best;
  const reach = (side) => Math.max(4, ...crew.filter((who) => who.kind !== "hung").map((who) => distance(who, "x", side, views)));
  const span = { [first]: reach(first), [-first]: reach(-first) };
  // The far side only when it is much the shorter way.
  const order = span[first] > span[-first] * 1.4 + 3 ? [-first, first] : [first, -first];
  const step = 0.055;
  const spread = step * Math.max(0, crew.length - 1);
  for (const side of order) {
    // Whoever goes furthest leads, so nobody has to overtake.
    const front = (who) => (side < 0 !== leaving ? -who.box.max.x : who.box.min.x);
    const queue = [...crew].sort((a, b) => front(a) - front(b));
    const blocks = [...solid];
    const trips = [];
    const styles = new Map();
    let missed = 0;
    const start = (who, way, from) => new Trip(who, way, { side: from, delay: queue.indexOf(who.queued ?? who) * step, spread, leaving });
    const attempt = (who, way, from) => {
      const trip = start(who, way, from);
      if (!clear(trip, trips, blocks)) return false;
      trips.push(trip);
      return true;
    };
    const find = (who, from) => {
      const high = distance(who, "y", 1, views);
      const same = styles.get(who.kind + from);
      if (same && attempt(who, same, from)) return true;
      for (const way of ways(who, from, span[from], high, views)) {
        if (!attempt(who, way, from)) continue;
        if (way.name === "glide") styles.set(who.kind + from, way);
        return true;
      }
      return false;
    };
    // Vehicles have the least choice, so they pick their lanes first.
    for (const who of [...queue].sort((a, b) => (a.kind === "air") - (b.kind === "air"))) {
      if (find(who, side)) continue;
      if (who.stands) {
        // Too big to carry in past the columns. It is standing in the room
        // already, and its robot comes in with empty hands.
        blocks.push({ box: who.load, solids: who.cargo });
        if (find({ ...who, load: null, box: who.body, standing: true, queued: who }, side)) continue;
      }
      missed += 0.1;
      if (find(who, -side)) continue;
      missed++;
      const way = ["ground", "cart", "host"].includes(who.kind) ? straightIn(16) : descend(distance(who, "y", 1, views), 0);
      const trip = start(who, way, side);
      trip.frames = Array.from({ length: SAMPLES + 1 }, (_, i) => trip.frame(i / SAMPLES));
      trip.parked = trip.frames[leaving ? 0 : SAMPLES];
      trip.forced = true;
      trips.push(trip);
    }
    if (!best || missed < best.missed)
      best = { trips: new Map(trips.map((trip) => [trip.who.bot, trip])), missed, far: span[side], side };
    if (!best.missed) break;
  }
  return best;
}
