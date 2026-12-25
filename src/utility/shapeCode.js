// Code is read by its shape. When a line is wider than the space it has, a
// browser breaks it wherever it runs out of room. This opens it the way a
// formatter would:
//
//   await signInWithPopup(
//     auth,
//     provider
//   );
//
// Brackets open around what they hold, with a line for each item and the
// closing bracket back where the line began. A chain gets a line for each call,
// a tag one for each attribute, and a name keeps its `=` when the value moves
// below it.
//
// Only spaces and line breaks ever change. A line that fits is left alone.
//
// `strict` is for code that will be edited and run: a string or a regular
// expression is never broken, so a line may stay wider than the screen.

const TOKEN =
  /\/\/.*|\/\*.*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|=>|===|!==|==|!=|<=|>=|(?:&&|\|\||\?\?|\*\*|>>>?|<<)=|\*\*|&&|\|\||\?\?|\?\.|\.\.\.|\+\+|--|[+\-*/]=|<\/|\/>|[\w$]+|\s+|[^]/g;
const BLANK = /\{\{[^}]+\}\}/g;
// A blank is an input on screen, whatever its answer is.
const BLANK_WIDTH = 7;

const STEP = "  ";
const PAIRS = { "(": ")", "[": "]", "{": "}" };
const OPEN = "([{";
const CLOSE = ")]}";
// These stay at the end of a line, `?` and `:` start one.
const OPERATORS = new Set(["&&", "||", "??", "+", "===", "!==", "==", "!="]);
// These words belong with the one after them. A line break after `return`
// would even change what the code does.
const LEADING = new Set(["return", "function", "const", "let", "var", "class", "new", "await", "async", "throw", "def", "fun"]);
// An argument this short is not worth a line of its own.
const SHORT = 8;

// What can stand before a tag: nothing, `return`, `=>` or `=`.
const TAG_LEAD = /^$|(^|\s)(return|=>|=) $/;
const NAME = /^(?:export )?(?:(?:const|let|var) )?(?:\S+|[[{].*[\]}]) $/;
const PATH = /^(?:await )?[\w$]+(?:\??\.[\w$]+)+[;,]?$/;
const KEY = /^(?:[\w$-]+|'[^']*'|"[^"]*"): /;

const read = (text, blanks) => {
  const tokens = [];
  let from = 0;
  const plain = (part) => {
    for (const [token] of part.matchAll(TOKEN)) tokens.push(token);
  };
  if (blanks) {
    for (const match of text.matchAll(BLANK)) {
      plain(text.slice(from, match.index));
      tokens.push(match[0]);
      from = match.index + match[0].length;
    }
  }
  plain(text.slice(from));
  return tokens;
};

const isBracket = (token, set) => token?.length === 1 && set.includes(token);
const isSpace = (token) => /^\s/.test(token ?? "");
const indentOf = (line) => line.match(/^\s*/)[0];

// The bracket groups that open and close on this line, outermost only, and the
// brackets that stay open, of which `left` is the first.
function groupsIn(tokens) {
  const stack = [];
  const groups = [];
  tokens.forEach((token, i) => {
    if (isBracket(token, OPEN)) stack.push(i);
    else if (isBracket(token, CLOSE) && stack.length) {
      const open = stack.pop();
      while (groups.length && groups.at(-1).open > open) groups.pop();
      groups.push({ open, close: i });
    }
  });
  const left = stack[0] ?? Infinity;
  return { groups: groups.filter(({ open }) => open < left), left, unclosed: stack };
}

// Splits tokens at separators that belong to them, not to an inner bracket.
function itemsOf(tokens) {
  const items = [""];
  let depth = 0;
  for (const token of tokens) {
    if (isBracket(token, OPEN)) depth += 1;
    if (isBracket(token, CLOSE)) depth = Math.max(0, depth - 1);
    items[items.length - 1] += token;
    if (depth === 0 && (token === "," || token === ";")) items.push("");
  }
  return items.map((item) => item.trim()).filter(Boolean);
}

// `json({ … })` opens around the object, not around the call.
function innermost(tokens, group) {
  let { open, close } = group;
  for (;;) {
    let last = close - 1;
    while (isSpace(tokens[last])) last -= 1;
    if (last <= open || !isBracket(tokens[last], CLOSE)) break;
    const inside = tokens.slice(open + 1, last + 1);
    const next = groupsIn(inside).groups.at(-1);
    if (itemsOf(inside).length > 1 || next.close - next.open < 2) break;
    open += 1 + next.open;
    close = last;
  }
  return { open, close };
}

