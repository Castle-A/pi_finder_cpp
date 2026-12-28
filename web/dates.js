/** Reads 26.10.1995, 26/10/1995 or 26101995. Returns null for a date that does not exist. */
export function parseDate(text) {
  const match = /^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$|^(\d{2})(\d{2})(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = (match[1] ? match.slice(1, 4) : match.slice(4, 7)).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day && day > 0 ? { day, month, year } : null;
}

const two = (n) => String(n).padStart(2, "0");
export const longForm = ({ day, month, year }) => two(day) + two(month) + year;
export const shortForm = (date) => longForm(date).slice(0, 4) + longForm(date).slice(6);

/** Types the dots while the visitor types digits. */
export function withDots(text) {
  if (/\D/.test(text.replace(/[./-]/g, "")) || /(^|\D)\d\D/.test(text)) return text;
  const digits = text.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join(".");
}

const DAY = 86_400_000;
export const FIRST_YEAR = 1900;
export const LAST_YEAR = 2030;
/** Older days have a table of their own, data/alt.bin. It ends where the other one begins. */
export const OLDEST_YEAR = 1600;

/** Place of a date in the tables written by tools/date_index.cpp: one entry per day, in the order of the calendar. */
export const longSlot = ({ day, month, year }, first = FIRST_YEAR) => (Date.UTC(year, month - 1, day) - Date.UTC(first, 0, 1)) / DAY;
export const shortSlot = ({ day, month, year }) => (Date.UTC(2000 + (year % 100), month - 1, day) - Date.UTC(2000, 0, 1)) / DAY;

const NEIGHBOURS = 9;

/** One entry: first position (0 if missing), nine digits before, nine digits after, each on 32 bits. */
export function readEntry(buffer, slot) {
  const [position, before, after] = new Uint32Array(buffer, slot * 12, 3);
  if (!position) return null;
  const pad = (n) => String(n).padStart(NEIGHBOURS, "0");
  return { position, before: pad(before).slice(Math.max(0, NEIGHBOURS + 1 - position)), after: pad(after) };
}
