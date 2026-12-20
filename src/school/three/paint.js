import * as THREE from "three";

// Everything written or drawn on a surface in the 3D school is painted on
// a canvas: labels, robot faces, signs and the whiteboard.

// The school's typeface, on canvases as in the page.
export const FONT = '"Rubik", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

const live = new Set();

// Repaints every canvas once the school's typeface has loaded.
export async function whenFontsReady() {
  try {
    await Promise.all(["400", "500", "600"].map((weight) => document.fonts?.load(`${weight} 40px "Rubik"`)));
  } catch {
    /* fallback fonts are fine */
  }
  live.forEach((entry) => entry.redraw());
}

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const entry = {
    texture,
    canvas,
    ctx,
    draw,
    redraw(next) {
      if (next) entry.draw = next;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      entry.draw(ctx, canvas.width, canvas.height);
      entry.texture.needsUpdate = true;
    },
    dispose() {
      live.delete(entry);
      texture.dispose();
    },
  };
  live.add(entry);
  entry.redraw();
  texture.userData.entry = entry;
  return entry;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Wraps text to a width. Returns the lines.
export function wrap(ctx, text, maxWidth) {
  const words = String(text ?? "").split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Writes lines inside a box, shrinking the font until they fit.
export function fitText(ctx, lines, { x, y, w, h, font = FONT, max = 64, min = 14, color = "#2a2433", align = "center", wrapLines = true, lineGap = 1.18 }) {
  let size = max;
  let laid = [];
  for (; size >= min; size -= 2) {
    ctx.font = `${font === MONO ? "" : "500 "}${size}px ${font}`;
    laid = wrapLines ? lines.flatMap((line) => wrap(ctx, line, w)) : lines;
    const widest = Math.max(...laid.map((line) => ctx.measureText(line).width), 0);
    if (laid.length * size * lineGap <= h && widest <= w) break;
  }
  ctx.font = `${font === MONO ? "" : "500 "}${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  const total = laid.length * size * lineGap;
  const startY = y + (h - total) / 2 + (size * lineGap) / 2;
  const anchor = align === "center" ? x + w / 2 : align === "right" ? x + w : x;
  laid.forEach((line, i) => ctx.fillText(line, anchor, startY + i * size * lineGap));
  return size;
}

const looksLikeCode = (text) => /[{}();=<>[\]]|=>|\.\w+\(/.test(String(text));

// A label face: a colored card with ink border and text.
export function labelTexture({ lines = [], width = 512, height = 256, bg = "#fffaf0", fg = "#2a2433", border = "#2a2433", font, title } = {}) {
  return canvasTexture(width, height, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = Math.max(6, w / 70);
    ctx.strokeStyle = border;
    roundRect(ctx, ctx.lineWidth, ctx.lineWidth, w - ctx.lineWidth * 2, h - ctx.lineWidth * 2, w / 22);
    ctx.stroke();
    let top = 0;
    if (title) {
      ctx.fillStyle = border;
      ctx.font = `600 ${Math.round(h / 10)}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(title, w * 0.07, h * 0.07);
      top = h * 0.16;
    }
    const code = font === "mono" || (font !== "hand" && lines.some(looksLikeCode));
    fitText(ctx, lines, {
      x: w * 0.08,
      y: h * 0.08 + top,
      w: w * 0.84,
      h: h * 0.84 - top,
      font: code ? MONO : FONT,
      max: code ? Math.round(h / 5) : Math.round(h / 3.4),
      min: Math.round(h / 16),
      color: fg,
      align: code && lines.length > 1 ? "left" : "center",
      wrapLines: !code,
      lineGap: code ? 1.3 : 1.15,
    });
  });
}

// Robot faces: eyes and mouth by mood, on a glowing screen.
export function faceTexture(style = "sprout") {
  const entry = canvasTexture(256, 192, () => {});
  entry.setMood = (mood) => {
    entry.mood = mood;
    entry.redraw((ctx, w, h) => drawFace(ctx, w, h, mood, style));
  };
  entry.setMood("idle");
  return entry;
}

