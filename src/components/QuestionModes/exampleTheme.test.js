import test from "node:test";
import assert from "node:assert/strict";
import { colorFor, scaleFontSize, themeExample } from "./exampleTheme.js";

const card = (inner) => `function Demo() {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #cbd5e1' }}>
      ${inner}
    </div>
  );
}`;

test("the example's own slate card gives way to the example frame", () => {
  const out = themeExample(card("<span>hi</span>"));
  assert.match(out, /fontFamily: 'inherit', padding: 0, background: 'transparent', borderRadius: 0, border: 'none'/);
});

test("a colored state maps by the property it sets", () => {
  const out = themeExample(
    card(
      "<button style={{ background: on ? '#10b981' : 'white', color: on ? '#15803d' : '#334155', borderColor: on ? '#10b981' : '#cbd5e1' }}>x</button>",
    ),
  );
  assert.match(out, /background: on \? 'var\(--ex-good\)' : 'var\(--ex-paper\)'/);
  assert.match(out, /color: on \? 'var\(--ex-good-ink\)' : 'var\(--ex-ink\)'/);
  assert.match(out, /borderColor: on \? 'var\(--ex-good\)' : 'var\(--ex-line\)'/);
});

test("light text on a dark code panel keeps its color", () => {
  const out = themeExample(card("<div style={{ background: '#0f172a', color: '#f8fafc' }}>{code}</div>"));
  assert.match(out, /background: 'var\(--ex-code\)', color: '#f8fafc'/);
});

test("dark text on a colored fill stays dark at night", () => {
  const out = themeExample(card("<span style={{ background: '#f59e0b', color: '#0f172a' }}>tag</span>"));
  assert.match(out, /color: 'var\(--ex-on-light\)'/);
  assert.equal(colorFor("#0f172a", "color"), "var(--ex-ink)");
});

test("colors kept as data use the fill of their hue", () => {
  const out = themeExample("const kinds = [{ color: '#3b82f6' }];\n" + card("<b style={{ background: kinds[0].color, color: 'white' }}>n</b>"));
  assert.match(out, /\{ color: 'var\(--ex-blue\)' \}/);
  assert.match(out, /color: 'white'/);
});

test("small type grows, large type stays, and code lines wrap", () => {
  assert.equal(scaleFontSize(11), 13);
  assert.equal(scaleFontSize(18), 18);
  const out = themeExample(card("<div style={{ fontSize: 11, fontFamily: 'monospace', overflowX: 'auto', whiteSpace: 'nowrap' }}>a</div>"));
  assert.match(out, /fontSize: 13, fontFamily: 'var\(--ex-mono\)', overflowX: 'auto', whiteSpace: 'pre-wrap'/);
});

test("text that only looks like a color is left alone", () => {
  const source = card("<span>Order #123 for room #abc</span>");
  assert.match(themeExample(source), /Order #123 for room #abc/);
});

test("an element that holds only code is drawn as code", () => {
  const mono = (inner) => themeExample(card(inner)).includes("var(--ex-mono)");
  assert.ok(mono("<button style={{ fontSize: 11 }} onClick={() => add('beam')}>.push('beam')</button>"));
  assert.ok(mono("<span style={{ fontSize: 11 }}>&lt;main&gt;</span>"));
  assert.ok(mono("<div style={{ fontSize: 11 }}>{short ? 'const { a } = room;' : 'const a = room.a;'}</div>"));
  assert.ok(!mono("<button style={{ fontSize: 11 }}>Show the {count} rooms</button>"));
  assert.ok(!mono("<button style={{ fontSize: 11 }}>{on ? 'Hide' : 'Show'}</button>"));
  assert.ok(!mono("<div style={{ padding: 4 }}><b>const</b></div>"));
});
