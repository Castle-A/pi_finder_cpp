import { address, counted, fit, ground, lines, ramp, sans, SIDE, write } from "./brush.js";

/** Nothing but the number, as large as it gets: three digits on each line, or all of them on one in a wide picture. */
export function poster(pen, format, { title, place, way = [], order, value }, colour, seconds) {
  const { body } = format, tall = body > 1080, wide = format.width > body * 1.2;
  const width = format.width - SIDE * 2;
  ground(pen, format.width, colour.mark);
  pen.fillStyle = colour.ink;
  const heading = tall ? 80 : 60;
  pen.font = sans(heading);
  const start = write(pen, title, SIDE - 3, tall ? 130 : 116, width, heading, 1.02) - heading * 0.6;

  const inThrees = (digits) => {
    const groups = digits.replace(/\B(?=(\d{3})+$)/g, " ");
    return wide ? [groups] : groups.split(" ");
  };
  const end = body - (tall ? 390 : order ? 335 : 290);
  pen.font = sans(100);
  const final = inThrees(String(value));
  const widest = Math.max(...final.map((group) => pen.measureText(group).width));
  const size = Math.min((width / widest) * 100, (end - start) / (final.length * 0.8), 700);
  pen.font = sans(size);
  // while it counts, every digit keeps its place
  const now = String(counted(value, seconds, 0)).padStart(String(value).length, "0");
  const step = pen.measureText("0").width, gap = pen.measureText(" ").width;
  inThrees(now).forEach((group, i) => {
    const base = end - (final.length - 1 - i) * size * 0.8;
    let x = SIDE - size * 0.04;
    if (now === String(value)) return pen.fillText(group, x, base);
    for (const digit of group) {
      pen.fillText(digit, x, base);
      x += digit === " " ? gap : step;
    }
  });

  pen.globalAlpha = ramp(seconds, 5.2, 5.8);
  pen.font = sans(tall ? 56 : 44);
  const next = write(pen, place, SIDE, end + (tall ? 92 : 76), width, tall ? 56 : 44, 1.1);
  lines(pen, order ? [order, ...way] : way, SIDE, next - (tall ? 4 : 8), width, tall ? 42 : 34);
  pen.globalAlpha = 1;
  address(pen, format, colour.ink);
}
