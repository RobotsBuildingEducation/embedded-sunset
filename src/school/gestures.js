// How a robot acts out a line: it nods and its lights widen while the text is
// written on screen. It makes no sound.
import { hashSeed } from "./sketch.js";

// The same pace as the typewriter that writes the line.
const TYPING = 18;
const LONGEST = 3400;

// Every robot nods at its own speed.
const gesture = (role, length, delay = 0) => ({
  role,
  length,
  started: performance.now() + delay,
  pace: 170 + (hashSeed(role) % 60),
});

export const lineFor = (role, text) =>
  gesture(role, Math.min(LONGEST, Math.max(400, String(text || "").length * TYPING)));

// A few quick nods: good news, or "try again" after a miss.
export const reactionFor = (role, delay) => gesture(role, 640, delay);

// How far into its movement a talking robot is, from 0 to 1.
export function talking(line, now) {
  const ms = line ? now - line.started : -1;
  if (ms < 0 || ms > line.length) return 0;
  return 0.75 * Math.sin((Math.PI * (ms % line.pace)) / line.pace);
}
