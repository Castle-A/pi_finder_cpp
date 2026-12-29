import { address, fit, ground, lines, mono, ramp, sans, SIDE } from "./brush.js";
import { PI } from "../series.js";

/** π from its first digit on, a jump, and then the date between its real neighbours. */
export function digits(pen, format, { title, later, point, before, digits: date, after, value, beats, way }, colour, seconds) {
  const { body } = format, tall = body > 1080;
  ground(pen, format.width, colour.ink);
  const width = format.width - SIDE * 2, columns = Math.round(width / 58.5), cell = width / columns, size = cell * 1.12, row = cell * 1.42;
  const rows = tall ? 5 : 2;
  // never show more digits than there are before the date
  const shown = Math.min(PI.length, rows * columns - 2, Math.max(0, value - 1 - before.length));
  let y = tall ? 120 : 130;
  pen.textAlign = "center";
  pen.font = mono(size);
  const typed = Math.max(4, (shown + 2) * Math.min(1, seconds / 1.5));
  [...`3${point}${PI.slice(0, shown)}`].forEach((digit, i) => {
    if (i >= typed) return;
    pen.fillStyle = i < 2 ? colour.light : colour.quiet;
    pen.globalAlpha = i < 2 ? 1 : Math.max(0.16, 0.8 - (Math.floor(i / columns) / rows) * 0.75);
    pen.fillText(digit, SIDE + (i % columns + 0.5) * cell, y + Math.floor(i / columns) * row);
  });
  pen.textAlign = "left";
  y += rows * row + (tall ? 34 : 14);
  pen.globalAlpha = ramp(seconds, 0.9, 1.1);
  pen.fillStyle = colour.light;
  pen.font = sans(tall ? 46 : 42, 500);
  pen.fillText(later(Math.round((value - 1 - before.length - shown) * ramp(seconds, 0.9, 1.9))), SIDE, y);
  pen.globalAlpha = 1;

  // digit by digit, each when it is heard
  const line = (text, from, x, base, font, lit) => {
    pen.font = font;
    const step = pen.measureText("0").width;
    [...text].forEach((digit, i) => {
      const since = seconds - beats[from + i].time;
      pen.fillStyle = since >= 0 ? lit : colour.late;
      pen.globalAlpha = since >= 0 ? 1 : 0.35;
      pen.fillText(digit, x + i * step, base - (since > 0 && since < 0.2 && lit === colour.mark ? Math.sin((since / 0.2) * Math.PI) * 14 : 0));
    });
    pen.globalAlpha = 1;
    return step * text.length;
  };
  y += tall ? 106 : 90;
  line(before, 0, SIDE, y, mono(size), colour.faint);
  const large = fit(pen, date, mono, width, tall ? 260 : 190);
  y += large * 0.98;
  const long = line(date, before.length, SIDE - large * 0.03, y, mono(large), colour.mark);
  y += size * 1.5;
  pen.font = mono(size);
  line(after, before.length + date.length, (format.width > 1080 ? SIDE + long : format.width - SIDE) - pen.measureText(after).width, y, mono(size), colour.faint);

  const heading = fit(pen, title, sans, width, tall ? 96 : 82);
  pen.fillStyle = colour.light;
  pen.font = sans(heading);
  pen.fillText(title, SIDE, body - (tall ? 246 : 214));
  lines(pen, way, SIDE, body - (tall ? 168 : 152), width, tall ? 38 : 32);
  address(pen, format, colour.quiet);
}
