import { writeCode } from "./code.js";
import { compare } from "./compare.js";
import { calendar } from "./scenes/calendar.js";
import { race } from "./scenes/race.js";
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

/** Starts the calendar. `load` brings the table with the positions of all days. `share` opens the picture of two days. */
export function startCalendar(load, { say, number, distance, language, share }) {
  const mark = writeCode("calendar");
  let told = [0, 0, 0];
  const tell = (...values) => {
    const [read, found, all] = (told = values);
    $("#calendar-read").textContent = number(Math.floor(read / 1e6) * 1e6);
    $("#calendar-found").textContent = number(found);
    $("#calendar-all").textContent = number(all);
    mark(read < 1e9 ? Math.floor(performance.now() / 260) % 4 : -1);
  };
  const map = calendar($("#calendar"), { load, tell, language, pick: (date) => form.pick(date) });
  const form = compare(map, { say, number, distance, language, share });
  return {
    write() {
      if (told[2]) tell(...told);
      form.write();
      map.paint();
    },
    invite: form.invite,
  };
}

/** The simple search against KMP. Returns what writes the texts again. */
export function startRace({ say, number }) {
  const track = race($("#race"), {
    number,
    labels: () => ({ names: [say("raceSimple"), say("raceKmp")], unit: say("raceUnit"), finished: say("raceDone") }),
  });
  const buttons = document.querySelectorAll("[data-race]");
  let write;
  const start = (name) => {
    const [simple, kmp] = track.start(name);
    for (const button of buttons) button.setAttribute("aria-pressed", button.dataset.race === name);
    write = () => {
      $("#race-said").textContent = say(name === "pi" ? "raceEven" : "raceWorst", { simple: number(simple), kmp: number(kmp) });
      track.paint();
    };
    write();
  };
  for (const button of buttons) button.addEventListener("click", () => start(button.dataset.race));
  start("nines");
  return () => write();
}
