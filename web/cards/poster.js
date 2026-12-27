import { address, INK, MARK, sans, SIDE, WIDTH, write } from "./brush.js";

/** Nothing but the number, as large as it gets: three digits on each line. */
export function poster(pen, height, { title, place, line, groups }) {
  const tall = height > WIDTH;
  pen.fillStyle = MARK;
  pen.fillRect(0, 0, WIDTH, height);
  pen.fillStyle = INK;
  const heading = tall ? 84 : 60;
  pen.font = sans(heading);
  const start = write(pen, title, SIDE - 3, tall ? 290 : 116, WIDTH - SIDE * 2, heading, 1.02) - heading * 0.6;

  const end = height - (tall ? 470 : 230);
  pen.font = sans(100);
  const widest = Math.max(...groups.map((group) => pen.measureText(group).width));
  const size = Math.min(((WIDTH - SIDE * 2) / widest) * 100, (end - start) / (groups.length * 0.8), 760);
  pen.font = sans(size);
  groups.forEach((group, i) => pen.fillText(group, SIDE - size * 0.04, end - (groups.length - 1 - i) * size * 0.8));

  pen.font = sans(tall ? 60 : 44);
  const next = write(pen, place, SIDE, end + (tall ? 110 : 76), WIDTH - SIDE * 2, tall ? 60 : 44, 1.1);
  if (line && tall) {
    pen.font = sans(40, 500);
    write(pen, line, SIDE, next + 4, 900, 40);
  }
  address(pen, height - (tall ? 90 : -14), INK);
}
