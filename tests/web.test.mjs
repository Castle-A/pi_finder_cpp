// Prüft die Tabellen der Webseite gegen Stellen, die das WebAssembly-Modul hier selbst berechnet.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { agreement, PI, STEPS } from "../web/series.js";
import { STORY } from "../web/story.js";
import { TEXTS } from "../web/texts.js";
import { CODE } from "../web/code.js";
import { beatsOf, SLOW, SPEED, waveOf } from "../web/wave.js";
import { listDays } from "../web/days.js";
import { readLink, writeLink } from "../web/link.js";
import { pairCard } from "../web/cards.js";
import { between, citiesFor } from "../web/cities.js";
import { excerpt } from "../web/passage.js";
import { EXTRAS } from "../web/extras.js";
import { reads, trace } from "../web/kmp.js";
import { longForm, longSlot, parseDate, readEntry, shortForm, shortSlot, withDots } from "../web/dates.js";

delete globalThis.fetch; // Emscripten 3.1.6 liest die Datei in Node sonst wie im Browser
const createPi = createRequire(import.meta.url)("../web/pi.js");
const table = (name) => new Uint8Array(readFileSync(new URL(`../web/data/${name}.bin`, import.meta.url))).buffer;
const DIGITS = 1_000_000;

function* days(first, last) {
  for (let time = Date.UTC(first, 0, 1); time < Date.UTC(last + 1, 0, 1); time += 86_400_000) {
    const date = new Date(time);
    yield { day: date.getUTCDate(), month: date.getUTCMonth() + 1, year: date.getUTCFullYear() };
  }
}

test("jede Position der Tabellen stimmt", async () => {
  const pi = await createPi();
  pi.ccall("pi_compute", null, ["number"], [DIGITS]);
  const decimals = pi.UTF8ToString(pi.ccall("pi_digits", "number", [], []));
  const find = (digits) => pi.ccall("pi_find", "number", ["string"], [digits]);
  assert.equal(find("999999"), 762);
  assert.equal(PI, decimals.slice(0, PI.length));

  for (const [name, first, last, form, slot] of [["lang", 1900, 2030, longForm, longSlot], ["alt", 1600, 1899, longForm, (date) => longSlot(date, 1600)], ["kurz", 2000, 2099, shortForm, shortSlot]]) {
    const buffer = table(name);
    let count = 0, checked = 0, missing = 0;
    for (const date of days(first, last)) {
      count++;
      const entry = readEntry(buffer, slot(date));
      if (!entry) missing++;
      if (!entry || entry.position > DIGITS - 20) continue;
      const start = entry.position - 1;
      assert.equal(decimals.indexOf(form(date)), start, form(date));
      assert.equal(entry.before, decimals.slice(Math.max(0, start - 9), start));
      assert.equal(entry.after, decimals.slice(start + form(date).length, start + form(date).length + 9));
      checked++;
    }
    assert.equal(buffer.byteLength, count * 12);
    assert.ok(checked > 300, `${name}: ${checked} geprüft`);
    assert.ok(missing <= 10, `${name}: ${missing} fehlen`);
  }
});

test("ein Ausschnitt von π enthält das Datum an der richtigen Stelle", () => {
  // zwei Stücke mit erfundenen Ziffern, gepackt wie in pi-digits
  const digit = (i) => (i < 0 ? 0 : (i * 7919 + Math.floor(i / 11) * 31) % 10);
  const piece = (n) => {
    const bytes = new Uint8Array(510_500);
    for (let i = 0; i < bytes.length / 5; i++) {
      let bits = 0n;
      for (let k = 0; k < 4; k++) bits = (bits << 10n) | BigInt([0, 1, 2].reduce((sum, j) => sum * 10 + digit(n * 1_200_000 - 24_000 + i * 12 + k * 3 + j), 0));
      for (let k = 0; k < 5; k++) bytes[i * 5 + k] = Number((bits >> BigInt(32 - 8 * k)) & 255n);
    }
    return bytes;
  };
  const pieces = [piece(0), piece(1)];
  for (const position of [1, 500, 24_000, 24_001, 24_002, 1_200_000, 1_200_001, 2_399_999]) {
    const { text, at } = excerpt(pieces[Math.floor((position - 1) / 1_200_000)], position);
    for (let i = Math.max(0, at - 24_000); i < at + 1_200; i++) {
      const wanted = position - 1 + i - at;
      if (Number(text[i]) !== (wanted < 0 ? 3 : digit(wanted))) assert.fail(`${position}: ${i}`);
    }
    assert.equal(text.length, at + 1_200);
  }
});

