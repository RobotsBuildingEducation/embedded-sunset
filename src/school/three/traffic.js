import * as THREE from "three";
import { Space, boxSolid, movingBounds, restSolids } from "./clearance.js";
import { sample, resetPiece, smooth } from "./motion.js";
import { rig } from "./rigging.js";
import { laneOf, reachOf } from "./builders.js";
import { HALL_Z, SHED_X } from "./site.js";

// Width of the moving chassis including rotors, treads, legs and carts.
// Tools extend beyond this envelope to the attachment points on the load.

export class WorkZone {
  constructor(task) {
    const { id, bots, center, model, size, site } = task;
    this.id = id;
    this.size = size;
    this.center = center;
    this.half = Math.max(...model.children.map((p) => Math.abs(p.bounds.getCenter(new THREE.Vector3()).x - center.x) + p.extent.x / 2));
    this.lift = [5, 6, 9, 17, 111, 112, 128, 134, 137, 139, 140].includes(id);
    // Each pilot has a lane even if two of them share a pickup point.
    const widths = bots.map((b) => laneOf(b) * size);
    const total = widths.reduce((a, b) => a + b, 0);
    let edge = center.x - total;
    this.lanes = widths.map((half) => {
      const x = edge + half;
      edge += 2 * half;
      return x;
    });
    const reach = Math.max(total + 0.18, model.size.x * 0.5 + 1.6 * size);
    const minX = center.x - reach,
      maxX = center.x + reach;
    this.street = model.center.z + model.size.z * 0.5;
    this.ceiling = model.center.y + model.size.y * 0.5;
    const buildings = [
      ...site.obstacles,
      ...[...site.built].flatMap((n) => site.models[n].children.map((p) => p.bounds)),
    ];
    const nearby = buildings.filter((box) => box.distanceToPoint(center) < model.size.length() + 6);
    // What the walkers can stand on: the yard, earlier work and scenery.
    this.footing = nearby;
    const reachable = model.size.length() / 2 + 7;
    this.space = new Space(
      task,
      [
        ...site.obstacles.map(boxSolid),
        ...[...site.built].flatMap((n) => site.models[n].children.flatMap(restSolids)),
      ].filter((solid) => solid.box.distanceToPoint(center) < reachable),
    );
    this.space.floorAt = (at) => this.floorAt(at.x, at.z, at.y);
    // Reserve space for the whole swing of every piece, including parts
    // that project forward temporarily before seating in their sockets.
    const order = [...task.schedule.tracks].sort((a, b) => a.start - b.start || a.i - b.i);
    const rigged = id === 149 ? [] : order.filter((track) => track.rigid);
    // What is printed or wired in place is in the way from the start.
    const grown = id === 1 || id === 149 ? [] : order.filter((track) => !track.rigid);
    // Where a wide arc or a swing leaves no room for the load after it,
    // the crew takes the whole job straight in.
    for (const calm of [false, true]) {
      this.space.planned = [...grown];
      for (const track of rigged) {
        rig(track, task, this.space, calm);
        this.space.planned.push(track);
      }
      if (!rigged.some((track) => track.blocked)) break;
    }
    for (const track of order) {
      const p = track.piece;
      const start = track.pickup?.until ?? track.start;
      for (let j = 0; j <= 12; j++) {
        sample(track, start + ((track.end - start) * j) / 12);
        const box = movingBounds(p);
        this.street = Math.max(this.street, box.max.z);
        this.ceiling = Math.max(this.ceiling, box.max.y);
      }
      resetPiece(p);
    }
    // Across the courtyard the side buildings stand well forward of the
    // hall. They flank the crew's aisle; they are not its kerb.
    const across = model.userData.front !== undefined ? model.center.z + model.size.z * 0.5 + 2.5 : Infinity;
    for (const box of nearby) {
      if (box.max.x < minX || box.min.x > maxX) continue;
      if (
        box.min.z < across &&
        box.max.y > center.y - model.size.y / 2 - 1.1 * size &&
        box.min.y < center.y + model.size.y / 2 + size * 1.4
      )
        this.street = Math.max(this.street, box.max.z);
      if (
        box.min.z < model.center.z + model.size.z * 0.5 + size &&
        box.max.z > model.center.z - model.size.z * 0.5 - size
      )
        this.ceiling = Math.max(this.ceiling, box.max.y);
    }
    this.surfaces = [];
    for (const n of site.built) {
      for (const p of site.models[n].children) {
        if (!nearby.includes(p.bounds)) continue;
        const rest = new THREE.Matrix4()
          .makeRotationFromEuler(p.angles)
          .setPosition(p.rest.clone().add(p.parent.position));
        for (const s of p.solids) this.surfaces.push(s.bounds.clone().applyMatrix4(rest.clone().multiply(s.transform)));
      }
    }
    // The same, with room to spare for the thickness of an arm.
    this.corners = this.surfaces.map((box) => box.clone().expandByVector(new THREE.Vector3(0.15, 0.1, 0)));
    this.deliveryFront = Math.max(
      -Infinity,
      ...task.schedule.tracks.filter((t) => t.pickup?.rise).map((t) => t.piece.bounds.max.z + t.pickup.offset.z),
    );
    // The printing mast for the roof letters must telescope outside the awnings.
    // Crews keep to the street side of the building line they work on.
    const front = model.userData.front ?? 0.1;
    this.clearance = Math.max(id === 86 || id === 87 ? 1.3 + HALL_Z : front, this.street) + size * 0.96;
    this.cruise = this.ceiling + size * 0.83;
  }

