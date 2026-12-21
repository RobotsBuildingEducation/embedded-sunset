import React from "react";
import { RobotPortrait } from "./RobotPortrait.jsx";

// The landing page's pictures are stills of the game's own 3D robots:
// the build crew, Sprout and the first class.

// A few lines of real code in the board's style.
function CodeCard() {
  return (
    <span className="lp-code-card">
      <span className="lp-code-dots">
        <i />
        <i />
        <i />
      </span>
      <code>
        <b>let</b> crew = <em>3</em>;
        <br />
        crew += <em>2</em>;
        <br />
        <s>build</s>(crew);
      </code>
    </span>
  );
}

const robots = (cast, moods) => () => <RobotPortrait cast={cast} moods={moods} />;

const PLAY = [
  () => <CodeCard />,
  // "Watch Paver lay tiles and Helo lift beams into place."
  robots(["P", "H"]),
  // The first class arrives with Sprout.
  robots(["student:0", "sprout", "student:2"]),
];

const WHY = [
  robots(["sprout"]),
  // Burro hauls while Colibrí flies the next part over.
  robots(["B", "C"]),
  robots(["I"]),
];

// The robot shown beside each wing of the course map, by fleet letter.
// Compact builders read best at icon size.
export const WING_CREW = {
  tutorial: { cast: "sprout", name: "Sprout" },
  1: { cast: "R", name: "Rivet" },
  2: { cast: "I", name: "Inky" },
  3: { cast: "F", name: "Spool" },
  4: { cast: "W", name: "Wick" },
  5: { cast: "B", name: "Burro" },
};

export function WingRobot({ wing }) {
  const crew = WING_CREW[wing];
  if (!crew) return null;
  return <RobotPortrait cast={[crew.cast]} aspect={1} height={42} className="lp-wing-robot" />;
}

export function LandingArt({ set, index }) {
  const Art = (set === "why" ? WHY : PLAY)[index];
  if (!Art) return null;
  return (
    <span className="lp-item-art" aria-hidden="true">
      <Art />
    </span>
  );
}
