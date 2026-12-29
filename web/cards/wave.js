import { address, counted, fit, ground, lines, mono, sans, SIDE, write } from "./brush.js";
import { PI } from "../series.js";
import { CAUGHT, push, SLOW } from "../wave.js";

/** Fills the wave of `list` between x and x + width, around the line `middle`. */
function curve(pen, list, x, width, middle, high) {
  const wide = width / list.length, fine = Math.max(2, Math.min(40, wide / 3));
  pen.beginPath();
  pen.moveTo(x, middle);
  list.forEach((digit, i) => {
    for (let n = 0; n <= fine; n++) pen.lineTo(x + (i + n / fine) * wide, middle - push(digit, n / fine) * high);
    pen.lineTo(x + (i + 1) * wide, middle);
  });
  pen.fill();
}

/** The sound wave of the date: noise first, then the repeated date, slower and slower, until its eight digits stand alone. */
export function wave(pen, format, { title, waveText, time, value, digits, beats, way }, colour, seconds) {
  const tall = format.body > 1080;
  ground(pen, format.width, colour.paper);
  const width = format.width - SIDE * 2;
  pen.fillStyle = colour.ink;
  pen.font = sans(fit(pen, title, sans, width, tall ? 110 : 84));
  pen.fillText(title, SIDE - 4, tall ? 150 : 140);

  const middle = tall ? 470 : 375, high = tall ? 270 : 180;
  const date = [...digits].map(Number);
  pen.fillRect(0, middle - 2, format.width, 4);
  if (seconds < CAUGHT) {
    const start = Math.floor(seconds * 30) * 37 % (PI.length - 200);
    curve(pen, [...PI.slice(start, start + 160)].map(Number), 0, format.width, middle, high);
  } else if (seconds < SLOW) {
    // as the reading slows down, fewer and fewer repetitions fit into the picture
    const repeats = 20 ** (1 - (seconds - CAUGHT) / (SLOW - CAUGHT));
    pen.fillStyle = colour.mark;
    const wide = width / repeats;
    const before = Math.ceil(SIDE / wide);
    for (let n = -before; SIDE + n * wide < format.width; n++) curve(pen, date, SIDE + n * wide, wide, middle, high);
  } else {
    const heard = beats.filter((beat) => beat.loud);
    const wide = width / date.length;
    pen.textAlign = "center";
    date.forEach((digit, i) => {
      const since = seconds - heard[i].time;
      pen.fillStyle = colour.mark;
      pen.globalAlpha = since < 0 ? 0.3 : 1;
      curve(pen, [digit], SIDE + i * wide, wide, middle, high * (since > 0 && since < 0.2 ? 1 + Math.sin((since / 0.2) * Math.PI) * 0.1 : 1));
      pen.fillStyle = colour.ink;
      pen.font = mono(Math.min(wide * 0.62, 84));
      // the digit stands on the free side of the line
      pen.fillText(digit, SIDE + (i + 0.5) * wide, digit > 4 ? middle + Math.min(wide * 0.75, 100) : middle - Math.min(wide * 0.3, 40));
    });
    pen.globalAlpha = 1;
    pen.textAlign = "left";
  }
  const base = tall ? 815 : 640, size = tall ? 44 : 36;
  pen.fillStyle = colour.ink;
  pen.font = sans(size, 500);
  const under = write(pen, waveText, SIDE, base, width, size);
  const text = time(counted(value, seconds, 0));
  const large = fit(pen, time(value), sans, width, tall ? 150 : 110);
  pen.font = sans(large);
  pen.fillText(text, SIDE - 4, under + large * 0.72);
  lines(pen, way, SIDE, under + large * 0.72 + (tall ? 62 : 48), width, tall ? 40 : 32);
  address(pen, format, colour.ink);
}
