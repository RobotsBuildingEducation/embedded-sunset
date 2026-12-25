import { reachOf } from "./builders.js";
import { V } from "./kit.js";
import { clamp, phase, smooth, pavingPass, contact } from "./motion.js";

// A specialist follows a real load without owning or advancing its track.
// Sample the intended socket at rest so an arriving hook never drags a
// second robot up into the crane. At contact this is the installed pose.
function station(track, side) {
  const { piece, pickup } = track;
  const center = piece.rest.clone().add(piece.parent.position);
  if (pickup) {
    const key = side < 0 ? "left" : "right";
    return center.add(pickup.sockets[key].clone().applyEuler(piece.angles));
  }
  return center.add(piece.offset).add(V(0, 0, piece.extent.z / 2));
}

function lead(task, k) {
  // Follow the first lane, switching to the last load of a bundle.
  const tracks = task.schedule.tracks;
  return tracks.find((track) => track.end >= k && !track.bundled) ?? tracks.at(-1);
}

function pump(task, bot, k, time) {
  const { bots, size, zone, center } = task;
  const printer = bots.find((b) => b.role === "I");
  const scale = 0.76 * size;
  const x = center.x + Math.min(2.5, task.width * 0.31) - 0.7 * smooth(k) + (bots.length > 1 ? 0.86 : 0);
  const pos = V(x, 0.585 * scale, zone.clearance + size * 1.18);
  task.travel(bot, pos);
  const inlet = V(0.23, -0.14, 0.07).applyEuler(printer.pod.rotation).multiplyScalar(size).add(printer.root.position);
  bot.work = { mode: "feed", remaining: 1 - k };
  bot.aim(pos, inlet, scale, bot.look, 1, time);
}

function trolley(task, bot, k, time) {
  const stock = task.schedule.tracks.filter((track) => track.pickup.rack && k <= track.start).length;
  bot.work = { mode: "stock", remaining: stock };
  bot.aim(task.rack.position.clone().add(V(0, -0.24)), task.rack.position, 1, 0, 0, time);
  bot.root.visible = task.rack.visible;
}

function irrigation(task, k, bot, pos, scale, time) {
  const garden = task.id < 140;
  const plants = task.schedule.tracks.filter((t) => t.i >= (garden ? 2 : 0));
  // Follow the line of transplanted flowers. For a tree, wet the root
  // ball and circle the trunk while the aerial crew adds the canopy.
  const first = plants[0];
  const u = clamp((k - first.start) / (1 - first.start));
  const progress = clamp((u - 0.13) / 0.87) * plants.length;
  const i = Math.min(plants.length - 1, Math.floor(progress));
  const track = plants[i];
  const soil = task.model.position.clone();
  if (garden) {
    const prev = plants[Math.max(0, i - 1)];
    soil.add(prev.piece.rest).lerp(task.model.position.clone().add(track.piece.rest), smooth((progress - i) / 0.56));
    soil.z += 0.1;
  } else soil.z += 0.36;
  const pour = garden ? smooth((u - 0.08) / 0.13) : smooth((k - 0.18) / 0.14);
  pos.x += ((garden ? soil.x + 1.08 : soil.x + 1.4 + 0.33 * Math.sin(k * 6)) - pos.x) * pour;
  pos.y += (soil.y + (garden ? 1.68 : 1.51) - pos.y) * pour;
  task.travel(bot, pos);
  bot.work = { mode: pour > 0.9 && k < 0.99 ? "water" : "prime", remaining: 1 - u };
  bot.aim(pos, soil, scale, bot.look, 1, time);
}

// A helper goes around the front of a cargo drone instead of through it.
function giveWay(task, bot, pos, scale) {
  const own = reachOf(bot);
  task.bots.forEach((other, i) => {
    if (other.role !== "H") return;
    const at = task.state === "building" ? other.root.position : task.parked[i];
    const wide = reachOf(other);
    const gap = (axis, n) => Math.abs(pos[axis] - at[axis]) - own[n] * scale - wide[n] * task.size;
    const near = (d) => 1 - smooth((d - 0.05) / 0.5);
    const beside = near(gap("x", 0)) * near(gap("y", 1));
    const front = at.z + wide[2] * task.size + own[2] * scale + 0.08;
    if (pos.z > at.z - 0.5) pos.z += Math.max(0, front - pos.z) * beside;
  });
}

