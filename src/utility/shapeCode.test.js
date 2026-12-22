import test from "node:test";
import assert from "node:assert/strict";
import { codeWidth, shapeCode, shapeLine } from "./shapeCode.js";

const flat = (text) => text.replace(/\s+/g, "");

test("leaves a line that fits as it was written", () => {
  assert.deepEqual(shapeLine("  const panes = 3;", 40), ["  const panes = 3;"]);
  assert.deepEqual(shapeLine("const panes = ['left', 'center', 'right'];", 0), ["const panes = ['left', 'center', 'right'];"]);
});

test("gives each item of a list or an object its own line", () => {
  assert.deepEqual(shapeLine("const panes = ['left', 'center', 'right'];", 34), [
    "const panes = [",
    "  'left',",
    "  'center',",
    "  'right'",
    "];",
  ]);
  assert.deepEqual(shapeLine("  res.status(404).json({ error: 'Not found' });", 34), [
    "  res.status(404).json({",
    "    error: 'Not found'",
    "  });",
  ]);
});

test("starts a list below its name when there is no room beside it", () => {
  assert.deepEqual(shapeLine("  const [tasks, setTasks] = useState([{ id: 1, title: 'Water', done: false }]);", 34), [
    "  const [tasks, setTasks] =",
    "    useState([{",
    "      id: 1,",
    "      title: 'Water',",
    "      done: false",
    "    }]);",
  ]);
});

test("opens a call around its arguments", () => {
  assert.deepEqual(shapeLine("    await signInWithPopup(auth, provider);", 34), [
    "    await signInWithPopup(",
    "      auth,",
    "      provider",
    "    );",
  ]);
  assert.deepEqual(shapeLine("  const student = await db.find(req.params.id);", 34), [
    "  const student = await db.find(",
    "    req.params.id",
    "  );",
  ]);
  // A callback or an object at the end opens in place.
  assert.deepEqual(shapeLine("    .then((response) => response.json())", 34), [
    "    .then((response) =>",
    "      response.json()",
    "    )",
  ]);
  assert.deepEqual(shapeLine("  fetch('/api/schedule', { signal: controller.signal })", 34), [
    "  fetch('/api/schedule', {",
    "    signal: controller.signal",
    "  })",
  ]);
});

test("opens the first line of a function, a loop or a condition", () => {
  assert.deepEqual(shapeLine("function updateTrim(trim, fieldName, value) {", 34), [
    "function updateTrim(",
    "  trim,",
    "  fieldName,",
    "  value",
    ") {",
  ]);
  assert.deepEqual(shapeLine("for (let i = 0; i < rooms.length; i++) {", 34), [
    "for (",
    "  let i = 0;",
    "  i < rooms.length;",
    "  i++",
    ") {",
  ]);
  assert.deepEqual(shapeLine("  if (!res.ok) throw new Error('Error');", 34), ["  if (!res.ok)", "    throw new Error('Error');"]);
  assert.deepEqual(shapeLine("      onClick={() => setTab('night')}", 34), ["      onClick={() =>", "        setTab('night')", "      }"]);
});

test("moves the body along when the line around it opens", () => {
  const code = ["app.get('/api/students', async (req, res) => {", "  if (!req.user) return;", "  res.json(students);", "}, last);", "app.listen(8080);"].join("\n");
  assert.deepEqual(shapeCode(code, 34), [
    ["app.get(", "  '/api/students',", "  async (req, res) => {"],
    ["    if (!req.user) return;"],
    ["    res.json(students);"],
    ["  },", "  last", ");"],
    ["app.listen(8080);"],
  ]);
  const timer = ["  const timer = setInterval(() => {", "    blink();", "  }, 1000);"].join("\n");
  assert.deepEqual(shapeCode(timer, 30).flat(), ["  const timer =", "    setInterval(() => {", "      blink();", "    }, 1000);"]);
});

test("a comment over several lines wraps as one text", () => {
  const code = "  // Start with a total, visit each height,\n  // and return the result.";
  assert.deepEqual(shapeCode(code, 34), [["  // Start with a total, visit", "  // each height, and return the"], ["  // result."]]);
});

test("gives each call of a chain its own line", () => {
  assert.deepEqual(shapeLine("const open = flowers.filter(isOpen).map(toName).join(', ');", 34), [
    "const open = flowers",
    "  .filter(isOpen)",
    "  .map(toName)",
    "  .join(', ');",
  ]);
});

