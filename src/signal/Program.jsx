import React from "react";
import { FiChevronDown, FiCode, FiRotateCcw } from "react-icons/fi";

export default function Program({
  id,
  values: v,
  set,
  investigating,
  line,
  es,
  reset,
  disabled,
}) {
  const edit = (key, label, options) => (
    <label className="sr-token">
      {v[key]}
      <FiChevronDown />
      <select
        disabled={disabled}
        aria-label={label}
        value={v[key]}
        onChange={(e) => set(key, e.target.value)}
      >
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  const gate = id === "gate";
  const op = () =>
    edit("op", es ? "Comparación" : "Comparison", [">", "===", "<", ">="]);
  const loop = () => (
    <>
      <b>for</b> (<b>let</b> i = <i>0</i>; i &lt;{" "}
      {edit("limit", es ? "Límite" : "Loop limit", [1, 2, 3, 4])}; i++) {"{"}
    </>
  );
  const flex = ["flex-start", "center", "flex-end"];
  const lines = {
    cargo: [
      loop(),
      <>
        {" "}
        <em>send</em>(i);
      </>,
      "}",
    ],
    gate: [
      <>
        <b>function</b> <em>canEnter</em>(age) {"{"}
      </>,
      <>
        {" "}
        <b>return</b> age {investigating ? ">" : op()} <i>21</i>;
      </>,
      "}",
    ],
    charge: [
      <>
        <b>let</b> count = <i>1</i>;
      </>,
      <>
        <b>for</b> (<b>let</b> i = <i>0</i>; i &lt; <i>3</i>; i++) {"{"}
      </>,
      <>
        {" "}
        count *= <i>2</i>;
      </>,
      "}",
      <>
        console.<em>log</em>(count);
      </>,
    ],
    twins: [
      <>
        <b>let</b> userA = {"{ score: "}
        <i>10</i>
        {" };"}
      </>,
      <>
        <b>let</b> userB = userA;
      </>,
      <>
        userB.score = <i>25</i>;
      </>,
      <>
        console.<em>log</em>(userA.score);
      </>,
    ],
    dock: [
      <>
        display: <em>flex</em>; flex-direction: <em>column</em>;
      </>,
      <>align-items: {edit("align", "align-items", flex)};</>,
      <>justify-content: {edit("justify", "justify-content", flex)};</>,
    ],
    echo: [
      <>
        <b>function</b> <em>reply</em>(id) {"{"}
      </>,
      <>
        {" "}
        <b>if</b> (
        {edit("guard", es ? "Condición" : "Guard", [
          "true",
          "id === latest",
          "id !== latest",
        ])}
        ) {"{"}
      </>,
      <>
        {" "}
        <em>display</em>(id);
      </>,
      "  }",
      "}",
    ],
    signal: [
      loop(),
      <>
        {" "}
        <b>if</b> (power[i] {op()} <i>21</i>) {"{"}
      </>,
      <>
        {" "}
        <em>light</em>(i);
      </>,
      "  }",
      "}",
    ],
  }[id];
  const predictions =
    id === "charge"
      ? ["4", "6", "8", "16"]
      : id === "twins"
        ? ["10", "25", "undefined", "NaN"]
        : null;
  return (
    <div className="sr-program">
      <div className="sr-file">
        <FiCode />
        {id}.{id === "dock" ? "css" : "js"}
        <button type="button" disabled={disabled} onClick={reset}>
          <FiRotateCcw />
          {es ? "Reiniciar" : "Reset"}
        </button>
      </div>
      <div className="sr-lines">
        {lines.map((body, i) => (
          <div key={i} className={line === i + 1 ? "current" : ""}>
            <span>{i + 1}</span>
            <code>{body}</code>
          </div>
        ))}
      </div>
      {(predictions || investigating) && (
        <div className="sr-guess">
          <small>
            {gate
              ? es
                ? "Elige una edad"
                : "Pick an age"
              : es
                ? "Elige la salida"
                : "Pick the output"}
          </small>
          {(predictions || ["18", "19", "20", "21", "22", "23", "24"]).map(
            (x) => (
              <button
                key={x}
                type="button"
                aria-pressed={(gate ? v.age : v.guess) === x}
                disabled={disabled}
                onClick={() => set(gate ? "age" : "guess", x)}
              >
                {x}
              </button>
            ),
          )}
        </div>
      )}
      {id === "echo" && (
        <label className="sr-guess">
          {es ? "Llegada A" : "A arrives"}
          <input
            type="range"
            min="200"
            max="800"
            step="200"
            value={v.delay}
            disabled={disabled}
            onChange={(e) => set("delay", e.target.value)}
          />
          {v.delay} ms
        </label>
      )}
    </div>
  );
}
