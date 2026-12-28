/** What the portrait is put together from: the light and dark of a photo, and small ready-made digits. */
export const STEP = 8; // width of one digit
const LEVELS = 24;

export const gridOf = ({ width, height }, line) => ({ columns: Math.floor(width / STEP), rows: Math.floor(height / line) });

/** The part of the photo inside the frame: as large as it goes, then `zoom` times closer. `x` and `y` are its middle, from 0 to 1. */
export function cropOf({ canvas, x, y, zoom }, { width, height }) {
  const scale = Math.max(width / canvas.width, height / canvas.height) * zoom;
  const [w, h] = [width / scale, height / scale];
  const inside = (middle, part, whole) => Math.min(whole - part, Math.max(0, middle * whole - part / 2));
  return { x: inside(x, w, canvas.width), y: inside(y, h, canvas.height), w, h };
}

/** Without a photo: head and shoulders, so that everybody sees what belongs here. */
function nobody(pen, width, height) {
  const shade = pen.createRadialGradient(width * 0.42, height * 0.3, 0, width * 0.5, height * 0.42, height * 0.62);
  shade.addColorStop(0, "#fff");
  shade.addColorStop(1, "#333");
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = shade;
  pen.beginPath();
  pen.ellipse(width / 2, height * 0.38, height * 0.2, height * 0.26, 0, 0, 7);
  pen.fill();
  pen.fillRect(width / 2 - height * 0.09, height * 0.5, height * 0.18, height * 0.25);
  pen.beginPath();
  pen.ellipse(width / 2, height * 1.06, height * 0.42, height * 0.36, 0, 0, 7);
  pen.fill();
}

const clamp = (value) => Math.min(1, Math.max(0, value));

/** Mean of the square around every place, from the sums of all places before. */
function blurred(tones, columns, rows, reach) {
  const wide = columns + 1, sums = new Float64Array(wide * (rows + 1));
  for (let y = 0; y < rows; y++)
    for (let x = 0, row = 0; x < columns; x++) {
      row += tones[y * columns + x];
      sums[(y + 1) * wide + x + 1] = sums[y * wide + x + 1] + row;
    }
  return tones.map((_, i) => {
    const x = i % columns, y = Math.floor(i / columns);
    const [a, b, c, d] = [Math.max(0, x - reach), Math.min(columns, x + reach + 1), Math.max(0, y - reach), Math.min(rows, y + reach + 1)];
    return (sums[d * wide + b] - sums[c * wide + b] - sums[d * wide + a] + sums[c * wide + a]) / ((b - a) * (d - c));
  });
}

/** Light from 0 to 1 for every digit. The middle, where the face is, decides what counts as light and dark. */
function measure(photo, frame, columns, rows) {
  const canvas = document.createElement("canvas"), fine = 3;
  const [width, height] = [columns * fine, rows * fine];
  [canvas.width, canvas.height] = [width, height];
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (photo) {
    const { x, y, w, h } = cropOf(photo, frame);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(photo.canvas, x, y, w, h, 0, 0, width, height);
  } else nobody(pen, width, height);
  const { data } = pen.getImageData(0, 0, width, height);
  const raw = new Float32Array(columns * rows);
  for (let i = 0; i < width * height; i++) {
    const at = Math.floor(Math.floor(i / width) / fine) * columns + Math.floor((i % width) / fine);
    raw[at] += (0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2]) / 255 / fine ** 2;
  }
  // 0 in the middle, 1 at the edge of an oval around it
  const away = (i) => Math.hypot(((i % columns) / columns - 0.5) / 0.5, (Math.floor(i / columns) / rows - 0.45) / 0.6);
  const middle = raw.filter((_, i) => away(i) < 0.6).sort();
  const low = middle[Math.floor(middle.length * 0.02)], high = Math.max(low + 0.1, middle[Math.floor(middle.length * 0.985)]);
  const tones = raw.map((tone) => clamp((tone - low) / (high - low)));
  // a bright wall would outshine the face: the brighter the edge, the more it fades
  const edge = tones.filter((_, i) => away(i) > 1 && i < tones.length * 0.6);
  const glare = photo ? clamp((edge.reduce((sum, tone) => sum + tone, 0) / edge.length - 0.25) / 0.45) : 0;
  const around = blurred(tones, columns, rows, Math.round(columns / 14));
  return tones.map((tone, i) => clamp(tone + (tone - around[i]) * 0.7) ** 1.1 * (1 - glare * 0.8 * clamp((away(i) - 0.6) / 0.5)));
}

let known = {};
export function tonesOf(photo, frame, columns, rows) {
  const { x, y, zoom, canvas } = photo ?? {};
  if (known.canvas !== canvas || known.at !== `${x} ${y} ${zoom}`) known = { canvas, at: `${x} ${y} ${zoom}`, sizes: new Map() };
  const size = `${columns} ${rows}`;
  if (!known.sizes.has(size)) known.sizes.set(size, measure(photo, frame, columns, rows));
  return known.sizes.get(size);
}

const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const sheets = new Map();

/** The ten digits in every shade between two colours, drawn once: a film needs 15,000 of them in every frame. */
export function sprites(pen, from, to, least) {
  const { a: scale } = pen.getTransform(), size = Math.ceil(STEP * 2 * scale), key = `${from} ${to} ${scale}`;
  let sheet = sheets.get(key);
  if (!sheet) {
    sheet = document.createElement("canvas");
    [sheet.width, sheet.height] = [size * 10, size * LEVELS];
    const own = sheet.getContext("2d");
    own.textAlign = "center";
    own.textBaseline = "middle";
    for (let level = 0; level < LEVELS; level++) {
      const tone = level / (LEVELS - 1), part = least + (1 - least) * tone;
      own.fillStyle = `rgb(${rgb(from).map((value, i) => Math.round(value + (rgb(to)[i] - value) * part))})`;
      own.font = `${Math.round(200 + 600 * tone)} ${STEP * scale * (1.12 + 0.42 * tone)}px "Martian Mono", monospace`;
      for (let digit = 0; digit < 10; digit++) own.fillText(digit, (digit + 0.5) * size, (level + 0.5) * size);
    }
    if (sheets.size > 11) sheets.clear();
    sheets.set(key, sheet);
  }
  const drawn = size / scale;
  return (digit, tone, x, y) => pen.drawImage(sheet, digit * size, Math.round(tone * (LEVELS - 1)) * size, size, size, x + STEP / 2 - drawn / 2, y + 5 - drawn / 2, drawn, drawn);
}
