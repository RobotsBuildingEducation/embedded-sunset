// Question text marks code with backticks, as in "Which hook completes
// `const [tilt, setTilt] = ____(0)`?". Screens draw those spans as code;
// plain-text uses (plaques, shared posts) drop the backticks.
const INLINE_CODE = /`([^`\n]+)`/g;

export function splitInlineCode(text) {
  const value = String(text ?? "");
  const parts = [];
  let last = 0;
  for (const match of value.matchAll(INLINE_CODE)) {
    if (match.index > last) parts.push({ code: false, text: value.slice(last, match.index) });
    parts.push({ code: true, text: match[1] });
    last = match.index + match[0].length;
  }
  if (last < value.length) parts.push({ code: false, text: value.slice(last) });
  return parts;
}

export const stripInlineCode = (text) => String(text ?? "").replace(INLINE_CODE, "$1");
