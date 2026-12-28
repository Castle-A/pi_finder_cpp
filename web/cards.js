import { FIRST_YEAR, longForm } from "./dates.js";
import { inOrder, listDays, written } from "./days.js";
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
  const old = date.year < FIRST_YEAR, marks = old ? [] : [find(days, date)]; // the map begins later
  const digits = longForm(date);
  if (!hit) return { designs: old ? ["face", "poster"] : ["face", "map", "poster"], digits, title: say("cardMissing"), place: say("cardZero"), value: 0, number, sound: "", days, marks };
  return {
    designs: ["wheel", "face", "digits", "map", "wave", "poster", "distance", "record", "dots"].filter((name) => !old || name !== "map"),
    title: say("cardTitle"),
    place: say("cardPlace"),
    dated: say("cardDated", { date: `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}` }),
    value: hit.position,
    number,
    line: say("cardLine", { distance: distance(hit.position) }),
    far: say("cardFar"),
    length: distance,
    position: say("cardAt", { position: number(hit.position) }),
    dotText: say("cardDot"),
    later: (n) => (n > 0 ? say("cardLater", { n: number(n) }) : ""),
    point,
    digits,
    before: hit.before,
    after: hit.after,
    sound: digits,
    beats: beatsOf({ ...hit, digits }),
    waveText: say("cardWave"),
    time,
    days,
    marks,
  };
}

/** The birthday as a question to somebody else. */
export const inviteCard = (card, { say }) => ({ ...card, title: say("cardInvite") });

/** What they say about two days, as entries of listDays(). Their sound is one date after the other. */
export function pairCard(buffer, pair, { say, number, distance }) {
  const [a, b] = inOrder(pair);
  const gap = b.position - a.position;
  const told = (day) => ({ date: written(day), position: number(day.position) });
  const order = say("cardOrder", { first: number(a.position), second: number(b.position) });
  return {
    designs: ["map", "poster", "distance"],
    title: say("cardPair"),
    place: say("cardApart"),
    value: gap,
    number,
    who: [say("pairOne", told(a)), say("pairTwo", told(b))],
    order,
    far: say("cardPairFar"),
    length: distance,
    position: order,
    sound: (written(a) + written(b)).replaceAll(".", ""),
    days: listDays(buffer),
    marks: [a, b],
  };
}
