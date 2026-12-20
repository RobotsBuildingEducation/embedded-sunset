// A run is a bounded list of snapshots. Rewinding never re-executes a side effect.
export const route = [
  "cargo",
  "gate",
  "charge",
  "twins",
  "dock",
  "echo",
  "signal",
];
export const skies = ["dusk", "dusk", "night", "night", "day", "day", "night"];
export const initial = {
  cargo: { limit: "2" },
  gate: { age: "", op: ">" },
  charge: { guess: "" },
  twins: { guess: "" },
  dock: { align: "flex-end", justify: "flex-start" },
  echo: { delay: "800", guard: "true" },
  signal: { limit: "3", op: ">" },
};

export const strengths = [21, 12, 36, 24];
export const gateCases = [20, 21, 22];
const compare = {
  ">": (n) => n > 21,
  ">=": (n) => n >= 21,
  "<": (n) => n < 21,
  "===": (n) => n === 21,
};

export function runMission(id, values, investigating = false) {
  const { limit, op, guess, align, justify, guard, delay, age } = values;
  if (
    (id === "cargo" || id === "signal") &&
    !["1", "2", "3", "4"].includes(limit)
  ) {
    throw new RangeError("Unknown loop limit");
  }
  const frames = [];
  const add = (line, trace, state) => frames.push({ line, trace, ...state });
  let passed = false;
  switch (id) {
    case "cargo": {
      for (let i = 0; i <= Number(limit); i++) {
        const more = i < Number(limit);
        add(1, `i = ${i}   ·   ${i} < ${limit} → ${more}`, { count: i });
        if (more) add(2, `send(${i})`, { count: i + 1 });
      }
      passed = Number(limit) === 3;
      break;
    }
    case "gate": {
      const inputs = investigating ? [Number(age)] : gateCases;
      for (const value of inputs) {
        const allowed = compare[op](value);
        add(2, `${value} ${op} 21 → ${allowed}`, { age: value, allowed });
      }
      passed = investigating
        ? Number(age) === 21
        : frames.every((frame) => frame.allowed === frame.age >= 21);
      break;
    }
    case "charge": {
      let count = 1;
      add(1, "count = 1", { count });
      for (let i = 0; i < 3; i++) {
        const last = count;
        count *= 2;
        add(3, `i = ${i}   ·   ${last} × 2 → ${count}`, { count });
      }
      add(5, `console → ${count}`, { count });
      passed = Number(guess) === count;
      break;
    }
    case "twins": {
      const userA = { score: 10 };
      add(1, "userA.score → 10", { count: userA.score });
      const userB = userA;
      add(2, "userB → userA", { count: userB.score, linked: true });
      userB.score = 25;
      add(3, "userB.score = 25", { count: userB.score, linked: true });
      add(4, `userA.score → ${userA.score}`, {
        count: userA.score,
        linked: true,
      });
      passed = String(userA.score) === guess;
      break;
    }
    case "dock":
      add(2, `align-items: ${align}`, { x: align === "center" });
      add(3, `justify-content: ${justify}`, {
        x: align === "center",
        y: justify === "center",
      });
      passed = align === "center" && justify === "center";
      break;
    case "echo": {
      // Two different response orders. The latest request must always win.
      const scenarios = [Number(delay), Number(delay) > 500 ? 200 : 800];
      passed = true;
      for (const [test, firstTime] of scenarios.entries()) {
        let target = "—";
        add(1, `A → ${firstTime} ms   ·   B → 500 ms`, {
          test,
          target,
          firstTime,
        });
        for (const request of firstTime > 500 ? ["B", "A"] : ["A", "B"]) {
          const write =
            guard === "true" ||
            (guard === "id === latest" ? request === "B" : request === "A");
          if (write) target = request;
          add(
            write ? 3 : 2,
            `${request} → ${write ? "display(" + request + ")" : "return"}`,
            { test, target, request, firstTime },
          );
        }
        if (target !== "B") passed = false;
      }
      break;
    }
    case "signal": {
      const lit = [];
      for (let i = 0; i < Number(limit); i++) {
        const on = compare[op](strengths[i]);
        add(2, `i = ${i}   ·   ${strengths[i]} ${op} 21 → ${on}`, {
          lit: [...lit],
          index: i,
        });
        if (on) {
          lit.push(i);
          add(3, `light(${i})`, { lit: [...lit], index: i });
        }
      }
      passed = strengths.every((power, i) => lit.includes(i) === power >= 21);
      break;
    }
  }
  return { frames, passed };
}

export const progressKey = "rbe.signal-run.v1";
export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    return Array.isArray(saved)
      ? route.filter((key) => saved.includes(key))
      : [];
  } catch {
    return [];
  }
}
export function recordMission(key, completed) {
  const next = [...new Set([...completed, ...readProgress(), key])];
  try {
    localStorage.setItem(progressKey, JSON.stringify(next));
  } catch {
    /* Private browsing */
  }
  return next;
}

// Translate learner controls back into the same answer shape as the classic editor.
export function missionAnswer(step, values) {
  switch (step.mission) {
    case "gate":
      return step.question.starterCode.replace("> 21", values.op + " 21");
    case "charge":
    case "twins":
      return values.guess;
    case "dock":
      return { align: values.align, justify: values.justify };
    default:
      return null;
  }
}
