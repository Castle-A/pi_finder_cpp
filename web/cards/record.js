import { address, counted, fit, ground, lines, ramp, sans, SIDE, write } from "./brush.js";

const BILLION = 1e9;

/** π as a record: a billion digits from the rim to the label, and the needle where the day is heard. */
export function record(pen, format, { waveText, time, position, value, way }, colour, seconds) {
  const { width, body } = format, tall = body > 1080, wide = width > body;
  ground(pen, width, colour.ink);
  const radius = tall ? 290 : wide ? 420 : 220;
  const [x, y] = tall ? [width / 2, 600] : wide ? [width - SIDE - radius, body / 2] : [width / 2, 465];
  const column = wide ? width - radius * 2 - SIDE * 3 : width - SIDE * 2;
  const size = tall ? 56 : wide ? 64 : 42;
  pen.fillStyle = colour.light;
  pen.font = sans(size);
  write(pen, waveText, SIDE, tall ? 140 : wide ? 170 : 116, column, size, 1.15);

  const turn = Math.min(seconds, 8) * 2.4;
  pen.save();
  pen.translate(x, y);
  const circle = (r) => {
    pen.beginPath();
    pen.arc(0, 0, r, 0, Math.PI * 2);
  };
  pen.fillStyle = colour.late;
  circle(radius);
  pen.fill();
  const label = radius * 0.32;
  pen.strokeStyle = colour.ink;
  pen.lineWidth = 1.5;
  for (let r = label + 12; r < radius - 4; r += radius / 42) {
    pen.globalAlpha = 0.5;
    circle(r);
    pen.stroke();
  }
  // the light on the grooves stands still, the label turns
  pen.fillStyle = colour.light;
  pen.globalAlpha = 0.13;
  for (const angle of [-0.9, Math.PI - 0.9]) {
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.arc(0, 0, radius, angle - 0.22, angle + 0.22);
    pen.fill();
  }
  pen.globalAlpha = 1;
  // the groove in which the day lies, and the needle in it
  const groove = radius - 8 - (radius - 8 - label - 12) * ((value * ramp(seconds, 0, 5.4)) / BILLION);
  pen.strokeStyle = colour.mark;
  pen.lineWidth = 6;
  circle(groove);
  pen.stroke();
  pen.fillStyle = colour.mark;
  circle(label);
  pen.fill();
  pen.beginPath();
  pen.arc(groove * Math.SQRT1_2, -groove * Math.SQRT1_2, radius * 0.055, 0, 7);
  pen.fill();
  pen.rotate(seconds < Infinity ? turn : 0);
  pen.fillStyle = colour.ink;
  pen.font = sans(label * 1.3);
  pen.textAlign = "center";
  pen.fillText("π", 0, label * 0.36);
  pen.restore();

  const large = fit(pen, time(value), sans, column, tall ? 160 : wide ? 170 : 130), base = tall ? 1050 : wide ? 660 : 820;
  pen.fillStyle = colour.mark;
  pen.font = sans(large);
  pen.fillText(time(counted(value, seconds, 0)), SIDE - 4, base);
  pen.fillStyle = colour.light;
  lines(pen, [position, ...way], SIDE, base + (tall ? 58 : 48), column, tall ? 38 : 32);
  address(pen, format, colour.quiet);
}
