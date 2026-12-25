// Voice Request for fill-in-the-blank exercises. The AI is shown the template
// with each blank written as [[name]] and asked for a JSON object of
// blank -> code. If it answers with code instead, the blanks are read back out
// by matching that code against the template.

const BLANK = /\{\{([^}]+)\}\}/g;
const BLANK_PART = /^\{\{([^}]+)\}\}$/;

export const blankKeys = (question) => {
  const listed = (question?.blanks || []).map((blank) => blank?.key);
  const inTemplate = [...String(question?.template || "").matchAll(BLANK)].map(
    (match) => match[1],
  );
  return [...new Set([...listed, ...inTemplate].filter(Boolean))];
};

export const blankVoiceInstructions = (question) => {
  const keys = blankKeys(question);
  const template = String(question?.template || "").replace(BLANK, "[[$1]]");
  const hints = (question?.blanks || [])
    .filter((blank) => blank?.key && blank?.hint)
    .map((blank) => `- ${blank.key}: ${blank.hint}`)
    .join("\n");
  return [
    "The learner is filling in the blanks of a code exercise.",
    question?.questionText ? `Exercise: "${question.questionText}"` : "",
    "Code, with each blank written as [[name]]:",
    template,
    hints ? `Blank hints:\n${hints}` : "",
    "Follow the learner's spoken request above. If they say what goes in a blank, use their words as code.",
    `Reply with only a JSON object that maps each blank name (${keys
      .map((key) => JSON.stringify(key))
      .join(", ")}) to the code that goes in that blank, without the [[ ]]. Absolutely no other text.`,
  ]
    .filter(Boolean)
    .join("\n");
};

const clean = (text) =>
  String(text)
    .trim()
    .replace(/^`+|`+$/g, "")
    .trim();

const stripFences = (text) => {
  const fenced = String(text).match(/```[\w-]*\s*([\s\S]*?)```/);
  return (fenced ? fenced[1] : String(text)).trim();
};

const fromJson = (text, keys) => {
  const source = String(text);
  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let parsed;
  try {
    parsed = JSON.parse(source.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const found = {};
  for (const key of keys) {
    const value = parsed[key];
    if (value !== null && value !== undefined && typeof value !== "object") {
      found[key] = clean(value);
    }
  }
  return Object.keys(found).length ? found : null;
};

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const fromTemplate = (text, template) => {
  const order = [];
  let pattern = "";
  for (const part of String(template).split(/(\{\{[^}]+\}\})/g)) {
    const blank = part.match(BLANK_PART);
    if (!blank) {
      // Spacing in the AI's code may differ from the template's.
      pattern += part.split(/\s+/).map(escapeRegExp).join("\\s*");
    } else if (order.includes(blank[1])) {
      pattern += `\\k<b${order.indexOf(blank[1])}>`;
    } else {
      order.push(blank[1]);
      pattern += `(?<b${order.length - 1}>[^\\n]+?)`;
    }
  }
  if (!order.length) return null;
  const match = stripFences(text).match(new RegExp(`^\\s*${pattern}\\s*$`));
  if (!match) return null;
  const found = {};
  order.forEach((key, index) => {
    found[key] = clean(match.groups[`b${index}`]);
  });
  return found;
};

// The next answer object for a finished AI reply, or undefined if the reply
// can't be read. Only blanks the reply names are changed.
export const blanksFromVoiceReply = (text, question, current) => {
  const keys = blankKeys(question);
  if (!keys.length || !String(text || "").trim()) return undefined;
  let found =
    fromJson(text, keys) || fromTemplate(text, question?.template || "");
  if (!found && keys.length === 1) {
    const single = stripFences(text);
    if (single && !single.includes("\n")) found = { [keys[0]]: clean(single) };
  }
  if (!found) return undefined;
  const base =
    current && typeof current === "object" && !Array.isArray(current)
      ? current
      : {};
  const next = { ...base };
  for (const key of keys) if (key in found) next[key] = found[key];
  return next;
};
