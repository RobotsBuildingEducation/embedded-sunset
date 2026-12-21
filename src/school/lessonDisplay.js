// A program trace shared by the 3D equipment and the non-WebGL sketch.
// Time zero is the ungraded screen. No solution or student input is drawn
// there. After grading we play the authored example, never run submitted JS.
export const SCREEN = { width: 960, height: 500 };
export const lessonDuration = (lesson) => 650 + lesson.beats.length * 1100;
const limit = (x) => Math.max(0, Math.min(1, x));
export function lessonFrame(lesson, language, progress) {
  const { beats, kind } = lesson;
  const time = (progress * lessonDuration(lesson) - 650) / 1100;
  const index = Math.min(beats.length - 1, Math.max(-1, Math.floor(time)));
  const phase = limit(time - index);
  const current = beats[index];
  const signal = current?.signal || "idle";
  const label = current?.label[language] ?? "";
  const value = current?.value[language] ?? "";
  return {
    index,
    phase,
    kind,
    signal,
    label,
    value,
    language,
    // The reader must finish checking a pass before its bolt can move.
    unlock: signal === "open" ? limit((phase - 0.16) * 1.8) : 0,
    alarm: signal === "warn" && kind === "monitor",
    cue: [label, value].filter(Boolean).join(" → "),
  };
}

const navy = "#10263f",
  slate = "#233f60",
  ice = "#b8d2e6",
  cream = "#fff8de";
const mint = "#68f6cc",
  gold = "#ffda6a",
  red = "#ff8284",
  sky = "#70caff";
const colors = { idle: sky, pass: mint, sealed: mint, open: mint, deny: red, warn: gold, off: ice };
const font = '"Rubik",system-ui,sans-serif';
const code = "ui-monospace,Menlo,monospace";

function brush(ctx) {
  const rect = (x, y, w, h, fill, r = 0) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const dot = (x, y, r, fill) => rect(x - r, y - r, 2 * r, 2 * r, fill, r);
  const path = (points, color, width = 8) => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  const text = (s, x, y, size, color = cream, max = 860, align = "center", face = font) => {
    ctx.fillStyle = color;
    ctx.font = "600 " + size + "px " + face;
    ctx.textBaseline = "middle";
    ctx.textAlign = align;
    ctx.fillText(s, x, y, max);
  };
  const tick = (x, y, r, color) =>
    path(
      [
        [x - r, y],
        [x - r / 4, y + r * 0.75],
        [x + r, y - r * 0.66],
      ],
      color,
      r * 0.5,
    );
  return { rect, dot, path, text, tick };
}

// The badge and the bolt are separate. Successful intermediate checks
// (session, verification) still leave the gradebook locked.
function access(p, frame, history) {
  const { index, unlock, signal, es, kind, accent, phase } = frame;
  const { rect, dot, text, path, tick } = p;
  const vault = kind === "vault";
  const open = unlock > 0.8;
  const denied = signal === "deny";
  const color = open || signal === "sealed" ? mint : denied ? red : gold;
  const lift = 38 * unlock;
  rect(48, 117, 260, 315, slate, 22);
  rect(118, 188 - lift, 118, 150, color, 59);
  rect(143, 214 - lift, 68, 123, slate, 34);
  rect(229, 267 - lift, 22, 62, slate);
  rect(88, 251, 181, 115, color, 18);
  if (open) tick(178, 308, 31, navy);
  else {
    dot(178, 296, 17, navy);
    rect(169, 299, 18, 42, navy, 6);
  }
  const rows = Math.max(3, history.length);
  const h = 328 / rows;
  history.forEach((b, i) => {
    const y = 120 + i * h;
    const bad = b.signal === "deny";
    const show = i <= index;
    const col = colors[b.signal];
    rect(337, y, 577, h - 12, i === index ? slate : "#172f4a", 15);
    dot(382, y + h * 0.43, 21, show ? col : slate);
    if (!show) {
      rect(430, y + h * 0.43 - 8, 211, 16, slate, 8);
      return;
    }
    if (bad) {
      for (const s of [-1, 1])
        path(
          [
            [373, y + h * 0.43 - 9 * s],
            [391, y + h * 0.43 + 9 * s],
          ],
          navy,
          6,
        );
    } else if (b.signal === "idle") dot(382, y + h * 0.43, 8, navy);
    else tick(382, y + h * 0.43, 12, navy);
    text(b.label, 425, y + h * 0.43, 36, cream, 214, "left");
    text(b.value, 888, y + h * 0.43, 36, col, 226, "right");
  });
  if (index >= 0 && phase < 0.42) rect(69, 146 + (260 * phase) / 0.42, 217, 6, accent, 3);
  const status = vault
    ? es
      ? "Bóveda"
      : "Vault"
    : open
      ? es
        ? "Acceso permitido"
        : "Access granted"
      : denied
        ? es
          ? "Acceso denegado"
          : "Access denied"
        : es
          ? "Bloqueado"
          : "Locked";
  text(status, 178, 401, 34, color, 240);
}

