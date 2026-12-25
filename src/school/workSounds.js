// The note a robot's tool makes for each step of a build. Every robot has its
// own instrument, and the notes climb as the part goes up. Robots make no
// other sound: their lines are text only.
//
// This file is only data and arithmetic, so it can be tested. The sound
// library (utility/soundManager.js) plays the note.
//
// base     the instrument's root, as a midi note
// climb    semitones above the root, one per step, then round again
// ms       how long the note is
// scoop    semitones below the note where it starts
// volume   set by ear-weighted loudness, so no robot is louder than another
export const WORK_SOUNDS = {
  sprout: {
    synth: "Synth", options: { oscillator: { type: "triangle" }, envelope: { attack: 0.01, decay: 0.1, sustain: 0.4, release: 0.08 } },
    effects: [["Vibrato", 7, 0.13]], volume: -18,
    base: 77, climb: [0, 4, 7, 12, 16], ms: 60, scoop: 3,
  },
  B: {
    synth: "MonoSynth", options: { oscillator: { type: "square" }, envelope: { attack: 0.02, decay: 0.14, sustain: 0.45, release: 0.08 }, filter: { type: "lowpass", rolloff: -24, Q: 2 }, filterEnvelope: { attack: 0.045, decay: 0.14, sustain: 0.35, release: 0.1, baseFrequency: 420, octaves: 2 } },
    volume: -21,
    base: 60, climb: [0, 4, 7, 12], ms: 61, scoop: 5,
  },
  P: {
    synth: "FMSynth", options: { harmonicity: 1, modulationIndex: 2.4, oscillator: { type: "sine" }, modulation: { type: "sine" }, envelope: { attack: 0.005, decay: 0.1, sustain: 0.12, release: 0.05 }, modulationEnvelope: { attack: 0.002, decay: 0.08, sustain: 0.1, release: 0.05 } },
    volume: -4,
    base: 69, climb: [0, 0, 7, 12], ms: 43,
  },
  M: {
    synth: "FMSynth", options: { harmonicity: 3.01, modulationIndex: 6, oscillator: { type: "sine" }, modulation: { type: "sine" }, envelope: { attack: 0.002, decay: 0.16, sustain: 0, release: 0.08 }, modulationEnvelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.03 } },
    volume: -6.5,
    base: 72, climb: [0, 4, 7, 9, 12], ms: 60,
  },
  I: {
    synth: "Synth", options: { oscillator: { type: "square" }, envelope: { attack: 0.003, decay: 0.05, sustain: 0.2, release: 0.03 } },
    filter: ["lowpass", 2600, 1], volume: -18.5,
    base: 72, climb: [0, 2, 4, 7, 9, 16], ms: 57,
  },
  W: {
    synth: "Synth", options: { oscillator: { type: "sine" }, envelope: { attack: 0.015, decay: 0.1, sustain: 0.6, release: 0.07 } },
    volume: -21,
    base: 71, climb: [0, 7, 12], ms: 79,
  },
  H: {
    synth: "AMSynth", options: { harmonicity: 0.05, oscillator: { type: "triangle" }, modulation: { type: "sine" }, envelope: { attack: 0.02, decay: 0.1, sustain: 0.75, release: 0.1 }, modulationEnvelope: { attack: 0.01, decay: 0.01, sustain: 1, release: 0.15 } },
    volume: -4.5,
    base: 69, climb: [0, 4, 7, 12], ms: 78, scoop: 4,
  },
  C: {
    synth: "Synth", options: { oscillator: { type: "sine" }, envelope: { attack: 0.004, decay: 0.05, sustain: 0.3, release: 0.03 } },
    volume: -18.5,
    base: 84, climb: [0, 4, 0, 4, 7, 12], ms: 55,
  },
  S: {
    synth: "Synth", options: { oscillator: { type: "sine" }, envelope: { attack: 0.003, decay: 0.26, sustain: 0, release: 0.14 } },
    effects: [["FeedbackDelay", 0.13, 0.28, 0.32]], volume: -18.5,
    base: 79, climb: [0, 7, 12], ms: 80, scoop: 5,
  },
  G: {
    synth: "Synth", options: { oscillator: { type: "pulse", width: 0.35 }, envelope: { attack: 0.004, decay: 0.05, sustain: 0.35, release: 0.03 } },
    filter: ["lowpass", 3000, 0.7], volume: -21,
    base: 76, climb: [0, 7, 0, 7, 12], ms: 54, scoop: 1.5,
  },
  R: {
    synth: "MembraneSynth", options: { pitchDecay: 0.014, octaves: 1.2, oscillator: { type: "triangle" }, envelope: { attack: 0.001, decay: 0.09, sustain: 0, release: 0.04 } },
    volume: -13.5,
    base: 70, climb: [0, 0, 4, 12], ms: 52,
  },
  K: {
    synth: "Synth", options: { oscillator: { type: "sine" }, envelope: { attack: 0.03, decay: 0.05, sustain: 0.7, release: 0.02 } },
    effects: [["Chebyshev", 3, 0.2]], volume: -16,
    base: 65, climb: [0, 4, 12], ms: 58,
  },
  V: {
    synth: "FMSynth", options: { harmonicity: 2, modulationIndex: 3.5, oscillator: { type: "triangle" }, modulation: { type: "sine" }, envelope: { attack: 0.004, decay: 0.08, sustain: 0.25, release: 0.05 } },
    effects: [["Tremolo", 26, 0.4]], volume: 0,
    base: 74, climb: [0, 4, 7, 12, 16], ms: 62, scoop: 1,
  },
  D: {
    synth: "Synth", options: { oscillator: { type: "sine" }, envelope: { attack: 0.002, decay: 0.09, sustain: 0, release: 0.05 } },
    effects: [["FeedbackDelay", 0.11, 0.2, 0.25]], volume: -16,
    base: 82, climb: [0, 7, 4, 12], ms: 43,
  },
  F: {
    synth: "Synth", options: { oscillator: { type: "fattriangle", count: 2, spread: 10 }, envelope: { attack: 0.008, decay: 0.06, sustain: 0.3, release: 0.05 } },
    filter: ["lowpass", 2600, 2], volume: -9.5,
    base: 69, climb: [0, 4, 7, 12], ms: 44, scoop: 6,
  },
  T: {
    synth: "Synth", options: { oscillator: { type: "fatsquare", count: 2, spread: 18 }, envelope: { attack: 0.012, decay: 0.05, sustain: 0.7, release: 0.05 } },
    filter: ["lowpass", 2400, 1], volume: -17.5,
    base: 74, climb: [0, 0, 7, 12], ms: 63, scoop: 2,
  },
};
// All tools share one key, so a crew never clashes.
const KEY = [0, 2, 4, 7, 9];
const settle = (midi) => {
  for (const d of [0, -1, 1, -2, 2]) if (KEY.includes((((midi + d) % 12) + 12) % 12)) return midi + d;
  return midi;
};

export function workNote(role, index) {
  const sound = WORK_SOUNDS[role];
  if (!sound) return null;
  return { midi: settle(sound.base + sound.climb[index % sound.climb.length]), ms: sound.ms };
}
