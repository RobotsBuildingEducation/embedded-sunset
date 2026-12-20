import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { labelTexture, canvasTexture, fitText, FONT, MONO, roundRect } from "./paint.js";

// What an answer becomes: a physical exhibit whose shape depends on the
// kind of question and whose writing is the answer itself.

const cache = new Map();
const geo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const rbox = (w, h, d, r = 0.04) => geo(`r${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r));
const plane = (w, h) => geo(`p${w}|${h}`, () => new THREE.PlaneGeometry(w, h));
const cyl = (r, h, seg = 12) => geo(`c${r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r, h, seg));

const CABLES = [0xffcf3d, 0x48d8ff, 0xff6fc3, 0x7ee35b, 0xb88cff];

class Exhibit {
  constructor(engine, spec, tone) {
    this.engine = engine;
    this.spec = spec;
    this.tone = tone;
    this.group = new THREE.Group();
    this.pieces = [];
    this.faces = [];
    this.painted = false;
  }

  piece(geometry, tone, position, { outline = true, parent = this.group, rotation } = {}) {
    const mesh = this.engine.inked(geometry, this.engine.mat(tone), { outline });
    mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    parent.add(mesh);
    this.pieces.push(mesh);
    return mesh;
  }

  // A face that gets its writing when painted.
  face(w, h, position, make, parent) {
    const mesh = new THREE.Mesh(plane(w, h), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    mesh.position.set(...position);
    (parent || this.group).add(mesh);
    this.faces.push({ mesh, make });
    return mesh;
  }

  paint() {
    if (this.painted) return;
    this.painted = true;
    for (const face of this.faces) {
      const entry = face.make();
      face.entry = entry;
      face.mesh.material.map = entry.texture;
      face.mesh.material.needsUpdate = true;
    }
    this.engine.dirty = true;
  }

  unpaint() {
    if (!this.painted) return;
    this.painted = false;
    for (const face of this.faces) {
      face.entry?.dispose();
      face.entry = null;
      face.mesh.material.map = null;
      face.mesh.material.needsUpdate = true;
    }
  }
}

const label = (lines, opts = {}) => () => labelTexture({ lines, ...opts });

function codeCard(lines, { bg, fg, accent, width = 512, height = 352, prompt = false }) {
  return () =>
    canvasTexture(width, height, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      roundRect(ctx, 6, 6, w - 12, h - 12, 18);
      ctx.stroke();
      fitText(ctx, lines, {
        x: w * 0.07,
        y: h * 0.08,
        w: w * 0.86,
        h: h * 0.84,
        font: MONO,
        max: 40,
        min: 13,
        color: fg,
        align: "left",
        wrapLines: false,
        lineGap: 1.35,
      });
      if (prompt) {
        ctx.fillStyle = accent;
        ctx.fillRect(w * 0.07, h * 0.82, 22, 6);
      }
    });
}

