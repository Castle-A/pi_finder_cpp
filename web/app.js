import { FIRST_YEAR, LAST_YEAR, OLDEST_YEAR, longForm, longSlot, parseDate, readEntry, shortForm, shortSlot, withDots } from "./dates.js";
import { citiesFor } from "./cities.js";
import { birthdayCard, inviteCard, pairCard } from "./cards.js";
import { listDays, written } from "./days.js";
import { Dial } from "./dial.js";
import { startDuo } from "./duo.js";
import { EXTRAS } from "./extras.js";
import { writeHistory } from "./history.js";
import "./install.js";
import { listen, silence } from "./listen.js";
import { isDuo } from "./link.js";
import { lottie } from "./motion.js";
import { showSearch, startCalendar, startRace } from "./program.js";
import { openShare, picture } from "./share.js";
import { writeSteps } from "./steps.js";
import { STORY } from "./story.js";
import { TEXTS } from "./texts.js";
import { working } from "./working.js";

const $ = (selector) => document.querySelector(selector);
const dial = new Dial($("#dial"));
let lang = document.documentElement.dataset.page ?? "en"; // written by tools/pages.mjs
let calendar, writeRace, writeWork;
/** Last message of each output, so that a change of language can write it again. */
const said = { date: () => [TEXTS[lang].start], other: () => [] };

const say = (key, values = {}) => (TEXTS[lang][key] ?? STORY[lang][key] ?? EXTRAS[lang][key]).replace(/\{(\w+)\}/g, (_, name) => values[name]);
const number = (n, options) => new Intl.NumberFormat(lang, options).format(n);
const distance = (centimetres) =>
  centimetres < 100_000
    ? number(Math.max(1, Math.round(centimetres / 100)), { style: "unit", unit: "meter", unitDisplay: "long" })
    : number(centimetres / 100_000, { style: "unit", unit: "kilometer", unitDisplay: "long", maximumFractionDigits: centimetres < 1_000_000 ? 1 : 0 });

const point = () => (lang === "en" ? "." : ",");
/** Two cities as far apart as this many digits, as a sentence. Empty if none fit. */
const near = (digits) => {
  const cities = citiesFor(digits);
  return cities ? say("near", { from: cities[0][lang], to: cities[1][lang] }) : "";
};
const words = { say, number, distance, near, language: () => lang };

function show(output, lines) {
  if (lines) said[output] = lines;
  const box = $(`#${output}-result`);
  box.replaceChildren(...said[output]().filter(Boolean).map((line) => Object.assign(document.createElement("p"), { textContent: line })));
}

function write() {
  const t = { ...TEXTS[lang], ...STORY[lang], ...EXTRAS[lang] };
  document.documentElement.lang = lang;
  // every language has its own address, so that a copied link shows its preview in that language
  history.replaceState(null, "", `${lang}/${isDuo(location.hash) ? `duo/${location.hash}` : ""}`);
  document.title = t.title;
  dial.setPoint(point());
  $('meta[name="description"]').content = t.description;
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t[node.dataset.t];
  $("#date").placeholder = t.datePlaceholder;
  writeHistory($("#stations"), t, number);
  writeSteps(t, number);
  $("#formula").setAttribute("aria-label", t.formulaLabel);
  $("#ode").replaceChildren(...t.ode.map((text) => Object.assign(document.createElement("p"), { textContent: text })));
  for (const cell of document.querySelectorAll("[data-n]")) cell.textContent = number(Number(cell.dataset.n));
  for (const cell of document.querySelectorAll("[data-p]")) cell.textContent = number(Number(cell.dataset.p), { style: "percent", maximumFractionDigits: cell.dataset.p > 0.999 ? 3 : 1 });
  for (const button of document.querySelectorAll("[data-lang]")) button.setAttribute("aria-pressed", button.dataset.lang === lang);
  $("#calendar").setAttribute("aria-label", t.mapLabel);
  for (const id of ["first", "second", "duo-date"]) $(`#${id}`).placeholder = t.datePlaceholder;
  calendar?.write();
  writeRace?.();
  writeWork?.();
  show("date");
  show("other");
}

for (const button of document.querySelectorAll("[data-lang]"))
  button.addEventListener("click", () => {
    lang = button.dataset.lang;
    write();
  });

// Dates: both tables are loaded whole, so that no request ever tells which date was searched
let tables;
const load = () =>
  (tables ??= Promise.all(
    ["data/lang.bin", "data/kurz.bin"].map(async (url) => {
      const answer = await fetch(url);
      if (!answer.ok) throw new Error(url);
      return answer.arrayBuffer();
    }),
  ).catch((error) => {
    tables = undefined;
    throw error;
  }));

let older;
/** The table of the days before FIRST_YEAR, only for those who ask for one. */
const loadOlder = () =>
  (older ??= fetch("data/alt.bin")
    .then((answer) => (answer.ok ? answer.arrayBuffer() : Promise.reject(new Error("alt.bin"))))
    .catch((error) => {
      older = undefined;
      throw error;
    }));

