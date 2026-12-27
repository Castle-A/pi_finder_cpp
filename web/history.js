import { PI } from "./series.js";
import { archimedes } from "./archimedes.js";

/** `right`: correct decimals. `wrong`: what followed them. `line`: digits per line. */
export const STATIONS = [
  { right: 1, wrong: "25" },
  { right: 2, demo: true },
  { right: 7 },
  { right: 11 },
  { right: 16 },
  { right: 35 },
  { right: 100, line: 51 },
  { right: 527, wrong: "·".repeat(180), line: 72 },
  { right: 2037, line: 110 },
  { right: 1e9, scale: "billion" },
  { right: 314e12, scale: "record" },
];

const element = (tag, className, text = "") => Object.assign(document.createElement(tag), { className, textContent: text });

/** Writes the list again in the language of `t`. */
export function writeHistory(list, t, number) {
  const point = number(0.5)[1];
  list.replaceChildren(
    ...STATIONS.map(({ right, wrong = "", line, demo, scale }, i) => {
      const [name, when, text] = t.stations[i];
      const item = element("li", "station");
      const head = element("div", "who");
      head.append(element("h3", "", name), element("p", "when", when));
      const told = element("div", "told");
      told.append(element("p", "", text));
      if (!scale) told.append(element("p", "count", right === 1 ? t.correctOne : t.correct.replace("{n}", number(right))));
      const digits = element("p", "digits", scale ? number(right) : `3${point}${PI.slice(0, right)}`);
      digits.style.setProperty("--n", line ?? digits.textContent.length + wrong.length);
      if (wrong) digits.append(element("span", "wrong", wrong));
      if (right > 40 && !scale) digits.setAttribute("aria-hidden", "true");
      item.append(head, told, digits);
      if (scale) item.append(element("p", "scale", t[scale]));
      if (demo) item.append(archimedes(t, number));
      return item;
    }),
  );
}
