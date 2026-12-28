import { address, counted, fit, ground, ramp, sans, write } from "./brush.js";
import { gridOf, sprites, STEP, tonesOf } from "./mosaic.js";

const LINE = 10, READ = 4.2; // height of a row of digits, and how long the film writes them. In pixels and seconds.
const masks = new Map();

/** Height of the eyes in the picture, from 0 to 1. Whoever moves the photo puts them there. */
const EYES = 0.42;

/** Which of the small digits carry the date: `low` and `eyes` are large digits made of them, `band` a strip over the eyes. */
function maskOf(date, columns, rows, spot) {
  const key = `${date} ${columns} ${rows} ${spot}`;
  if (masks.has(key)) return masks.get(key);
  if (spot === "band") return Array.from({ length: columns * rows }, (_, i) => Math.abs(Math.floor(i / columns) - Math.round(rows * EYES)) <= 4);
  const canvas = document.createElement("canvas"), width = columns * STEP, height = rows * LINE;
  [canvas.width, canvas.height] = [width, height];
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const heavy = (size) => `800 ${size}px "Martian Mono", monospace`;
  pen.font = heavy(fit(pen, date, heavy, width * 0.9, 999));
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText(date, width / 2, height * (spot === "eyes" ? EYES : 0.9));
  const { data } = pen.getImageData(0, 0, width, height);
  const mask = Array.from({ length: columns * rows }, (_, i) => data[((Math.floor(i / columns) * LINE + LINE / 2) * width + (i % columns) * STEP + STEP / 2) * 4 + 3] > 110);
  if (masks.size > 12) masks.clear();
  masks.set(key, mask);
  return mask;
}

/** The part of the card that the picture takes: above the text, and beside it in a wide card. */
export function frameOf({ width, body }) {
  if (width > body) return { width: body, height: body };
  return { width, height: body - (body > 1080 ? 260 : 220) };
}

/** A photo made of nothing but the first digits of π, in their order. Only their colour, size and weight follow the picture. */
export function face(pen, format, { place, value, number, digits, photo, spot, decimals }, colour, seconds) {
  const { width, body } = format, wide = width > body, tall = body > 1080;
  ground(pen, width, colour.ink);
  if (!decimals) return;
  const frame = frameOf(format);
  const { columns, rows } = gridOf(frame, LINE);
  const tones = tonesOf(photo, frame, columns, rows), mask = maskOf(digits, columns, rows, spot);
  const least = spot === "band" ? 0.12 : 0.55; // the band lets the eyes through
  const light = sprites(pen, colour.ink, colour.light, 0.05), mark = sprites(pen, colour.ink, colour.mark, 0.1);
  const all = columns * rows, read = seconds < READ ? Math.floor(all * (seconds / READ) ** 1.6) : all;
  const shown = ramp(seconds, READ, READ + 0.6);
  for (let i = 0; i < read; i++) {
    const x = (i % columns) * STEP, y = Math.floor(i / columns) * LINE, tone = tones[i], digit = decimals[i];
    const fresh = read < all && i > read - columns * 2;
    if (fresh) mark(digit, 0.6 + 0.4 * tone, x, y);
    else if (!mask[i] || shown < 1) light(digit, tone, x, y);
    if (mask[i] && shown > 0 && !fresh) {
      pen.globalAlpha = shown;
      if (shown < 1) {
        pen.fillStyle = colour.ink;
        pen.fillRect(x, y, STEP, LINE);
      }
      // in the band the date itself is repeated, everywhere else π goes on
      mark(spot === "band" ? digits[(i % columns) % digits.length] : digit, least + (1 - least) * tone, x, y);
      pen.globalAlpha = 1;
    }
  }

  const left = wide ? frame.width + 72 : 72, room = width - left - 72;
  const text = number(counted(value, seconds, 1)), small = tall ? 40 : wide ? 44 : 34;
  const size = fit(pen, number(value), sans, room, wide ? 150 : tall ? 116 : 92);
  const base = wide ? body * 0.52 : body - (tall ? 116 : 106);
  pen.fillStyle = colour.light;
  pen.font = sans(small, 500);
  if (wide) write(pen, place, left, base + small * 1.7, room, small);
  else pen.fillText(place, left, base - size * 0.92, room);
  pen.fillStyle = colour.mark;
  pen.font = sans(size);
  pen.fillText(text, left - 3, base);
  if (wide) {
    pen.save();
    pen.translate(left - 72, 0);
    address(pen, format, colour.quiet);
    pen.restore();
  } else address(pen, { width, body: body + (tall ? 14 : 24) }, colour.quiet);
}