test("opens a tag around its child and lists its attributes", () => {
  assert.deepEqual(shapeLine("    return <p>No students enrolled yet.</p>;", 34), [
    "    return <p>",
    "      No students enrolled yet.",
    "    </p>;",
  ]);
  assert.deepEqual(shapeLine("  return <Blade color={color} tilt={tilt} />;", 34), [
    "  return <Blade",
    "    color={color}",
    "    tilt={tilt}",
    "  />;",
  ]);
});

test("keeps together what reads or runs as one thing", () => {
  // A line break after `return` would return nothing.
  for (const row of shapeLine("  return 'Column height: ' + (height + capital) + ' cm';", 26)) assert.doesNotMatch(row, /\breturn$/);
  for (const row of shapeLine("const canEdit = (teacher, gradebook) => teacher.uid === gradebook.ownerId;", 34)) {
    assert.doesNotMatch(row, /^\s*(=>|;)/);
  }
  assert.equal(shapeLine("const [flowers, setFlowers] = useState([]);", 34)[0], "const [flowers, setFlowers] =");
  assert.deepEqual(shapeLine("  sections.reduce((total, n) => total + n, 0);", 34), [
    "  sections.reduce(",
    "    (total, n) => total + n,",
    "    0",
    "  );",
  ]);
});

test("wraps comments, commands and long words in their own way", () => {
  assert.deepEqual(shapeLine("console.log(nextHeight); // NaN, not 4", 30), ["// NaN, not 4", "console.log(nextHeight);"]);
  assert.deepEqual(shapeLine("git checkout -b notice-board", 20), ["git checkout -b", "  notice-board"]);
  assert.deepEqual(shapeLine("      'https://school.example.com'", 30), ["  'https://school.example.com'"]);
});

test("a blank takes the room of its input, not of its answer", () => {
  const line = "const names = flowers.{{filter}}((f) => f.open);";
  assert.deepEqual(shapeLine(line, 46, { blanks: true }), [line]);
  assert.ok(shapeLine(line, 30, { blanks: true }).join("").includes("{{filter}}"));
});

test("keeps one entry per line of code, so line numbers still count", () => {
  const code = "const panes = ['left', 'center', 'right'];\n\ncount(panes);";
  const shaped = shapeCode(code, 34);
  assert.equal(shaped.length, 3);
  assert.deepEqual(shaped[1], [""]);
  assert.equal(flat(shaped.flat().join("")), flat(code));
});

test("measures the longest line", () => {
  assert.equal(codeWidth("ab\nabcd  \nabc"), 4);
  assert.equal(codeWidth(["ab", "abcdef\na"]), 6);
  assert.equal(codeWidth(undefined), 0);
});

test("code to edit is laid out without changing what it does", () => {
  const strict = (line, cols) => shapeLine(line, cols, { strict: true });
  const text = "  return 'This title is longer than the screen';";
  assert.deepEqual(strict(text, 26), [text]);
  assert.deepEqual(strict("const isCode = /^[a-z]+(?:-[a-z]+)*$/.test(name);", 26), ["const isCode = /^[a-z]+(?:-[a-z]+)*$/.test(name);"]);
  // The space beside an expression is part of the page.
  assert.deepEqual(strict("  <p>Hello, {name} and {friend}</p>", 26), ["  <p>Hello, {name} and {friend}</p>"]);
  assert.deepEqual(strict("  return <div>{data?.teacher}</div>;", 31), ["  return <div>", "    {data?.teacher}", "  </div>;"]);
  assert.deepEqual(strict("  let [tilt, setTilt] = useState(0);", 31), ["  let [tilt, setTilt] =", "    useState(0);"]);
  assert.deepEqual(strict("      Height: {current}", 20), ["      Height: {current}"]);
  for (const row of strict("  return firstHeight + secondHeight + capitalHeight;", 20)) assert.doesNotMatch(row, /\breturn$/);
});

test("a text that spans lines keeps the spaces inside it", () => {
  const code = "const note = `Dear families,\n    the workshop opens on Monday at nine`;";
  assert.deepEqual(shapeCode(code, 20, { strict: true }).flat(), code.split("\n"));
});
