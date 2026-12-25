import { group, sides, PI } from "./kit.js";

const ink = 0x152643;
const enamel = 0xfff1ce;
const brass = 0xffb332;

// A shallow casting with a round corner even when the plate is paper thin.
// Scaling along Z keeps the edge radius independent of the extrusion depth.
function plate(k, parent, tone, z, w, h, depth, curve, outline) {
  const mesh = k.box(parent, tone, 0, 0, z, w, h, h, curve, outline, 2);
  mesh.scale.z = depth / h;
  return mesh;
}

// The lens, rubber seal and enamel rim share a pivot on the cab. 'front'
// is the surface of the glass, clear of the cowl even on a domed head.
export function visor(b, k, parent, y, front, w, h, { rim = enamel, curve = 0.39, cheeks = false } = {}) {
  const mount = group(parent, 0, y, front);
  const r = h * curve;
  plate(k, mount, ink, -h * 0.31, w + h * 0.2, h * 1.2, h * 0.48, r * 1.2, true);
  plate(k, mount, rim, -h * 0.18, w + h * 0.14, h * 1.14, h * 0.26, r * 1.14, false);
  b.visor = plate(k, mount, ink, -h * 0.12, w, h, h * 0.24, r, false);
  const radius = Math.min(w * 0.113, h * 0.245);
  for (const s of sides) {
    const eye = k.ball(
      mount,
      k.glow(b.spec.light),
      w * 0.212 * s,
      h * 0.025,
      h * 0.018,
      radius,
      h * 0.292,
      h * 0.084,
      false,
    );
    eye.userData.radius = eye.scale.y;
    b.eyes.push(eye);
    if (cheeks) k.ball(mount, 0xff8787, s * w * 0.361, -h * 0.172, -h * 0.002, w * 0.052, h * 0.054, h * 0.034, false);
  }
}

// Flanged pivots on the outside of the head. Rotate the whole assembly
// so the hex bolt sits on the end of the axle.
export function ear(k, p, side, x, y, z, radius, tone) {
  const bearing = group(p, side * x, y, z);
  bearing.rotation.z = (-side * PI) / 2;
  k.drum(bearing, ink, 0, 0, 0, radius, radius * 0.56);
  k.drum(bearing, tone, 0, radius * 0.37, 0, radius * 0.82, radius * 0.29, radius * 0.91, 12, false);
  k.drum(bearing, brass, 0, radius * 0.55, 0, radius * 0.39, radius * 0.14, radius * 0.39, 6, false);
}

export function grille(k, parent, x, y, z, width, height, count = 3) {
  const panel = group(parent, x, y, z);
  for (let i = 0; i < count; i++) {
    const at = ((i + 0.5) / count - 0.5) * width;
    k.box(panel, ink, at, 0, 0, (width / count) * 0.53, height, 0.018, 0.006, false).rotation.z = -0.28;
  }
}

// Contrasting diagonals on the edges of load-bearing equipment.
export function caution(k, parent, x, y, z, w, h) {
  const panel = group(parent, x, y, z);
  k.box(panel, brass, 0, 0, 0, w, h, 0.02, 0.008, false);
  for (let i = -1; i <= 1; i++)
    k.box(panel, ink, i * w * 0.276, 0, 0.013, w * 0.12, h * 0.88, 0.009, 0, false).rotation.z = -0.42;
  return panel;
}

// Duct, motor and three pitched blades. Only the impeller turns. The
// shroud follows the bank of the pod.
export function rotor(k, p, x, y, z, r, shell) {
  const fan = group(p, x, y, z);
  k.hoop(fan, ink, 0, -r * 0.176, 0, r, r * 0.182).rotation.x = PI / 2;
  k.hoop(fan, shell, 0, -r * 0.052, 0, r, r * 0.167).rotation.x = PI / 2;
  k.hoop(fan, enamel, 0, r * 0.082, 0, r, r * 0.112).rotation.x = PI / 2;
  k.drum(fan, ink, 0, -r * 0.087, 0, r * 0.267, r * 0.52, r * 0.21, 12, false);
  k.drum(fan, brass, 0, r * 0.19, 0, r * 0.151, r * 0.116, r * 0.215, 10, false);
  const blades = group(fan, 0, r * 0.035, 0);
  for (let j = 0; j < 3; j++) {
    const a = (j * PI * 2) / 3;
    const blade = k.box(
      blades,
      0x405579,
      r * 0.534 * Math.sin(a),
      0,
      r * 0.534 * Math.cos(a),
      r * 0.27,
      r * 0.072,
      r * 0.654,
      0,
      false,
    );
    blade.rotation.set(0, a, 0.23);
  }
  return blades;
}

// The camera sees the back of a pilot while the tool faces the work.
// A recessed gauge follows the tool's actual extension or tank level.
export function rearMeter(b, k, parent, y, z, width, color = b.spec.light) {
  const frame = group(parent, 0, y, z);
  frame.rotation.y = PI;
  frame.scale.setScalar(width);
  k.box(frame, enamel, 0, 0, -0.046, 1, 0.455, 0.245, 0.093);
  k.box(frame, ink, 0, 0, 0.071, 0.916, 0.369, 0.09, 0.044, false);
  const bars = Array.from({ length: 4 }, (_, i) => {
    const x = (i - 1.5) * 0.204;
    k.box(frame, 0x455a75, x, 0, 0.12, 0.136, 0.243, 0.022, 0, false).rotation.z = -0.2;
    const light = k.box(frame, k.glow(color), x, 0, 0.137, 0.136, 0.243, 0.02, 0, false);
    light.rotation.z = -0.2;
    return light;
  });
  b.setMeter = (level) => {
    const lit = Math.ceil(level * bars.length);
    for (let i = 0; i < bars.length; i++) bars[i].visible = i < lit;
  };
}

// Rear brake lamps and a recessed hitch on the material carts.
export function bumper(k, p, y, z, width) {
  const rail = group(p, 0, y, z);
  rail.rotation.y = PI;
  rail.scale.setScalar(width);
  k.box(rail, ink, 0, 0, 0, 1, 0.115, 0.084, 0.034);
  for (const s of sides) {
    k.box(rail, k.glow(0xff5334), s * 0.397, 0, 0.048, 0.119, 0.062, 0.028, 0.011, false);
    k.box(rail, enamel, s * 0.284, 0, 0.048, 0.05, 0.062, 0.028, 0.011, false);
  }
  caution(k, rail, 0, 0, 0.046, 0.297, 0.079);
}
