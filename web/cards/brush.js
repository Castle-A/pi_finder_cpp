/** Everything the four designs have in common. All sizes are for a picture 1080 pixels wide. */
export const WIDTH = 1080;
export const SIDE = 72;
export const PAPER = "#cfdcd2", INK = "#10241d", LIGHT = "#e9f1eb", MARK = "#ff6a3d", QUIET = "#a9beb2", SOFT = "#41584e";
export const ADDRESS = "castle-a.github.io/pi_finder_cpp";

export const sans = (size, weight = 700) => `${weight} ${size}px "Familjen Grotesk", sans-serif`;
export const mono = (size, weight = 600) => `${weight} ${size}px "Martian Mono", monospace`;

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

export function address(pen, height, colour) {
  pen.fillStyle = colour;
  pen.font = sans(34, 500);
  pen.fillText(ADDRESS, pen.textAlign === "center" ? WIDTH / 2 : SIDE, height - 64);
}
