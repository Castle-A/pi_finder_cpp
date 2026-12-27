import { listDays } from "./days.js";

let days;
const find = (buffer, { day, month, year }) => {
  days ??= listDays(buffer);
  const time = Date.UTC(year, month - 1, day);
  return days.find(({ date }) => date.getTime() === time);
};
const groups = (n) => n.toLocaleString("en").split(",");

/** What the pictures say about one birthday. `hit` is its entry in the table, or null if it is missing. */
export function birthdayCard(buffer, date, hit, digits, { say, number, distance, point }) {
  const marks = [find(buffer, date)];
  if (!hit) return { designs: ["map", "poster"], title: say("cardMissing"), place: say("cardZero"), big: "0", groups: ["0"], days, marks };
  return {
    designs: ["wheel", "digits", "map", "poster"],
    title: say("cardTitle"),
    place: say("cardPlace"),
    big: number(hit.position),
    groups: groups(hit.position),
    line: say("cardLine", { distance: distance(hit.position) }),
    later: (n) => (n > 0 ? say("cardLater", { n: number(n) }) : ""),
    point,
    digits,
    ...hit,
    days,
    marks,
  };
}

/** What they say about two days, as entries of listDays(). */
export function pairCard(buffer, [a, b], { say, number, distance }) {
  days ??= listDays(buffer);
  const gap = Math.abs(a.position - b.position);
  return { designs: ["map", "poster"], title: say("cardPair"), place: say("cardApart"), big: number(gap), groups: groups(gap), line: say("cardPairLine", { distance: distance(gap) }), days, marks: [a, b] };
}
