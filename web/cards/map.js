import { DARK, DAYS, toneOf, written, YEARS } from "../days.js";
import { address, fit, INK, LIGHT, MARK, mono, QUIET, sans, SIDE, WIDTH, write } from "./brush.js";

const sheets = new Map();
/** One pixel per day. Years run across the tall picture and down the square one. */
function sheet(days, tall) {
  if (sheets.has(tall)) return sheets.get(tall);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = tall ? [YEARS, DAYS] : [DAYS, YEARS];
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const picture = new ImageData(canvas.width, canvas.height);
  for (const { year, column, position } of days) {
    const [x, y] = tall ? [year, column] : [column, year];
    picture.data.set([...(position ? toneOf(position) : DARK), 255], (y * canvas.width + x) * 4);
  }
  pen.putImageData(picture, 0, 0);
  sheets.set(tall, canvas);
  return canvas;
}

/** All 47,847 days, and one or two of them ringed. */
export function map(pen, height, { title, place, big, days, marks }) {
  const tall = height > WIDTH;
  pen.fillStyle = INK;
  pen.fillRect(0, 0, WIDTH, height);
  const width = WIDTH - SIDE * 2;
  const heading = fit(pen, title, sans, width, tall ? 120 : 84);
  pen.fillStyle = LIGHT;
  pen.font = sans(heading);
  pen.fillText(title, SIDE - 4, tall ? 300 : 140);

  const top = tall ? 370 : 190, size = tall ? 1040 : 560;
  const picture = sheet(days, tall);
  pen.imageSmoothingEnabled = false;
  pen.drawImage(picture, SIDE, top, width, size);
  const spots = marks.map(({ year, column }) => {
    const [x, y] = tall ? [year / YEARS, column / DAYS] : [column / DAYS, year / YEARS];
    return [SIDE + x * width, top + y * size];
  });
  pen.strokeStyle = MARK;
  pen.lineWidth = 7;
  if (spots.length === 2) {
    pen.beginPath();
    for (const spot of spots) pen.lineTo(...spot);
    pen.stroke();
  }
  pen.textBaseline = "middle";
  spots.forEach(([x, y], i) => {
    pen.beginPath();
    pen.arc(x, y, 24, 0, 7);
    pen.fillStyle = INK;
    pen.fill();
    pen.stroke();
    const text = written(marks[i]);
    pen.font = mono(44);
    const long = pen.measureText(text).width;
    const start = x + 60 + long < WIDTH - SIDE ? x + 44 : x - 44 - long;
    // two days close together: one name above, one below
    const near = spots.length === 2 && Math.abs(spots[0][1] - spots[1][1]) < 80;
    const line = Math.min(top + size - 40, Math.max(top + 40, near ? y + (y < spots[1 - i][1] || (y === spots[1 - i][1] && i === 0) ? -45 : 45) : y));
    pen.fillRect(start - 14, line - 36, long + 28, 72);
    pen.fillStyle = MARK;
    pen.fillText(text, start, line + 3);
  });
  pen.textBaseline = "alphabetic";
  const number = tall ? 150 : 108, base = top + size + number * (tall ? 1 : 0.95);
  pen.fillStyle = MARK;
  pen.font = sans(number);
  pen.fillText(big, SIDE - 4, base);
  pen.fillStyle = LIGHT;
  pen.font = sans(tall ? 46 : 36, 500);
  write(pen, place, SIDE, base + (tall ? 78 : 58), width, tall ? 46 : 36);
  address(pen, height - (tall ? 100 : -14), QUIET);
}
