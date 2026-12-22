import * as THREE from "three";
import { group, V, span, sides } from "./kit.js";
import { contact, phase, sample, smooth, resetPiece, hoistHeight } from "./motion.js";
import { HALL_Z } from "./site.js";

// Attachment points are in the part's own coordinate system. Use the
// actual solids, not the middle of an empty doorway or the air over a
// pitched roof. Cast towards the local box of each mesh once, at setup.
function socket(p, axis, sign, x) {
  const center = p.offset.clone();
  center.x += x;
  const direction = V();
  direction[axis] = -sign;
  const ray = new THREE.Ray(center.clone().addScaledVector(direction, -p.extent[axis] - 1), direction);
  const rotation = new THREE.Matrix4().makeRotationFromEuler(p.angles);
  let best = Infinity,
    hit;
  for (const solid of p.solids) {
    const pose = rotation.clone().multiply(solid.transform);
    const local = ray.clone().applyMatrix4(pose.clone().invert());
    const point = local.intersectBox(solid.bounds, V());
    if (!point) continue;
    const distance = point.applyMatrix4(pose).distanceToSquared(ray.origin);
    if (distance < best) {
      hit = point;
      best = distance;
    }
  }
  if (!hit) {
    hit = center;
    hit[axis] += (sign * p.extent[axis]) / 2;
  }
  return hit.applyMatrix4(rotation.invert());
}

// How far a load can be held from its socket, and the ways in from there.
// Each way is a list of points that ends in the socket: straight in, or past
// an eave, a pier or a lintel first and then across. The first clear one wins.
function* approaches(track, task, lift) {
  const { extent } = track.piece;
  const { size } = task;
  const h = Math.min(1.45, 0.84 * size + extent.y * 0.24);
  const d = Math.min(1.62, 0.86 * size + extent.z * 0.34);
  const above = [[V(0, h)], [V(0, h * 0.6)]];
  const front = [[V(0, 0, d)], [V(0, 0, d * 1.6)]];
  yield* lift ? [...above, ...front] : [...front, ...above];
  // Under an eave: come in low and lift the last few centimetres. Over a
  // sill or a kerb: come in high and set down.
  for (const reach of [d, d * 1.6, d * 2.4])
    for (const y of [-0.12, 0.12, -0.26, 0.26, -0.45, 0.5, 0.9]) yield [V(0, y, reach), V(0, y)];
  // Under an eave and up behind it, over the course below.
  for (const reach of [d, d * 1.6])
    for (const z of [0.34, 0.52])
      for (const y of [-0.26, -0.45, -0.6]) yield [V(0, y, reach), V(0, y, z), V(0, 0, z)];
  // Between two piers, past the edge of a wall, then sideways into line.
  for (const reach of [d, d * 1.6, d * 2.4])
    for (const x of [0.16, -0.16, 0.34, -0.34, 0.6, -0.6, 1, -1, 2.1, -2.1, 2.95, -2.95]) {
      for (const y of [0, 0.16, 0.5]) yield [V(x, y, reach), V(x, y), ...(y ? [V(0, y)] : [])];
      yield [V(x, 0, reach), V(x, 0, 0.36), V(0, 0, 0.36)];
    }
  for (const reach of [d * 0.6, d * 0.4]) yield [V(0, 0, reach)];
  // Off the floor of a full room, over the furniture and down.
  for (const z of [d, d * 1.6, d * 2.4, 0])
    for (const x of [0, 1.4, -1.4, 2.8, -2.8]) if (x || z) yield [V(x, 0, z), V(x, h, z), V(0, h)];
  // In a room with no floor left to stand on: the crane lowers it in front
  // of the open side, and it comes in over what is already there.
  if (task.id >= 39 && task.id <= 54) {
    const z = HALL_Z + 0.5 - track.piece.bounds.min.z;
    for (const x of [0, 1.65, -1.65, 0.8, -0.8])
      for (const y of [h, h * 0.7]) yield [V(x, 0, z), V(x, y, z), V(x, y), ...(x ? [V(0, y)] : [])];
  }
  // Last, along the wall or from inside the building.
  for (const x of [1, -1]) yield [V(x * Math.min(1.8, extent.x + 0.3))];
  for (const reach of [d, d * 0.6]) yield [V(0, 0, -reach)];
}

