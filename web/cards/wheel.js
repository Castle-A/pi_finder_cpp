import { address, counted, ground, mono, ramp, sans, SIDE, write } from "./brush.js";
import { PI } from "../series.js";
import { CAUGHT, SLOW } from "../wave.js";

/** The disc from the top of the page: the date stands on the rim between its real neighbours. */
export function wheel(pen, format, { title, place, value, number, line, before, rim: digits, after, beats }, colour, seconds) {
  const { width, body } = format, tall = body > 1080;
  ground(pen, width, colour.paper);
  pen.fillStyle = colour.ink;
  pen.font = sans(tall ? 136 : 112);
  write(pen, title, SIDE - 6, tall ? 170 : 156, width - SIDE * 2, tall ? 136 : 112, 0.95);

  const top = tall ? 520 : 440, radius = width * 0.93, size = 96, rim = radius - size * 1.1;
  pen.beginPath();
  pen.arc(width / 2, top + radius, radius, 0, 7);
  pen.fill();
  pen.fillRect(0, top + radius, width, 3000);
  const way = seconds < Infinity ? PI.slice(0, 160) : "";
  const tape = way + before + digits + after;
  const start = way.length + before.length;
  const goal = start + (digits.length - 1) / 2;
  const centre = 4 + (goal - 4) * ramp(seconds, 0, SLOW);
  const at = seconds < Infinity ? centre : goal;
  pen.font = mono(size);
  pen.textAlign = "center";
  const reach = width / 108;
  for (let i = Math.max(0, Math.floor(at - reach)); i < Math.min(tape.length, at + reach); i++) {
    const angle = ((i - at) * size * 0.79) / rim;
    const marked = i >= start && i < start + digits.length;
    // every digit of the date jumps a little when it is heard
    const since = marked ? seconds - beats[i - way.length].time : -1;
    const lit = marked && since >= 0;
    pen.save();
    pen.translate(width / 2, top + radius);
    pen.rotate(angle);
    pen.globalAlpha = lit ? 1 : Math.max(0.2, 0.75 - Math.abs(angle) * (width / 1080));
    pen.fillStyle = lit ? colour.mark : colour.light;
    pen.fillText(tape[i], 0, -rim - (lit && since < 0.2 ? Math.sin((since / 0.2) * Math.PI) * 26 : 0));
    pen.restore();
  }
  const middle = top + (tall ? 330 : 290);
  pen.fillStyle = colour.light;
  pen.font = sans(tall ? 50 : 42, 500);
  pen.fillText(place, width / 2, middle);
  pen.fillStyle = colour.mark;
  pen.font = sans(tall ? 146 : 124);
  pen.fillText(number(counted(value, seconds, CAUGHT)), width / 2, middle + (tall ? 136 : 118));
  pen.fillStyle = colour.light;
  pen.font = sans(tall ? 42 : 34, 500);
  pen.globalAlpha = ramp(seconds, 5.4, 6.2);
  write(pen, line, width / 2, middle + (tall ? 226 : 178), tall ? 760 : 940, tall ? 42 : 34);
  pen.globalAlpha = 1;
  address(pen, format, colour.quiet);
  pen.textAlign = "left";
}
