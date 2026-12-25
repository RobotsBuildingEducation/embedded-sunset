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

export const hasInlineCode = (text) => splitInlineCode(text).some((part) => part.code);

// Four plain words in a row is a sentence, even one that starts with `return`
// or `const`. Strings, comments and the text between tags don't count: they
// hold words inside real code.
const isSentence = (text) =>
  /(?:^|\s)[\p{L}'’]+(?:[ ,]+[\p{L}'’]+){3}/u.test(
    text
      .replace(/"[^"]*"|'[^']*'|`[^`]*`/g, '""')
      .replace(/>[^<>]*<\//g, "></")
      .replace(/\/\/.*/g, "")
      .replace(/\b(?:export|default|async|function|class|extends|import|from|return|await|new)\b/g, ";"),
  );

// A value or an operator on its own.
const VALUE = /^(?:null|undefined|true|false|NaN|\[\]|\{\}|""|''|"0"|[=!<>&|?+\-*/%]{1,3})$/;
const SNIPPET = [
  /^(?:const|let|var|function|class|return|import|export|def|fun)\b/,
  /=>|;$|console\.|eval\(|arr\./,
  /^\{.*\}$/,
  /^<[a-zA-Z!/]/,
  /^[\w$.]+\([^)]*\);?$/,
  /^\w+\s*[+\-*/]?=\s*\S+/,
];

// An answer that is a snippet, not a sentence that mentions code.
export const isCodeOption = (option) => {
  const text = String(option ?? "").trim();
  if (text.includes("\n") || VALUE.test(text)) return true;
  if (/^(?:const|let|var)\s+[\w$[{][^=]*=/.test(text)) return true;
  if (hasInlineCode(text) || isSentence(text)) return false;
  return SNIPPET.some((pattern) => pattern.test(text));
};

// The code of a text that is nothing but marked code, like `room.teacher`.
// Two pieces, like an import and the attribute that uses it, take a line each.
export const onlyCode = (text) => {
  const parts = splitInlineCode(text);
  return parts.some((part) => part.code) && parts.every((part) => part.code || !part.text.trim())
    ? parts.filter((part) => part.code).map((part) => part.text).join("\n")
    : "";
};

export const stripInlineCode = (text) => String(text ?? "").replace(INLINE_CODE, "$1");

// Names and expressions that can only be code: a tag, a call, a camelCase
// name, a property, an object. `alt` or `loop` could be either, so they stay
// words; mark those with backticks. No lookbehind: older iPhones reject it.
const CALL = /[a-zA-Z_$][\w$]*(?:\.[\w$]+)*\((?:[^()]|\([^()]*\))*\)/.source;
const CODE_IN_WORDS = new RegExp(
  `(^|[^\\w$./@-])(${[
    /<\/?[a-zA-Z][^<>]*>/.source, // <img />
    /const (?:\[[^\]]*\]|\{[^}]*\})/.source, // const [query, setQuery]
    /\{ [^{}]+ \}/.source, // { number, seats }
    `\\(\\w*\\) => ${CALL}`, // () => stop()
    `(?:const \\w+ = )?(?:new )?${CALL}(?:\\.${CALL}|\\.\\w+)*`, // new User('Sam').name
    /\w+=(?:"[^"]*"|\{[^{}]*\})/.source, // className="card"
    /[a-z][\w$]*(?:\.[a-z][\w$]+)+(?![\w/])/.source, // import.meta.env
    /(?:[a-z]+[A-Z][\w$]*|[A-Z][a-z]+[A-Z][\w$]*)(?!\w)/.source, // onChange
  ].join("|")})`,
  "g",
);
const PLAIN = /^(?:JavaScript|TypeScript|GitHub|GitLab|YouTube|ChatGPT|OpenAI|NoSQL|PostgreSQL|MongoDB|iPhone|iPad|iOS|macOS|eBay|e\.g|i\.e|p\.ej)$/;
const URL_IN_WORDS = /(\bhttps?:\/\/\S+)/;

// Marks the code in a sentence nobody marked by hand.
export const markCode = (text) => {
  const value = String(text ?? "");
  if (value.includes("`")) return value;
  return value
    .split(URL_IN_WORDS)
    .map((part) =>
      URL_IN_WORDS.test(part)
        ? part
        : part.replace(CODE_IN_WORDS, (match, before, code) => (PLAIN.test(code) ? match : `${before}\`${code}\``)),
    )
    .join("");
};