const date = $("#date");
date.addEventListener("focus", () => load().catch(() => {}), { once: true });
date.addEventListener("input", (event) => {
  if (!event.inputType?.startsWith("delete")) date.value = withDots(date.value);
});

for (const button of document.querySelectorAll("[data-date]"))
  button.addEventListener("click", () => {
    date.value = button.dataset.date;
    $("#date-form").requestSubmit();
  });

let latest = 0;
let cake;
let card;
let found; // the date that was searched last
let heard = ""; // the date as it sounds, empty if π does not contain it
$("#date-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const turn = ++latest;
  const born = parseDate(date.value);
  const wrong = !born ? "wrongDate" : born.year < OLDEST_YEAR || born.year > LAST_YEAR ? "wrongAge" : null;
  date.setAttribute("aria-invalid", Boolean(wrong));
  silence();
  $("#date-more").hidden = true;
  if (wrong) return show("date", () => [say(wrong)]);
  date.blur();
  show("date", () => [say("turning")]);
  try {
    const [long, short] = await load();
    const old = born.year < FIRST_YEAR;
    const hit = old ? readEntry(await loadOlder(), longSlot(born, OLDEST_YEAR)) : readEntry(long, longSlot(born));
    const quick = readEntry(short, shortSlot(born));
    const digits = hit ? longForm(born) : shortForm(born);
    await dial.turnTo({ digits, ...(hit ?? quick) });
    if (turn !== latest) return;
    card = () => birthdayCard(long, born, hit, { ...words, point: point() });
    heard = hit ? digits : "";
    found = born;
    $("#duo-open").hidden = !hit || old; // the comparison knows the days since FIRST_YEAR
    $("#listen-help").dataset.t = hit ? "listenHelp" : "listenMissing";
    $("#listen-help").textContent = say($("#listen-help").dataset.t);
    $("#date-more").hidden = false;
    cake?.();
    $("#cake").replaceChildren();
    $("#cake").hidden = !hit;
    cake = hit && lottie($("#cake"), "cake", { loop: false });
    show("date", () => [
      hit ? say("found", { position: number(hit.position) }) : say("missing", { digits: longForm(born) }),
      ...(hit ? [[say("distance", { distance: distance(hit.position) }), near(hit.position)].join(" ").trim()] : [say(old ? "rareOld" : "rare"), say("why")]),
      say(hit && quick.position > hit.position ? "shortLater" : "short", { digits: shortForm(born), position: number(quick.position) }),
    ]);
    // on a phone the buttons would stay below the edge of the screen
    const { bottom } = $("#date-more").getBoundingClientRect();
    if (bottom > innerHeight) scrollBy({ top: bottom - innerHeight + 16, behavior: "smooth" });
  } catch {
    if (turn === latest) show("date", () => [say("offline")]);
  }
});

$("#share-open").addEventListener("click", () => openShare(card(), words));
let playing = false;
$("#listen").addEventListener("click", async () => {
  if (playing) return silence();
  playing = true;
  $("#listen").textContent = say("listenStop");
  try {
    await listen(dial, heard);
  } finally {
    playing = false;
    $("#listen").textContent = say("listen");
  }
});

// Any other number: computed and searched here, by the C++ code compiled to WebAssembly
let worker;
const work = working(words);
$("#other-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const digits = $("#other").value.replace(/\s/g, "");
  const right = /^\d{1,12}$/.test(digits);
  $("#other").setAttribute("aria-invalid", !right);
  if (!right) return show("other", () => [say("wrongDigits")]);
  worker ??= new Worker("worker.js");
  worker.onmessage = ({ data }) => {
    if ("stage" in data) return work.reach(data.stage);
    work.hide();
    if (data.position) showSearch(data.digits, data.before, data.after);
    show("other", () => [
      data.failed
        ? say("failed")
        : say(data.position ? "otherFound" : "otherMissing", { digits: data.digits, position: number(data.position ?? 0), seconds: number(data.seconds, { maximumFractionDigits: 1 }) }),
    ]);
  };
  worker.onerror = () => {
    work.hide();
    show("other", () => [say("failed")]);
  };
  show("other", () => []);
  work.show();
  worker.postMessage(digits);
});

write();
writeRace = startRace(words);
writeWork = work.write;
const table = () => load().then(([long]) => long);
const sharePair = async (days) => openShare(pairCard(await table(), days, words), words);
/** The picture that goes with a link: the own day in an invitation, both days in the answer. */
const enclose = async (people) => {
  const long = await table();
  if (people.length === 2) return picture(pairCard(long, people, words), "map");
  const born = parseDate(written(people[0]));
  return picture(inviteCard(birthdayCard(long, born, readEntry(long, longSlot(born)), { ...words, point: point() }), words), "wheel");
};
const duo = startDuo({ ...words, list: async () => listDays(await table()), share: sharePair, enclose });
$("#duo-open").addEventListener("click", async () => duo(listDays(await table())[longSlot(found)]));
calendar = startCalendar(table, { ...words, share: sharePair, duo });
