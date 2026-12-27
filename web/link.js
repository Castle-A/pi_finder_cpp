import { written } from "./days.js";
import { roundedPosition } from "./secret.js";

/**
 * The link for two: #duo= and one or two people, each as 26101995 or, if the date is to stay out of sight,
 * as p1000000, the rounded position in π. Browsers never send what follows the # to the server.
 */
export const writeLink = (people) => `#duo=${people.map(({ day, hidden }) => (hidden ? `p${roundedPosition(day.position)}` : written(day).replaceAll(".", ""))).join("-")}`;

/** Somebody else's secret day: nothing but its rounded position. */
const secretDay = (position) => (position > 0 && position <= 1e9 ? { position: roundedPosition(position) } : undefined);

/** The people of a link, or none if anything in it is wrong. `days` comes from listDays(). */
export function readLink(hash, days) {
  const parts = /^#duo=((?:\d{8}|p\d{1,10})(?:-(?:\d{8}|p\d{1,10}))?)$/.exec(hash)?.[1].split("-") ?? [];
  const people = parts.map((part) => {
    const hidden = part.startsWith("p");
    const day = hidden ? secretDay(Number(part.slice(1))) : days.find((one) => written(one).replaceAll(".", "") === part);
    return { day, hidden };
  });
  return people.every(({ day }) => day?.position) ? people : [];
}
