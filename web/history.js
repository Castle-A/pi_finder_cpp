import { light, lottie } from "./motion.js";
import { polygon } from "./scenes/polygon.js";
import { PI } from "./series.js";

/**
 * `right`: correct decimals. `wrong`: what followed them. `line`: digits per line. `film`: file in anim/.
 * `method`: how it was done, `sides`: of the polygon. `speed`: decimals won per step (doubling the sides, or one more term).
 */
export const STATIONS = [
  { right: 1, wrong: "25", film: "eye", method: "25/8 = 3{p}125 · (16/9)² ≈ 3{p}1605" },
  { right: 2, film: "compass", method: "223/71 < π < 22/7", speed: 0.6, polygon: true },
  { right: 7, film: "sphere", method: "π ≈ 355/113", speed: 0.6 },
  { right: 11, film: "lamp", method: "√12 · (1 − 1/(3·3) + 1/(5·3²) − 1/(7·3³) + …)", speed: 0.5 },
  { right: 16, film: "planets", method: "3 · 2²⁸ = {n}", sides: 805306368, speed: 0.6 },
  { right: 35, film: "swords", method: "2⁶² = {n}", sides: 2n ** 62n, speed: 0.6 },
  { right: 100, line: 51, film: "quill", method: "π/4 = 4·arctan(1/5) − arctan(1/239)", speed: 1.4 },
  { right: 527, wrong: "·".repeat(180), line: 72, film: "pencil", method: "π/4 = 4·arctan(1/5) − arctan(1/239)", speed: 1.4 },
  { right: 2037, line: 110, film: "cabinets", method: "π/4 = 4·arctan(1/5) − arctan(1/239)", speed: 1.4 },
  { right: 1e9, scale: "billion", film: "machine", method: "1/π = 12 · Σ …", speed: 14 },
  { right: 314e12, scale: "record", film: "server", method: "1/π = 12 · Σ …", speed: 14 },
];

const element = (tag, className, text = "") => Object.assign(document.createElement(tag), { className, textContent: text });
let cleanups = [];

function archimedes(t, number) {
  const box = element("div", "archimedes");
  const canvas = element("canvas", "");
  canvas.setAttribute("aria-hidden", "true");
  const side = element("div", "");
  const sidesText = element("p", "sides");
  const bounds = element("p", "bounds");
  side.append(sidesText, bounds, element("p", "", t.polygonText));
  box.append(canvas, side);
  const round = (value) => number(value, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  cleanups.push(polygon(canvas, (sides) => {
    sidesText.textContent = t.sides.replace("{n}", sides);
    // rounded outwards, so that both bounds stay true
    const low = Math.floor(sides * Math.sin(Math.PI / sides) * 1e4 + 1e-6) / 1e4;
    const high = Math.ceil(sides * Math.tan(Math.PI / sides) * 1e4) / 1e4;
    bounds.textContent = `${round(low)} < π < ${round(high)}`;
  }).remove);
  return box;
}

/** Writes the list again in the language of `t`. */
export function writeHistory(list, t, number) {
  for (const cleanup of cleanups) cleanup();
  cleanups = [];
  const point = number(0.5)[1];
  list.replaceChildren(
    ...STATIONS.map(({ right, wrong = "", line, polygon: animated, scale, film, method, sides, speed }, i) => {
      const [name, when, text] = t.stations[i];
      const item = element("li", "station");
      const told = element("div", "told");
      told.append(element("h3", "", name), element("p", "when", when), element("p", "", text));
      told.append(element("p", "method", method.replaceAll("{p}", point).replace("{n}", t.sides.replace("{n}", number(sides ?? 0)))));
      if (speed) told.append(element("p", "speed", t.perStep.replace("{n}", number(speed)).replace("{s}", speed < 2 ? "" : "s")));
      const stage = element("div", `film ${film}`);
      stage.setAttribute("aria-hidden", "true");
      cleanups.push(lottie(stage, film));
      const digits = element("p", "digits", scale ? number(right) : `3${point}${PI.slice(0, right)}`);
      digits.style.setProperty("--n", line ?? digits.textContent.length + wrong.length);
      if (wrong) digits.append(element("span", "wrong", wrong));
      if (right > 40 && !scale) digits.setAttribute("aria-hidden", "true");
      cleanups.push(light(digits));
      item.append(told, stage, digits);
      item.append(element("p", "count", scale ? t[scale] : right === 1 ? t.correctOne : t.correct.replace("{n}", number(right))));
      if (animated) item.append(archimedes(t, number));
      return item;
    }),
  );
}
