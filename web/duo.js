import { FIRST_YEAR, LAST_YEAR, parseDate, withDots } from "./dates.js";
import { inOrder, written } from "./days.js";
import { isDuo, readLink, writeLink } from "./link.js";

const $ = (selector) => document.querySelector(selector);

/**
 * Two people compare their days. The first sends a link, the second opens it, adds a day,
 * and can send the result back. `list` loads all days, `share` opens the picture of both, `enclose` draws the one that goes with the link.
 */
export function startDuo({ say, number, distance, near, language, list, share, enclose }) {
  const window = $("#duo"), input = $("#duo-date");
  /** One or two days, as entries of listDays(). */
  let people = [];
  let enclosed; // the picture for the link, drawn beforehand: the share menu only opens right after a tap
  let guest = false; // the first day came with a link, and the own one is still missing

  const told = (day) => say("duoPlace", { date: written(day), position: number(day.position) });
  const first = () => say("pairFirst", { date: written(inOrder(people)[0]) });
  const paragraph = (text) => Object.assign(document.createElement("p"), { textContent: text });

  function write(problem = "") {
    const both = people.length === 2;
    const [a, b] = people;
    const gap = both && Math.abs(a.position - b.position);
    $("#duo-title").textContent = say(both ? "duoResult" : guest ? "invited" : "duoTitle");
    $("#duo-steps").hidden = both || guest;
    const lines = both
      ? [
          gap ? say("gapDigits", { digits: number(gap) }) : say("gapSame"),
          ...(gap ? [first(), `${say("cardPairLine", { distance: distance(gap) })} ${near(gap)}`.trim()] : []),
          ...inOrder(people).map(told),
        ]
      : guest
        ? [say("duoSent", { date: written(a), position: number(a.position) })]
        : [told(a)];
    $("#duo-said").replaceChildren(...lines.map(paragraph));
    $("#duo-said").classList.toggle("result-of-two", both);
    $("#duo-form").hidden = both;
    $("#duo-label").textContent = say(guest ? "duoYours" : "duoHere");
    $("#duo-send").hidden = guest;
    $("#duo-send").textContent = say(both ? "duoReply" : "duoSend");
    $("#duo-picture").hidden = !gap;
    $("#duo-note").textContent = problem || (guest ? "" : say("duoInside"));
  }

  async function draw() {
    enclosed = undefined;
    const who = people;
    const made = await enclose(who).catch(() => undefined);
    if (who === people) enclosed = made;
  }

  function open(who, invited = false) {
    [people, guest] = [who, invited];
    input.value = "";
    input.setAttribute("aria-invalid", false);
    write();
    if (!guest) draw();
    if (!window.open) window.showModal();
  }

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
    people = [people[0], day];
    guest = false;
    write();
    draw();
  });

  $("#duo-send").addEventListener("click", async () => {
    const url = new URL(`${language()}/duo/${writeLink(people)}`, document.baseURI).href;
    const gap = people.length === 2 && Math.abs(people[0].position - people[1].position);
    const order = inOrder(people).map((day, i) => say(i ? "pairTwo" : "pairOne", { date: written(day), position: number(day.position) }));
    const text = gap ? [say("duoReplyText", { digits: number(gap) }), `${say("cardPairLine", { distance: distance(gap) })} ${near(gap)}`.trim(), ...order].join("\n") : say(people.length === 2 ? "gapSame" : "inviteText");
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        // the link is part of the text, so that it stays with the picture
        const together = { text: `${text}\n${url}`, files: enclosed ? [enclosed] : [] };
        return await navigator.share(enclosed && navigator.canShare?.(together) ? together : { text, url });
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      write(say("duoCopied"));
    } catch (error) {
      if (error.name !== "AbortError") write(url);
    }
  });
  $("#duo-picture").addEventListener("click", () => {
    window.close();
    share(people);
  });

  $("#duo-close").addEventListener("click", () => window.close());
  window.addEventListener("click", (event) => event.target === window && window.close());
  window.addEventListener("close", () => {
    if (isDuo(location.hash)) history.replaceState(null, "", `${language()}/`);
  });

  /** A link was opened: with one day it is an invitation, with two it is the answer. */
  async function arrive() {
    if (!isDuo(location.hash)) return;
    const who = readLink(location.hash, await list().catch(() => []));
    if (who.length) open(who, who.length === 1);
  }
  addEventListener("hashchange", arrive);
  arrive();

  /** Starts with the day of the visitor, as an entry of listDays(). */
  return (day) => open([day]);
}
