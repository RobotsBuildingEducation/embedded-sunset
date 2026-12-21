import * as THREE from "three";
import { bayFor, movingBounds } from "./clearance.js";
import { sample, resetPiece, smooth } from "./motion.js";
import { rig } from "./rigging.js";
import { envelopes } from "./builders.js";
import { HALL_Z, SHED_X } from "./site.js";

// Width of the moving chassis including rotors, treads, legs and carts.
// Tools extend beyond this envelope to the attachment points on the load.

export class WorkZone {
  constructor(task) {
    const { id, bots, center, model, size, site } = task;
    this.id = id;
    this.engine = site.engine;
    this.size = size;
    this.center = center;
    this.lift = [5, 6, 9, 17, 111, 112, 128, 134, 137, 139, 140].includes(id);
    // Each pilot has a lane even if two of them share a pickup point.
    const widths = bots.map((b) => envelopes[b.base].half * size);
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
    // Reserve space for the whole swing of every piece, including parts
    // that project forward temporarily before seating in their sockets.
    for (const track of task.schedule.tracks) {
      const p = track.piece;
      if (track.rigid && id !== 149) rig(track, task, nearby);
      else track.bay = bayFor(p, nearby, model.children);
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
      p.z = Math.max(p.z, this.clearance);
    }
  }

  driveDistance() {
    const e = this.engine;
    if (!e.look) return 11;
    const span = e.camera.position.distanceTo(e.look) * Math.tan((e.camera.fov * Math.PI) / 360);
    return Math.max(11, span * 1.9);
  }

  travel(p, bot, i, distance) {
    // Arrive on the service road or descend from above the roofline.
    // The last leg eases into place. Lanes stay separate all the way out.
    const k = smooth(distance * (1 + 0.08 * i));
    bot.heading = 0;
    // Carry the end of the trajectory past the frustum, including
    // the tall portrait view and the wide establishing shots.
    // Ground robots drive in along the service road. Lift and mast robots
    // lower their platform and drive too; flyers and the climber come down.
    if (bot.base === "P" || bot.spec?.drives) {
      // Turn in place at the stop line. During the approach the running
      // gear points straight up the aisle, including while backing out.
      bot.heading = (Math.PI / 2) * smooth(k / 0.14);
      p.z += this.driveDistance() * smooth((k - 0.14) / 0.86);
      if (bot.base !== "P") {
        const low = (this.id === 4 ? 0.26 : this.floorAt(p.x, p.z, p.y)) + this.size * 0.65;
        p.y += (low - p.y) * smooth(k / 0.47);
      }
    } else {
      const e = this.engine;
      const span = e.look ? e.camera.position.distanceTo(e.look) * Math.tan((e.camera.fov * Math.PI) / 360) : 0;
      p.y += k * Math.max(11, span * 1.66);
      p.z += Math.sin(k * Math.PI) * 1.38;
      p.x +=
        (this.id === 4 ? smooth((k - 0.4) / 0.6) : k) *
        (this.lanes.length === 1 ? -1 : i - (this.lanes.length - 1) * 0.5) *
        2.5;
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
      p.z = i ? 2.04 - climb * 0.37 : 3.38;
      if (i && k < 0.27) p.z += 1.34 * (1 - smooth((k - 0.16) / 0.11));
      return;
    }
    if ([19, 20, 28, 30, 32].includes(id)) {
      // The climber catches the last installed course, clear of the
      // descending bundle. The drone stays just forward of the hoist.
      p.z = this.center.z + size * (bot.spec.climbs ? 1.04 : id === 19 ? 1.92 : 1.01);
      p.x = this.center.x + (i ? 1 : -1) * size * (bot.spec.climbs ? 0.58 : 1.33);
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
      p.z = Math.max(p.z, this.deliveryFront + size * 0.69);
    } else {
      p.z = Math.max(this.clearance, p.z) + 0.15 * Math.sin(k * Math.PI);
    }
  }
}