test("zwei Städte liegen etwa so weit auseinander wie die Ziffern lang sind", () => {
  for (const digits of [2_500_000, 8_000_000, 28_915_579, 100_000_000, 412_345_678, 999_999_999]) {
    const cities = citiesFor(digits);
    assert.ok(Math.abs(between(...cities) / (digits / 100_000) - 1) <= 0.05, `${digits}: ${cities.map((city) => city.de)}`);
    assert.equal(citiesFor(digits), cities);
    for (const city of cities) for (const lang of ["de", "en", "fr"]) assert.ok(city[lang]);
  }
  assert.equal(citiesFor(400), null);
});

test("Eingabe eines Datums", () => {
  assert.equal(longForm(parseDate("26.10.1995")), "26101995");
  assert.equal(longForm(parseDate("1/2/2000")), "01022000");
  assert.equal(shortForm(parseDate("26101995")), "261095");
  for (const wrong of ["29.02.1900", "31.04.2000", "26.13.1995", "00.01.2000", "26.10.95", "", "abc"]) assert.equal(parseDate(wrong), null, wrong);
  assert.equal(withDots("2610"), "26.10");
  assert.equal(withDots("26.101995"), "26.10.1995");
  assert.equal(withDots("1.2.2000"), "1.2.2000");
});

test("jeder Schritt der Reihe bringt rund 14 Stellen", () => {
  assert.deepEqual(STEPS.slice(0, 4).map((step) => agreement(step, PI)), [13, 27, 41, 55]);
});

test("alle Sprachen haben dieselben Texte", () => {
  const shape = (value) => (typeof value === "string" ? "" : Array.isArray(value) ? value.map(shape) : Object.entries(value).map(([key, inner]) => [key, shape(inner)]));
  for (const texts of [TEXTS, STORY, EXTRAS])
    for (const lang of ["en", "fr"]) assert.deepEqual(shape(texts[lang]), shape(texts.de), lang);
});

test("der gezeigte C++-Code steht so in den Quelldateien", () => {
  for (const { file, lines } of Object.values(CODE)) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    for (const line of lines) assert.ok(source.includes(line), `${file}: ${line}`);
  }
});

test("die Animation der Suche findet dieselbe Stelle und liest jede Ziffer einmal", () => {
  for (const digits of ["999983", "999999", "1", "26535"]) {
    const { steps, found } = trace(digits, PI);
    assert.equal(found, PI.indexOf(digits) + digits.length - 1);
    assert.equal(steps.filter((step) => step.kind !== "fall").length, found + 1);
  }
});

test("im Wettlauf gehen beide Suchen ehrlich vor", () => {
  // zufällige Ziffern: fast gleich viele Vergleiche. Lauter Neunen: Die einfache Suche vergleicht jedes Mal acht Ziffern.
  const [simple, kmp] = reads("999983", PI.slice(0, 640));
  assert.ok(simple.length >= 640 - 5 && simple.length < kmp.length * 1.1, `${simple.length} und ${kmp.length}`);
  const [slow, fast] = reads("99999998", `${"9".repeat(639)}8`);
  assert.equal(slow.length, (640 - 8 + 1) * 8);
  assert.ok(fast.length < 640 * 2);
  assert.ok(fast.every((place, i) => i === 0 || place >= fast[i - 1]), "KMP geht nie zurück");
});

test("ohne Verbindung fehlt keine Datei", () => {
  const web = new URL("../web/", import.meta.url);
  const listed = readFileSync(new URL("sw.js", web), "utf8").match(/const FILES = \[([^\]]*)\]/)[1].match(/"[^"]+"/g).map((name) => name.slice(1, -1));
  const optional = /^(anim|data\/alt|fonts\/LICENSE|icons\/(512|maskable)|build\.sh|og\/|(de|en|fr)\/|sw\.js|index\.html)/;
  const files = readdirSync(web, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/\/+/g, "/").split("/web/")[1]);
  assert.deepEqual(files.filter((name) => !optional.test(name) && !listed.includes(name)), []);
  assert.deepEqual(listed.filter((name) => name !== "./" && !existsSync(new URL(name, web))), []);
});

