import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import {
  formatPassDate,
  GUEST_PASS_COPY,
  guestPassCopy,
  inviteErrorKey,
  passLanguage,
} from "./guestPassCopy.js";
import { emptyPassStatus } from "../../utils/invitePassModel.js";

const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) || [])].sort();

test("both languages have every string with the same placeholders", () => {
  const { en, es } = GUEST_PASS_COPY;
  assert.deepEqual(Object.keys(es), Object.keys(en));
  for (const [key, english] of Object.entries(en)) {
    assert.ok(es[key].trim(), key);
    assert.deepEqual(placeholders(es[key]), placeholders(english), key);
  }
});

test("every string the cards ask for exists", () => {
  const folder = new URL("./", import.meta.url);
  const source = readdirSync(folder)
    .filter((name) => /^(?!.*\.test\.)(?!guestPassCopy).*\.jsx?$/.test(name))
    .map((name) => readFileSync(new URL(name, folder), "utf8"))
    .join("\n");
  const calls = source
    .match(/\bt\([^)]*/g)
    .join("\n")
    .replace(/=== "\w+"/g, "");
  const keys = new Set([
    ...[...calls.matchAll(/"([a-zA-Z]+)"/g)].map((match) => match[1]),
    ...[...source.matchAll(/label: "(state\w+)"/g)].map((match) => match[1]),
    ...[...source.matchAll(/"(\w+Copied)"/g)].map((match) => match[1]),
    ...[...source.matchAll(/(?:starter|activated|subscriber): "(\w+)"/g)].map((match) => match[1]),
    ...[...source.matchAll(/key: "(\w+)"/g)].flatMap(([, key]) => [
      `${key}Title`,
      `${key}Body`,
    ]),
  ]);
  assert.ok(keys.size > 20);
  assert.deepEqual([...keys].filter((key) => !GUEST_PASS_COPY.en[key]), []);
});

test("no placeholder reaches the learner", () => {
  for (const lang of ["en", "es"]) {
    const t = guestPassCopy(lang, emptyPassStatus());
    for (const key of Object.keys(GUEST_PASS_COPY.en)) {
      const text = t(key, { days: 5, count: 2, max: 3, date: "1" });
      assert.doesNotMatch(text, /[{}]|undefined|NaN/, `${lang}.${key}`);
    }
  }
});

test("every reward is 15 days until the server says otherwise", () => {
  const t = guestPassCopy("en", emptyPassStatus());
  assert.equal(t("starterTitle"), "15 days of full access unlocked!");
  assert.equal(t("welcomeTitle"), "15 days of full access unlocked!");
  assert.equal(t("friendBonusTitle"), "+15 days for the person who invited you");
  const longer = guestPassCopy("en", { ...emptyPassStatus(), starterDays: 20 });
  assert.match(longer("starterTitle"), /20 days/);
});

test("day counts and dates follow the course language", () => {
  const left = (lang, days) =>
    guestPassCopy(lang, emptyPassStatus())("daysLeft", { days });
  assert.equal(left("en", 1), "1 day left");
  assert.equal(left("py-en", 12), "12 days left");
  assert.equal(left("es", 1), "Tiempo restante: 1 día");
  assert.equal(passLanguage(undefined), "en");
  assert.match(formatPassDate("es", Date.UTC(2027, 0, 5, 12)), /5 de enero/);
});

test("an unknown error still explains itself", () => {
  assert.equal(inviteErrorKey("code_used"), "errorUsed");
  assert.equal(inviteErrorKey("something_new"), "errorNetwork");
});
