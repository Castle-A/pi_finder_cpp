import { FIRST_YEAR, LAST_YEAR, parseDate, withDots } from "./dates.js";

const $ = (selector) => document.querySelector(selector);

/** Two dates on the map: where they are in π and how far apart. Returns a function that writes the result again. */
export function compare(map, { say, number, distance }) {
  const inputs = [$("#first"), $("#second")];
  let lines = () => [];
  let next = 0;
  const write = () => $("#gap").replaceChildren(...lines().map((text) => Object.assign(document.createElement("p"), { textContent: text })));

  async function show(fly) {
    const filled = inputs.filter((input) => input.value.trim());
    const dates = filled.map((input) => parseDate(input.value));
    const wrong = dates.map((date) => !date || date.year < FIRST_YEAR || date.year > LAST_YEAR);
    for (const input of inputs) input.setAttribute("aria-invalid", Boolean(wrong[filled.indexOf(input)]));
    if (wrong.includes(true)) {
      lines = () => [say(dates.includes(null) ? "wrongDate" : "wrongYear")];
      return write();
    }
    if (!filled.length) {
      map.mark([]);
      lines = () => [];
      return write();
    }
    try {
      const days = await Promise.all(dates.map((date) => map.find(date)));
      const names = filled.map((input) => input.value);
      map.mark(days, fly);
      lines = () => {
        const text = days.map(({ position }, i) => say(position ? "gapPlace" : "gapMissing", { date: names[i], position: number(position) }));
        if (days.length < 2) return [...text, say("gapSecond")];
        const [a, b] = days;
        const apart = Math.abs(a.date - b.date) / 864e5;
        if (!apart) return [text[0], say("gapSame")];
        const calendar = say("gapDays", { days: number(apart, { style: "unit", unit: "day", unitDisplay: "long" }) });
        if (!a.position || !b.position) return [...text, calendar];
        const gap = Math.abs(a.position - b.position);
        return [say("gapDigits", { digits: number(gap) }), say("gapLength", { distance: distance(gap) }), ...text, calendar];
      };
    } catch {
      lines = () => [say("offline")];
    }
    write();
  }

  for (const input of inputs)
    input.addEventListener("input", (event) => {
      if (!event.inputType?.startsWith("delete")) input.value = withDots(input.value);
    });
  $("#compare").addEventListener("submit", (event) => {
    event.preventDefault();
    show(true);
  });
  $("#map-in").addEventListener("click", () => map.zoom(2));
  $("#map-out").addEventListener("click", () => map.zoom(0.5));
  $("#map-all").addEventListener("click", () => map.all());
  $("#map-replay").addEventListener("click", () => {
    for (const input of inputs) input.value = "";
    next = 0;
    lines = () => [];
    write();
    map.replay();
  });

  return {
    write,
    /** A day was touched on the map: selected if it was not, dropped if it was. A third day replaces the oldest. */
    pick(date) {
      const chosen = inputs.findIndex((input) => input.value === date);
      if (chosen >= 0) {
        inputs[chosen].value = "";
        next = chosen;
      } else {
        const free = inputs.findIndex((input) => !input.value);
        const into = free >= 0 ? free : next;
        inputs[into].value = date;
        next = 1 - into;
      }
      show(false);
    },
  };
}