  // Where a robot keeps clear of the building line. Helo's rotors stick out
  // behind it, so it stays further back than the rest.
  kerb(bot) {
    return this.clearance + Math.max(0, reachOf(bot)[2] - 0.9) * this.size;
  }

  // The highest surface under (x, z) that is still below a hip at top.
  floorAt(x, z, top) {
    let floor = 0;
    for (const box of this.footing) {
      if (box.max.y > top || box.max.y <= floor) continue;
      if (x < box.min.x || x > box.max.x || z < box.min.z || z > box.max.z) continue;
      floor = box.max.y;
    }
    return floor;
  }

  // The ground under a vehicle. Its wheels take a kerb before its middle
  // does, so the ride up starts a little ahead of the edge.
  groundFor(x, z, top) {
    const middle = this.floorAt(x, z, top);
    let floor = middle;
    for (const [axis, half] of [[0, 0.52], [1, 0.4]])
      for (const way of [-1, 1])
        for (const ahead of [0.04, 0.12, 0.2]) {
          const d = way * (half * this.size + ahead);
          const kerb = this.floorAt(x + (axis ? 0 : d), z + (axis ? d : 0), top);
          if (kerb < middle + 0.4) floor = Math.max(floor, middle + (kerb - middle) * (1.2 - ahead * 5));
        }
    return floor;
  }

  // The nearest face behind (x, y, z) within a climber's reach, as world z.
  wallAt(x, y, z) {
    let wall = null;
    for (const box of this.footing) {
      if (box.max.z > z || z - box.max.z > 2.5) continue;
      if (x < box.min.x || x > box.max.x || y < box.min.y - 0.3 || y > box.max.y + 0.3) continue;
      if (wall === null || box.max.z > wall) wall = box.max.z;
    }
    return wall;
  }

  // Keep the tool on the first reachable surface
  // if an earlier beam is between its mount and the programmed target.
  reach(at, target) {
    const origin = at.clone();
    origin.y -= 0.4 * this.size;
    const ray = new THREE.Ray(origin, target.clone().sub(origin).normalize());
    const hit = new THREE.Vector3();
    let distance = origin.distanceToSquared(target);
    for (const box of this.surfaces) {
      if (!ray.intersectBox(box, hit)) continue;
      const d = origin.distanceToSquared(hit);
      if (d < distance) {
        target.copy(hit);
        distance = d;
      }
    }
    return target;
  }

  // Whether a straight arm would go through the finished work. The last bit,
  // where the hand is at the part, doesn't count.
  crosses(from, to) {
    const length = from.distanceTo(to);
    const ray = new THREE.Ray(from, to.clone().sub(from).divideScalar(length));
    const hit = new THREE.Vector3();
    let front = -Infinity;
    for (const box of this.corners) {
      if (box.containsPoint(from) || !ray.intersectBox(box, hit)) continue;
      if (hit.distanceTo(from) < length - 0.45) front = Math.max(front, box.max.z);
    }
    return front;
  }

