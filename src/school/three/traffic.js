import * as THREE from "three";
import { bayFor, movingBounds } from "./clearance.js";
import { sample, resetPiece, smooth } from "./motion.js";

// Width of the moving chassis including rotors, treads and printing heads.
// Tools have their own contact points on the other side of the work line.
const halfWidth = { H: 1.23, W: 0.83, S: 0.72, P: 1.14, I: 0.68 };

export class WorkZone {
  constructor(task) {
    const { id, bots, center, model, size, site } = task;
    this.id = id;
    this.engine = site.engine;
    this.size = size;
    this.center = center;
    this.lift = [5, 6, 9, 17, 111, 112, 128, 134, 137, 139, 140].includes(id);
    // Each pilot has a lane even if two of them share a pickup point.
    const widths = bots.map((b) => halfWidth[b.role] * size);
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
    const buildings = [...site.obstacles, ...[...site.built].flatMap((n) => site.models[n].children.map((p) => p.bounds))];
    const nearby = buildings.filter((box) => box.distanceToPoint(center) < model.size.length() + 6);
    // Reserve space for the whole swing of every piece, including parts
    // that project forward temporarily before seating in their sockets.
    for (const track of task.schedule.tracks) {
      const p = track.piece;
      track.bay = bayFor(p, nearby, model.children);
      sample(track, track.start);
      track.deploy = p.scale.x * p.scale.y * p.scale.z > 0.12 && id !== 149 && id !== 6;
      for (let j = 0; j <= 12; j++) {
        sample(track, track.start + ((track.end - track.start) * j) / 12);
        const box = movingBounds(p);
        this.street = Math.max(this.street, box.max.z);
        this.ceiling = Math.max(this.ceiling, box.max.y);
      }
      resetPiece(p);
    }
    for (const box of nearby) {
      if (box.max.x < minX || box.min.x > maxX) continue;
      if (box.max.y > center.y - model.size.y / 2 - 1.1 * size && box.min.y < center.y + model.size.y / 2 + size * 1.4)
        this.street = Math.max(this.street, box.max.z);
      if (box.min.z < model.center.z + model.size.z * 0.5 + size && box.max.z > model.center.z - model.size.z * 0.5 - size)
        this.ceiling = Math.max(this.ceiling, box.max.y);
    }
    this.surfaces = [];
    for (const n of site.built) {
      for (const p of site.models[n].children) {
        if (!nearby.includes(p.bounds)) continue;
        const rest = new THREE.Matrix4().makeRotationFromEuler(p.angles).setPosition(p.rest.clone().add(p.parent.position));
        for (const s of p.solids) this.surfaces.push(s.bounds.clone().applyMatrix4(rest.clone().multiply(s.transform)));
      }
    }
    this.clearance = Math.max(0.1, this.street) + size * 0.96;
    this.cruise = this.ceiling + size * 0.83;
  }

  // Keep the magnet, torch or scan head on the first reachable surface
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
    if (bot.role === "P") p.y = size * 0.585;
    if (id === 1) {
      p.set(-17.15, p.y, 1.36);
    } else if (id >= 2 && id <= 4) {
      this.steer(p, bot, i, 0);
    } else if (this.lift) {
      p.y = Math.max(p.y, this.cruise);
    } else {
      p.z = Math.max(p.z, this.clearance);
    }
  }

  travel(p, bot, i, distance) {
    // Arrive on the service road or descend from above the roofline.
    // The last leg eases into place. Lanes stay separate all the way out.
    const k = smooth(distance * (1 + 0.08 * i));
    // Carry the end of the trajectory past the frustum, including
    // the tall portrait view and the wide establishing shots.
    const e = this.engine;
    const span = e.look ? e.camera.position.distanceTo(e.look) * Math.tan((e.camera.fov * Math.PI) / 360) : 0;
    if (bot.role === "P") {
      p.z += k * 9;
      const sign = this.lanes.length > 1 ? Math.sign(i - (this.lanes.length - 1) / 2) : 1;
      p.x += sign * smooth((k - 0.5) * 2) * Math.max(6, 1.6 * span * e.camera.aspect);
    } else {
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
      p.y = Math.max(0.98, p.y);
      p.z = this.center.z + 1.22;
      p.x = THREE.MathUtils.clamp(p.x, this.center.x - 1.96, this.center.x + 1.96);
      return;
    }
    if (id === 6) {
      // Keep the three rotors a full span apart during the handoff.
      const x = lanes[i] + (i-1)*size*.19;
      p.x = x + THREE.MathUtils.clamp(p.x-x,-.075,.075);
    } else if (lanes.length > 1) {
      const solo = lanes[i];
      const slack = 0.38 * size;
      const rank = i - (lanes.length - 1) * 0.5;
      // Bias toward the work, leaving a full rotor radius on both sides.
      const shift = THREE.MathUtils.clamp(p.x - solo, -slack, slack);
      p.x = solo + rank * 0.17 * size + shift * 0.23;
    }
    if (bot.role === "P") {
      p.y = size * 0.585;
      p.z += size * 0.39 * Math.sin(k * Math.PI);
    }
    if (this.lift) {
      p.y = Math.max(p.y, this.cruise + 0.1 * Math.sin(k * Math.PI));
    } else {
      p.z = Math.max(this.clearance, p.z) + 0.15 * Math.sin(k * Math.PI);
    }
  }
}
