import { DAYS, mix, written, YEARS } from "../days.js";
import { address, COUNTED, counted, fit, ground, mono, ramp, sans, SIDE, write } from "./brush.js";

const BILLION = 1e9, FILLED = 4.2;
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const sheets = new Map();

/** One pixel per day, one row per year. `read`: digits read so far. */
function sheet(days, colour, read) {
  let entry = sheets.get(colour);
  if (!entry) {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [DAYS, YEARS];
    const light = rgb(colour.light), late = rgb(colour.late);
    entry = {
      canvas,
      pen: canvas.getContext("2d", { willReadFrequently: true }),
      tones: days.map(({ position }) => mix(light, late, 1 - Math.exp(-position / 1.4e8))),
      dark: mix(rgb(colour.ink), late, 0.25),
      fresh: rgb(colour.mark),
    };
    sheets.set(colour, entry);
  }
  if (entry.read === read) return entry.canvas;
  entry.read = read;
  const { canvas, pen, tones, dark, fresh } = entry;
  const picture = new ImageData(canvas.width, canvas.height);
  days.forEach(({ year, column, position }, i) => {
    let tone = dark;
    if (position && position <= read) tone = read < BILLION && position > read * 0.88 ? mix(tones[i], fresh, (position / read - 0.88) / 0.12) : tones[i];
    picture.data.set([...tone, 255], (year * canvas.width + column) * 4);
  });
  pen.putImageData(picture, 0, 0);
  return canvas;
}

/** All 47,847 days, and one or two of them ringed. In the film they light up in the order in which π contains them. */
export function map(pen, format, { title, place, who = [], value, number, days, marks }, colour, seconds) {
  const tall = format.body > 1080;
  ground(pen, format.width, colour.ink);
  const width = format.width - SIDE * 2;
  const heading = fit(pen, title, sans, width, tall ? 110 : 84);
  pen.fillStyle = colour.light;
  pen.font = sans(heading);
  pen.fillText(title, SIDE - 4, tall ? 150 : 140);

  const top = tall ? 200 : 190, size = (tall ? 800 : 560) - who.length * (tall ? 56 : 20);
  pen.imageSmoothingEnabled = false;
  pen.drawImage(sheet(days, colour, seconds < FILLED ? BILLION * ((seconds + 0.25) / (FILLED + 0.25)) ** 2.4 : BILLION), SIDE, top, width, size);
  const spots = marks.map(({ year, column }) => {
    return [SIDE + ((column + 0.5) / DAYS) * width, top + ((year + 0.5) / YEARS) * size];
  });
  const shown = ramp(seconds, FILLED, FILLED + 0.5);
  if (shown > 0) {
    pen.strokeStyle = colour.mark;
    pen.lineWidth = 7;
    if (spots.length === 2) {
      const [[ax, ay], [bx, by]] = spots;
      const far = ramp(seconds, FILLED + 0.3, COUNTED);
      pen.beginPath();
      pen.moveTo(ax, ay);
      pen.lineTo(ax + (bx - ax) * far, ay + (by - ay) * far);
      pen.stroke();
    }
    pen.textBaseline = "middle";
    spots.forEach(([x, y], i) => {
      pen.globalAlpha = shown;
      pen.beginPath();
      pen.arc(x, y, 24 + (1 - shown) * 160, 0, 7);
      if (shown === 1) {
        pen.fillStyle = colour.ink;
        pen.fill();
      }
      pen.stroke();
      const text = written(marks[i]);
      pen.font = mono(44);
      const long = pen.measureText(text).width;
      const start = x + 60 + long < format.width - SIDE ? x + 44 : x - 44 - long;
      // two days close together: one name above, one below
      const near = spots.length === 2 && Math.abs(spots[0][1] - spots[1][1]) < 80;
      const line = Math.min(top + size - 40, Math.max(top + 40, near ? y + (y < spots[1 - i][1] || (y === spots[1 - i][1] && i === 0) ? -45 : 45) : y));
      pen.fillStyle = colour.ink;
      pen.fillRect(start - 14, line - 36, long + 28, 72);
      pen.fillStyle = colour.mark;
      pen.fillText(text, start, line + 3);
    });
    pen.globalAlpha = 1;
    pen.textBaseline = "alphabetic";
  }
  const large = tall ? 136 : 108, base = top + size + large * 0.98;
  pen.fillStyle = colour.mark;
  pen.font = sans(large);
  pen.fillText(number(counted(value, seconds, FILLED)), SIDE - 4, base);
  pen.fillStyle = colour.light;
  pen.font = sans(tall ? 46 : 36, 500);
  const small = tall ? 46 : 36;
  let line = write(pen, place, SIDE, base + (tall ? 66 : 54), width, small);
  for (const text of who) {
    pen.font = sans(fit(pen, text, (size) => sans(size, 500), width, small), 500);
    line = write(pen, text, SIDE, line, width, small);
  }
  address(pen, format, colour.quiet);
}