function monitoring(p, f, metrics, id) {
  const { rect, text, path, dot } = p;
  const { index, phase, es, alarm } = f;
  const h = 336 / metrics.length;
  metrics.forEach(({ label: key, value: val }, i) => {
    const y = 114 + i * h,
      active = i <= index;
    const tone = i === 3 ? red : i === 2 ? gold : mint;
    rect(522, y, 403, h - 11, active ? slate : "#17314c", 16);
    dot(556, y + h * 0.43, 10, active ? tone : slate);
    if (!active) return;
    text(key, 580, y + h * 0.43, 35, cream, 145, "left");
    text(val, 901, y + h * 0.43, 35, tone, 168, "right");
  });
  rect(36, 114, 460, 325, "#172f4a", 18);
  for (let i = 0; i < 7; i++) rect(55, 216 + i * 31, 422, 2, slate);
  for (let i = 0; i < 9; i++) rect(60 + i * 51, 216, 2, 186, slate);
  const series =
    id === 147
      ? [5, 6, 5, 8, 6, 7, 5, 5, 6, 4, 7, 6, 12, 20, 33, 46, 43, 41, 48, 44, 47, 46, 48, 49]
      : [8, 9, 8, 7, 9, 9, 8, 19, 4, 47, 5, 12, 9, 8, 10, 9, 8, 7, 9, 8, 8, 9, 8, 9];
  const length = Math.ceil(24 * limit((index + phase) / metrics.length));
  const trace = series.slice(0, length).map((n, i) => [60 + 18 * i, 394 - n * 3.5]);
  const tone = alarm ? (index === 3 ? red : gold) : mint;
  if (trace.length) {
    path(trace, tone, 10);
    dot(...trace.at(-1), 12, tone);
  }
  text(
    alarm ? (index === 2 ? "API · p95" : es ? "Alerta JS" : "JS alert") : es ? "Servicio" : "Service",
    69,
    164,
    46,
    tone,
    353,
    "left",
  );
  if (alarm) {
    dot(444, 164, 26, tone);
    text("!", 444, 164, 40, navy);
  }
}

function terminal(p, f, history) {
  const { rect, text } = p;
  const { index, phase } = f;
  const type = (s) => s.slice(0, Math.ceil(s.length * limit(phase * 1.55)));
  let y = 156;
  if (index < 0) text("$", 51, y, 46, mint, 80, "left", code);
  for (const [i, b] of history.entries()) {
    if (i > index) break;
    const entered = b.value.startsWith("$");
    const cmd = b.label.startsWith("$");
    const line = entered || cmd ? b.label + "  " + b.value : b.value;
    const writing = (entered || cmd) && i === index;
    text(writing ? type(line) : line, 51, y, 43, entered || cmd ? mint : cream, 857, "left", code);
    y += 79;
  }
  rect(51, y - 17, 24, 44, gold, 2);
}

function pipeline(p, f, history, id) {
  const { rect, text, path, dot, tick } = p;
  const { index, phase } = f;
  const branch = id === 142;
  const pts = history.map((_, i) => [138 + (i * 684) / (history.length - 1), branch && i === 0 ? 156 : 238]);
  if (branch)
    path(
      [
        [58, 238],
        [898, 238],
      ],
      slate,
      12,
    );
  pts.forEach(([x, y], i) => {
    const from = i ? pts[i - 1] : [58, 238];
    const k = i === index ? limit(phase * 2) : i < index ? 1 : 0;
    path([from, [x, y]], slate, 13);
    if (k) path([from, [from[0] + (x - from[0]) * k, from[1] + (y - from[1]) * k]], mint, 13);
    dot(x, y, 35, k === 1 ? mint : slate);
    if (k === 1) tick(x, y, 18, navy);
    if (i <= index) text(history[i].label, x, 312, 36, cream, 191);
  });
  rect(212, 361, 536, 82, slate, 20);
  text(f.value, 480, 405, 47, mint, 492);
}