export function assist(task, bot, index, k, pulse, time) {
  const { transit, center, size, id, model, zone } = task;
  if (transit >= 1) {
    bot.root.visible = false;
    return;
  }
  if (task.state === "complete") k = 1;
  if (bot.role === "T") return trolley(task, bot, k, time);
  if (bot.role === "F") return pump(task, bot, k, time);
  const side = index ? -1 : 1;
  const scale = size * (bot.role === "R" ? 0.84 : 0.79);
  const x = side * Math.min(task.width * 0.26, 2.15 * size);
  const pos = V(center.x + x, center.y + 1.18 * size, zone.clearance + 1.42 * size);
  if (bot.role === "V") return testCircuit(task, bot, pos, scale, time);
  if (bot.role === "K") return steady(task, bot, pos, scale, time, k, pulse);
  if (bot.role === "D") return irrigation(task, k, bot, pos, scale, time);
  if (bot.role === "G") {
    const target = center.clone();
    const flat = model.size.y < 0.5;
    const work = lead(task, k);
    // Trace the leading edge ahead of the roller, then check the next
    // lane while the driver stops to steer.
    if (id === 1) {
      const pass = pavingPass(k);
      target.set(model.position.x + pass.x, 0.29, model.position.z + pass.z);
      pos.set(center.x + 2.85 - 5.7 * smooth(k), 2.68 + 0.17 * Math.sin(k * Math.PI), center.z - 1.56);
    } else {
      // Follow a solid on the moving part, not the entire building's
      // bounding box. Sweep across the face after the hoist hands it off.
      const t = phase(work, k);
      if (flat || !work.pickup) {
        target.copy(contact(work, flat ? "H" : "face"));
        target[flat ? "y" : "z"] += 0.036;
      } else {
        target.copy(contact(work, "left")).lerp(contact(work, "right"), smooth((t - 0.2) / 0.74));
        target.z += 0.043;
      }
      pos.y += pulse * (0.09 + 0.51 * Math.sin(k * Math.PI * 2));
      pos.x += pulse * size * (0.51 - 0.58 * Math.sin(k * Math.PI));
      if (id === 2) pos.z -= 1.32;
      if (id === 4) pos.y += 1.4;
      if ([19, 20, 28, 30, 32].includes(id)) {
        pos.x = center.x - 1.89 * size;
        pos.y += 0.39;
      }
    }
    const active = id === 1 || phase(work, k) > 0.2;
    bot.work = { mode: active && pulse > 0.99 ? "measure" : "survey", flat };
    giveWay(task, bot, pos, scale);
    task.travel(bot, pos);
    bot.aim(pos, target, scale, bot.look, pulse, time);
    return;
  }
  // Align, drive a rivet, recoil and retract before the next delivery.
  // The workshop sign has actual mounting bolts at both ends.
  const track = lead(task, k);
  const local = phase(track, k);
  const target = station(track, side);
  if (id === 10) target.copy(model.position).add(V(side * 1.71, 0, 0.15));
  const engage = smooth((local - 0.52) / 0.21) * smooth((1 - local) / 0.1);
  const strike = local >= 0.735 && local < 0.895;
  const kick = Math.sin(Math.PI * clamp((local - 0.735) / 0.16));
  // Stay just outside the face so the fastener and its recoil read in profile.
  const height = (t) => Math.min(1.15, Math.max(-1, t.y - center.y));
  const previous = track.start > 0 ? lead(task, track.start) : track;
  const above = height(station(previous, side));
  const reach = above + (height(target) - above) * smooth(local / 0.6);
  pos.y += pulse * (reach + 0.21 * size) + kick * 0.065;
  pos.x += side * size * (0.52 - 0.19 * pulse);
  if (id === 10) pos.x += side * 0.51;
  if (id === 106) pos.x += side * 0.51 + 0.58;
  bot.work = { mode: strike ? "punch" : "align", kick };
  giveWay(task, bot, pos, scale);
  task.travel(bot, pos);
  bot.aim(pos, target, scale, bot.look, engage * pulse, time);
}

