import { writeCode } from "./code.js";
import { calendar } from "./scenes/calendar.js";
import { search } from "./scenes/search.js";
import { split } from "./scenes/split.js";
import { PI } from "./series.js";

const $ = (selector) => document.querySelector(selector);

split($("#split"), writeCode("split"));

const finder = search($("#search"), writeCode("search"));
/** 999983 comes right after a run of nines: the pattern has to slide again and again. */
const EXAMPLE = "999983";
const start = PI.indexOf(EXAMPLE);
finder.play(EXAMPLE, PI.slice(start - 14, start), PI.slice(start + 6, start + 20));
export const showSearch = finder.play;

/** Starts the calendar. `load` brings the table with the positions of all days. */
export function startCalendar(load, number) {
  const mark = writeCode("calendar");
  calendar($("#calendar"), {
    load,
    tell(read, found, all) {
      $("#calendar-read").textContent = number(Math.floor(read / 1e6) * 1e6);
      $("#calendar-found").textContent = number(found);
      $("#calendar-all").textContent = number(all);
      mark(read < 1e9 ? Math.floor(performance.now() / 260) % 4 : -1);
    },
    labels: (date) => date.toISOString().slice(0, 10).split("-").reverse().join("."),
  });
}