function service(p, f, history, id) {
  const { index, phase, label, value, accent, es } = f;
  const { rect, text, path, dot } = p;
  // A request travels toward the office, its reply travels back.
  const returning = index === history.length - 1 || (id === 109 && index === 1);
  const fraction = limit(phase * 1.8);
  const x = 213 + 534 * (returning ? 1 - fraction : fraction);
  path(
    [
      [153, 222],
      [807, 222],
    ],
    slate,
    16,
  );
  rect(65, 147, 140, 118, ice, 12);
  rect(76, 159, 118, 93, slate, 8);
  rect(109, 263, 52, 19, ice);
  rect(83, 280, 104, 10, ice, 5);
  for (let i = 0; i < 3; i++) {
    rect(758, 148 + i * 49, 135, 43, slate, 9);
    dot(783, 169 + i * 49, 9, i <= index ? accent : ice);
    rect(810, 165 + i * 49, 61, 8, ice, 4);
  }
  if (index >= 0 && f.signal !== "off") {
    rect(x - 39, 196, 78, 53, accent, 9);
    path(
      [
        [x - 33, 201],
        [x, 225],
        [x + 33, 201],
      ],
      navy,
      5,
    );
  }
  text(es ? "Cliente" : "Client", 136, 333, 34, ice, 165);
  text(es ? "Servidor" : "Server", 826, 333, 34, ice, 165);
  text(label, 480, 308, 47, cream, 485);
  rect(112, 367, 736, 84, slate, 17);
  text(value, 480, 410, 49, accent, 690);
}

function person(p, x, y, r, color) {
  p.dot(x, y, r, color);
  p.dot(x, y - r * 0.25, r * 0.34, navy);
  p.rect(x - r * 0.57, y + r * 0.18, r * 1.14, r * 0.47, navy, r * 0.22);
}

function register(p, f, history) {
  const { rect, text, dot } = p;
  const { kind, index, phase, accent, es } = f;
  const account = kind === "account";
  const record = kind === "record";
  rect(44, 114, 872, 330, record ? cream : slate, 25);
  if (record || account) person(p, 184, 270, 91, account && f.signal === "off" ? ice : accent);
  else
    for (let i = 0; i < 3; i++) {
      rect(94, 183 + i * 61, 170, 54, navy, 7);
      dot(120, 210 + i * 61, 11, i <= index ? mint : slate);
      rect(153, 204 + i * 61, 84, 12, ice, 4);
    }
  if (index < 0) {
    for (let i = 0; i < 3; i++) rect(335, 188 + 74 * i, 290 + i * 78, 22, record ? "#d9d5bd" : navy, 10);
    return;
  }
  if (account) {
    text(f.label, 578, 211, 38, ice, 530);
    text(f.value, 578, 308, 67, accent, 530);
    text(f.signal === "off" ? (es ? "Desconectado" : "Offline") : "●", 578, 392, 30, ice, 470);
    return;
  }
  const h = 284 / history.length;
  for (let i = 0; i <= index; i++) {
    const b = history[i],
      y = 280 + (i - (history.length - 1) / 2) * h;
    if (i === index) rect(316, y - h * 0.41, 565, h * 0.82, record ? "#fae7a3" : navy, 14);
    text(b.label, 341, y, 34, record ? "#476180" : ice, 225, "left");
    text(b.value, 861 + 18 * (i === index ? 1 - limit(phase * 3) : 0), y, 39, record ? navy : cream, 287, "right");
  }
}