test("jeder Abschnitt der Rechnung hat in jeder Sprache einen Namen", () => {
  const source = readFileSync(new URL("../src/chudnovsky.hpp", import.meta.url), "utf8");
  const stages = source.match(/enum class Stage \{([^}]*)\}/)[1].split(",");
  for (const stage of stages) assert.ok(source.includes(`begin(Stage::${stage.trim()})`), stage);
  // danach kommt noch die Suche
  for (const { stages: names } of Object.values(TEXTS)) assert.equal(names.split("|").length, stages.length + 1);
});

test("jede Sprache hat ihre eigene Vorschau", () => {
  for (const lang of ["de", "en", "fr"])
    for (const [path, name, title] of [[`${lang}/`, lang, TEXTS[lang].title], [`${lang}/duo/`, `${lang}-duo`, EXTRAS[lang].inviteText]]) {
      const html = readFileSync(new URL(`../web/${path}index.html`, import.meta.url), "utf8");
      const meta = (key) => html.match(new RegExp(`og:${key}" content="([^"]*)"`))[1];
      assert.equal(meta("title"), title);
      assert.ok(html.includes(`<html lang="${lang}"`) && meta("url").endsWith(`/pi_finder_cpp/${path}`));
      assert.ok(existsSync(new URL(`../web/og/${name}.png`, import.meta.url)) && meta("image").endsWith(`/og/${name}.png`));
    }
});

test("der Klang besteht nur aus den Ziffern", () => {
  const noise = PI.slice(0, 900).repeat(200);
  const [one, other] = ["14031988", "26101995"].map((date) => waveOf(noise, date));
  assert.ok(one.every((sample) => Math.abs(sample) <= 1));
  // das Rauschen ist für alle gleich, danach hat jedes Datum seine eigene Welle
  assert.deepEqual(one.slice(0, SPEED), other.slice(0, SPEED));
  assert.notDeepEqual(one.slice(SPEED * 3, SPEED * 3 + 100), other.slice(SPEED * 3, SPEED * 3 + 100));
  // am Ende stößt jede Ziffer in ihre Richtung: 0 bis 4 zieht, 5 bis 9 drückt
  for (const { digit, loud, time } of beatsOf({ digits: "14031988" })) {
    const at = Math.round(time * SPEED);
    assert.ok(loud && (one[at + 20] - one[at + 9000]) * (digit - 4.5) > 0, `Ziffer ${digit} bei ${time} s`);
  }
  assert.ok(waveOf(noise, "").length < SLOW * SPEED, "ohne Treffer bleibt nur Rauschen");
});

test("ein Link für zwei übersteht den Weg hin und zurück", () => {
  const days = listDays(table("lang"));
  const [a, b] = [days[longSlot({ day: 26, month: 10, year: 1995 })], days[longSlot({ day: 20, month: 7, year: 1969 })]];
  assert.equal(writeLink([a]), "#duo=26101995");
  assert.deepEqual(readLink(writeLink([a, b]), days), [a, b]);
  // falsche Tage, fehlende Tage und fremde Zeichen öffnen nichts
  for (const wrong of ["#duo=31021995", "#duo=18091947", "#duo=26101995-", "#duo=<b>", "#other"]) assert.deepEqual(readLink(wrong, days), []);
});

test("der Vergleich sagt, welches Datum in π zuerst kommt", () => {
  const days = listDays(table("lang"));
  const [early, late] = [days[longSlot({ day: 26, month: 10, year: 1995 })], days[longSlot({ day: 20, month: 7, year: 1969 })]];
  const words = { say: (key, values = {}) => `${key} ${Object.values(values)}`, number: String, distance: String, language: () => "de" };
  // egal, wer zuerst eingegeben wurde
  for (const pair of [[early, late], [late, early]]) {
    const card = pairCard(table("lang"), pair, words);
    assert.deepEqual([card.who, card.order, card.marks], [[`pairOne 26.10.1995,${early.position}`, `pairTwo 20.07.1969,${late.position}`], `cardOrder ${early.position},${late.position}`, [early, late]]);
  }
});
