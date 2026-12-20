// One short synthesized tone per event. Only create an audio context on opt-in.
let audio;
export function chime(pitches) {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume().catch(() => {});
    pitches.forEach((pitch, index) => {
      const t = audio.currentTime + 0.09 * index;
      const osc = audio.createOscillator(),
        gain = audio.createGain();
      osc.frequency.value = pitch;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  } catch {
    /* Sound is optional */
  }
}
