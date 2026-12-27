import { written } from "./days.js";

const plain = (day) => written(day).replaceAll(".", "");

/** The link for two: #duo= and one or two dates, as 26101995-20071969. Browsers never send what follows the # to the server. */
export const writeLink = (people) => `#duo=${people.map(plain).join("-")}`;

export const isDuo = (hash) => hash.startsWith("#duo=");

/** The days of a link, or none if anything in it is wrong. `days` comes from listDays(). */
export function readLink(hash, days) {
  const parts = /^#duo=(\d{8}(?:-\d{8})?)$/.exec(hash)?.[1].split("-") ?? [];
  const people = parts.map((part) => days.find((day) => plain(day) === part));
  return people.every((day) => day?.position) ? people : [];
}
