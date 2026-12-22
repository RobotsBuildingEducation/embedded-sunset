// The one cast of the school. Sprout leads the site; everyone else is a robot
// from the build crew, keyed by its fleet letter (three/builders.js). The
// robot that speaks at a job is always one the learner can see working on it.
import { directionFor } from "./jobs.js";
import { teamFor } from "./teams.js";

export const CAST = {
  sprout: { name: "Sprout", color: "#ff7eb6" },
  B: { name: "Burro", color: "#e8b83a" },
  P: { name: "Paver", color: "#ffa517" },
  M: { name: "Mason", color: "#4f7fe0" },
  I: { name: "Inky", color: "#ff69a1" },
  W: { name: "Wick", color: "#17cebc" },
  H: { name: "Helo", color: "#fc6542" },
  C: { name: "Colibrí", color: "#8fd14f" },
  S: { name: "Sonar", color: "#9982ff" },
  G: { name: "Gauge", color: "#33b7d8" },
  R: { name: "Rivet", color: "#e2574c" },
  K: { name: "Clamp", color: "#5b6fd6" },
  V: { name: "Volt", color: "#f2c230" },
  D: { name: "Dew", color: "#3fa9f5" },
  F: { name: "Spool", color: "#c86bdb" },
  T: { name: "Tug", color: "#f08a3c" },
};

// The equipment on the bench follows the kind of screen, and each machine
// has the one robot that knows how to run it.
export function machineFor(kind) {
  if (["access", "vault"].includes(kind)) return "safe";
  if (["monitor", "service", "config"].includes(kind)) return "server";
  if (["git", "deploy"].includes(kind)) return "pipeline";
  if (["record", "list", "notice"].includes(kind)) return "printer";
  return "keyboard";
}

const OPERATORS = { server: "V", safe: "C", pipeline: "C", printer: "G", keyboard: "G" };
export const operatorFor = (kind) => OPERATORS[machineFor(kind)];

// Who briefs the learner: the operator at an indoor station, else the robot
// in the first slot of the job's team.
export function speakerFor(job) {
  if (!job || job.chapter === "introduction") return "sprout";
  const lesson = directionFor(job)?.lesson;
  if (lesson) return operatorFor(lesson.kind);
  // Sprout started the school, so Sprout opens it.
  if (job.index === 149) return "sprout";
  const role = teamFor(job.index)?.[0];
  return CAST[role] ? role : "sprout";
}

// The robots that line up when a chapter's wing is finished. The robot that
// did the most work in the wing stands nearest to Sprout.
export const LINEUPS = {
  tutorial: ["M", "W", "H", "P", "S", "B"],
  1: ["H", "W", "M", "S", "I", "B"],
  2: ["M", "H", "I", "S", "W", "B"],
  3: ["I", "C", "M", "H", "W", "S"],
  4: ["W", "M", "S", "H", "B", "C"],
  5: ["C", "H", "S", "M", "B", "I"],
};
