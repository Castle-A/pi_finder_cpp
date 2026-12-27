import { longForm } from "./dates.js";
import { listDays, written } from "./days.js";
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

/** What the pictures say about one birthday. `hit` is its entry in the table, or null if it is missing. */
export function birthdayCard(buffer, date, hit, { say, number, distance, point }) {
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
    ...hit,
    sound: digits,
    beats: beatsOf({ ...hit, digits }),
    waveText: say("cardWave"),
    time,
    days,
    marks,
  };
}

/** What they say about two days, as entries of listDays(). `secret` keeps the dates out of the picture. Their sound is one date after the other. */
export function pairCard(buffer, [a, b], { say, number, distance }, secret = false) {
  const gap = Math.abs(a.position - b.position);
  return {
    designs: ["map", "poster"],
    title: say("cardPair"),
    place: say("cardApart"),
    value: gap,
    number,
    line: say("cardPairLine", { distance: distance(gap) }),
    sound: (written(a) + written(b)).replaceAll(".", ""),
    secret,
    days: listDays(buffer),
    marks: [a, b],
  };
}