export function buildExhibit(engine, spec, { tone = "paper", accent = "#ff4fb8" } = {}) {
  const ex = new Exhibit(engine, spec, tone);
  const lines = spec.lines || [];
  switch (spec.form) {
    case "crates": {
      ex.piece(rbox(1.56, 0.1, 0.62, 0.03), "wood", [0, -0.48, 0]);
      const items = spec.items.length ? spec.items : ["✓"];
      items.forEach((item, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = (col - Math.min(2, items.length - 1) / 2) * 0.5;
        const y = -0.2 + row * 0.5;
        const crate = ex.piece(rbox(0.44, 0.44, 0.44, 0.03), "wood", [x, y, 0]);
        ex.face(0.38, 0.38, [0, 0, 0.225], label([item], { width: 256, height: 256, bg: "#fde2b3" }), crate);
      });
      break;
    }
    case "wires": {
      const back = ex.piece(rbox(1.6, 1.12, 0.08, 0.03), "night", [0, 0, -0.04]);
      back.userData.base = true;
      const pairs = spec.pairs.length ? spec.pairs : [{ left: "?", right: "?" }];
      const step = Math.min(0.24, 1.0 / pairs.length);
      const top = ((pairs.length - 1) * step) / 2;
      // The answer's order on the right, so the cables cross like a real panel.
      const rights = pairs.map((pair) => pair.right).sort();
      pairs.forEach((pair, i) => {
        const yl = top - i * step;
        const yr = top - rights.indexOf(pair.right) * step;
        const left = ex.piece(rbox(0.5, step * 0.78, 0.06, 0.02), "paper", [-0.5, yl, 0.03]);
        ex.face(0.46, step * 0.66, [0, 0, 0.032], label([pair.left], { width: 256, height: 96 }), left);
        const right = ex.piece(rbox(0.62, step * 0.78, 0.06, 0.02), "paper", [0.44, yr, 0.03]);
        ex.face(0.58, step * 0.66, [0, 0, 0.032], label([pair.right], { width: 320, height: 96 }), right);
        const curve = new THREE.CubicBezierCurve3(
          new THREE.Vector3(-0.24, yl, 0.07),
          new THREE.Vector3(-0.05, yl, 0.16),
          new THREE.Vector3(0.0, yr, 0.16),
          new THREE.Vector3(0.12, yr, 0.07),
        );
        const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.022, 6, false), new THREE.MeshBasicMaterial({ color: CABLES[i % CABLES.length] }));
        ex.group.add(cable);
        ex.pieces.push(cable);
      });
      break;
    }
    case "chain":
    case "bricks": {
      const items = spec.items.length ? spec.items : ["…"];
      const h = Math.min(0.24, 1.15 / items.length);
      const top = ((items.length - 1) * h) / 2;
      items.forEach((item, i) => {
        const x = spec.form === "bricks" ? (i % 2 ? 0.07 : -0.07) : 0;
        const brick = ex.piece(rbox(1.42, h * 0.86, 0.3, 0.03), spec.form === "bricks" ? "brick" : "green", [x, top - i * h, 0]);
        ex.face(
          1.34,
          h * 0.7,
          [0, 0, 0.152],
          label(spec.form === "chain" ? [`${i + 1}. ${item}`] : [item], {
            width: 640,
            height: 112,
            bg: spec.form === "bricks" ? "#ffe4da" : "#e4fbd9",
            font: spec.form === "bricks" ? "mono" : "hand",
          }),
          brick,
        );
        if (spec.form === "chain" && i > 0) {
          const ring = new THREE.Mesh(geo("ring", () => new THREE.TorusGeometry(0.06, 0.02, 6, 12)), engine.mat("steel"));
          ring.position.set(-0.6, top - i * h + h / 2, 0.17);
          ring.rotation.y = Math.PI / 2;
          ex.group.add(ring);
        }
      });
      break;
    }
    case "plank": {
      ex.piece(rbox(1.56, 0.36, 0.12, 0.03), "wood", [0, -0.1, 0]);
      ex.face(1.48, 0.3, [0, -0.1, 0.062], label(lines.length ? lines : ["?"], { width: 768, height: 150, bg: "#fff3c4", font: "mono" }));
      ex.piece(cyl(0.025, 0.75), "steel", [0.62, 0.3, 0.04], { outline: false });
      ex.piece(geo("flag", () => new THREE.ConeGeometry(0.16, 0.34, 3)), "red", [0.76, 0.56, 0.04], { rotation: [0, 0, -Math.PI / 2] });
      break;
    }
    case "plate": {
      ex.piece(rbox(1.56, 1.06, 0.07, 0.03), "steel", [0, 0, 0]);
      ex.face(1.38, 0.88, [0, 0, 0.037], codeCard(lines, { bg: "#1d2433", fg: "#fff4c2", accent: "#ffd84d" }));
      for (const [x, y] of [
        [-0.7, 0.45],
        [0.7, 0.45],
        [-0.7, -0.45],
        [0.7, -0.45],
      ]) {
        ex.piece(cyl(0.05, 0.08), "yellow", [x, y, 0.06], { rotation: [Math.PI / 2, 0, 0] });
      }
      break;
    }
    case "plaque": {
      ex.piece(rbox(1.5, 1.08, 0.1, 0.05), "wood", [0, 0, 0]);
      ex.face(1.28, 0.86, [0, 0, 0.052], label(lines, { width: 512, height: 352, bg: "#fffaf0", font: "hand", title: "“" }));
      break;
    }
    case "panel": {
      ex.piece(rbox(1.6, 1.1, 0.12, 0.06), "paper", [0, 0.05, 0]);
      ex.face(1.44, 0.92, [0, 0.05, 0.062], codeCard(lines, { bg: "#141b2b", fg: "#c9f7ff", accent: "#4fe3d6" }));
      ex.piece(rbox(0.5, 0.08, 0.3, 0.02), "steel", [0, -0.56, 0]);
      break;
    }
    case "command": {
      ex.piece(rbox(1.56, 0.72, 0.1, 0.05), "night", [0, 0, 0]);
      ex.face(1.44, 0.6, [0, 0, 0.052], codeCard(lines, { bg: "#0b1220", fg: "#7dff9a", accent: "#7dff9a", height: 256, prompt: true }));
      break;
    }
    case "milestone": {
      ex.piece(rbox(0.9, 0.3, 0.6, 0.06), "stone", [0, -0.45, 0]);
      const star = new THREE.Shape();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 ? 0.2 : 0.44;
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
        if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      const starGeo = geo("star", () => new THREE.ExtrudeGeometry(star, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }));
      ex.piece(starGeo, "yellow", [0, 0.18, -0.08]);
      ex.face(0.86, 0.22, [0, -0.45, 0.302], label(lines, { width: 512, height: 128, bg: "#fff3c4" }));
      break;
    }
    default: {
      ex.piece(rbox(1.46, 0.96, 0.34, 0.08), tone, [0, 0, 0]);
      ex.face(1.3, 0.8, [0, 0, 0.172], label(lines.length ? lines : ["?"], { width: 512, height: 352 }));
    }
  }
  ex.group.userData.exhibit = ex;
  return ex;
}

