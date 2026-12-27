import { address, counted, fit, ground, ramp, sans, SIDE, write } from "./brush.js";

/** A billion digits as a thousand dots of a million each. They light up as far as the day. */
export function dots(pen, format, { title, place, dotText, value, number }, colour, seconds) {
  const { width, body } = format, tall = body > 1080, wide = width > body;
  ground(pen, width, colour.ink);
  const inner = width - SIDE * 2;
  pen.fillStyle = colour.light;
  pen.font = sans(fit(pen, title, sans, inner, tall ? 110 : 84));
  pen.fillText(title, SIDE - 4, tall ? 150 : 130);

  const columns = wide ? 50 : 40, rows = 1000 / columns, top = tall ? 215 : 180;
  const cell = Math.min(inner / columns, (body - top - (tall ? 460 : 340)) / rows);
  const last = Math.ceil(value / 1e6) - 1, lit = (last + 1) * ramp(seconds, 0, 5.4);
  for (let i = 0; i < 1000; i++) {
    const x = SIDE + (i % columns + 0.5) * cell, y = top + (Math.floor(i / columns) + 0.5) * cell;
    const own = i === last && lit >= last + 1;
    pen.fillStyle = own ? colour.mark : i < lit ? colour.light : colour.late;
    pen.beginPath();
    pen.arc(x, y, cell * (own ? 0.75 : 0.34), 0, 7);
    pen.fill();
  }
  const base = body - (tall ? 260 : 195);
  pen.fillStyle = colour.mark;
  pen.font = sans(tall ? 150 : 116);
  pen.fillText(number(counted(value, seconds, 0)), SIDE - 4, base);
  pen.fillStyle = colour.light;
  pen.font = sans(tall ? 42 : 32, 500);
  write(pen, `${place}. ${dotText}`, SIDE, base + (tall ? 66 : 50), inner, tall ? 42 : 32);
  address(pen, format, colour.quiet);
}