  // Around a pier: straight to a point in front of the opening, then in.
  detour(from, to) {
    const front = this.crosses(from, to);
    if (front === -Infinity) return null;
    for (const out of [0.3, 0.6])
      for (const x of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.2, -1.2]) {
        const via = new THREE.Vector3(to.x + x, to.y, Math.min(from.z, front + out));
        if (this.crosses(from, via) === -Infinity && this.crosses(via, to) === -Infinity) return via;
      }
    return null;
  }

  park(p, bot, i) {
    const { size, id, lanes } = this;
    if (lanes.length > 1) p.x = lanes[i] + (i - (lanes.length - 1) * 0.5) * 0.24 * size;
    if (bot.base === "P") {
      p.y = size * 0.585;
      // Park clear of the next vehicle, then roll in to unload.
      if (lanes.length > 1) p.x += (i % 2 ? 1 : -1) * 0.47 * size;
    }
    if (id === 1) {
      p.set(SHED_X + (i ? 3.16 : 0.85), p.y, i ? 2.85 : 1.36);
    } else if ((id >= 2 && id <= 6) || id === 9 || id === 16) {
      this.steer(p, bot, i, 0);
    } else if (this.lift) {
      p.y = Math.max(p.y, this.cruise);
    } else {
      p.z = Math.max(p.z, this.kerb(bot));
    }
  }

  steer(p, bot, i, k) {
    const { lanes, id, size } = this;
    if (id === 1) return;
    if (id === 2) {
      p.x = this.center.x - 0.36;
      p.z = this.center.z + (i ? 1 : -1) * 1.13;
      p.y = this.cruise + 0.16 * Math.sin(k * Math.PI);
      return;
    }
    if (id === 3) {
      p.y = Math.max(1.05, p.y);
      p.x = this.center.x + 1.2 + 0.24 * Math.sin(k * Math.PI);
      p.z = this.center.z + (i ? 1 : -1) * 1.05;
      return;
    }
    if (id === 4) {
      p.y = Math.max(i ? 5.24 : 0.98, p.y);
      p.z = this.center.z + (i ? 0.85 : 1.99);
      p.x = THREE.MathUtils.clamp(p.x, this.center.x - 1.96, this.center.x + 1.96);
      return;
    }
    if (id === 6) {
      // Separate by depth over the three sheets, not across the ridge.
      p.z = this.center.z + (i - 1) * 1.61;
      p.x = this.center.x + (i - 1) * 0.57 + 0.27 * Math.sin(k * Math.PI);
      p.y = this.cruise - 0.05 * i + 0.17 * Math.cos(k * Math.PI * 2);
      return;
    }
    if (id === 9) {
      p.x =
        this.center.x +
        (i ? THREE.MathUtils.clamp(p.x - this.center.x, 0.24, 1.12) : -1 + 0.13 * Math.sin(k * Math.PI));
      p.y = i ? Math.max(7.52, p.y) : 5.94 + k * 0.44;
      p.z = this.center.z + (i ? 0.24 : 0.95);
      return;
    }
    if (id === 16) {
      // Wick follows the sloping rails. Mason presents stock from the left.
      const climb = smooth((k - 0.28) / 0.69);
      p.x = this.center.x + (i ? 0.46 : -2.06);
      // The deck rises once with the work. Only the arm returns to the cart.
      p.y = i ? 0.84 + climb * 2.25 : 1.14 + 1.18 * climb;
      p.z = i ? 2.44 - climb * 0.37 : 3.78;
      if (i && k < 0.27) p.z += 1.34 * (1 - smooth((k - 0.16) / 0.11));
      return;
    }
    if ([19, 20, 28, 30, 32].includes(id)) {
      // The climber catches the last installed course, clear of the
      // descending bundle. The drone stays just forward of the hoist.
      p.z = this.center.z + size * (bot.spec.climbs ? 1.04 : id === 19 ? 1.92 : 1.01);
      // A flyer's rotors stay beside the shaft the loads come down.
      const beside = Math.max(1.33 * size, this.half + reachOf(bot)[0] * size + 0.08);
      p.x = this.center.x + (i ? 1 : -1) * (bot.spec.climbs ? 0.58 * size : beside);
      if (bot.spec.climbs) p.y = Math.max(this.center.y - 1.02, p.y - 0.74);
      return;
    }
    if (lanes.length > 1) {
      const solo = lanes[i];
      const slack = 0.38 * size;
      const rank = i - (lanes.length - 1) * 0.5;
      // Bias toward the work, leaving a full rotor radius on both sides.
      const shift = THREE.MathUtils.clamp(p.x - solo, -slack, slack);
      p.x = solo + rank * 0.17 * size + shift * 0.23;
    }
    if (bot.base === "P") p.y = size * 0.585;
    if (bot.spec.drives) {
      // Approach from the service road once. The arm reaches in and
      // out while the vehicle rolls along a straight line at the kerb.
      p.z = this.clearance;
    } else if (this.lift) {
      p.y = Math.max(p.y, this.cruise + 0.1 * Math.sin(k * Math.PI));
      p.z = Math.max(p.z, this.deliveryFront + size * Math.max(0.69, reachOf(bot)[2] + 0.06));
    } else {
      p.z = Math.max(this.kerb(bot), p.z) + 0.15 * Math.sin(k * Math.PI);
    }
  }
}
