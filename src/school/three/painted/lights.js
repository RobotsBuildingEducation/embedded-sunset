import { MathUtils, SphereGeometry } from "three";

// Both lights share one shape. Bend the oval into a rounded arch for a
// smile, retaining some thickness when the cab is seen from the side.
export function lightGeometry() {
  const shape = new SphereGeometry(1, 20, 24).rotateZ(Math.PI / 2);
  const arc = shape.attributes.position.clone();
  for (let i = 0; i < arc.count; i++) {
    const x = arc.getX(i);
    const y = arc.getY(i);
    // Reserve the end rings for round caps so the smile has soft tips.
    const latitude = Math.asin(x);
    const a = MathUtils.clamp(latitude / (Math.PI / 3), -1, 1) * 0.91;
    const cap = Math.max(0, Math.abs(latitude) - Math.PI / 3) * 3;
    const scale = Math.cos(cap) / Math.max(0.001, Math.cos(latitude));
    const tip = Math.sign(x) * 0.335 * Math.sin(cap);
    const r = 1.05 + 0.335 * y * scale;
    arc.setXYZ(i, r * Math.sin(a) + tip * Math.cos(a), r * Math.cos(a) - tip * Math.sin(a) - 0.77, arc.getZ(i) * scale);
  }
  shape.morphAttributes.position = [arc];
  return shape;
}

export function lightUp(bot, shape) {
  const lens = bot.eyes.length === 1;
  if (bot.glint) bot.glint.visible = false;
  for (const eye of bot.eyes) {
    eye.geometry = shape;
    eye.updateMorphTargets();
    // Builders size the lights to their own glass. The students and
    // Sprout instead scale a common display mount with their heads.
    if (!eye.userData.radius) {
      eye.scale.set(lens ? 0.122 : 0.086, lens ? 0.127 : 0.094, 0.028);
      eye.userData.radius = eye.scale.y;
    }
  }
}

// A curious lift, a smile, then a quick blink. The next builder
// responds a beat later. The second pair of lights adds a wink.
export function expression(bot, seconds, order, jam = 0, mood = "idle") {
  const t = Math.max(0, seconds - order * 0.43) % 6;
  const smile = mood === "happy" ? 1 : MathUtils.smoothstep(t, 0.56, 0.92) * (1 - MathUtils.smoothstep(t, 1.96, 2.29));
  const blink = 1 - MathUtils.smoothstep(Math.abs(t - 3.14), 0.023, 0.13);
  const lift = Math.sin(t * Math.PI) * Math.exp(-t);
  const wink = order % 2 ? 1 - MathUtils.smoothstep(Math.abs(t - 1.55), 0.12, 0.39) : 0;
  // Keep the recoil on a missed answer visible even mid-smile.
  for (const eye of bot.eyes) {
    eye.morphTargetInfluences[0] = (eye.position.x > 0 ? smile * (1 - wink) : smile) * (1 - jam);
    eye.scale.y = eye.userData.radius * (1 + 0.17 * lift - 0.81 * blink + 0.42 * (bot.talk || 0)) * (1 - jam * 0.56);
  }
}
