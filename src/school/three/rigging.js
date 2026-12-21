import * as THREE from "three";
import { group, V, span, sides } from "./kit.js";
import { contact, phase, sample, smooth, resetPiece, hoistHeight } from "./motion.js";
import { movingBounds } from "./clearance.js";

// Find a clear approach for a *whole* part. A box already overlapping its
// socket at rest is a designed joint. All other solids must stay clear.
function runway(box, obstacles, axis, reverse = false) {
  let travel = Infinity;
  const a = axis === "y" ? "z" : "y";
  for (const b of obstacles) {
    if (b.min.x >= box.max.x - 0.002 || b.max.x <= box.min.x + 0.002) continue;
    if (b.min[a] >= box.max[a] - 0.002 || b.max[a] <= box.min[a] + 0.002) continue;
    const gap = reverse ? box.min[axis] - b.max[axis] : b.min[axis] - box.max[axis];
    if (gap >= -0.002) travel = Math.min(travel, gap);
  }
  return Math.max(0, travel);
}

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

export function rig(track, task, nearby) {
  const { piece: p, start, end, i, move } = track;
  const { id, bots, size } = task;
  const bot = bots[track.carrier];
  const box = p.bounds;
  const home = box.clone().expandByScalar(-0.005);
  const obstacles = nearby.filter((b) => !b.intersectsBox(home));
  const above = runway(box, obstacles, "y");
  const front = runway(box, obstacles, "z");
  // Load-bearing courses go in from the top. Street fittings slide in
  // beneath the lintel. Keep a clear descent outside an overhang.
  const height = Math.min(1.45, 0.84 * size + p.extent.y * 0.24);
  const depth = Math.min(1.62, 0.86 * size + p.extent.z * 0.34);
  const lift = above >= height && (bot.spec.flies || front < depth || [3, 14, 15, 32].includes(id));
  const offset = lift ? V(0, height) : V(0, 0, Math.min(front, depth));
  if (!lift && above > offset.z && front < depth) offset.set(0, Math.min(above, height), 0);
  // An enclosed classroom has joists overhead and posts in front. Draw
  // the panels forward through the open back of the bay.
  if (offset.length() < 0.2 * size) {
    const rear = runway(box, obstacles, "z", true);
    if (rear > 0.5 * size) offset.set(0, 0, -Math.min(rear, depth));
  }
  const waiting = !start || id === 6;
  const run = end - start;
  const dx = Math.min(0.65 * size, p.extent.x * 0.31);
  const pickup = (track.pickup = {
    offset,
    sockets: {
      H: socket(p, "y", 1, 0),
      B: socket(p, "y", -1, 0),
      face: socket(p, "z", 1, 0),
      seam: socket(p, "z", 1, p.extent.x * 0.43 * (track.carrier ? -1 : 1)),
      left: socket(p, "z", 1, -dx),
      right: socket(p, "z", 1, dx),
    },
    waiting,
    from: waiting ? 0 : Math.max(0, start - run * 0.47),
    until: start + run * 0.15,
    rise: 0,
    turn: [
      "hinge",
      "hingeX",
      "tune",
      "ratchet",
      "ripple",
      "clock",
      "fold",
      "flip",
      "seal",
      "lock",
      "screw",
      "rafter",
    ].includes(move),
  });
  if (id === 3) {
    pickup.sockets.near = p.offset.clone().add(V(p.extent.x / 2, 0, 1));
    pickup.sockets.far = p.offset.clone().add(V(p.extent.x / 2, 0, -1));
  }
  if (id === 6) offset.y = 1.02;
  if (id === 7 && i === 3) {
    pickup.door = true;
    offset.z = 1.27;
  }
  // A rack is loaded in reverse use order. Each withdrawal clears the
  // stack before translating to the socket. The ladder rungs and chimney
  // courses are the actual parts, so the inventory empties one by one.
  if (id === 16 && i >= 2) {
    pickup.rack = true;
    offset.set(-0.81, 0.52 + (8 - i) * 0.092 - p.rest.y, 1.51 - p.rest.z);
  }
  if (id === 9 && i > 0) {
    pickup.rack = true;
    offset.set(1.14, 1.6 + (4 - i) * 0.34 - p.rest.y, 0);
  }
  if (pickup.rack) {
    pickup.from = 0;
    pickup.lift = Math.max(0.28, -offset.y + (id === 16 ? 0.006 : 0.24));
  }
  if (bot.role === "B") {
    // A loaded fork carries the weight above the bed before it lowers.
    offset.y = Math.min(above, Math.max(offset.y, size * 0.79 - box.min.y));
  }
  // Keep a shallow arc over the sill where there is room. Reject a swing
  // which sweeps through an earlier building, never squeeze the material.
  if (!pickup.rack && offset.z > 0.3) pickup.bow = V(0, 0.17 * size);
  if (["forkL", "forkR", "pair", "return", "slide", "arc"].includes(move))
    pickup.bow = V((move === "forkL" || (move !== "forkR" && i % 2 === 0) ? -1 : 1) * size * 0.46, 0.17 * size);
  if (!pickup.rack && (pickup.turn || pickup.bow || (offset.z && offset.y))) {
    for (let j = 0; j <= 32; j++) {
      sample(track, start + (run * j) / 32);
      const check = movingBounds(p).clone().expandByScalar(-0.001);
      if (check.min.y < Math.min(0, box.min.y) || obstacles.some((b) => b.intersectsBox(check))) {
        pickup.turn = false;
        pickup.bow = null;
        if (offset.z) offset.y = 0;
        break;
      }
    }
  }
  sample(track, start);
  if (!waiting && !pickup.rack) {
    // A site hoist hands over subsequent loads. Under a low ceiling the
    // part waits in its jig from the outset instead of dropping through it.
    const headroom = runway(movingBounds(p), obstacles, "y");
    if (headroom < 6) pickup.from = 0;
    else pickup.rise = Math.max(7, task.model.size.y + 5);
  }
  pickup.top = contact(track, "H");
  pickup.position = p.position.clone();
  pickup.quaternion = p.quaternion.clone();
  resetPiece(p);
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
