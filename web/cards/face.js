import { address, counted, fit, ground, lines, ramp, sans, write } from "./brush.js";
import { gridOf, sprites, STEP, tonesOf } from "./mosaic.js";

const LINE = 10, READ = 4.2; // height of a row of digits, and how long the film writes them. In pixels and seconds.
const masks = new Map();

/** Where the date stands: large digits over the lower part of the picture, as true or false for every small one. */
function maskOf(date, columns, rows) {
  const key = `${date} ${columns} ${rows}`;
  if (masks.has(key)) return masks.get(key);
  const canvas = document.createElement("canvas"), width = columns * STEP, height = rows * LINE;
  [canvas.width, canvas.height] = [width, height];
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const heavy = (size) => `800 ${size}px "Martian Mono", monospace`;
  pen.font = heavy(fit(pen, date, heavy, width * 0.9, 999));
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText(date, width / 2, height * 0.9);
  const { data } = pen.getImageData(0, 0, width, height);
  const mask = Array.from({ length: columns * rows }, (_, i) => data[((Math.floor(i / columns) * LINE + LINE / 2) * width + (i % columns) * STEP + STEP / 2) * 4 + 3] > 110);
  if (masks.size > 12) masks.clear();
  masks.set(key, mask);
  return mask;
}

/** The part of the card that the picture takes: above the text, and beside it in a wide card. */
export function frameOf({ width, body }) {
  if (width > body) return { width: body, height: body };
  return { width, height: body - (body > 1080 ? 350 : 290) };
}

/** Where the text starts, so that its date lies in the middle below the large one. `at` is its place in the text. */
function startOf({ length }, at, columns, rows) {
  const place = (rows - 2) * columns + Math.floor((columns - 8) / 2);
  return Math.max(0, Math.min(at - place, length - columns * rows));
}

/**
 * A photo made of nothing but digits of π, in their order: those around the date, or the first ones if `at` is missing.
 * Only their colour, size and weight follow the picture.
 */
export function face(pen, format, { place, dated = place, way = [], value, number, digits, photo, decimals, at }, colour, seconds) {
  const { width, body } = format, wide = width > body, tall = body > 1080;
  ground(pen, width, colour.ink);
  if (!decimals) return;
  const frame = frameOf(format);
  const { columns, rows } = gridOf(frame, LINE);
  const tones = tonesOf(photo, frame, columns, rows), mask = maskOf(digits, columns, rows);
  const light = sprites(pen, colour.ink, colour.light, 0.05), mark = sprites(pen, colour.ink, colour.mark, 0.1);
  const all = columns * rows, read = seconds < READ ? Math.floor(all * (seconds / READ) ** 1.6) : all;
  const start = at === undefined ? 0 : startOf(decimals, at, columns, rows);
  const shown = ramp(seconds, READ, READ + 0.6);
  for (let i = 0; i < read; i++) {
    const x = (i % columns) * STEP, y = Math.floor(i / columns) * LINE, tone = tones[i], digit = decimals[start + i];
    const fresh = read < all && i > read - columns * 2;
    if (fresh) mark(digit, 0.6 + 0.4 * tone, x, y);
    else if (!mask[i] || shown < 1) light(digit, tone, x, y);
    if (mask[i] && shown > 0 && !fresh) {
      pen.globalAlpha = shown;
      if (shown < 1) {
        pen.fillStyle = colour.ink;
        pen.fillRect(x, y, STEP, LINE);
      }
      mark(digit, 0.68 + 0.32 * tone, x, y);
      pen.globalAlpha = 1;
    }
  }
  if (at !== undefined && shown > 0) {
    // the date itself, where π contains it
    pen.globalAlpha = shown;
    pen.textAlign = "center";
    for (let i = at - start; i < at - start + digits.length; i++) {
      const x = (i % columns) * STEP, y = Math.floor(i / columns) * LINE;
      pen.fillStyle = colour.mark;
      pen.fillRect(x, y, STEP + 0.5, LINE);
      pen.fillStyle = colour.ink;
      pen.font = '800 10.5px "Martian Mono", monospace';
      pen.fillText(decimals[start + i], x + STEP / 2, y + 8.7);
    }
    pen.textAlign = "left";
    pen.globalAlpha = 1;
  }

  const left = wide ? frame.width + 72 : 72, room = width - left - 72;
  const text = number(counted(value, seconds, 1)), small = tall ? 40 : wide ? 44 : 34;
  const size = fit(pen, number(value), sans, room, wide ? 150 : tall ? 116 : 92);
  const base = wide ? body * 0.52 : body - (tall ? 116 : 106) - (way.length ? (tall ? 94 : 76) : 0);
  pen.fillStyle = colour.light;
  pen.font = sans(small, 500);
  if (wide) write(pen, dated, left, base + small * 1.7, room, small);
  else pen.fillText(dated, left, base - size * 0.92, room);
  pen.fillStyle = colour.mark;
  pen.font = sans(size);
  pen.fillText(text, left - 3, base);
  pen.fillStyle = colour.light;
  if (wide) lines(pen, way, left, base + small * 3.2, room, 38);
  else lines(pen, way, left, base + (tall ? 58 : 48), room, tall ? 38 : 32);
  if (wide) {
    pen.save();
    pen.translate(left - 72, 0);
    address(pen, format, colour.quiet);
    pen.restore();
  } else address(pen, { width, body: body + (tall ? 14 : 24) }, colour.quiet);
}
