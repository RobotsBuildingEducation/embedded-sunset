import React, { useId } from "react";
import { strengths } from "./missions.js";

export function Pip({ happy = false, portrait = false }) {
  const k = useId().replaceAll(":", "");
  const metal = `url(#${k}metal)`,
    gold = `url(#${k}gold)`;
  return (
    <svg
      className="sr-pip"
      viewBox={portrait ? "10 3 138 112" : "-16 0 180 194"}
      fill="none"
      stroke="#20203a"
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={k + "metal"} x2=".3" y2="1">
          <stop stopColor="#fff9ee" />
          <stop offset=".52" stopColor="#fff5df" />
          <stop offset=".55" stopColor="#f4d9c4" />
          <stop offset=".85" stopColor="#ada5c6" />
          <stop offset="1" stopColor="#766f98" />
        </linearGradient>
        <linearGradient id={k + "gold"} x2="0" y2="1">
          <stop stopColor="#ffe799" />
          <stop offset=".35" stopColor="#ffb529" />
          <stop offset="1" stopColor="#ea5729" />
        </linearGradient>
        <linearGradient id={k + "face"} x2=".35" y2="1">
          <stop stopColor="#465379" />
          <stop offset=".4" stopColor="#212b49" />
          <stop offset="1" stopColor="#0b1327" />
        </linearGradient>
      </defs>
      {!portrait && (
        <>
          <path
            className="sr-flame"
            d="M60 143q6 33 16 45 11-20 13-45"
            fill="#64fbff"
            stroke="#00c9ff"
          />
          <path d="M68 145l7 26 8-26" fill="white" stroke="none" />
          <rect x="56" y="133" width="39" height="17" rx="7" fill="#40506b" />
          <path d="M43 94h64l-6 33q-4 15-24 15t-27-11Z" fill={metal} />
          <path d="M66 115h24l-4 15H71Z" fill="#1e3044" />
          <path stroke="#68fff6" d="M76 122h5" />
          <path d="M37 102q-17 16-12 29t20-6l6-17Z" fill={metal} />
          <path
            d={
              happy
                ? "M103 106q16 4 27-18 9-10 11 5 3 26-34 31Z"
                : "M102 105q19-1 23 22 1 12-12 6l-12-10Z"
            }
            fill={metal}
          />
          <path
            className="sr-scarf"
            d="M46 91C17 89 20 114-13 102Q2 130 28 115L48 101"
            fill="#f3424d"
          />
          <path d="M41 90q37 12 69 0v14q-31 14-69 0Z" fill="#ff604b" />
        </>
      )}
      <g className={portrait ? "" : "sr-head"}>
        <path d="M64 32 51 12" />
        <circle cx="50" cy="11" r="7" fill={gold} />
        <rect x="24" y="24" width="105" height="75" rx="34" fill={metal} />
        <rect x="118" y="49" width="20" height="33" rx="9" fill={gold} />
        <rect
          x="40"
          y="37"
          width="87"
          height="53"
          rx="26"
          fill={`url(#${k}face)`}
        />
        <path d="M54 48q5-5 18-5h23" stroke="#7881a2" strokeWidth="3" />
        <path d="M43 34q8-6 24-6h22" stroke="white" strokeWidth="4" />
        <rect x="16" y="45" width="23" height="41" rx="10" fill={gold} />
        <path d="M23 58v12" stroke="#984427" />
        <g stroke="#7cffff" strokeWidth="7" className="sr-eyes">
          <path
            d={happy ? "M60 67q7-15 14 0m20 0q7-15 14 0" : "M68 58v11m32-11v11"}
          />
          <path d="M79 72q5 6 10 0" strokeWidth="3" />
        </g>
        <path d="M53 71h5m51 0h5" stroke="#ff8a7b" strokeWidth="3" />
        <path d="M77 24h17l-4 7H74Z" fill={gold} strokeWidth="2" />
      </g>
    </svg>
  );
}

function Crate({ label, lit }) {
  return (
    <svg
      className="sr-case"
      viewBox="0 0 90 86"
      aria-hidden="true"
      stroke="#241f39"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <path fill="#ffdc90" d="M4 17 17 4H72l13 13v55l-9 9H13l-9-9Z" />
      <path fill={lit ? "#33d9bb" : "#eb8739"} d="M5 17H85V70L76 81H14L5 70Z" />
      <rect
        x="12"
        y="23"
        width="66"
        height="50"
        rx="7"
        fill={lit ? "#167d85" : "#ad4b2c"}
      />
      <path
        stroke={lit ? "#41cfba" : "#ef9043"}
        strokeWidth="7"
        d="m18 30 54 36M18 66l54-36"
      />
      <path
        fill="#454368"
        d="M4 17h16v10H13v9H4ZM86 17H70v10h7v9h9ZM4 59h9v10h7v12H12l-8-9Zm82 0h-9v10h-7v12h8l8-9Z"
      />
      <path fill="#fff0b4" d="m36 4-3 13v10h24V17L54 4Z" />
      <rect x="27" y="31" width="36" height="32" rx="6" fill="#292940" />
      <text
        x="45"
        y="55"
        fill={lit ? "#74ffdd" : "#fff4da"}
        stroke="none"
        fontSize="23"
        fontFamily="monospace"
        textAnchor="middle"
        fontWeight="bold"
      >
        {lit ? "✓" : label}
      </text>
    </svg>
  );
}

