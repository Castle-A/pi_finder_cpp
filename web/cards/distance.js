import { address, counted, fit, ground, lines, mono, ramp, sans, SIDE, write } from "./brush.js";

/** One centimetre for every digit: the way from the decimal point to the day, folded up until it fits into the picture. */
export function distance(pen, format, { far, length, position, value, point, way }, colour, seconds) {
  const { width, body } = format, tall = body > 1080, wide = width > body;
  ground(pen, width, colour.paper);
  pen.fillStyle = colour.ink;
  const size = tall ? 76 : 54;
  pen.font = sans(size);
  const under = write(pen, far, SIDE, tall ? 150 : 116, width - SIDE * 2, size, 1.08) - size;

  // rows that turn round at each end
  const top = under + (tall ? 90 : 70), bottom = body - (tall ? 480 : 420), rows = 5;
  const step = (bottom - top) / (rows - 1), bend = step / 2;
  const left = SIDE + bend, right = width - SIDE - bend, straight = right - left;
  const whole = rows * straight + (rows - 1) * Math.PI * bend;
  const track = (length) => {
    pen.beginPath();
    pen.moveTo(left, top);
    let end = [left, top];
    for (let row = 0; row < rows && length > 0; row++) {
      const forward = row % 2 === 0, y = top + row * step, go = Math.min(length, straight);
      const from = forward ? left : right, to = from + (forward ? go : -go);
      pen.lineTo(to, y);
      end = [to, y];
      length -= straight;
      if (length <= 0 || row === rows - 1) break;
      const angle = Math.min(length / bend, Math.PI), sign = forward ? 1 : -1;
      pen.arc(to, y + bend, bend, -Math.PI / 2, -Math.PI / 2 + sign * angle, !forward);
      end = [to + sign * Math.sin(angle) * bend, y + bend - Math.cos(angle) * bend];
      length -= Math.PI * bend;
    }
    pen.stroke();
    return end;
  };
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = tall ? 30 : 24;
  pen.strokeStyle = colour.quiet;
  pen.globalAlpha = 0.45;
  track(whole);
  pen.globalAlpha = 1;
  pen.strokeStyle = colour.ink;
  const [x, y] = track(Math.max(1, whole * ramp(seconds, 0, 5.4)));
  pen.fillStyle = colour.mark;
  pen.beginPath();
  pen.arc(x, y, tall ? 34 : 28, 0, 7);
  pen.fill();
  pen.fillStyle = colour.paper;
  pen.beginPath();
  pen.arc(left, top, tall ? 7 : 6, 0, 7);
  pen.fill();
  if (point) {
    pen.fillStyle = colour.ink;
    pen.font = mono(tall ? 38 : 32);
    pen.fillText(`3${point}`, left - 10, top + (tall ? 62 : 52));
  }

  const large = fit(pen, length(value), sans, wide ? 1300 : width - SIDE * 2, tall ? 160 : 140), base = body - (tall ? 290 : 230);
  pen.fillStyle = colour.ink;
  pen.font = sans(large);
  pen.fillText(length(counted(value, seconds, 0)), SIDE - 4, base);
  // the distance itself is the large number, so only the cities follow
  lines(pen, [...way.slice(1), position], SIDE, base + (tall ? 74 : 56), width - SIDE * 2, tall ? 44 : 36);
  address(pen, format, colour.ink);
}