// The writing on the whiteboard: the question, then the answer once built.
export function boardDrawing({ title, text, answer, chalk, progress = 1, notes = [] }) {
  return (ctx, w, h) => {
    ctx.fillStyle = chalk ? "#20342c" : "#fbfdff";
    ctx.fillRect(0, 0, w, h);
    if (!chalk) {
      const shine = ctx.createLinearGradient(0, 0, w, h);
      shine.addColorStop(0, "rgba(220,235,255,0.0)");
      shine.addColorStop(0.5, "rgba(220,235,255,0.35)");
      shine.addColorStop(1, "rgba(220,235,255,0.0)");
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, w, h);
    }
    const ink = chalk ? "#f4f1e6" : "#1f3a8a";
    const pad = w * 0.06;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    if (title) {
      ctx.fillStyle = chalk ? "#ffd84d" : "#d63384";
      ctx.font = `600 ${Math.round(w / 30)}px ${FONT}`;
      ctx.fillText(title, pad, pad * 0.8);
    }
    const body = String(text || "");
    const shown = body.slice(0, Math.ceil(body.length * progress));
    const size = Math.round(Math.min(w / 17.5, h / 10.5));
    ctx.font = `500 ${size}px ${FONT}`;
    ctx.fillStyle = ink;
    const words = shown.split(/\s+/);
    let line = "";
    let y = pad * 0.8 + (title ? w / 19 : 0);
    const maxWidth = w - pad * 2;
    for (const word of words) {
      const next = line ? line + " " + word : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        ctx.fillText(line, pad, y);
        y += size * 1.2;
        line = word;
      } else line = next;
    }
    if (line) ctx.fillText(line, pad, y);
    y += size * 1.6;
    notes.forEach((note, i) => {
      ctx.font = `${Math.round(size * 0.72)}px ${FONT}`;
      ctx.fillStyle = chalk ? "rgba(244,241,230,0.7)" : "rgba(31,58,138,0.6)";
      ctx.fillText(`• ${note}`, pad, y + i * size * 0.9);
    });
    if (answer && progress >= 1) {
      // Shrink long answers to fit beside the tick rather than running
      // off the board. A line that still cannot fit ends with an ellipsis.
      const lines = answer.slice(0, 4).map(String);
      const face = lines.some((a) => /[{}();=<>]/.test(a)) ? MONO : FONT;
      let answerSize = Math.round(size * 1.05);
      ctx.font = `${answerSize}px ${face}`;
      const room = () => w - pad * 2 - answerSize * 1.4;
      const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
      if (widest > room()) {
        answerSize = Math.max(Math.round(size * 0.55), Math.floor((answerSize * (w - pad * 2)) / (widest + answerSize * 1.4)));
        ctx.font = `${answerSize}px ${face}`;
      }
      for (let i = 0; i < lines.length; i++) {
        if (ctx.measureText(lines[i]).width <= room()) continue;
        let cut = lines[i];
        while (cut.length > 1 && ctx.measureText(cut + "…").width > room()) cut = cut.slice(0, -1);
        lines[i] = cut + "…";
      }
      ctx.fillStyle = chalk ? "#9dff8a" : "#16803c";
      const ay = h - pad - lines.length * answerSize * 1.2;
      ctx.lineWidth = Math.max(4, w / 160);
      ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath();
      ctx.moveTo(pad, ay + answerSize * 0.4);
      ctx.lineTo(pad + answerSize * 0.4, ay + answerSize * 0.8);
      ctx.lineTo(pad + answerSize, ay);
      ctx.stroke();
      lines.forEach((value, i) => ctx.fillText(value, pad + answerSize * 1.4, ay + i * answerSize * 1.2 - answerSize * 0.1));
    }
  };
}