const swings = new Set([
  "hinge", "hingeX", "tune", "ratchet", "ripple", "clock", "fold", "flip", "seal", "lock", "screw", "rafter",
]);
const wanders = new Set(["forkL", "forkR", "pair", "return", "slide", "arc"]);

// Plan every load of a job, in the order they go in. `space` knows the
// finished work, and what the job's other loads are doing meanwhile.
export function rig(track, task, space, calm = false) {
  const { piece: p, start, end, i, move } = track;
  const { id, bots, size } = task;
  const bot = bots[track.carrier];
  const waiting = !start || id === 6;
  const run = end - start;
  const dx = Math.min(0.65 * size, p.extent.x * 0.31);
  const pickup = (track.pickup = {
    offset: V(),
    sockets: {
      H: socket(p, "y", 1, 0),
      B: socket(p, "y", -1, 0),
      face: socket(p, "z", 1, 0),
      seam: socket(p, "z", 1, p.extent.x * 0.43 * (track.carrier ? -1 : 1)),
      left: socket(p, "z", 1, -dx),
      right: socket(p, "z", 1, dx),
    },
    waiting,
    from: 0,
    until: start + run * 0.15,
    rise: 0,
  });
  if (id === 3) {
    pickup.sockets.near = p.offset.clone().add(V(p.extent.x / 2, 0, 1));
    pickup.sockets.far = p.offset.clone().add(V(p.extent.x / 2, 0, -1));
  }
  const travel = (points, { turn = false, bow = null } = {}) => {
    pickup.route = [...points, V()];
    pickup.offset.copy(points[0]);
    pickup.turn = turn;
    pickup.bow = bow;
  };
  // A site hoist hands over the later loads just before they are needed.
  // Where a ceiling is in the way, the load waits in place from the start.
  const deliver = () => {
    pickup.from = 0;
    pickup.rise = 0;
    if (waiting || pickup.rack) return;
    pickup.from = Math.max(0, start - run * 0.47);
    pickup.rise = Math.max(7, task.model.size.y + 5);
    if (!space.open(track)) pickup.from = pickup.rise = 0;
  };
  // A rack is loaded in reverse use order. Each withdrawal clears the
  // stack before translating to the socket. The ladder rungs and chimney
  // courses are the actual parts, so the inventory empties one by one.
  if ((id === 16 && i >= 2) || (id === 9 && i > 0)) {
    pickup.rack = true;
    travel([
      id === 16
        ? V(-0.81, 0.52 + (8 - i) * 0.092 - p.rest.y, 1.51 - p.rest.z)
        : V(1.14, 1.6 + (4 - i) * 0.34 - p.rest.y),
    ]);
    pickup.lift = Math.max(0.28, -pickup.offset.y + (id === 16 ? 0.006 : 0.24));
  } else if (id === 7 && i === 3) {
    pickup.door = true;
    travel([V(0, 0, 1.27)]);
  } else {
    const lift = id === 6 || bot.spec.flies || [3, 14, 15, 32].includes(id);
    // A shallow arc over the sill, or a wider one where a trace calls for
    // it, and the joint's own rotation. Drop what doesn't fit.
    const side = move === "forkL" || (move !== "forkR" && i % 2 === 0) ? -1 : 1;
    const styles = calm || !swings.has(move) ? [{ turn: false }] : [{ turn: true }, { turn: false }];
    let best;
    // A board is too wide to carry in between the columns. It stands on the
    // floor below its place, and goes straight up the wall from there.
    const height = p.bounds.min.y - space.floorAt(p.bounds.getCenter(V())) - 0.06;
    if (waiting && id >= 40 && id <= 54 && height > 0.5)
      for (const out of [0.9, 0.6, 0.35]) {
        travel([V(0, -height, out), V(0, 0, out)]);
        if (!space.fits(track)) continue;
        best = [pickup.route.slice(0, -1), {}];
        track.staged = true;
        break;
      }
    if (!best) search: for (const points of approaches(track, task, lift)) {
      // A loaded fork carries the weight above the bed before it lowers.
      if (bot.role === "B") points[0].y = Math.max(points[0].y, size * 0.79 - p.bounds.min.y);
      const ahead = points.length === 1 && points[0].z > 0.3;
      const bow = calm ? null : wanders.has(move) ? V(side * size * 0.46, 0.17 * size) : ahead ? V(0, 0.17 * size) : null;
      for (const { turn } of styles)
        for (const arc of bow ? [bow, null] : [null]) {
          travel(points, { turn, bow: arc });
          if (!turn && !arc && !space.glides(track, points)) continue;
          if (!space.fits(track)) continue;
          deliver();
          // What no crane can bring in has to be standing on the floor.
          if (!waiting && !pickup.rise && !footed(p, points[0], space)) continue;
          if (!space.meets(track)) continue;
          best = [points, { turn, bow: arc }];
          // Being delivered beats hanging around: keep looking a little.
          if (waiting || pickup.rise) break search;
          track.spare ??= best;
          if (points[0].length() > 2.6) break search;
        }
    }
    best = pickup.rise || waiting ? best : (track.spare ?? best);
    delete track.spare;
    track.blocked = !best;
    travel(...(best ?? [[V(0, 0, 0.6 * size)]]));
  }
  deliver();
  sample(track, start);
  pickup.top = contact(track, "H");
  pickup.position = p.position.clone();
  pickup.quaternion = p.quaternion.clone();
  resetPiece(p);
}

