import { longForm } from "./dates.js";
import { listDays, written } from "./days.js";
import { crowdOf, roundedPosition } from "./secret.js";
import { PI } from "./series.js";
import { beatsOf, SPEED } from "./wave.js";

const find = (days, { day, month, year }) => {
  const time = Date.UTC(year, month - 1, day);
  return days.find(({ date }) => date.getTime() === time);
};

/** How long π plays until it reaches a position. */
function time(position) {
  const seconds = Math.floor(position / SPEED), minutes = Math.floor(seconds / 60);
  if (!position) return "0 s";
  if (seconds < 1) return `${Math.max(1, Math.round((position / SPEED) * 1000))} ms`;
  if (minutes < 1) return `${seconds} s`;
  return minutes < 60 ? `${minutes} min ${seconds % 60} s` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** The same picture without the date: only the rounded position, which many days share. Nothing in it leads back to the day. */
function secretCard(days, position, { say, number, distance }) {
  const value = roundedPosition(position), digits = String(value);
  return {
    designs: ["wheel", "map", "poster", "wave"],
    title: say("cardTitle"),
    place: say("cardRounded"),
    note: say("crowd", { count: number(crowdOf(days, position)) }),
    value,
    number,
    line: say("cardLine", { distance: distance(value) }),
    // the disc simply shows π, and the wave is made of the number that is written anyway
    before: PI.slice(160, 180),
    after: PI.slice(180, 200),
    rim: "",
    digits,
    sound: digits,
    beats: beatsOf({ digits }),
    waveText: say("cardWave"),
    time,
    days,
    marks: [],
  };
}

/** What the pictures say about one birthday. `hit` is its entry in the table, or null if it is missing. */
export function birthdayCard(buffer, date, hit, words) {
  const { say, number, distance, point } = words;
  const days = listDays(buffer);
  const marks = [find(days, date)];
  const digits = longForm(date);
  if (!hit) return { designs: ["map", "poster"], title: say("cardMissing"), place: say("cardZero"), value: 0, number, sound: "", days, marks };
  return {
    designs: ["wheel", "digits", "map", "poster", "wave"],
    title: say("cardTitle"),
    place: say("cardPlace"),
    value: hit.position,
    number,
    line: say("cardLine", { distance: distance(hit.position) }),
    later: (n) => (n > 0 ? say("cardLater", { n: number(n) }) : ""),
    point,
    digits,
    rim: digits,
    ...hit,
    sound: digits,
    beats: beatsOf({ ...hit, digits }),
    waveText: say("cardWave"),
    time,
    days,
    marks,
    secret: secretCard(days, hit.position, words),
  };
}

/** What they say about two days, as entries of listDays(). Their sound is one date after the other. If one of them is `secret`, no date appears. */
export function pairCard(buffer, [a, b], { say, number, distance }, secret = false) {
  const gap = Math.abs(a.position - b.position);
  return {
    designs: ["map", "poster"],
    title: say("cardPair"),
    place: say(secret ? "cardApartRounded" : "cardApart"),
    value: gap,
    number,
    line: say("cardPairLine", { distance: distance(gap) }),
    sound: secret ? String(gap) : (written(a) + written(b)).replaceAll(".", ""),
    days: listDays(buffer),
    marks: secret ? [] : [a, b],
  };
}