// A `/` that starts a regular expression instead of dividing.
const REGEX = /(?:^|[=(,:!&|?[{;]|=>|return)\s*\/(?![/*>])/;

// `<p>Hello, {name}</p>`: a line break beside the expression would drop the
// space on the page, and so would one in `Name: {name}` or `{count} rows`.
// `<p>{name}</p>` has no space to lose.
const mixesText = (body) =>
  /^&\w+;/.test(body) ||
  /^(?!case\b)[^\s<>=;(){}]+ [^<>=;(){}]*: \{/.test(body) ||
  /[{<]/.test((body.match(/>(.*)<\//)?.[1] ?? "").replace(/^\{[^{}]*\}$/, "")) ||
  /^[^<>=;(){}]*: \{[^{},:]*\}$/.test(body) ||
  /^(?!(?:import|export|return|const|let|var)\b)[^<>=;()]*[^\s(,:=]\s\{[^{}]*\}/.test(body);

// The rows of one line. `aligned` is for the only thing inside a bracket: its
// later rows need no indent of their own.
function lay(line, context, aligned = false) {
  const { cols, blanks, strict, depth = 0 } = context;
  const width = (text) => (blanks ? text.replace(BLANK, "_".repeat(BLANK_WIDTH)) : text).length;
  const indent = indentOf(line);
  const body = line.slice(indent.length).trimEnd();
  // Code from a conversation can hold anything. Nothing sensible nests this deep.
  if (width(indent + body) <= cols || depth > 60) return [line];
  const within = indent + STEP;
  const shape = (text, alone) => lay(text, { ...context, depth: depth + 1 }, alone);
  const fits = (text) => width(text) <= cols;

  // A comment wraps like a sentence and stays a comment.
  if (body.startsWith("//")) return sentence(`${indent}// ${body.slice(2).trim()}`, `${indent}// `, cols);

  if (strict && (REGEX.test(body) || mixesText(body))) return [line];

  // A command breaks between its words. Its dashes are not operators.
  if (/^(git|npm|npx|node|cd|curl) /.test(body)) return sentence(indent + body, within, cols);

  const tokens = read(body, blanks);
  const text = (from, to) => tokens.slice(from, to).join("");

  // A comment after the code moves above it.
  if (tokens.at(-1).startsWith("//") && !tokens.at(-1).includes("</")) {
    return [...shape(indent + tokens.at(-1)), ...shape(indent + text(0, -1).trimEnd())];
  }

  const { groups, left, unclosed } = groupsIn(tokens);
  if (strict) {
    // A text that goes on in the next line, or one inside another.
    if (tokens.some((token) => /^["'`]$/.test(token)) || /`[^`]*\$\{[^}`]*`/.test(body)) return [line];
    if (tokens[0] === "{" && groups[0]?.open === 0 && /^\s*[^\s;,)\]}=.]/.test(text(groups[0].close + 1))) return [line];
  }
  const inGroup = (i) => i > left || groups.some(({ open, close }) => i > open && i < close);
  const outer = (test) => tokens.flatMap((token, i) => (!inGroup(i) && test(token, i) ? [i] : []));

  // Opens a bracket around its items. One that closes further down leaves its
  // end to the line that closes it.
  const open = ({ open: from, close = tokens.length }) => {
    const items = itemsOf(tokens.slice(from + 1, close));
    return [
      ...shape(indent + text(0, from + 1)),
      ...items.flatMap((item) => shape(within + item, items.length === 1)),
      ...(close < tokens.length ? shape(indent + text(close)) : []),
    ];
  };

  // (condition ? yes : no) keeps its parentheses close.
  if (tokens[0] === "(" && groups[0]?.open === 0 && /^[;,]?$/.test(text(groups[0].close + 1))) {
    const [first, ...others] = lay(indent + text(1).trim(), { ...context, cols: cols - 1, depth: depth + 1 });
    const rows = [`${indent}(${first.trim()}`, ...others];
    if (others.length && rows.every(fits)) return rows;
  }

  // if (condition) statement;
  const test = groups[0];
  if (test && /^(\} )?(else )?(if|while|for) $/.test(text(0, test.open))) {
    const rest = text(test.close + 1).trim();
    if (rest && !rest.startsWith("{")) return [...shape(indent + text(0, test.close + 1)), ...shape(within + rest)];
  }

  // name={value}
  if (/^[\w:.-]+=\{/.test(body) && groups.at(-1)?.close === tokens.length - 1 && tokens[groups.at(-1).open - 1] === "=") {
    const { open: from, close } = groups.at(-1);
    const value = tokens.slice(from + 1, close);
    const inside = groupsIn(value).groups;
    const arrow = value.findIndex((token, i) => token === "=>" && !inside.some((group) => i > group.open && i < group.close));
    const body = value.slice(arrow + 1).join("").trim();
    const head = indent + text(0, from + 1) + value.slice(0, arrow + 1).join("");
    if (arrow > 0 && !/^\(?\{/.test(body) && fits(head)) return [head, ...shape(within + body, true), `${indent}}`];
    const whole = inside.length === 1 && inside[0].open === 0 && inside[0].close === value.length - 1;
    if (!whole && !/^\(?\{/.test(body)) return [indent + text(0, from + 1), ...shape(within + value.join("").trim(), true), `${indent}}`];
  }

  // <Tag>child</Tag> opens around the child. A long opening tag gets a line
  // for each attribute.
  const at = outer((token, i) => token === "<" && /^(\w|\{\{)/.test(tokens[i + 1] ?? "") && TAG_LEAD.test(text(0, i)))[0];
  const end = outer((token, i) => i > at && (token === ">" || token === "/>"))[0];
  if (end) {
    const close = tokens.lastIndexOf("</");
    if (tokens[end] === ">" && close > end + 1 && tokens[close + 1] === tokens[at + 1]) {
      const child = within + text(end + 1, close).trim();
      return [
        ...shape(indent + text(0, end + 1)),
        ...(/[{<]/.test(child) ? shape(child) : sentence(child, within, cols)),
        indent + text(close),
      ];
    }
    const attributes = [""];
    tokens.slice(at + 2, end).forEach((token, i) => {
      if (isSpace(token) && !inGroup(at + 2 + i)) attributes.push("");
      else attributes[attributes.length - 1] += token;
    });
    const props = attributes.filter(Boolean);
    if (props.length && /^[;,)\s]*$/.test(text(end + 1))) {
      return [...shape(indent + text(0, at + 2)), ...props.flatMap((prop) => shape(within + prop)), indent + text(end)];
    }
  }

  if (strict && body.startsWith("<")) return [line];

  const reach = groups.map((group) => innermost(tokens, group));
  // `{ a, b }` or `[a, b]`, but not the pair in `const [a, setA] = …` or a
  // JSX attribute.
  const isData = ({ open: from, close }) => {
    if (tokens[from] === "(" || tokens[from - 1] === "=" || tokens.slice(0, from).includes("<")) return false;
    const after = tokens.slice(close + 1).filter((token) => !isSpace(token))[0];
    const inside = tokens.slice(from + 1, close);
    if (tokens[from - 1] === "(" && tokens[from] === "{" && tokens[close + 1] === ")") return true;
    // `() => { save(); }` and `function save() { … }`
    if (tokens[from] === "{" && isSpace(tokens[from - 1]) && /^(=>|\))$/.test(tokens[from - 2])) return true;
    return after !== "=" && (itemsOf(inside).length > 1 || (tokens[from] === "{" && inside.includes(":")));
  };
  const opens = (group) => fits(indent + text(0, group.open + 1));
  const data = reach.findLast((group) => isData(group) && opens(group));

  // The call to open: the last one that holds more than a short word.
  const last = tokens.findLastIndex((token) => !isSpace(token));
  const isHeader = left === last && tokens[left] === "{";
  const holds = (group) => tokens.slice(group.open + 1, group.close);
  const worthOpening = (group) => {
    const inside = holds(group).join("").trim();
    return tokens[group.open] === "(" && inside && (isHeader || itemsOf(holds(group)).length > 1 || inside.length > SHORT);
  };
  const running = unclosed.find((at) => tokens[at] === "(" && text(at + 1).trim().length > 1);
  const call = running ? { open: running } : groups.findLast((group) => worthOpening(group));

  const ask = outer((token, i) => token === "?" && isSpace(tokens[i - 1]))[0];
  const isArrow = (token) => token === "=>";
  const arrow = outer(isArrow)[0];
  const calls = outer((token, i) => (token === "." || token === "?.") && /^[\w$]/.test(tokens[i + 1] ?? "") && tokens[i + 2] === "(");
  const links = calls.filter((i) => tokens[i - 1] === ")" || i === calls[0]);

  // name = value, key: value
  const equals = outer((token, i) => token === "=" && isSpace(tokens[i - 1]) && isSpace(tokens[i + 1]))[0];
  const sign =
    equals && NAME.test(text(0, equals)) && !(arrow < equals) ? equals
    : KEY.test(body) ? outer((token) => token === ":")[0]
    : 0;
  if (sign) {
    const name = indent + text(0, sign + 1);
    const pair = groups.findLast((group) => group.close < sign);
    if (!fits(name) && pair) return open(pair);
    const value = within + text(sign + 1).trim();
    // A name too long for the screen starts below its `const`.
    const [, word, rest] = !strict && name.trim().length > cols ? name.match(/^\s*(\w+) (.*)$/) || [] : [];
    const below = () => [...(word ? [indent + word, moveLeft(within + rest, cols)] : [strict ? name : moveLeft(name, cols)]), ...shape(value, true)];
    const params = groups.findLast((group) => group.open > sign && group.close < arrow);
    // What can open right beside the name, instead of moving below it.
    const beside =
      data?.open > sign ||
      (arrow > sign ? !isHeader || (params && params.close > params.open + 1)
      : reach.some((group) => group.open > sign && isData(group)) || (left < Infinity && fits(value)) ? false
      : ask ? fits(indent + text(0, ask).trimEnd())
      : links.length > 2 || (PATH.test(value.trim()) ? !fits(value) : call?.open > sign && opens(call) && !outer((token, i) => i > sign && OPERATORS.has(token)).length));
    if (!beside) return below();
  }

  // (a, b) => value
  if (arrow && !data) {
    const head = indent + text(0, arrow + 1);
    const value = text(arrow + 1).trim();
    const params = groups.findLast((group) => group.close < arrow && tokens[group.open] === "(" && group.close - group.open > 1);
    if (value && fits(head) && !(left === last && left < arrow + 3)) {
      const below = shape(within + value, true);
      if (below.length === 1 || !(call?.open > arrow && opens(call))) return [head, ...below];
    } else if (params && opens(params)) return open(params);
  }

  // promise.then().then()
  if (links.length > 2 || (links.length === 2 && !data)) {
    const next = links[0] ? within : indent;
    return [
      ...(links[0] ? shape(indent + text(0, links[0])) : []),
      ...links.flatMap((link, i) => shape(next + text(link, links[i + 1]))),
    ];
  }

  // condition ? yes : no
  const otherwise = outer((token, i) => i > ask && token === ":" && isSpace(tokens[i - 1]))[0];
  if (ask && otherwise) {
    return [
      ...shape(indent + text(0, ask).trimEnd()),
      ...shape(within + text(ask, otherwise).trimEnd()),
      ...shape(within + text(otherwise)),
    ];
  }

  // a && b
  const either = outer((token, i) => (token === "||" || token === "??") && i < last);
  const joints = either.length ? either : outer((token, i) => token === "&&" && i < last);
  if (joints.length && !data) {
    return [0, ...joints.map((i) => i + 1)].flatMap((from, i) =>
      shape((i && !aligned ? within : indent) + text(from, joints[i] === undefined ? undefined : joints[i] + 1).trim()),
    );
  }

  if (data) return open(data);
  if (call && opens(call)) return hug(call) ?? open(call);
  const rows = wrap(tokens, indent, aligned || body.startsWith(".") ? indent : within + (isHeader ? STEP : ""), cols, width, strict);
  // A bracket that has to break after all opens like any other.
  const small = groups.findLast((group) => tokens[group.open] === "(" && group.close > group.open + 1 && opens(group));
  return small && rows.slice(0, -1).some((row) => /[([{]$/.test(row)) ? open(small) : rows;

  // The last argument opens in place when the ones before it fit beside it:
  //   fetch('/api', {          .then((response) =>
  //     signal: …                response.json()
  //   });                      );
  function hug(group) {
    if (group.close === undefined) return null;
    const inside = holds(group);
    const items = itemsOf(inside);
    const final = read(items.at(-1), blanks);
    const start = group.close - final.length - inside.slice().reverse().findIndex((token) => !isSpace(token));
    const own = groupsIn(final).groups;
    const others = tokens.slice(group.open + 1, start);
    if (others.some((token) => isArrow(token) || isBracket(token, "{["))) return null;
    if (isBracket(final[0], "{[") && own[0]?.close === final.length - 1 && itemsOf(final.slice(1, -1)).length) {
      const at = { open: start, close: start + final.length - 1 };
      return opens(at) ? open(at) : null;
    }
    const to = final.findIndex((token, i) => isArrow(token) && !own.some(({ open: from, close }) => i > from && i < close));
    const value = final.slice(to + 1).join("").trim();
    const head = indent + text(0, start + to + 1);
    if (to > 0 && value && !/^\(?\{/.test(value) && fits(head)) return [head, ...shape(within + value, true), ...shape(indent + text(group.close))];
    return null;
  }
}

// The fewest rows, broken in the least surprising places.
function wrap(tokens, indent, hang, cols, width, strict) {
  const breaks = [{ at: 0, cost: 0 }];
  let depth = 0;
  tokens.forEach((token, i) => {
    const next = tokens[i + 1];
    if (isBracket(token, OPEN)) depth += 1;
    if (isBracket(token, CLOSE)) depth -= 1;
    if (next === undefined) return;
    const add = (cost) => breaks.push({ at: i + 1, cost: cost + 3 * Math.max(0, depth) });
    if (isSpace(token)) {
      const before = tokens[i - 1];
      // `=>`, an operator and an opening `{` stay on the line they belong to,
      // and so does what `return` gives back.
      if (next === "=>" || LEADING.has(before) || /^(\(?\{|\(|\[)$/.test(tokens.slice(i + 1).join(""))) return;
      if (before === ";") add(0);
      else if (before === ",") add(1);
      else if (OPERATORS.has(next)) i + 2 < tokens.length && add(12);
      else if (OPERATORS.has(before) || next === "?" || next === ":" || before === ")") add(2);
      else if (before === "=" || before === "=>") add(3);
      else if (/^\w/.test(next) && tokens[i + 2] === "=") add(2);
      else if (before !== "?" && before !== ":") add(14);
      else if (isSpace(tokens[i - 2])) return;
      else add(3);
    } else if (/^[;,)]$/.test(next)) return;
    else if (token === ">" && !isSpace(next)) add(3);
    else if (next === "</") add(3);
    else if (next === "?." || (next === "." && token === ")")) add(3);
    else if (next === "." && /^[a-z_$]/i.test(token)) add(26);
    // `prop={value}` stays in one piece, and so does the path `/students/{id}`.
    else if (isBracket(token, OPEN) && tokens[i - 1] === "/") return;
    else if (isBracket(token, OPEN) && !isSpace(next)) add(tokens[i - 1] === "=" ? 20 : 6);
  });
  breaks.push({ at: tokens.length, cost: 0 });

  // `.name` always sits under what it belongs to.
  const row = (from, to) =>
    (from === 0 ? indent : /^\??\.$/.test(tokens[from]) && tokens[0] !== "." ? indent + STEP : hang) + tokens.slice(from, to).join("").trim();
  const best = [{ cost: 0 }];
  for (let end = 1; end < breaks.length; end += 1) {
    best[end] = { cost: Infinity };
    for (let start = 0; start < end; start += 1) {
      const over = width(row(breaks[start].at, breaks[end].at)) - cols;
      const cost = best[start].cost + breaks[end].cost + 10 + (over > 0 ? 100 + 20 * over : 0);
      if (cost <= best[end].cost) best[end] = { cost, start };
    }
  }
  const rows = [];
  for (let end = breaks.length - 1; end > 0; end = best[end].start) rows.unshift(row(breaks[best[end].start].at, breaks[end].at));
  if (strict) return rows;
  // A row that is still too wide moves left. A string wider than the screen
  // breaks between its words, and what comes after it follows on.
  const fitted = [];
  let broke = false;
  for (const line of rows) {
    const isLong = width(line.trim()) > cols;
    if (broke && `${fitted.at(-1)} ${line.trim()}`.length <= cols) fitted[fitted.length - 1] += ` ${line.trim()}`;
    else if (isLong) fitted.push(...sentence(line, indent + STEP, cols));
    else fitted.push(moveLeft(line, cols, width));
    broke = isLong;
  }
  return fitted;
}

// A row that is too wide gives up some of its indent.
const moveLeft = (row, cols, width = (text) => text.length) =>
  row.replace(/^\s+/, (space) => space.slice(Math.min(space.length, Math.max(0, width(row) - cols))));

function sentence(line, hang, cols) {
  const lead = indentOf(line);
  const rows = [];
  for (const word of line.trim().split(" ")) {
    if (rows.length && `${rows.at(-1)} ${word}`.length <= cols) rows[rows.length - 1] += ` ${word}`;
    else rows.push((rows.length ? hang : lead) + word);
  }
  // One long word, like a URL, has nowhere to break.
  return rows.map((row) => moveLeft(row, cols));
}

// Lays out a whole program. When a line opens and its bracket moves, what the
// bracket holds moves along, and the line that closes it closes every bracket
// on its own row:
//
//   app.get('/api', async (req, res) => {        app.get(
//     res.json(all);                               '/api',
//   });                                            async (req, res) => {
//                                                    res.json(all);
//                                                  }
//                                                );
//
// Returns null when the brackets don't pair up.
function program(lines, context) {
  const frames = [];
  const shaped = [];
  for (const [index, line] of lines.entries()) {
    const body = line.trim();
    const own = indentOf(line).length;
    if (index < shaped.length) continue;
    if (!body) {
      shaped.push([line]);
      continue;
    }
    // A comment that goes on in the next lines wraps as one text.
    if (body.startsWith("//")) {
      let end = index + 1;
      while (/^\s*\/\/ [a-záéíóúñ]/.test(lines[end] ?? "")) end += 1;
      const space = " ".repeat(own + (frames.at(-1)?.shift ?? 0));
      const parts = lines.slice(index, end).map((part) => part.trim().slice(2).trim());
      const rows = sentence(`${space}// ${parts.join(" ")}`, `${space}// `, context.cols);
      const isWide = parts.some((part) => `${space}// ${part}`.length > context.cols);
      const spare = rows.length - parts.length;
      if (isWide && spare >= 0) shaped.push(rows.slice(0, spare + 1), ...rows.slice(spare + 1).map((row) => [row]));
      else shaped.push(...parts.map((part) => (isWide ? sentence(`${space}// ${part}`, `${space}// `, context.cols) : [`${space}// ${part}`])));
      continue;
    }
    const tokens = read(body, context.blanks);
    const pieces = [];
    let indent = own + (frames.at(-1)?.shift ?? 0);
    let from = 0;
    let depth = 0;
    for (const [i, token] of tokens.entries()) {
      if (isBracket(token, OPEN)) depth += 1;
      if (!isBracket(token, CLOSE)) continue;
      if (depth) {
        depth -= 1;
        continue;
      }
      const frame = frames.pop();
      if (!frame || PAIRS[frame.token] !== token) return null;
      if (!frame.opened) continue;
      itemsOf(tokens.slice(from, i)).forEach((item, n) => pieces.push([n ? frame.row + STEP.length : indent, item]));
      from = i;
      indent = frame.row;
    }
    pieces.push([indent, tokens.slice(from).join("")]);
    const moved = pieces.length > 1 || indent !== own;
    const rows = moved ? pieces.flatMap(([space, text]) => lay(" ".repeat(Math.max(0, space)) + text, context)) : lay(line, context);
    shaped.push(rows);

    const left = [];
    rows.forEach((row, n) => {
      const parts = read(row.trim(), context.blanks);
      parts.forEach((token, i) => {
        if (isBracket(token, OPEN)) {
          const at = indentOf(row).length;
          left.push({ token, row: at, shift: at - own, opened: i === parts.length - 1 && n < rows.length - 1 });
        } else if (isBracket(token, CLOSE)) left.pop();
      });
    });
    frames.push(...left);
  }
  return shaped;
}

// Every line of a program with the rows it takes, so line numbers still count
// lines of code: [["const panes = [", "  'left',", …], ["count(panes);"]].
export const shapeCode = (code, cols, { blanks = false, strict = false } = {}) => {
  const lines = String(code ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n");
  if (!(cols > 0)) return lines.map((line) => [line]);
  const context = { cols, blanks, strict };
  // The spaces inside a text that spans lines are part of the text.
  const spans = lines.some((line) => (line.match(/`/g) || []).length % 2);
  if (spans && strict) return lines.map((line) => [line]);
  return (spans ? null : program(lines, context)) ?? lines.map((line) => lay(line, context));
};

export const shapeLine = (line, cols, options) => shapeCode(line, cols, options)[0];

// The width code asks for.
export const codeWidth = (codes) =>
  [codes].flat().reduce(
    (most, code) => Math.max(most, ...String(code ?? "").split("\n").map((line) => line.trimEnd().length)),
    0,
  );
