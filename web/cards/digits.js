import { address, fit, INK, LIGHT, MARK, mono, QUIET, sans, SIDE, WIDTH } from "./brush.js";
import { PI } from "../series.js";

const COLUMNS = 16;

/** π from its first digit on, a jump, and then the date between its real neighbours. */
export function digits(pen, height, { title, later, point, before, digits: date, after, position }) {
  const tall = height > WIDTH;
  pen.fillStyle = INK;
  pen.fillRect(0, 0, WIDTH, height);
  const width = WIDTH - SIDE * 2, cell = width / COLUMNS, size = cell * 1.12, row = cell * 1.42;
  const rows = tall ? 9 : 3;
  // never show more digits than there are before the date
  const shown = Math.min(PI.length, rows * COLUMNS - 2, Math.max(0, position - 1 - before.length));
  let y = tall ? 250 : 130;
  pen.textAlign = "center";
  pen.font = mono(size);
  [...`3${point}${PI.slice(0, shown)}`].forEach((digit, i) => {
    pen.fillStyle = i < 2 ? LIGHT : QUIET;
    pen.globalAlpha = i < 2 ? 1 : Math.max(0.16, 0.8 - (Math.floor(i / COLUMNS) / rows) * 0.75);
    pen.fillText(digit, SIDE + (i % COLUMNS + 0.5) * cell, y + Math.floor(i / COLUMNS) * row);
  });
  pen.globalAlpha = 1;
  pen.textAlign = "left";
  y += rows * row + (tall ? 50 : 14);
  pen.fillStyle = LIGHT;
  pen.font = sans(tall ? 50 : 42, 500);
  pen.fillText(later(position - 1 - before.length - shown), SIDE, y);

  y += tall ? 120 : 90;
  pen.fillStyle = "#587c6b";
  pen.font = mono(size);
  pen.fillText(before, SIDE, y);
  const large = fit(pen, date, mono, width, 260);
  y += large * 0.98;
  pen.fillStyle = MARK;
  pen.font = mono(large);
  pen.fillText(date, SIDE - large * 0.03, y);
  y += size * 1.5;
  pen.fillStyle = "#587c6b";
  pen.font = mono(size);
  pen.textAlign = "right";
  pen.fillText(after, WIDTH - SIDE, y);
  pen.textAlign = "left";

  const heading = fit(pen, title, sans, width, tall ? 100 : 82);
  pen.fillStyle = LIGHT;
  pen.font = sans(heading);
  pen.fillText(title, SIDE, height - (tall ? 300 : 150));
  address(pen, height - (tall ? 140 : 0), QUIET);
}
