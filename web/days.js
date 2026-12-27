import { FIRST_YEAR, LAST_YEAR } from "./dates.js";

export const DAYS = 366;
export const YEARS = LAST_YEAR - FIRST_YEAR + 1;
const EARLY = [233, 241, 235], LATE = [62, 104, 86];
export const DARK = [27, 51, 42];
export const mix = (a, b, t) => a.map((from, i) => from + (b[i] - from) * t);

/** Place of a date in the calendar: always the same column for the same day, also in years without 29 February. */
export const columnOf = (date) => Math.round((Date.UTC(2000, date.getUTCMonth(), date.getUTCDate()) - Date.UTC(2000, 0, 1)) / 864e5);

/** Pale when a day comes early in π, dark when it comes late. */
export const toneOf = (position) => mix(EARLY, LATE, 1 - Math.exp(-position / 1.4e8));

/** 26.10.1995, for an entry of listDays(). */
/** The days in the order in which π contains them. */
export const inOrder = (days) => [...days].sort((a, b) => a.position - b.position);

export const written = ({ date }) => date.toISOString().slice(0, 10).split("-").reverse().join(".");

const lists = new WeakMap();

/** All days of data/lang.bin, in the order of the calendar. */
export function listDays(buffer) {
  if (lists.has(buffer)) return lists.get(buffer);
  const view = new DataView(buffer);
  const days = [];
  for (let time = Date.UTC(FIRST_YEAR, 0, 1); time < Date.UTC(LAST_YEAR + 1, 0, 1); time += 864e5) {
    const date = new Date(time);
    days.push({ date, year: date.getUTCFullYear() - FIRST_YEAR, column: columnOf(date), position: view.getUint32(days.length * 12, true) });
  }
  lists.set(buffer, days);
  return days;
}
