import { STATIONS } from "./history.js";
import { agreement, LAST_STEP, PI, STEPS } from "./series.js";

const $ = (selector) => document.querySelector(selector);
let done = 1;
let before = 0;
let write = () => {};

/** Lets the reader compute π term by term and see whom they have overtaken. */
export function writeSteps(t, number) {
  write = () => {
    const right = agreement(STEPS[done - 1], PI);
    const beaten = STATIONS.findLastIndex((station) => station.right < right);
    const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
    $("#steps-digits").replaceChildren(
      `3${number(0.5)[1]}${PI.slice(0, before)}`,
      Object.assign(document.createElement("mark"), { textContent: PI.slice(before, right) }),
    );
    $("#steps-said").textContent =
      fill(done === 1 ? t.stepOne : t.stepMany, { n: number(done), digits: number(right) }) +
      " " + fill(t.beaten, { name: t.stations[beaten][0], digits: number(STATIONS[beaten].right) });
    for (const button of document.querySelectorAll("[data-steps]")) button.disabled = done === LAST_STEP;
  };
  write();
}

for (const button of document.querySelectorAll("[data-steps]"))
  button.addEventListener("click", () => {
    before = agreement(STEPS[done - 1], PI);
    done = Math.min(LAST_STEP, done + Number(button.dataset.steps));
    write();
  });
$("#steps-again").addEventListener("click", () => {
  before = 0;
  done = 1;
  write();
});