function cards(p, f, history, id) {
  const { text, rect, dot } = p;
  const { label, value, phase, index, kind } = f;
  if (index < 0) {
    for (const x of [201, 480, 759]) {
      rect(x - 118, 174, 236, 222, slate, 18);
      dot(x, 245, 34, navy);
      rect(x - 77, 318, 154, 19, navy, 8);
    }
    return;
  }
  const previous = history[index - 1]?.value.split(" · ") ?? [];
  const items = value.split(" · ");
  const pos = (n, i) => 480 + (i - (n - 1) / 2) * 279;
  text(label, 480, 144, 42, ice, 750);
  if (id === 75) {
    text(value, 480, 310, 59, cream, 828);
    return;
  }
  const t = limit(phase * 1.9);
  const all = [...new Set(history.flatMap((b) => b.value.split(" · ")))];
  items.forEach((item, i) => {
    const old = previous.indexOf(item);
    const x = pos(items.length, i) * t + (1 - t) * pos(previous.length, old === -1 ? i : old);
    const y = 196 + (old === -1 ? 44 * (1 - t) : 0);
    const key = all.indexOf(item);
    const tone = [gold, mint, sky, "#ffafa1"][key % 4];
    if (id === 47 || id === 104) {
      // A record carries an attendance flag. map leaves only its name.
      const present = item !== history[0].value.split(" · ")[1];
      const collected = index === 2 ? limit(phase * 2) : 0;
      rect(x - 118, y + 67 * collected, 236, 222 - 134 * collected, cream, 18);
      if (!collected) {
        person(p, x, y + 62, 41, tone);
        dot(x + 71, y + 35, 19, present ? "#067964" : "#ab3046");
        text(present ? "✓" : "×", x + 71, y + 35, 27, cream, 34);
      }
      text(item, x, y + 160 - 49 * collected, 44, navy, 213);
      return;
    }
    const note = kind === "notice";
    rect(x - 118, y, 236, 222, note ? tone : cream, 18);
    if (note) {
      dot(x, y + 27, 11, navy);
      rect(x - 60, y + 63, 120, 9, navy, 4);
      rect(x - 60, y + 86, 85, 9, navy, 4);
    } else if (id === 97 || id === 68 || id === 89) {
      rect(x - 61, y + 34, 122, 70, tone, 10);
      text("#" + (key + 1), x, y + 69, 37, navy);
    } else person(p, x, y + 68, 43, tone);
    text(item, x, y + 160, 44, navy, 213);
  });
}

function app(p, f, history, id) {
  const { rect, text, dot, path, tick } = p;
  const { index, phase, label, value, es, kind } = f;
  rect(42, 110, 876, 341, cream, 23);
  if (index < 0) {
    rect(97, 171, 388, 41, ice, 9);
    rect(97, 249, 723, 25, ice, 8);
    rect(97, 301, 569, 25, ice, 8);
    rect(97, 367, 240, 44, sky, 10);
    return;
  }
  if (kind === "form") {
    text(label, 480, 193, 45, navy, 706);
    const button = [59, 79, 85].includes(id);
    rect(122, 256, 716, 116, button ? navy : "#dceef3", 23);
    if (!value) rect(152, 285, 6, 58, navy);
    if (id === 59 && index === 0) {
      ctxFocus(p, 110, 244, 740, 140);
    }
    text(value, 480, 315, 49, button ? cream : navy, 640);
    if (f.signal === "pass") tick(847, 316, 24, "#027d63");
  } else if (kind === "schedule" || kind === "timer") {
    const angle = kind === "timer" ? (Math.min(2, index + phase) * Math.PI) / 30 : (index + phase) * Math.PI * 0.54;
    dot(214, 273, 118, navy);
    dot(214, 273, 102, "#d6efe9");
    for (let i = 0; i < 12; i++)
      dot(214 + 86 * Math.sin((i * Math.PI) / 6), 273 + 86 * Math.cos((i * Math.PI) / 6), 5, navy);
    path(
      [
        [214, 214],
        [214, 273],
        [214 + 74 * Math.sin(angle), 273 - 74 * Math.cos(angle)],
      ],
      navy,
      10,
    );
    text(label, 610, 215, 42, "#466281", 490);
    text(value, 610, 308, 59, navy, 506);
  } else if (id === 72 || id === 102) {
    // Keep the same modal shell as its children change.
    rect(62, 125, 836, 309, slate, 16);
    rect(156, 145, 648, 268, cream, 15);
    text(id === 72 ? "isLoggedIn = " + label : "Modal · " + label, 478, 181, 37, navy, 533);
    text("×", 763, 179, 43, navy, 41);
    if (index === 0) {
      rect(233, 219, 494, 63, ice, 13);
      text("maya@school.edu", 480, 251, 34, navy, 446);
      rect(295, 307, 370, 75, "#137b74", 13);
      text(value, 480, 346, 37, cream, 312);
    } else if (index === 1) {
      const rows = id === 72 ? [value, "09:00 · " + (es ? "Arte" : "Art")] : value.split(" · ");
      rows.forEach((row, i) => {
        rect(222, 219 + i * 90, 516, 75, i ? ice : sky, 15);
        text(row, 480, 258 + i * 90, 38, navy, 457);
      });
    } else {
      rect(237, 222, 486, 163, sky, 12);
      dot(622, 262, 27, gold);
      for (let i = 0; i < 3; i++) person(p, 357 + i * 90, 312, 41, [mint, cream, gold][i]);
    }
  } else if (id === 88) {
    const x = 150 + 330 * (index > 1 ? 1 : index === 1 ? limit(phase * 2) : 0);
    const y = 202 + 78 * (index === 2 ? limit(phase * 2) : 0);
    rect(x - 62, y - 62, 124, 124, gold, 10);
    for (const s of [-1, 1])
      path(
        [
          [x - s * 48, y - 48],
          [x + s * 48, y + 48],
        ],
        navy,
      );
    text(label, 480, 403, 35, navy);
  } else if (id === 66) {
    const gap = index === 0 ? 175 : 175 + 114 * (index === 1 ? limit(phase * 2) : 1);
    rect(74, 161, 812, 130, navy, 19);
    value
      .split(" · ")
      .forEach((item, i) =>
        text(item, 480 + (i - 1) * gap, 199 + (index === 2 ? limit(phase * 2) * 27 : 0), 39, mint, 161),
      );
    text(label, 480, 369, 42, navy);
  } else if (id === 57 || id === 61) {
    history.slice(0, index + 1).forEach((b, i) => {
      const y = 165 + i * 76;
      text(b.label, 88, y, 33, "#476180", 231, "left", code);
      if (b.label === "<button>") rect(406, y - 30, 374, 66, "#137b74", 14);
      text(b.value, 595, y, i === 0 ? 52 : 39, b.label === "<button>" ? cream : navy, 508);
    });
  } else {
    const photo = id === 60 || id === 65;
    if (id === 76) {
      for (let i = 0; i < 2; i++) {
        rect(106 + i * 386, 147, 356, 83, index === i ? navy : ice, 16);
        text(history[i].label, 284 + i * 386, 190, 40, index === i ? cream : navy);
      }
    } else if (photo) {
      const w = id === 65 ? 740 - 395 * limit((index + phase) / 2) : 395;
      rect(480 - w / 2, 139, w, 166, sky, 12);
      dot(480 + w * 0.33, 184, 29, gold);
      for (let i = 0; i < 3; i++) {
        const x = 480 + (i - 1) * w * 0.255;
        dot(x, 224, 31, navy);
        for (const s of [-1, 1]) rect(x + s * 22 - 21, 253, 42, 44, i === 1 ? mint : cream, 6);
      }
    } else text(label, 480, 206, 49, "#476180", 750);
    text(value, 480, photo ? 377 : 324, 52, navy, 772);
  }
}

