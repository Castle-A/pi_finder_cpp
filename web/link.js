import { written } from "./days.js";

/**
 * The link for two: #duo= and one or two people, each as 26101995 or, if the date is to stay out of sight,
 * as p15480, the position in π. Browsers never send what follows the # to the server.
 */
export const writeLink = (people) => `#duo=${people.map(({ day, hidden }) => (hidden ? `p${day.position}` : written(day).replaceAll(".", ""))).join("-")}`;

/** The people of a link, or none if anything in it is wrong. `days` comes from listDays(). */
export function readLink(hash, days) {
  const parts = /^#duo=((?:\d{8}|p\d{1,10})(?:-(?:\d{8}|p\d{1,10}))?)$/.exec(hash)?.[1].split("-") ?? [];
  const people = parts.map((part) => {
    const hidden = part.startsWith("p");
    const day = hidden ? days.find(({ position }) => position === Number(part.slice(1))) : days.find((one) => written(one).replaceAll(".", "") === part);
    return { day, hidden };
  });
  return people.every(({ day }) => day?.position) ? people : [];
}
