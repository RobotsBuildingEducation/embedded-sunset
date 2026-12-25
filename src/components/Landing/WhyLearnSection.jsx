import React from "react";
import { LandingArt } from "./LandingArt.jsx";

export default function WhyLearnSection({ copy }) {
  return (
    <section className="lp-why-section" aria-labelledby="landing-why-title">
      <div className="lp-container lp-section">
        <h2 id="landing-why-title">{copy.whyTitle}</h2>
        <div className="lp-why-principles">
          {copy.benefits.map(([title, detail], index) => (
            <article className="lp-why-principle" key={title}>
              <LandingArt set="why" index={index} />
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