function ctxFocus(p, x, y, w, h) {
  for (const s of [0, 1]) {
    p.rect(x, y + s * h, w, 6, "#009f97");
    p.rect(x + s * w, y, 6, h, "#009f97");
  }
}

export function drawLesson(ctx, lesson, frame, id) {
  const p = brush(ctx);
  const { kind, language, index } = frame;
  const es = language === "es";
  const history = lesson.beats.map((b) => ({ label: b.label[language], value: b.value[language], signal: b.signal }));
  const f = { ...frame, es, accent: colors[frame.signal] };
  p.rect(0, 0, 960, 500, navy);
  p.rect(0, 0, 960, 83, slate);
  p.dot(47, 43, 13, f.accent);
  p.text(lesson.title[language], 82, 46, 42, cream, 760, "left");
  for (let i = 0; i < 3; i++) p.rect(855 + i * 23, 54 - 10 * i, 14, 12 + 10 * i, f.accent, 4);
  switch (kind) {
    case "access":
    case "vault":
      access(p, f, history);
      break;
    case "monitor":
      monitoring(p, f, history, id);
      break;
    case "terminal":
      terminal(p, f, history);
      break;
    case "git":
    case "deploy":
      pipeline(p, f, history, id);
      break;
    case "service":
      service(p, f, history, id);
      break;
    case "record":
    case "account":
    case "config":
      register(p, f, history);
      break;
    case "list":
    case "notice":
      cards(p, f, history, id);
      break;
    case "timer":
    case "form":
    case "page":
    case "schedule":
      app(p, f, history, id);
      break;
    default:
      throw new Error("Unknown school display: " + kind);
  }
  const width = 880 / history.length;
  history.forEach((b, i) => p.rect(40 + width * i, 470, width - 9, 9, i <= index ? colors[b.signal] : slate, 4));
}