function Cargo({ count = 0 }) {
  return (
    <div className="sr-cargo">
      <div className="sr-belt">
        <div className="sr-rollers" />
        <div className="sr-strip" />
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="sr-cargo-slot"
          style={{ left: 12 + i * 27 + "%" }}
        >
          <div className={"sr-parcel" + (i < count ? " sent" : "")}>
            <Crate label={i} />
          </div>
          {i < count && <span className="sr-check">✓</span>}
        </div>
      ))}
      <div className={"sr-door" + (count === 3 ? " open" : "")}>
        <b>»</b>
      </div>
    </div>
  );
}

function Beacons({ frame }) {
  return (
    <div className="sr-towers">
      {strengths.map((n, i) => (
        <div
          key={n}
          className={`sr-tower ${frame.lit?.includes(i) ? "on" : ""} ${frame.index === i ? "scanning" : ""}`}
        >
          <div />
          <span>{n}</span>
        </div>
      ))}
    </div>
  );
}

function Machine({ id, frame: f, values: v, es }) {
  switch (id) {
    case "cargo":
      return <Cargo count={f.count} />;
    case "gate":
      return (
        <div className="sr-machine sr-gate">
          <strong>
            {es ? "Edad" : "Age"} · {f.age ?? (v.age || "?")}
          </strong>
          <div className={f.allowed ? "raised" : ""}>
            <i />
          </div>
          <strong>
            {f.allowed === undefined
              ? "21+"
              : f.allowed
                ? es
                  ? "✓ Pase"
                  : "✓ Enter"
                : es
                  ? "× Alto"
                  : "× Stop"}
          </strong>
        </div>
      );
    case "charge":
      return (
        <div className="sr-machine sr-power">
          <strong>{f.count ?? 1} ⚡</strong>
          <div>
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} className={i < (f.count ?? 1) ? "active" : ""} />
            ))}
          </div>
        </div>
      );
    case "twins":
      return (
        <div className="sr-machine sr-twins">
          <span>userA</span>
          <span className={f.linked ? "" : "unlinked"}>userB</span>
          <strong>score · {f.count ?? 10}</strong>
        </div>
      );
    case "dock":
      return (
        <div
          className="sr-dock"
          style={{ alignItems: v.align, justifyContent: v.justify }}
        >
          <div className="sr-target" />
          <div className="sr-passenger">
            <Crate label="✦" lit={f.x && f.y} />
          </div>
        </div>
      );
    case "echo":
      return (
        <div className="sr-machine sr-race">
          {["A", "B"].map((key, i) => (
            <div key={key} className={f.request === key ? "selected" : ""}>
              {key}
              <i
                style={{
                  width:
                    (i ? 500 : (f.firstTime ?? Number(v.delay))) / 12 + "%",
                }}
              />
              {i ? 500 : (f.firstTime ?? v.delay)} ms
            </div>
          ))}
          <strong>
            {es ? "Pantalla" : "Display"} · {f.target ?? "—"}
          </strong>
        </div>
      );
    case "signal":
      return <Beacons frame={f} />;
  }
}

export default function Scene({ id, frame, values, es, won, playing }) {
  return (
    <div
      className={"sr-stage" + (won ? " won" : "") + (playing ? " running" : "")}
      aria-hidden="true"
    >
      <div className="sr-motes">
        {Array.from({ length: 23 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 100) + "%",
              top: ((i * 19) % 97) + "%",
              animationDelay: -i * 1.3 + "s",
            }}
          />
        ))}
      </div>
      {won && id === "signal" && (
        <div className="sr-finale">
          {[13, 35, 62, 86].map((x, j) => (
            <div
              key={x}
              style={{ left: x + "%", top: 25 + (j % 2) * 17 + "%" }}
            >
              {Array.from({ length: 18 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    rotate: i * 20 + "deg",
                    animationDelay: j * 0.45 + "s",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="sr-actors">
        <div className="sr-guide">
          <Pip happy={won} />
        </div>
        <Machine id={id} frame={frame} values={values} es={es} />
        {won && (
          <div className="sr-burst">
            {Array.from({ length: 24 }, (_, i) => (
              <i
                key={i}
                style={{
                  rotate: `${i * 15}deg`,
                  animationDelay: (i % 3) * 0.07 + "s",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
