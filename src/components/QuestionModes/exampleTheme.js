import { isCodeOption } from "../../utility/inlineCode.js";

// The course's "Play with example" widgets are written with inline styles in
// one generic slate palette (#f8fafc cards, #cbd5e1 borders, #10b981 greens,
// 11px type). themeExample() rewrites those values to the app's own design
// tokens before the example runs, so every example matches the surface it sits
// on: the school board by day and by night, or the classic course view.
//
// Only the rendered preview is changed: the course content keeps its plain
// colors. The --ex-* variables are defined in playExample.css.

const v = (name) => `var(--ex-${name})`;

// Colors with one role wherever they appear.
const HUES = {
  // Fills: badges and selected states, with white text on them.
  "#10b981": { fill: "good", ink: "good-ink" },
  "#22c55e": { fill: "good", ink: "good-ink" },
  "#16a34a": { fill: "good", ink: "good-ink" },
  "#ef4444": { fill: "bad", ink: "bad-ink" },
  "#ec4899": { fill: "accent", ink: "accent-ink" },
  "#3b82f6": { fill: "blue", ink: "blue-ink" },
  "#2563eb": { fill: "blue", ink: "blue-ink" },
  "#f59e0b": { fill: "sun", ink: "sun-ink" },
  "#8b5cf6": { fill: "violet", ink: "violet-ink" },
  // Dark text in a hue.
  "#15803d": { fill: "good", ink: "good-ink" },
  "#166534": { fill: "good", ink: "good-ink" },
  "#047857": { fill: "good", ink: "good-ink" },
  "#b91c1c": { fill: "bad", ink: "bad-ink" },
  "#1d4ed8": { fill: "blue", ink: "blue-ink" },
  "#1e40af": { fill: "blue", ink: "blue-ink" },
  "#9d174d": { fill: "accent", ink: "accent-ink" },
  "#b45309": { fill: "sun", ink: "sun-ink" },
  "#6d28d9": { fill: "violet", ink: "violet-ink" },
};

// Pale tints behind a state ("valid", "selected").
const TINTS = {
  "#dcfce7": "good-soft",
  "#f0fdf4": "good-soft",
  "#bbf7d0": "good-line",
  "#86efac": "good-line",
  "#fee2e2": "bad-soft",
  "#eff6ff": "blue-soft",
  "#dbeafe": "blue-soft",
  "#fce7f3": "accent-soft",
  "#fef3c7": "sun-soft",
  "#f5f3ff": "violet-soft",
};

// Syntax colors, always drawn on a dark code panel.
const CODE = {
  "#38bdf8": "code-cyan",
  "#60a5fa": "code-blue",
  "#34d399": "code-green",
  "#f472b6": "code-pink",
  "#fbbf24": "code-yellow",
  "#fb923c": "code-orange",
};

// Neutrals change role with the property they color. null keeps the color:
// light text on a dark code panel reads the same in every theme.
const NEUTRALS = {
  white: { bg: "paper", fg: null, line: null, data: null },
  "#ffffff": { bg: "paper", fg: null, line: null, data: null },
  "#f8fafc": { bg: "well", fg: null, line: "line-soft", data: "well" },
  "#f1f5f9": { bg: "well", fg: null, line: "line-soft", data: "well" },
  "#e2e8f0": { bg: "chip", fg: null, line: "line-soft", data: "chip" },
  "#cbd5e1": { bg: "chip", fg: "ink-faint", line: "line", data: "line" },
  "#94a3b8": { bg: null, fg: "ink-faint", line: "line", data: null },
  "#64748b": { bg: "strong", fg: "ink-soft", line: "line", data: "ink-soft" },
  "#475569": { bg: "strong", fg: "ink-soft", line: "line", data: "ink-soft" },
  "#334155": { bg: "strong", fg: "ink", line: "line", data: "ink" },
  "#1e293b": { bg: "code-2", fg: "ink", line: "line", data: "ink" },
  "#0f172a": { bg: "code", fg: "ink", line: "line", data: "ink" },
};

const NEUTRAL_HEXES = new Set(Object.keys(NEUTRALS));

const LINE_PROPS = /^(border|borderTop|borderRight|borderBottom|borderLeft|borderColor|outline|outlineColor|boxShadow|textDecorationColor)$/;
const BG_PROPS = /^(background|backgroundColor)$/;

const roleOf = (prop) =>
  !prop ? "data" : BG_PROPS.test(prop) ? "bg" : prop === "color" ? "fg" : LINE_PROPS.test(prop) ? "line" : "data";

