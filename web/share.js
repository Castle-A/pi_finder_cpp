import { COLOURS, END, FORMATS } from "./cards/brush.js";
import { digits } from "./cards/digits.js";
import { map } from "./cards/map.js";
import { poster } from "./cards/poster.js";
import { wave } from "./cards/wave.js";
import { wheel } from "./cards/wheel.js";
import { canFilm, film } from "./film.js";
import { isPaused } from "./motion.js";

const $ = (selector) => document.querySelector(selector);
const DESIGNS = { wheel, digits, map, poster, wave };
const choice = { design: "wheel", colour: "forest", format: "story", kind: "still", date: true, sound: true };
let content, say, work, ready, address, preview;

function paint(canvas, name, format, scale = 1, seconds = Infinity) {
  const width = Math.round(format.width * scale), height = Math.round(format.height * scale);
  if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
  const pen = canvas.getContext("2d");
  pen.setTransform(scale, 0, 0, scale, 0, format.top * scale);
  DESIGNS[name](pen, format, view(), COLOURS[choice.colour], seconds);
}
const drawCard = (seconds) => paint($("#card"), choice.design, FORMATS[choice.format], 1, seconds);

/** What the picture says. Without the date, question marks take its place, and designs that would give it away are left out. */
const REVEALING = ["map", "wave"];
const hidden = () => content.secret || !choice.date;
const view = () => (hidden() && content.digits ? { ...content, digits: "?".repeat(content.digits.length) } : content);
const designs = () => (hidden() ? content.designs.filter((name) => !REVEALING.includes(name)) : content.designs);

/** The finished film takes the place of the drawing, with its sound. */
function showFilm() {
  const video = $("#card-film");
  if (address) URL.revokeObjectURL(address);
  address = ready && URL.createObjectURL(ready);
  video.hidden = !ready;
  $("#card").hidden = Boolean(ready);
  if (!ready) return video.removeAttribute("src");
  cancelAnimationFrame(preview);
  video.src = address;
  video.play().catch(() => {}); // some browsers want a tap first
}

/** Shows the choice. A film runs in the window as it will look, over and over. */
function show() {
  cancelAnimationFrame(preview);
  work?.abort();
  work = ready = undefined;
  showFilm();
  if (!designs().includes(choice.design)) choice.design = designs()[0];
  for (const button of document.querySelectorAll("#share [data-flip]")) button.setAttribute("aria-pressed", choice[button.dataset.flip]);
  $("#with-date").hidden = Boolean(content.secret);
  $("#with-sound").hidden = choice.kind === "still";
  for (const button of document.querySelectorAll("#share [data-pick]")) {
    const { pick, value } = button.dataset;
    if (pick === "design") {
      button.hidden = !designs().includes(value);
      if (!button.hidden) paint(button.querySelector("canvas"), value, FORMATS.square, 0.25);
    }
    button.setAttribute("aria-pressed", choice[pick] === value);
  }
  state();
  if (choice.kind === "still" || isPaused()) return drawCard();
  const start = performance.now();
  const step = (now) => {
    drawCard(Math.max(0, (now - start) / 1000) % (END + 1));
    preview = requestAnimationFrame(step);
  };
  preview = requestAnimationFrame(step);
}

/** Which buttons there are: a film has to be made first, then it can be shared. */
function state(text = "") {
  const making = choice.kind === "film" && !ready;
  $("#card-make").hidden = !making;
  $("#card-make").disabled = Boolean(work);
  $("#card-send").hidden = making || !navigator.share;
  $("#card-save").hidden = making;
  $("#card-note").textContent = hidden() && !content.secret && content.value ? say("dateHidden") : "";
  $("#card-said").textContent = text || say(ready ? "filmReady" : `${choice.format}For`);
}

const nameOf = (end) => `pi-${choice.design}-${choice.format}.${end}`;
async function file() {
  if (choice.kind === "film") return new File([ready], nameOf("mp4"), { type: "video/mp4" });
  const blob = await new Promise((done) => $("#card").toBlob(done, "image/png"));
  return new File([blob], nameOf("png"), { type: "image/png" });
}

/** Opens the window with the designs that suit `next`: see `designs` in cards.js. */
export async function openShare(next, words) {
  content = next;
  say = words.say;
  const fonts = ['700 40px "Familjen Grotesk"', '500 40px "Familjen Grotesk"', '600 40px "Martian Mono"'].map((font) => document.fonts.load(font));
  const [films] = await Promise.all([canFilm(), ...fonts]);
  $("#kinds").hidden = !films;
  if (!films) choice.kind = "still";
  $("#share").showModal();
  show();
}

for (const button of document.querySelectorAll("#share [data-pick]"))
  button.addEventListener("click", () => {
    choice[button.dataset.pick] = button.dataset.value;
    show();
  });

for (const button of document.querySelectorAll("#share [data-flip]"))
  button.addEventListener("click", () => {
    choice[button.dataset.flip] = !choice[button.dataset.flip];
    show();
  });

$("#card-make").addEventListener("click", async () => {
  const mine = (work = new AbortController());
  const { design, format } = choice;
  state(say("filmWork", { percent: 0 }));
  try {
    const made = await film((canvas, seconds) => paint(canvas, design, FORMATS[format], 1, seconds), FORMATS[format], choice.sound ? content.sound : null, {
      signal: mine.signal,
      progress: (part) => ($("#card-said").textContent = say("filmWork", { percent: Math.round(part * 100) })),
    });
    if (mine.signal.aborted) return;
    ready = made;
    work = undefined;
    showFilm();
    state();
  } catch {
    if (mine.signal.aborted) return;
    work = undefined;
    state(say("filmFailed"));
  }
});

async function save() {
  const made = await file();
  const url = URL.createObjectURL(made);
  Object.assign(document.createElement("a"), { href: url, download: made.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
$("#card-save").addEventListener("click", save);
$("#card-send").addEventListener("click", async () => {
  const files = [await file()];
  try {
    if (navigator.canShare?.({ files })) return await navigator.share({ files });
    // this browser only shares links: the picture is saved, and the address of the page goes out
    save();
    await navigator.share({ title: content.title, url: new URL("./", location.href).href });
  } catch (error) {
    if (error.name !== "AbortError") save();
  }
});
$("#card-close").addEventListener("click", () => $("#share").close());
$("#share").addEventListener("close", () => {
  cancelAnimationFrame(preview);
  work?.abort();
  work = ready = undefined;
  showFilm();
});
$("#share").addEventListener("click", (event) => event.target === event.currentTarget && event.target.close());
