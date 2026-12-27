import { FIRST_YEAR, LAST_YEAR, parseDate, withDots } from "./dates.js";
import { written } from "./days.js";
import { readLink, writeLink } from "./link.js";

const $ = (selector) => document.querySelector(selector);

/**
 * Two people compare their days. The first sends a link, the second opens it, adds a day,
 * and can send the result back. `list` loads all days, `share` opens the picture of both.
 */
export function startDuo({ say, number, distance, language, list, share }) {
  const window = $("#duo"), input = $("#duo-date");
  /** One or two of { day, hidden }: hidden means that only the position is shown and sent. */
  let people = [];
  let mine = 0; // which of them sits in front of this screen, -1 for a result that came back

  const name = ({ day, hidden }) => (hidden ? say("duoSecret") : written(day));
  const paragraph = (text) => Object.assign(document.createElement("p"), { textContent: text });

  function write(problem = "") {
    const both = people.length === 2;
    const guest = !both && mine === 1;
    const [a, b] = people;
    const gap = both && Math.abs(a.day.position - b.day.position);
    $("#duo-title").textContent = say(both ? "duoResult" : guest ? "invited" : "duoTitle");
    $("#duo-steps").hidden = both || guest;
    const lines = both
      ? [
          gap ? say("gapDigits", { digits: number(gap) }) : say("gapSame"),
          ...(gap ? [say("cardPairLine", { distance: distance(gap) })] : []),
          ...people.map((one) => say("duoPlace", { date: name(one), position: number(one.day.position) })),
        ]
      : guest
        ? [say(a.hidden ? "duoSentSecret" : "duoSent", { date: name(a), position: number(a.day.position) })]
        : [say("duoPlace", { date: name(a), position: number(a.day.position) })];
    $("#duo-said").replaceChildren(...lines.map(paragraph));
    $("#duo-said").classList.toggle("result-of-two", both);
    $("#duo-form").hidden = both;
    $("#duo-label").textContent = say(guest ? "duoYours" : "duoHere");
    $("#duo-switch").hidden = !people[mine];
    $("#duo-switch").setAttribute("aria-pressed", !people[mine]?.hidden);
    $("#duo-send").hidden = guest;
    $("#duo-send").textContent = say(both ? "duoReply" : "duoSend");
    $("#duo-picture").hidden = !gap;
    $("#duo-note").textContent = problem || (people[mine]?.hidden ? say("dateHidden") : people[mine] && !guest ? say("duoInside") : "");
  }

  function open(who, me) {
    [people, mine] = [who, me];
    input.value = "";
    input.setAttribute("aria-invalid", false);
    write();
    if (!window.open) window.showModal();
  }

  $("#duo-switch").addEventListener("click", () => {
    people[mine].hidden = !people[mine].hidden;
    write();
  });

  input.addEventListener("input", (event) => {
    if (!event.inputType?.startsWith("delete")) input.value = withDots(input.value);
  });
  $("#duo-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const date = parseDate(input.value);
    const wrong = !date ? "wrongDate" : date.year < FIRST_YEAR || date.year > LAST_YEAR ? "wrongYear" : "";
    input.setAttribute("aria-invalid", Boolean(wrong));
    if (wrong) return write(say(wrong));
    const time = Date.UTC(date.year, date.month - 1, date.day);
    const day = (await list()).find((one) => one.date.getTime() === time);
    if (!day.position) return write(say("gapMissing", { date: written(day) }));
    input.blur();
    people = [people[0], { day, hidden: false }];
    write();
  });

  $("#duo-send").addEventListener("click", async () => {
    const url = new URL(`?lang=${language()}${writeLink(people)}`, location.href).href;
    const text = people.length === 2 ? say("duoReplyText", { digits: number(Math.abs(people[0].day.position - people[1].day.position)) }) : say("inviteText");
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      write(say("duoCopied"));
    } catch (error) {
      if (error.name !== "AbortError") write(url);
    }
  });
  $("#duo-picture").addEventListener("click", () => {
    window.close();
    share(people.map(({ day }) => day), people.some(({ hidden }) => hidden));
  });

  $("#duo-close").addEventListener("click", () => window.close());
  window.addEventListener("click", (event) => event.target === window && window.close());
  window.addEventListener("close", () => {
    if (location.hash.startsWith("#duo=")) history.replaceState(null, "", location.pathname + location.search);
  });

  /** A link was opened: with one day it is an invitation, with two it is the answer. */
  async function arrive() {
    if (!location.hash.startsWith("#duo=")) return;
    const who = readLink(location.hash, await list().catch(() => []));
    if (who.length) open(who, who.length === 2 ? -1 : 1);
  }
  addEventListener("hashchange", arrive);
  arrive();

  /** Starts with the day of the visitor, as an entry of listDays(). */
  return (day) => open([{ day, hidden: false }], 0);
}
