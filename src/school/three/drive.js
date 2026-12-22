import { group, PI, sides } from "./kit.js";

const rubber = 0x182840;
const ivory = 0xfff3d4;

function tire(k, axle, side, paint, radius, width) {
  const hub = group(axle, 0, 0, 0);
  const rim = (side * width) / 2;
  k.drum(hub, rubber, 0, 0, 0, radius, width, radius, 20).rotation.x = PI / 2;
  k.drum(hub, paint, 0, 0, rim, radius * 0.68, 0.018).rotation.x = PI / 2;
  k.drum(hub, rubber, 0, 0, rim + side * 0.01, radius * 0.32, 0.024, radius * 0.32, 6, false).rotation.x = PI / 2;
  // Rim index and contrasting tread blocks make speed and reverse legible.
  k.box(hub, ivory, 0, radius * 0.5, rim + side * 0.012, radius * 0.21, radius * 0.3, 0.01, 0, false);
  if (radius > 0.15)
    for (let n = 0; n < 6; n++) {
      const a = (n * PI) / 3;
      k.box(
        hub,
        0x485269,
        Math.sin(a) * radius * 0.981,
        Math.cos(a) * radius * 0.981,
        0,
        radius * 0.26,
        0.009,
        width * 0.92,
        0,
        false,
      ).rotation.z = -a;
    }
  return hub;
}

// Each kingpin turns independently of the deck. A wheel rolls in local
// +X around a local Z axle. Reversing changes the sign of the odometer.
export function wheelDrive(k, parent, color, xs, track, floor, radius, width) {
  const units = [];
  for (const x of xs)
    for (const side of sides) {
      const pivot = group(parent, x, floor + radius, side * track);
      k.drum(pivot, 0x55657d, 0, radius, 0, radius * 0.43, radius * 0.72);
      const hub = tire(k, pivot, side, color, radius, width);
      units.push({ pivot, hub });
    }
  return {
    parent,
    units,
    radius,
    update(step, angle) {
      const distance = step.x * Math.cos(angle) - step.z * Math.sin(angle);
      for (const { pivot, hub } of units) {
        pivot.rotation.y = angle;
        hub.rotation.z -= distance / radius;
      }
    },
  };
}

// A crawler pivots on its centre. Opposite belts move in opposite
// directions at a standstill, or travel at different speeds in an arc.
export function tracks(k, parent, color) {
  const track = 0.26,
    radius = 0.121,
    half = 0.38;
  const length = half * 4 + 2 * PI * radius;
  const units = sides.map((side) => {
    const body = group(parent, 0, radius, side * track);
    k.box(body, rubber, 0, 0, 0, 1.005, radius * 2, 0.18, 0.09);
    const hubs = [-0.346, 0, 0.346].map((x) => tire(k, group(body, x, 0, side * 0.075), side, color, 0.099, 0.062));
    const shoes = Array.from({ length: 14 }, () =>
      k.box(body, 0x52607a, 0, 0, side * 0.09, 0.093, 0.027, 0.035, 0, false),
    );
    return { side, hubs, shoes, distance: 0 };
  });
  return {
    parent,
    units,
    update(step, angle, reset) {
      const turn = reset ? 0 : angle - parent.rotation.y;
      // Travel and spin in place are separate phases. At their junction
      // the translation belongs to the straight section of the manoeuvre.
      const travel = Math.abs(step.z) > Math.abs(step.x) ? -step.z : step.x;
      parent.rotation.y = angle;
      for (const unit of units) {
        const moved = travel + unit.side * track * turn;
        unit.distance += moved;
        for (const hub of unit.hubs) hub.rotation.z -= moved / 0.099;
        unit.shoes.forEach((shoe, i) => {
          // Wrap each tread over the two end sprockets.
          const d = ((((unit.distance / length + i / unit.shoes.length) % 1) + 1) % 1) * length;
          const s = d < length / 2 ? 1 : -1;
          const u = d % (length / 2);
          const a = Math.max(0, u - 2 * half) / radius;
          shoe.position.x = s * (Math.min(u - half, half) + radius * Math.sin(a));
          shoe.position.y = s * (radius - 0.011) * Math.cos(a);
          shoe.rotation.z = -a;
        });
      }
    },
  };
}

// The casters of the stock trolley follow the way it is rolling.
export function stockCart(k, rack, w, d) {
  const wheels = [];
  for (const s of sides)
    for (const z of sides) {
      const mount = group(rack, s * (w / 2 - 0.06), -0.395, z * (d / 2 - 0.045));
      wheels.push({ mount, hub: tire(k, mount, z, 0xffbd44, 0.08, 0.055) });
    }
  let last;
  return (at, angle) => {
    const x = last ? at.x - last.x : 0;
    const z = last ? at.z - last.z : 0;
    last = { x: at.x, z: at.z };
    for (const { mount, hub } of wheels) {
      mount.rotation.y = angle;
      hub.rotation.z -= (x * Math.cos(angle) - z * Math.sin(angle)) / 0.08;
    }
  };
}
