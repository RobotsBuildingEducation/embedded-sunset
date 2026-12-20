import React from "react";
import { BitBlock, CrewBot, Sprout, StudentBot } from "../../school/Robots.jsx";

// The landing page's pictures are the game's own pen drawings: Sprout from
// the original sketch, the crew, the first class and the bit blocks.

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

const PLAY = [
  () => <CodeCard />,
  () => <CrewBot crew="hoist" mood="work" size={92} />,
  () => (
    <>
      <StudentBot tone={0} size={34} className="lp-art-student" />
      <Sprout mood="happy" size={96} />
      <StudentBot tone={2} size={34} className="lp-art-student" />
    </>
  ),
];

const WHY = [
  () => <Sprout mood="talk" size={96} />,
  () => (
    <>
      <CrewBot crew="pixel" mood="happy" size={74} />
      <CrewBot crew="relay" mood="happy" size={74} />
    </>
  ),
  () => (
    <>
      <CrewBot crew="stencil" mood="think" size={74} />
      <BitBlock shape="circle" tone="yellow" mood="happy" size={52} className="lp-art-idea" />
    </>
  ),
];

export function LandingArt({ set, index }) {
  const Art = (set === "why" ? WHY : PLAY)[index];
  if (!Art) return null;
  return (
    <span className="lp-item-art sk-art" aria-hidden="true">
      <Art />
    </span>
  );
}
