import { WIDTH } from "./cards/brush.js";
import { digits } from "./cards/digits.js";
import { map } from "./cards/map.js";
import { poster } from "./cards/poster.js";
import { wheel } from "./cards/wheel.js";

const $ = (selector) => document.querySelector(selector);
const DESIGNS = { wheel, digits, map, poster };
const HEIGHTS = { story: 1920, square: 1080 };
let content, design, format = "story";

function paint(canvas, name, height, width) {
  canvas.width = width;
  canvas.height = Math.round((width * height) / WIDTH);
  const pen = canvas.getContext("2d");
  pen.scale(width / WIDTH, width / WIDTH);
  DESIGNS[name](pen, height, content);
}

function draw() {
  paint($("#card"), design, HEIGHTS[format], WIDTH);
  for (const button of document.querySelectorAll("[data-design]")) {
    button.hidden = !content.designs.includes(button.dataset.design);
    if (!button.hidden) paint(button.querySelector("canvas"), button.dataset.design, HEIGHTS.square, 240);
    button.setAttribute("aria-pressed", button.dataset.design === design);
  }
  for (const button of document.querySelectorAll("[data-format]")) button.setAttribute("aria-pressed", button.dataset.format === format);
}

/** The picture as a file. It is made here in the browser and goes nowhere by itself. */
const file = () =>
  new Promise((done, failed) =>
    $("#card").toBlob((blob) => (blob ? done(new File([blob], `pi-${design}-${format}.png`, { type: "image/png" })) : failed(new Error("no picture"))), "image/png"),
  );

/** Opens the window with the designs that suit `next`: see `designs` in cards.js. */
export async function openShare(next) {
  content = next;
  if (!content.designs.includes(design)) design = content.designs[0];
  await Promise.all(['700 40px "Familjen Grotesk"', '500 40px "Familjen Grotesk"', '600 40px "Martian Mono"'].map((font) => document.fonts.load(font)));
  draw();
  const probe = new File([""], "pi.png", { type: "image/png" });
  $("#card-send").hidden = !navigator.canShare?.({ files: [probe] });
  $("#share").showModal();
}

for (const button of document.querySelectorAll("[data-design]"))
  button.addEventListener("click", () => {
    design = button.dataset.design;
    draw();
  });
for (const button of document.querySelectorAll("[data-format]"))
  button.addEventListener("click", () => {
    format = button.dataset.format;
    draw();
  });
async function save() {
  const url = URL.createObjectURL(await file());
  Object.assign(document.createElement("a"), { href: url, download: `pi-${design}-${format}.png` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
$("#card-save").addEventListener("click", save);
$("#card-send").addEventListener("click", async () => {
  try {
    await navigator.share({ files: [await file()] });
  } catch (error) {
    if (error.name !== "AbortError") save();
  }
});
$("#card-close").addEventListener("click", () => $("#share").close());
$("#share").addEventListener("click", (event) => event.target === event.currentTarget && event.target.close());
