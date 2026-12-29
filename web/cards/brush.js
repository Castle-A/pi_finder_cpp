/**
 * Everything the designs have in common.
 * The picture is as large as the network shows it. A design is drawn into the part that is `width` × `body` large:
 * in a story it starts at `top`, because the apps lay their own buttons over the upper and lower edge.
 */
export const FORMATS = {
  story: { width: 1080, height: 1920, body: 1350, top: 200 },
  portrait: { width: 1080, height: 1350, body: 1350, top: 0 },
  square: { width: 1080, height: 1080, body: 1080, top: 0 },
  wide: { width: 1920, height: 1080, body: 1080, top: 0 },
};
export const SIDE = 72;
export const ADDRESS = "castle-a.github.io/pi_finder_cpp";

/** paper and ink are the two grounds, mark is the date, quiet and faint are the other digits. */
export const COLOURS = {
  forest: { paper: "#cfdcd2", ink: "#10241d", light: "#e9f1eb", mark: "#ff6a3d", quiet: "#a9beb2", faint: "#587c6b", late: "#3e6856" },
  night: { paper: "#cbd8ee", ink: "#0e1a3a", light: "#edf2fc", mark: "#ffc42e", quiet: "#a3b3d6", faint: "#5a6da0", late: "#34487f" },
  cherry: { paper: "#f4d3d6", ink: "#3a0a1c", light: "#fdeef0", mark: "#ff6f7d", quiet: "#d9a5b1", faint: "#965468", late: "#74304a" },
};

export const sans = (size, weight = 700) => `${weight} ${size}px "Familjen Grotesk", sans-serif`;
export const mono = (size, weight = 600) => `${weight} ${size}px "Martian Mono", monospace`;

/** The films: when the number has been counted up, and the end. In seconds. */
export const COUNTED = 5.4, END = 8;
/** From 0 to 1 between the moments `from` and `to`, slower towards the end. A still picture is at Infinity. */
export const ramp = (seconds, from, to) => 1 - (1 - Math.min(1, Math.max(0, (seconds - from) / (to - from)))) ** 3;
/** The number as far as it has been counted up. */
export const counted = (value, seconds, from = 2.6) => Math.round(value * ramp(seconds, from, COUNTED));

/** Largest size, up to `most`, at which `text` fits into `width`. `font` is sans or mono. */
export function fit(pen, text, font, width, most) {
  pen.font = font(100);
  return Math.min(most, (width / pen.measureText(text).width) * 100);
}

/** Writes `text` in lines of at most `width`. `y` is the first baseline. Returns the baseline after the last line. */
export function write(pen, text, x, y, width, size, height = 1.2) {
  let line = "";
  for (const word of text.split(" ")) {
    const longer = line ? `${line} ${word}` : word;
    if (line && pen.measureText(longer).width > width) {
      pen.fillText(line, x, y);
      y += size * height;
      line = word;
    } else line = longer;
  }
  pen.fillText(line, x, y);
  return y + size * height;
}

/** One line below the other, each as small as it has to be. `y` is the first baseline. Returns the baseline after the last. */
export function lines(pen, texts, x, y, width, size, weight = 500) {
  const font = (size) => sans(size, weight);
  for (const text of texts) {
    pen.font = font(fit(pen, text, font, width, size));
    pen.fillText(text, x, y);
    y += size * 1.24;
  }
  return y;
}

/** One colour for everything, beyond the edges of the design too. */
export function ground(pen, width, colour) {
  pen.fillStyle = colour;
  pen.fillRect(0, -2000, width, 6000);
}

export function address(pen, { width, body }, colour) {
  pen.fillStyle = colour;
  pen.font = sans(34, 500);
  pen.fillText(ADDRESS, pen.textAlign === "center" ? width / 2 : SIDE, body - 64);
}
