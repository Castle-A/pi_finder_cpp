import { COLOURS, END, FORMATS } from "./cards/brush.js";
import { digits } from "./cards/digits.js";
import { distance } from "./cards/distance.js";
import { dots } from "./cards/dots.js";
import { map } from "./cards/map.js";
import { poster } from "./cards/poster.js";
import { record } from "./cards/record.js";
import { wave } from "./cards/wave.js";
import { wheel } from "./cards/wheel.js";
import { canFilm, film } from "./film.js";

const $ = (selector) => document.querySelector(selector);
const DESIGNS = { wheel, digits, map, wave, poster, distance, record, dots };
/** `kind` is still, film or mute, a film without sound. */
const choice = { design: "wheel", colour: "forest", format: "story", kind: "still" };
let content, say, work, ready, address, preview;

function paint(canvas, name, format, scale = 1, seconds = Infinity) {
  const width = Math.round(format.width * scale), height = Math.round(format.height * scale);
  if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
  const pen = canvas.getContext("2d");
  pen.setTransform(scale, 0, 0, scale, 0, format.top * scale);
  DESIGNS[name](pen, format, content, COLOURS[choice.colour], seconds);
}
const drawCard = (seconds) => paint($("#card"), choice.design, FORMATS[choice.format], 1, seconds);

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
  if (!content.designs.includes(choice.design)) choice.design = content.designs[0];
  for (const button of document.querySelectorAll("#share [data-pick]")) {
    const { pick, value } = button.dataset;
    if (pick === "design") {
      button.hidden = !content.designs.includes(value);
      if (!button.hidden) paint(button.querySelector("canvas"), value, FORMATS.square, 0.25);
    }
    button.setAttribute("aria-pressed", choice[pick] === value);
  }
  state();
  if (choice.kind === "still") return drawCard();
  const start = performance.now();
  const step = (now) => {
    drawCard(Math.max(0, (now - start) / 1000) % (END + 1));
    preview = requestAnimationFrame(step);
  };
  preview = requestAnimationFrame(step);
}

/** Which buttons there are: a film has to be made first, then it can be shared. */
function state(text = "") {
  const making = choice.kind !== "still" && !ready;
  $("#card-make").hidden = !making;
  $("#card-make").disabled = Boolean(work);
  $("#card-send").hidden = making || !navigator.share;
  $("#card-save").hidden = making;
  $("#card-said").textContent = text || say(ready ? "filmReady" : `${choice.format}For`);
}

const nameOf = (end) => `pi-${choice.design}-${choice.format}.${end}`;
async function file() {
  if (choice.kind !== "still") return new File([ready], nameOf("mp4"), { type: "video/mp4" });
  const blob = await new Promise((done) => $("#card").toBlob(done, "image/png"));
  return new File([blob], nameOf("png"), { type: "image/png" });
}

const loadFonts = () => Promise.all(['700 40px "Familjen Grotesk"', '500 40px "Familjen Grotesk"', '600 40px "Martian Mono"'].map((font) => document.fonts.load(font)));

/** One design as a picture for a message, without the window. */
export async function picture(card, design) {
  await loadFonts();
  const canvas = document.createElement("canvas"), { width, height } = FORMATS.square;
  [canvas.width, canvas.height] = [width, height];
  DESIGNS[design](canvas.getContext("2d"), FORMATS.square, card, COLOURS.forest, Infinity);
  const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
  return new File([blob], "pi.png", { type: "image/png" });
}

/** Opens the window with the designs that suit `next`: see `designs` in cards.js. */
export async function openShare(next, words) {
  content = next;
  say = words.say;
  const [films] = await Promise.all([canFilm(), loadFonts()]);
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

$("#card-make").addEventListener("click", async () => {
  const mine = (work = new AbortController());
  const { design, format } = choice;
  state(say("filmWork", { percent: 0 }));
  try {
    const made = await film((canvas, seconds) => paint(canvas, design, FORMATS[format], 1, seconds), FORMATS[format], choice.kind === "film" ? content.sound : null, {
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
    await navigator.share({ title: content.title, url: location.href });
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
