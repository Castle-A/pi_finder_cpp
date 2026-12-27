import { PI } from "./series.js";

const $ = (selector) => document.querySelector(selector);

/**
 * What can be seen while the browser computes: the digits of π run past, and below them the step the C++ program
 * is really at. `stages` are the names of the steps, in the order of Stage in src/chudnovsky.hpp.
 */
export function working({ say }) {
  const box = $("#working"), band = box.querySelector(".band"), said = $("#working-said");
  // twice the same digits, so that the band can start over without a jump
  band.replaceChildren(...[0, 1].map(() => Object.assign(document.createElement("span"), { textContent: PI.slice(0, 120) })));
  let stage = 0;
  function write() {
    const steps = say("stages").split("|");
    said.textContent = say("step", { n: stage + 1, all: steps.length, name: steps[stage] });
    box.querySelector(".stages").replaceChildren(
      ...steps.map((_, i) => Object.assign(document.createElement("i"), { className: i < stage ? "done" : i === stage ? "now" : "" })),
    );
  }
  return {
    show() {
      stage = 0;
      write();
      box.hidden = false;
    },
    reach(next) {
      stage = next;
      write();
    },
    hide: () => (box.hidden = true),
    write,
  };
}
