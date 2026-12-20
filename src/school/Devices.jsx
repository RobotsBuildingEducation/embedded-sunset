import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Reorder, useDragControls } from "framer-motion";
import CodeSlab, { useHighlightedLines, CodeLine, highlightLine } from "./Code.jsx";
import { diagnose } from "./devices.js";
import { shuffleChoices } from "../utility/questionTypes.js";
import { soundManager } from "../utility/soundManager.js";

const tick = (name = "select") => {
  try {
    soundManager?.play?.(name);
  } catch {
    /* sound is optional */
  }
};

const looksLikeCode = (text) => {
  const value = String(text || "");
  return /\n|=>|[{};]|^\s*(const|let|var|function|class|return|<)|\w\(.*\)|\.\w+\(/.test(value);
};

// Shuffle once per question, not on every render.
function useShuffled(list, key) {
  return useMemo(() => (Array.isArray(list) ? shuffleChoices(list) : []), [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---------------- Power cells / cartridges / blueprints / output screens --------------- */

function CellIcon({ variant }) {
  if (variant === "blueprints") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 5h11l5 5v9H4z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M15 5v5h5M7 13h10M7 16h7" stroke="currentColor" strokeWidth="1.6" fill="none" />
      </svg>
    );
  }
  if (variant === "cartridges") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3h12v14l-2 4H8l-2-4z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 7h6M9 10h6M10 21v-4M14 21v-4" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (variant === "oracle") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 10l2 2-2 2M11 14h5M9 21h6" stroke="currentColor" strokeWidth="1.6" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="4" width="12" height="17" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 2h4M13 8l-3 5h4l-3 5" stroke="currentColor" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export function PowerCells({ options = [], value, onChange, locked, result, variant = "cells", seedKey, ui }) {
  const shuffled = useShuffled(options, seedKey);
  const codey = variant === "blueprints" || variant === "cartridges" || shuffled.some(looksLikeCode);
  const wide = codey || shuffled.some((option) => String(option).length > 38);
  return (
    <div className={`sk-cells sk-cells-${variant}` + (wide ? " is-wide" : "")} role="radiogroup" aria-label={ui.pickOne}>
      {shuffled.map((option, index) => {
        const selected = value === option;
        const state = selected && result === true ? " is-good" : selected && result === false ? " is-bad" : "";
        return (
          <button
            key={option + index}
            type="button"
            role="radio"
            aria-checked={selected}
            className={"sk-cell" + (selected ? " is-selected" : "") + state}
            style={{ "--n": index }}
            disabled={locked}
            onClick={() => {
              if (locked) return;
              tick("select");
              onChange(option);
            }}
            onPointerMove={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty("--mx", `${((event.clientX - box.left) / box.width - 0.5).toFixed(3)}`);
              event.currentTarget.style.setProperty("--my", `${((event.clientY - box.top) / box.height - 0.5).toFixed(3)}`);
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.setProperty("--mx", "0");
              event.currentTarget.style.setProperty("--my", "0");
            }}
          >
            <span className="sk-cell-core" aria-hidden="true">
              <CellIcon variant={variant} />
            </span>
            <span className="sk-cell-key" aria-hidden="true">
              {String.fromCharCode(65 + index)}
            </span>
            {codey ? <CodeBlock code={option} /> : <span className="sk-cell-text">{option}</span>}
            <span className="sk-cell-shine" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

function CodeBlock({ code }) {
  const lines = useHighlightedLines(code);
  return (
    <pre className="sk-cell-code">
      {lines.map((line, i) => (
        <CodeLine key={i} html={line.html} className="block" />
      ))}
    </pre>
  );
}

/* ---------------- Lantern rack (multiple answer) --------------- */

function LanternIcon({ on }) {
  return (
    <svg viewBox="0 0 40 56" aria-hidden="true" className={"sk-lantern-icon" + (on ? " on" : "")}>
      <circle className="glow" cx="20" cy="30" r="20" />
      <path d="M12 12h16l-2 4H14z" fill="currentColor" />
      <path d="M14 16h12l2 22H12z" className="glass" />
      <path d="M14 16h12l2 22H12z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 38h20v4H10z" fill="currentColor" />
      <path d="M20 4v8M15 8q5-6 10 0" stroke="currentColor" strokeWidth="2" fill="none" />
      <path className="flame" d="M20 21c3 4 4 6 4 9a4 4 0 0 1-8 0c0-3 1-5 4-9z" />
    </svg>
  );
}

export function LanternRack({ options = [], value = [], onChange, locked, result, seedKey, ui }) {
  const shuffled = useShuffled(options, seedKey);
  const codey = shuffled.some(looksLikeCode);
  const chosen = Array.isArray(value) ? value : [];
  const toggle = (option) => {
    if (locked) return;
    tick(chosen.includes(option) ? "click" : "sparkle");
    onChange(chosen.includes(option) ? chosen.filter((item) => item !== option) : [...chosen, option]);
  };
  return (
    <div className="sk-lanterns" role="group" aria-label={ui.lightAll}>
      {shuffled.map((option, index) => {
        const on = chosen.includes(option);
        return (
          <button
            key={option + index}
            type="button"
            aria-pressed={on}
            className={"sk-lantern" + (on ? " is-on" : "") + (result === true && on ? " is-good" : "") + (result === false && on ? " is-bad" : "")}
            style={{ "--n": index }}
            onClick={() => toggle(option)}
            disabled={locked}
          >
            <LanternIcon on={on} />
            {codey ? <CodeBlock code={option} /> : <span className="sk-lantern-text">{option}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Patch bay (match pairs) --------------- */

const CABLE_COLORS = ["#ffcf5a", "#6ee7ff", "#ff8fb8", "#9dff8a", "#c5a3ff", "#ffa66b", "#7af5d0", "#f6f08a"];

export function PatchBay({ question, value = {}, onChange, locked, result, seedKey, ui }) {
  const pairs = useMemo(() => question?.pairs || [], [question]);
  const choices = question?.choices?.length ? question.choices : pairs.map((pair) => pair.right);
  const sockets = useShuffled(choices, seedKey);
  const connections = value || {};
  const bay = useRef(null);
  const plugRefs = useRef({});
  const socketRefs = useRef({});
  const [armed, setArmed] = useState(null);
  const [drag, setDrag] = useState(null);
  const [geometry, setGeometry] = useState({ plugs: {}, sockets: {}, width: 0, height: 0 });
  const wrong = result === false ? diagnose({ isMatchPairs: true, question }, connections).wrong || [] : [];

  const measure = useCallback(() => {
    const host = bay.current;
    if (!host) return;
    const base = host.getBoundingClientRect();
    const plugs = {};
    const socketsAt = {};
    pairs.forEach((pair) => {
      const el = plugRefs.current[pair.left];
      if (!el) return;
      const box = el.getBoundingClientRect();
      plugs[pair.left] = { x: box.right - base.left, y: box.top + box.height / 2 - base.top };
    });
    sockets.forEach((choice) => {
      const el = socketRefs.current[choice];
      if (!el) return;
      const box = el.getBoundingClientRect();
      socketsAt[choice] = { x: box.left - base.left, y: box.top + box.height / 2 - base.top };
    });
    const next = { plugs, sockets: socketsAt, width: base.width, height: base.height };
    setGeometry((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
  }, [pairs, sockets]);

  useLayoutEffect(() => {
    measure();
  }, [measure, value]);

  useEffect(() => {
    if (!bay.current || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => measure());
    observer.observe(bay.current);
    return () => observer.disconnect();
  }, [measure]);

  const connect = (left, right) => {
    const next = {};
    Object.entries(connections).forEach(([key, target]) => {
      if (key !== left && target !== right) next[key] = target;
    });
    next[left] = right;
    tick("sparkle");
    onChange(next);
    setArmed(null);
  };

  const disconnect = (left) => {
    const next = { ...connections };
    delete next[left];
    tick("click");
    onChange(next);
  };

  const onPlugDown = (event, left) => {
    if (locked) return;
    const host = bay.current?.getBoundingClientRect();
    if (!host) return;
    const start = { x: event.clientX, y: event.clientY };
    let moved = false;
    const move = (e) => {
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) moved = true;
      if (moved) setDrag({ left, x: e.clientX - host.left, y: e.clientY - host.top });
    };
    const up = (e) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDrag(null);
      if (!moved) return;
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-socket]");
      if (target) connect(left, target.getAttribute("data-socket"));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const cable = (from, to, sag = 26) => {
    const dx = Math.max(30, (to.x - from.x) * 0.45);
    return `M${from.x} ${from.y}C${from.x + dx} ${from.y + sag} ${to.x - dx} ${to.y + sag} ${to.x} ${to.y}`;
  };

  const colorOf = (left) => CABLE_COLORS[pairs.findIndex((pair) => pair.left === left) % CABLE_COLORS.length];

  return (
    <div className={"sk-patchbay" + (result === true ? " is-good" : "")} ref={bay}>
      <svg className="sk-cables" width={geometry.width} height={geometry.height} aria-hidden="true">
        {Object.entries(connections).map(([left, right]) => {
          const from = geometry.plugs[left];
          const to = geometry.sockets[right];
          if (!from || !to) return null;
          const bad = wrong.includes(left);
          return (
            <g key={left} className={"sk-cable" + (bad ? " is-bad" : "") + (result === true ? " is-good" : "")}>
              <path d={cable(from, to)} stroke={colorOf(left)} className="halo" />
              <path d={cable(from, to)} stroke={colorOf(left)} className="core" />
              <circle cx={to.x} cy={to.y} r="4" fill={colorOf(left)} />
            </g>
          );
        })}
        {drag && geometry.plugs[drag.left] && (
          <g className="sk-cable is-live">
            <path d={cable(geometry.plugs[drag.left], drag, 14)} stroke={colorOf(drag.left)} className="halo" />
            <path d={cable(geometry.plugs[drag.left], drag, 14)} stroke={colorOf(drag.left)} className="core" />
          </g>
        )}
      </svg>
      <div className="sk-bay-col sk-bay-plugs">
        <span className="sk-bay-label">{ui.plugsLeft}</span>
        {pairs.map((pair) => {
          const linked = Boolean(connections[pair.left]);
          return (
            <button
              key={pair.left}
              type="button"
              ref={(el) => (plugRefs.current[pair.left] = el)}
              className={
                "sk-plug" +
                (armed === pair.left ? " is-armed" : "") +
                (linked ? " is-linked" : "") +
                (wrong.includes(pair.left) ? " is-bad" : "")
              }
              style={{ "--cable": colorOf(pair.left) }}
              disabled={locked}
              aria-pressed={armed === pair.left}
              aria-label={linked ? `${pair.left} → ${connections[pair.left]}. ${ui.disconnect}` : pair.left}
              onPointerDown={(event) => onPlugDown(event, pair.left)}
              onClick={() => {
                if (locked) return;
                if (linked && armed !== pair.left) {
                  disconnect(pair.left);
                  return;
                }
                tick("select");
                setArmed(armed === pair.left ? null : pair.left);
              }}
            >
              <span className="sk-plug-text">{pair.left}</span>
              <span className="sk-jack" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <div className="sk-bay-col sk-bay-sockets">
        <span className="sk-bay-label">{ui.socketsRight}</span>
        {sockets.map((choice) => {
          const owner = Object.keys(connections).find((left) => connections[left] === choice);
          return (
            <button
              key={choice}
              type="button"
              data-socket={choice}
              ref={(el) => (socketRefs.current[choice] = el)}
              className={"sk-socket" + (owner ? " is-linked" : "") + (armed ? " is-waiting" : "")}
              style={owner ? { "--cable": colorOf(owner) } : undefined}
              disabled={locked}
              onClick={() => {
                if (locked) return;
                if (armed) connect(armed, choice);
                else if (owner) disconnect(owner);
              }}
            >
              <span className="sk-jack" aria-hidden="true" />
              <span className="sk-socket-text">{choice}</span>
            </button>
          );
        })}
      </div>
      <p className="sk-device-hint">{ui.pickPlug}</p>
    </div>
  );
}

/* ---------------- Rail yard (select order) --------------- */

export function RailYard({ options = [], value = [], onChange, locked, result, seedKey, question, ui }) {
  const pool = useShuffled(options, seedKey);
  const codey = pool.some(looksLikeCode);
  const train = Array.isArray(value) ? value : [];
  const waiting = pool.filter((option) => !train.includes(option));
  const first = result === false ? diagnose({ isSelectOrder: true, question }, train).first : -1;
  const couple = (option) => {
    if (locked) return;
    tick("select");
    onChange([...train, option]);
  };
  const uncouple = (option) => {
    if (locked) return;
    tick("click");
    onChange(train.filter((item) => item !== option));
  };
  return (
    <div className={"sk-rail" + (result === true ? " is-running" : "") + (result === false ? " is-derailed" : "")}>
      <div className="sk-track">
        <div className="sk-loco" aria-hidden="true">
          <svg viewBox="0 0 64 40">
            <path d="M8 12h6V6h6v6h8V8a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v20H8z" className="body" />
            <path d="M52 16h6l4 12h-10z" className="body" />
            <rect x="34" y="8" width="10" height="8" rx="2" className="lamp" />
            <path d="M6 28h56v3H6z" className="body" />
            <circle cx="17" cy="33" r="5" className="wheel" />
            <circle cx="33" cy="33" r="5" className="wheel" />
            <circle cx="49" cy="33" r="5" className="wheel" />
          </svg>
          <span>{ui.train}</span>
        </div>
        <ol className="sk-cars">
          {train.map((option, index) => (
            <li key={option} style={{ "--n": index }}>
              <button
                type="button"
                className={"sk-car is-coupled" + (index === first ? " is-bad" : index > first && first >= 0 ? " is-after" : "")}
                onClick={() => uncouple(option)}
                disabled={locked}
                aria-label={`${index + 1}. ${option}. ${ui.remove}`}
              >
                <span className="sk-car-n">{index + 1}</span>
                {codey ? <CodeBlock code={option} /> : <span className="sk-car-text">{option}</span>}
              </button>
            </li>
          ))}
          {waiting.length > 0 && (
            <li className="sk-car-ghost" aria-hidden="true">
              <span>{train.length + 1}</span>
            </li>
          )}
        </ol>
      </div>
      {waiting.length > 0 && (
        <div className="sk-yard">
          <span className="sk-bay-label">{ui.pool}</span>
          <div className="sk-yard-cars">
            {waiting.map((option, index) => (
              <button
                key={option}
                type="button"
                className="sk-car is-waiting"
                style={{ "--n": index }}
                onClick={() => couple(option)}
                disabled={locked}
              >
                {codey ? <CodeBlock code={option} /> : <span className="sk-car-text">{option}</span>}
              </button>
            ))}
          </div>
          <p className="sk-device-hint">{ui.trainHint}</p>
        </div>
      )}
    </div>
  );
}

/* ---------------- Assembly rack (Parsons) --------------- */

function Part({ id, line, index, total, move, locked, state, ui }) {
  const controls = useDragControls();
  const html = useMemo(() => highlightLine(line.trimStart()), [line]);
  const indent = line.length - line.trimStart().length;
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      className={"sk-part" + (state ? " is-" + state : "")}
      style={{ "--n": index }}
      whileDrag={{ scale: 1.03, zIndex: 3 }}
    >
      <span
        className="sk-grip"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (locked) return;
          event.preventDefault();
          controls.start(event);
        }}
      >
        <i />
        <i />
        <i />
      </span>
      <span className="sk-part-slot" aria-hidden="true">
        {index + 1}
      </span>
      <code className="sk-code-text" style={{ paddingLeft: `${indent * 0.55}em` }} dangerouslySetInnerHTML={{ __html: html }} />
      <span className="sk-part-moves">
        <button type="button" onClick={() => move(index, -1)} disabled={locked || index === 0} aria-label={`${ui.moveUp}: ${line.trim()}`}>
          ▲
        </button>
        <button type="button" onClick={() => move(index, 1)} disabled={locked || index === total - 1} aria-label={`${ui.moveDown}: ${line.trim()}`}>
          ▼
        </button>
      </span>
    </Reorder.Item>
  );
}

export function AssemblyRack({ value, onChange, locked, result, question, ui }) {
  const lines = useMemo(() => (Array.isArray(value) ? value : []), [value]);
  // Lines can repeat (several closing braces), so each gets its own id.
  const ids = useMemo(() => {
    const seen = {};
    return lines.map((line) => {
      seen[line] = (seen[line] || 0) + 1;
      return `${line}\u0000${seen[line]}`;
    });
  }, [lines]);
  const first = result === false ? diagnose({ isParsonsProblem: true, question }, lines).first : -1;
  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= lines.length) return;
    const next = [...lines];
    [next[index], next[target]] = [next[target], next[index]];
    tick("click");
    onChange(next);
  };
  return (
    <div className={"sk-assembly" + (result === true ? " is-running" : "")}>
      <Reorder.Group
        axis="y"
        values={ids}
        onReorder={(next) => !locked && onChange(next.map((id) => id.split("\u0000")[0]))}
        className="sk-parts"
      >
        {lines.map((line, index) => (
          <Part
            key={ids[index]}
            id={ids[index]}
            line={line}
            index={index}
            total={lines.length}
            move={move}
            locked={locked}
            state={index === first ? "bad" : result === true ? "good" : ""}
            ui={ui}
          />
        ))}
      </Reorder.Group>
      <p className="sk-device-hint">{ui.stackHint}</p>
    </div>
  );
}

/* ---------------- Scanner (find the relevant line) --------------- */

export function Scanner({ question, value = [], onChange, locked, result }) {
  const tagged = Array.isArray(value) ? value : [];
  const states = {};
  tagged.forEach((line) => {
    states[line] = result === true ? "good" : result === false ? "bad" : "";
  });
  return (
    <CodeSlab
      code={question?.code}
      title="inspect.js"
      tagged={tagged}
      states={states}
      scanning={!locked}
      locked={locked}
      onLine={(line) => {
        tick("select");
        if (question?.allowMultiple) {
          onChange(tagged.includes(line) ? tagged.filter((n) => n !== line) : [...tagged, line]);
        } else {
          onChange(tagged.includes(line) ? [] : [line]);
        }
      }}
    />
  );
}

/* ---------------- Socket board (fill in the blanks) --------------- */

export function SocketBoard({ question, value = {}, onChange, locked, result, ui }) {
  const template = String(question?.template || "");
  const filled = value || {};
  const keys = useMemo(() => [...template.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]), [template]);
  const wrong = result === false ? diagnose({ isFillCodeBlanks: true, question }, filled).wrong || [] : [];
  const inputs = useRef({});
  const lines = template.split("\n");
  return (
    <div className={"sk-slab sk-sockets" + (result === true ? " is-running" : "")}>
      <div className="sk-slab-head">
        <span className="sk-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>job.js</span>
      </div>
      <div className="sk-slab-body">
        {lines.map((line, index) => {
          const parts = line.split(/(\{\{[^}]+\}\})/g).filter((part) => part !== "");
          return (
            <div key={index} className="sk-line" style={{ "--n": index }}>
              <span className="sk-ln" aria-hidden="true">
                {index + 1}
              </span>
              <span className="sk-code-text">
                {parts.length === 0 && <>&nbsp;</>}
                {parts.map((part, partIndex) => {
                  const match = part.match(/^\{\{([^}]+)\}\}$/);
                  if (!match) {
                    return <span key={partIndex} dangerouslySetInnerHTML={{ __html: highlightLine(part) }} />;
                  }
                  const key = match[1];
                  const blank = (question?.blanks || []).find((entry) => entry.key === key);
                  const current = filled[key] || "";
                  const position = keys.indexOf(key);
                  return (
                    <input
                      key={partIndex}
                      ref={(el) => (inputs.current[key] = el)}
                      className={"sk-socket-input" + (current ? " is-filled" : "") + (wrong.includes(key) ? " is-bad" : "")}
                      value={current}
                      size={Math.max(3, current.length + 1)}
                      placeholder="·"
                      aria-label={`${blank?.label || ui.typeHere} ${position + 1}`}
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      disabled={locked}
                      onChange={(event) => onChange({ ...filled, [key]: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          const nextKey = keys[position + 1];
                          if (nextKey && inputs.current[nextKey]) {
                            event.preventDefault();
                            inputs.current[nextKey].focus();
                          }
                        }
                      }}
                    />
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Oracle lens (code tracing) --------------- */

export function OracleLens({ question, value, onChange, locked, result, seedKey, ui }) {
  return (
    <div className="sk-oracle">
      <CodeSlab code={question?.code} title="oracle.js" running={result === true} />
      {question?.options?.length ? (
        <PowerCells
          options={question.options}
          value={value}
          onChange={onChange}
          locked={locked}
          result={result}
          variant="oracle"
          seedKey={seedKey}
          ui={ui}
        />
      ) : (
        <label className="sk-predict">
          <span>{ui.output}</span>
          <input
            value={value || ""}
            onChange={(event) => onChange(event.target.value)}
            disabled={locked}
            placeholder={ui.typeHere}
            autoCapitalize="off"
            spellCheck={false}
          />
        </label>
      )}
    </div>
  );
}
