import { FIRST_YEAR, LAST_YEAR, longForm, parseDate, withDots } from "./dates.js";

const $ = (selector) => document.querySelector(selector);

/** Two dates on the map: where they are in π and how far apart. `share` opens their picture. */
export function compare(map, { say, number, distance, language, share }) {
  const inputs = [$("#first"), $("#second")];
  let lines = () => [];
  let next = 0;
  let guest = false; // the first date came with a link
  let pair;
  /** Which buttons make sense: a link needs the first date, a picture needs both of them in the table. */
  const offer = (days) => {
    pair = days?.length === 2 && days[0] !== days[1] && days.every((day) => day.position) ? days : undefined;
    $("#gap-more").hidden = !inputs[0].value || !days;
    $("#pair-image").hidden = !pair;
    $("#invite-said").textContent = say("inviteHelp");
  };
  const write = () => $("#gap").replaceChildren(...lines().map((text) => Object.assign(document.createElement("p"), { textContent: text })));

  async function show(fly) {
    const filled = inputs.filter((input) => input.value.trim());
    const dates = filled.map((input) => parseDate(input.value));
    const wrong = dates.map((date) => !date || date.year < FIRST_YEAR || date.year > LAST_YEAR);
    for (const input of inputs) input.setAttribute("aria-invalid", Boolean(wrong[filled.indexOf(input)]));
    offer();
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
      offer(days);
      lines = () => {
        const text = days.map(({ position }, i) => say(position ? "gapPlace" : "gapMissing", { date: names[i], position: number(position) }));
        if (days.length < 2) return guest ? [say("invited"), say("invitedText", { date: names[0] }), ...text] : [...text, say("gapSecond")];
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
    guest = false;
    lines = () => [];
    offer();
    write();
    map.replay();
  });

  $("#pair-image").addEventListener("click", () => share(pair));
  $("#invite").addEventListener("click", async () => {
    const date = inputs[0].value;
    const { day, month, year } = parseDate(date);
    const link = new URL(`?lang=${language()}#duo=${longForm({ day, month, year })}`, location.href).href;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text: say("inviteText"), url: link });
      await navigator.clipboard.writeText(link);
      $("#invite-said").textContent = say("inviteCopied", { date });
    } catch (error) {
      if (error.name !== "AbortError") $("#invite-said").textContent = link;
    }
  });

  return {
    write,
    /** Someone sent their date: it is the first one, the visitor adds the second. */
    invite(date) {
      guest = true;
      [inputs[0].value, inputs[1].value] = [date, ""];
      next = 1;
      show(true);
      $(".explore").scrollIntoView({ block: "center" });
    },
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