// Whether a part has floor under it at a point beside its place, and not
// thin air or the drop at the edge of a slab.
function footed(p, offset, space) {
  const box = p.bounds.clone().translate(offset);
  const middle = box.getCenter(V());
  middle.y = box.min.y + 0.12;
  return box.min.y - space.floorAt(middle) < 0.12;
}

// Pooled site hooks. The block stops with the part, waits for the robot
// to take the load, then reels the empty sling out of the shot.
export function hoist(site) {
  const { kit: k } = site;
  const root = group(site.root, 0, 0, 0);
  const line = k.bar(root, 0x243147, [0, 0, 0], [0, 32, 0], 0.012);
  const block = group(root, 0, 0, 0);
  k.box(block, 0xffac30, 0, 0.21, 0, 0.19, 0.15, 0.14, 0.035);
  k.drum(block, 0x243147, 0, 0.21, 0.08, 0.045, 0.04).rotation.x = Math.PI / 2;
  for (const s of sides) k.bar(block, 0x243147, [s * 0.06, 0.16, 0], [s * 0.16, 0.02, 0], 0.014);
  k.box(block, "steel", 0, 0.02, 0, 0.38, 0.04, 0.085);
  return {
    root,
    update(track, t) {
      const { pickup } = track;
      const k = phase(track, t);
      root.visible = t >= pickup.from && k < 0.6;
      if (!root.visible) return;
      block.position.copy(pickup.top);
      block.position.y += hoistHeight(pickup, t);
      block.position.y += 16 * smooth((k - 0.22) / 0.38);
      span(line, block.position.clone().add(V(0, 0.28)), block.position.clone().add(V(0, 36)));
    },
  };
}

// A small stock stand at the ladder and a suspended pallet at the roof.
// The rack travels away empty with the crew.
export function stockStand(task) {
  const { site, model, id } = task;
  const { kit: k } = site;
  const high = id === 9;
  const root = group(
    site.root,
    model.position.x + (high ? 1.14 : -0.81),
    model.position.y + (high ? 1.435 : 0.475),
    model.position.z + (high ? 0 : 1.51),
  );
  const w = high ? 1.16 : 0.98,
    d = high ? 1.17 : 0.4;
  k.box(root, 0x305176, 0, -0.055, 0, w, 0.105, d, 0.02);
  for (const side of sides) {
    k.box(root, 0xffb223, side * w * 0.4, -0.056, d / 2, 0.12, 0.1, 0.025);
    for (const end of sides) {
      const x = side * (w / 2 - 0.035),
        z = end * (d / 2 - 0.03);
      if (high) k.bar(root, 0x51465a, [x, 0, z], [x, 22, z], 0.009);
    }
  }
  return root;
}