function drawFace(ctx, w, h, mood, style) {
  const screen = style === "visor" ? "#1d2742" : "#effffb";
  const ink = style === "visor" ? "#9ff7ff" : "#2a2433";
  ctx.fillStyle = screen;
  ctx.fillRect(0, 0, w, h);
  if (style !== "visor") {
    const glare = ctx.createLinearGradient(0, 0, w, h);
    glare.addColorStop(0, "rgba(255,255,255,0.9)");
    glare.addColorStop(0.35, "rgba(255,255,255,0)");
    ctx.fillStyle = glare;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  const ex = [w * 0.33, w * 0.67];
  const ey = h * 0.45;
  for (const x of ex) {
    ctx.beginPath();
    if (mood === "happy") {
      ctx.arc(x, ey + 12, 26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (mood === "sad") {
      ctx.arc(x, ey - 18, 24, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else {
      ctx.ellipse(x, ey, 22, 34, x < w / 2 ? -0.18 : 0.18, 0, Math.PI * 2);
      if (style !== "visor") {
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      }
      ctx.stroke();
      ctx.beginPath();
      const look = mood === "think" ? [8, -14] : mood === "work" ? [0, 10] : [0, 0];
      ctx.fillStyle = ink;
      ctx.ellipse(x + look[0], ey + look[1], 10, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      if (style !== "visor") {
        ctx.strokeStyle = "#7af0e4";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(x - 4, ey + 2, 27, 39, x < w / 2 ? -0.18 : 0.18, 0.4, 1.6);
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
      }
    }
  }
  ctx.beginPath();
  const my = h * 0.8;
  if (mood === "happy") ctx.arc(w / 2, my - 16, 22, 0.2, Math.PI - 0.2);
  else if (mood === "sad") ctx.arc(w / 2, my + 14, 18, Math.PI + 0.4, -0.4);
  else if (mood === "talk") ctx.ellipse(w / 2, my, 13, 9, 0, 0, Math.PI * 2);
  else ctx.arc(w / 2, my - 10, 14, 0.4, Math.PI - 0.4);
  ctx.stroke();
}

// Graph paper for the ground: light grid on paper, or a blueprint.
export function paperTexture(dark) {
  const entry = canvasTexture(512, 512, paperDraw(dark));
  entry.texture.wrapS = THREE.RepeatWrapping;
  entry.texture.wrapT = THREE.RepeatWrapping;
  return entry;
}

export function paperDraw(dark) {
  return (ctx, w, h) => {
    ctx.fillStyle = dark ? "#123160" : "#f3ead6";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = dark ? "rgba(170, 205, 255, 0.22)" : "rgba(70, 130, 200, 0.2)";
    for (let i = 0; i <= 16; i += 1) {
      ctx.lineWidth = i % 4 === 0 ? 3 : 1.2;
      ctx.beginPath();
      ctx.moveTo((i * w) / 16, 0);
      ctx.lineTo((i * w) / 16, h);
      ctx.moveTo(0, (i * h) / 16);
      ctx.lineTo(w, (i * h) / 16);
      ctx.stroke();
    }
  };
}

// Big hand-lettered sign.
export function signTexture(text, { width = 1024, height = 256, ...colors } = {}) {
  return canvasTexture(width, height, signDraw(text, colors));
}

export function signDraw(text, { bg = "#fffaf0", fg = "#2a2433", accent = "#ff4fb8" } = {}) {
  return (ctx, w, h) => {
    ctx.fillStyle = bg;
    roundRect(ctx, 8, 8, w - 16, h - 16, 28);
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = fg;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(w * 0.06, h * 0.76, w * 0.88, 8);
    fitText(ctx, [text], { x: w * 0.06, y: h * 0.1, w: w * 0.88, h: h * 0.62, max: Math.round(h * 0.52), color: fg });
  };
}
