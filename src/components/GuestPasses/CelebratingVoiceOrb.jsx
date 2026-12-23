/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import VoiceOrb3D from "../VoiceOrbNext/VoiceOrb3D.jsx";
import {
  ORB_PALETTES,
  REACTION_DURATION,
  REACTION_SETTLE_DURATION,
} from "../VoiceOrbNext/orbing/orbModel.js";
import "../VoiceOrbNext/voiceOrbNext.css";

// Opens with the celebration, then listens and speaks. It never goes into the
// thinking state: here that would look like the site is loading something.
const STEPS = [
  { state: "idle", mood: "excited", reaction: "celebrate" },
  { state: "listening", mood: "curious" },
  { state: "speaking", mood: "joy" },
];
const STATE_MS = 1900;
const stepMs = ({ reaction }) =>
  reaction
    ? (REACTION_DURATION[reaction] + REACTION_SETTLE_DURATION) * 1000
    : STATE_MS;

// The site's voice orb as a decoration: it moves through its states on its own
// and celebrates once every round.
export default function CelebratingVoiceOrb({
  size,
  palette,
  reducedMotion = false,
}) {
  const [count, setCount] = useState(0);
  const step = STEPS[count % STEPS.length];
  const { colors } = ORB_PALETTES.find((entry) => entry.id === palette);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = window.setTimeout(
      () => setCount((current) => current + 1),
      stepMs(step),
    );
    return () => window.clearTimeout(timer);
  }, [count, reducedMotion, step]);

  return (
    <span
      className="voice-orb-next"
      style={{ width: size, height: size }}
      data-state={step.state}
      data-reaction={step.reaction}
      aria-hidden="true"
    >
      <VoiceOrb3D
        state={step.state}
        mood={step.mood}
        reaction={
          step.reaction && !reducedMotion
            ? { id: count + 1, kind: step.reaction }
            : null
        }
        palette={palette}
        colors={colors}
        energy={1.2}
        maxDpr={2}
        reducedMotion={reducedMotion}
        followPointer={false}
        interactive={false}
        showShadow={false}
        compact
        // Without 3D the card simply keeps its color.
        fallback={<span />}
      />
    </span>
  );
}
