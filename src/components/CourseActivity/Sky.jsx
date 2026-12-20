import React from "react";
import { FiCheck, FiZap } from "react-icons/fi";
import { Pip } from "../../signal/Scene";
import "./sky.css";

const places = {
  tutorial: ["Launch bay", "Hangar"],
  1: ["Beacon ridge", "Cresta del faro"],
  2: ["Mirror lake", "Lago espejo"],
  3: ["Cloud docks", "Muelles del cielo"],
  4: ["Relay station", "Estación de enlace"],
  5: ["Star port", "Puerto estelar"],
};
export default function Sky({ step, es, solved, progress, number, children }) {
  const [filled, total] = progress;
  const sky = {
    tutorial: "dusk",
    1: "dusk",
    2: "night",
    3: "day",
    4: "day",
    5: "night",
  }[step.group];
  const power = solved ? 1 : Math.min(0.82, (0.82 * filled) / total);
  return (
    <header
      className={"sky-scene" + (solved ? " sky-won" : "")}
      style={{ "--sky": `url(/images/signal/${sky}.webp)`, "--power": power }}
    >
      <div className="sky-title">
        <span>
          {number && String(number).padStart(3, "0") + "  ·  "}
          {places[step.group][es ? 1 : 0]}
        </span>
        <span aria-live="polite">
          {solved ? (
            <>
              <FiCheck />
              {es ? "Misión cumplida" : "Mission complete"}
            </>
          ) : (
            <>
              <FiZap />
              {filled} / {total}
            </>
          )}
        </span>
      </div>
      <div className="sky-voyage" aria-hidden="true">
        <div className="sky-track">
          {Array.from({ length: Math.min(total, 12) }, (_, i) => (
            <i key={i} className={i < filled ? "lit" : ""} />
          ))}
        </div>
        <div className="sky-pilot">
          <Pip happy={solved} />
        </div>
        <svg
          className="sky-tower"
          viewBox="0 0 128 100"
          fill="#171b3b"
          stroke="#161729"
          strokeLinejoin="round"
          strokeWidth="2"
        >
          <path
            d="M11 78L22 67L101 67L119 77L98 83L87 93L62 99L42 86L21 85Z"
            fill="#393562"
          />
          <path
            d="M24 76L45 81L63 97L42 86ZM96 75L90 86L77 91L82 78Z"
            fill="#66568e"
            stroke="none"
          />
          <path d="M12 76Q28 62 58 64T117 74Q70 86 12 76Z" fill="#497a86" />
          <path d="M35 71L42 60L47 70M79 70L86 53L93 70" fill="#20405b" />
          <path d="M45 71L52 29H68L75 71Q60 75 45 71Z" fill="#fff0ca" />
          <path
            d="M50 39L68 32L70 41L49 49ZM48 57L71 48L73 58L46 67Z"
            fill="#f66c54"
          />
          <path d="M60 7V16M44 31H76L71 35H49Z" />
          <path className="sky-light" d="M50 30V16H70V30Z" fill="#ffcd62" />
          <path d="M45 17L60 8L75 17Z" fill="#fa8462" />
          <path d="M49 24H70M60 17V30M56 71V64A4 4 0 0 1 64 64V71" />
          <path
            d="M60 99V94M25 84L29 91M89 89L86 96"
            stroke="#83f7ff"
            strokeWidth="2"
          />
        </svg>
      </div>
      <strong>
        {solved
          ? es
            ? "Llegamos. Avanza cuando quieras."
            : "We made it. Continue when you’re ready."
          : children}
      </strong>
    </header>
  );
}