// The glowing bulb and its halo belong to the finished campus. Use a
// temporary unpowered copy in the jig and under the courier, keeping
// shared materials untouched when individual lamp circuits switch on.
export function circuits(task) {
  const bulbs = [];
  for (const track of task.schedule.tracks) {
    const bulb = track.piece.getObjectByName("bulb");
    if (!bulb) continue;
    const switches = [];
    for (const part of [track.piece, track.proxy]) {
      const glass = part?.getObjectByName("bulb");
      if (!glass) continue;
      const halo = part.getObjectByName("halo");
      const off = glass.clone();
      off.name = "unpowered";
      off.material = task.site.engine.mat(0x60718c);
      glass.parent.add(off);
      switches.push({ glass, halo, off });
    }
    bulbs.push({ track, bulb, switches });
  }
  bulbs.sort((a, b) => a.track.end - b.track.end);
  // If two sockets arrive together, test them in succession.
  for (let i = 0; i < bulbs.length; i++) {
    const item = bulbs[i];
    const t = item.track;
    item.on = Math.max(t.start + 0.8 * (t.end - t.start), i ? bulbs[i - 1].on + 0.16 : 0);
    item.on = Math.min(1.04, item.on);
  }
  return {
    bulbs,
    update(t) {
      for (const { switches, on } of bulbs)
        for (const { glass, halo, off } of switches) {
          glass.visible = halo.visible = t >= on;
          off.visible = !glass.visible;
        }
    },
    dispose() {
      this.update(Infinity);
      for (const item of bulbs) for (const { off } of item.switches) off.removeFromParent();
    },
  };
}

function testCircuit(task, bot, pos, scale, time) {
  const k = task.state === "complete" ? 1.18 : (task.progress - 0.1) / 0.76;
  task.circuits.update(k);
  const bulbs = task.circuits.bulbs;
  const { track, bulb, on } = bulbs.find((item) => k < item.on + 0.064) ?? bulbs.at(-1);
  const t = k - on;
  const touch = smooth((t + 0.088) / 0.083) * smooth((0.063 - t) / 0.05);
  const aim = task.model.position.clone().add(track.piece.rest).add(bulb.position);
  aim.y += 0.83 * bulb.scale.y;
  aim.z += 0.52 * bulb.scale.z;
  pos.x -= 0.55 * smooth(k) * scale;
  pos.y -= 0.65 * smooth(k) * scale;
  bot.work = { mode: "test", closed: t >= 0 };
  giveWay(task, bot, pos, scale);
  task.travel(bot, pos);
  bot.aim(pos, aim, scale, bot.look, touch, time);
}

function steady(task, bot, pos, scale, time, k, pulse) {
  const track = task.schedule.tracks.find((t) => t.start <= k && k < t.end && t.piece.extent.y > 1 && t.pickup);
  const local = track ? phase(track, k) : 0;
  const grip = smooth((local - 0.115) / 0.22) * smooth((0.98 - local) / 0.15);
  const aim = task.center.clone();
  let pitch = 0,
    gap = 0.14;
  if (track) {
    const p = track.piece;
    const solar = task.id >= 129;
    // The vacuum frame contacts the face itself, below the fitter's grip.
    const point = solar ? V(0, -0.29, 0.071) : track.pickup.sockets.face.clone().add(V(0, -0.27, 0));
    aim.copy(point).applyQuaternion(p.quaternion).add(p.position).add(p.parent.position);
    pitch = p.rotation.x * grip;
    gap += grip * (Math.min(0.69, (p.extent.x * 0.27) / scale) - gap);
  }
  pos.x += pulse * scale * 0.38;
  pos.y -= pulse * scale * 1.49;
  bot.work = { mode: "steady", grip, pitch, gap };
  giveWay(task, bot, pos, scale);
  task.travel(bot, pos);
  bot.aim(pos, aim, scale, bot.look, grip, time);
}
