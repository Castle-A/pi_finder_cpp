import { address, INK, LIGHT, MARK, mono, PAPER, sans, SIDE, WIDTH, write } from "./brush.js";

/** The disc from the top of the page: the date stands on the rim between its real neighbours. */
export function wheel(pen, height, { title, place, big, line, before, digits, after }) {
  const tall = height > WIDTH;
  pen.fillStyle = PAPER;
  pen.fillRect(0, 0, WIDTH, height);
  pen.fillStyle = INK;
  pen.font = sans(tall ? 156 : 112);
  write(pen, title, SIDE - 6, tall ? 330 : 156, WIDTH - SIDE * 2, tall ? 156 : 112, 0.95);

  const top = tall ? 800 : 440, radius = 1000, size = 96, rim = radius - size * 1.1;
  pen.beginPath();
  pen.arc(WIDTH / 2, top + radius, radius, 0, 7);
  pen.fill();
  pen.fillRect(0, top + radius, WIDTH, height);
  const tape = before + digits + after;
  const centre = before.length + (digits.length - 1) / 2;
  pen.font = mono(size);
  pen.textAlign = "center";
  [...tape].forEach((digit, i) => {
    const angle = ((i - centre) * size * 0.79) / rim;
    const marked = i >= before.length && i < before.length + digits.length;
    pen.save();
    pen.translate(WIDTH / 2, top + radius);
    pen.rotate(angle);
    pen.globalAlpha = marked ? 1 : Math.max(0.2, 0.75 - Math.abs(angle));
    pen.fillStyle = marked ? MARK : LIGHT;
    pen.fillText(digit, 0, -rim);
    pen.restore();
  });
  const middle = top + (tall ? 420 : 290);
  pen.fillStyle = LIGHT;
  pen.font = sans(tall ? 52 : 42, 500);
  pen.fillText(place, WIDTH / 2, middle);
  pen.fillStyle = MARK;
  pen.font = sans(tall ? 156 : 124);
  pen.fillText(big, WIDTH / 2, middle + (tall ? 150 : 118));
  pen.fillStyle = LIGHT;
  pen.font = sans(tall ? 44 : 34, 500);
  write(pen, line, WIDTH / 2, middle + (tall ? 250 : 180), tall ? 760 : 900, tall ? 44 : 34);
  if (tall) address(pen, height - 100, LIGHT);
  pen.textAlign = "left";
}