// Dark text on a colored fill (an amber tag, a pastel layer such as
// `layers[k].color`) stays dark in every theme, unlike the page's ink.
const holdsFill = (value = "") =>
  [...value.matchAll(/#[0-9a-fA-F]{6}\b/g)].some(([hex]) => !NEUTRAL_HEXES.has(hex.toLowerCase())) ||
  /[\w$\]]\.[A-Za-z_$]/.test(value.replace(/(['"`])(?:\\.|(?!\1)[^\\])*\1/g, "''"));

export const colorFor = (color, prop, { onFill = false, onCode = false } = {}) => {
  const key = color.toLowerCase();
  const role = roleOf(prop);
  if (HUES[key]) return v(role === "fg" ? HUES[key].ink : HUES[key].fill);
  if (TINTS[key]) return v(TINTS[key]);
  if (CODE[key]) return v(CODE[key]);
  const neutral = NEUTRALS[key];
  if (!neutral) return null;
  if (key === "#0f172a" && role === "fg" && onFill) return v("on-light");
  // Faint text on a code panel is already the panel's comment color.
  if (key === "#94a3b8" && role === "fg" && onCode) return null;
  return neutral[role] ? v(neutral[role]) : null;
};

// Type in the examples was set at 9 to 14px; bring it up to the app's sizes.
// Small type grows by 18%; type that is already large grows less.
export const scaleFontSize = (size) => {
  const grow = 0.18 * Math.min(1, Math.max(0, (18 - size) / 5.5));
  return Math.round(size * (1 + grow) * 2) / 2;
};

// Find the end of the expression that starts at `start` (just inside a brace),
// skipping strings, template literals and nested brackets.
const scanTo = (code, start, closer) => {
  let depth = 0;
  for (let i = start; i < code.length; i++) {
    const ch = code[i];
    if (ch === "'" || ch === '"') {
      i = skipString(code, i, ch);
    } else if (ch === "`") {
      i = skipTemplate(code, i);
    } else if (ch === "{" || ch === "(" || ch === "[") {
      depth++;
    } else if (ch === "}" || ch === ")" || ch === "]") {
      if (depth === 0 && ch === closer) return i;
      depth--;
    }
  }
  return code.length;
};

const skipString = (code, i, quote) => {
  for (i++; i < code.length; i++) {
    if (code[i] === "\\") i++;
    else if (code[i] === quote) return i;
  }
  return i;
};

const skipTemplate = (code, i) => {
  for (i++; i < code.length; i++) {
    if (code[i] === "\\") i++;
    else if (code[i] === "`") return i;
    else if (code[i] === "$" && code[i + 1] === "{") i = scanTo(code, i + 2, "}");
  }
  return i;
};

// Split an object body into its top-level `key: value` entries.
const entriesOf = (code, from, to) => {
  const entries = [];
  let depth = 0;
  let start = from;
  const push = (end) => {
    const text = code.slice(start, end);
    const match = text.match(/^\s*([A-Za-z_$][\w$]*)\s*:/);
    if (match) {
      entries.push({ key: match[1], from: start + match[0].length, to: end });
    }
  };
  for (let i = from; i < to; i++) {
    const ch = code[i];
    if (ch === "'" || ch === '"') i = skipString(code, i, ch);
    else if (ch === "`") i = skipTemplate(code, i);
    else if (ch === "{" || ch === "(" || ch === "[") depth++;
    else if (ch === "}" || ch === ")" || ch === "]") depth--;
    else if (ch === "," && depth === 0) {
      push(i);
      start = i + 1;
    }
  }
  push(to);
  return entries;
};

const FRAME = {
  background: " 'transparent'",
  backgroundColor: " 'transparent'",
  border: " 'none'",
  borderRadius: " 0",
  padding: " 0",
  boxShadow: " 'none'",
};

const FONT_FAMILIES = {
  "system-ui, sans-serif": "inherit",
  "sans-serif": "inherit",
  monospace: "var(--ex-mono)",
};

const rewriteValue = (key, value, entries, code) => {
  if (key === "fontSize") {
    return value
      .replace(/(^|[^\w.#])(\d+(?:\.\d+)?)(?=px\b|\s*[,}?:)]|\s*$)/g, (match, lead, size) => lead + scaleFontSize(Number(size)));
  }
  if (key === "fontFamily") {
    return value.replace(/(['"])([^'"]+)\1/g, (match, quote, family) =>
      FONT_FAMILIES[family.trim()] ? quote + FONT_FAMILIES[family.trim()] + quote : match,
    );
  }
  const background = entries.find((entry) => BG_PROPS.test(entry.key));
  const backgroundValue = background ? code.slice(background.from, background.to) : "";
  const onFill = key === "color" && holdsFill(backgroundValue);
  const onCode = key === "color" && /#(0f172a|1e293b)\b/i.test(backgroundValue);
  return value.replace(/#[0-9a-fA-F]{6}\b|(?<=['"])white(?=['"])/g, (color) => colorFor(color, key, { onFill, onCode }) ?? color);
};

// The words an element holds, given the end of its style object: its text, or
// the strings its one expression picks from. Nothing when it holds elements.
const wordsAfter = (code, styleEnd) => {
  let i = styleEnd + 2;
  for (; i < code.length && code[i] !== ">"; i++) {
    if (code[i] === "{") i = scanTo(code, i + 1, "}");
    else if (code[i] === "'" || code[i] === '"') i = skipString(code, i, code[i]);
  }
  if (code[i - 1] === "/") return [];
  const start = i + 1;
  let expressions = 0;
  let text = "";
  for (i = start; i < code.length && code[i] !== "<"; i++) {
    if (code[i] === "{") {
      i = scanTo(code, i + 1, "}");
      expressions++;
      text += "0";
    } else text += code[i];
  }
  if (!code.startsWith("</", i)) return [];
  if (expressions === 1 && text.trim() === "0") {
    return [...code.slice(start, i).matchAll(/(['"])((?:\\.|(?!\1)[^\\])*)\1/g)].map((match) => match[2]);
  }
  return [text.trim().replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")];
};

/**
 * Rewrite an example's inline styles to the app's design tokens.
 * Colors in style={{ }} objects are mapped by the property they set; colors
 * anywhere else (data such as `{ color: '#3b82f6' }`) by their hue alone.
 */
export function themeExample(source) {
  const code = String(source || "");
  if (!code.trim()) return code;

  const edits = [];
  const styled = [];
  const opener = /style=\{\{/g;
  let framed = false;
  let match;
  while ((match = opener.exec(code))) {
    const from = match.index + match[0].length;
    const to = scanTo(code, from, "}");
    styled.push([from, to]);
    const entries = entriesOf(code, from, to);
    // Most examples wrap themselves in a small slate card. The example's own
    // frame replaces it, so that card is not drawn inside another one.
    const isFrame =
      !framed &&
      /return\s*\(\s*<div\s+$/.test(code.slice(Math.max(0, match.index - 40), match.index)) &&
      entries.some((entry) => BG_PROPS.test(entry.key) && /#f8fafc/i.test(code.slice(entry.from, entry.to))) &&
      entries.some((entry) => entry.key === "border");
    if (isFrame) framed = true;
    // A line of code wraps, as code does elsewhere in the app, rather than
    // scrolling sideways out of a narrow card behind a hidden scrollbar.
    const valueOf = (key) => entries.filter((entry) => entry.key === key).map((entry) => code.slice(entry.from, entry.to)).join();
    const isCodeLine = /monospace/.test(valueOf("fontFamily")) || /auto|scroll/.test(valueOf("overflowX"));
    // An element that holds only code, such as a `.push()` button.
    const words = entries.some((entry) => entry.key === "fontFamily") ? [] : wordsAfter(code, to);
    if (words.length && words.every(isCodeOption)) edits.push([from, from, " fontFamily: 'var(--ex-mono)',"]);
    for (const entry of entries) {
      const value = code.slice(entry.from, entry.to);
      const next =
        isFrame && FRAME[entry.key]
          ? FRAME[entry.key]
          : isCodeLine && entry.key === "whiteSpace" && /nowrap/.test(value)
            ? " 'pre-wrap'"
            : rewriteValue(entry.key, value, entries, code);
      if (next !== value) edits.push([entry.from, entry.to, next]);
    }
    opener.lastIndex = to;
  }

  // Colors outside style objects, such as a list of states and their colors.
  const inStyle = (index) => styled.some(([from, to]) => index >= from && index < to);
  const loose = /(['"`])(#[0-9a-fA-F]{6})\b/g;
  while ((match = loose.exec(code))) {
    const at = match.index + 1;
    if (inStyle(at)) continue;
    const color = colorFor(match[2], null);
    if (color) edits.push([at, at + 7, color]);
  }

  edits.sort((a, b) => b[0] - a[0]);
  let out = code;
  for (const [from, to, text] of edits) out = out.slice(0, from) + text + out.slice(to);
  return out;
}
