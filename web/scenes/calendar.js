import { FIRST_YEAR, LAST_YEAR } from "../dates.js";
import { scene } from "../motion.js";

const BILLION = 1e9;
const RUN = 15, END = 21;
const YEARS = LAST_YEAR - FIRST_YEAR + 1;
const DAYS = 366;

/**
 * Every day from 1900 to 2030 is a dot. It lights up when the pass over the first billion digits reaches it.
 * The positions are the real ones from data/lang.bin.
 */
export function calendar(canvas, { load, tell, labels }) {
  let days, picture, sorted;
  const sheet = document.createElement("canvas");
  let wide;

  async function prepare() {
    if (days) return;
    const view = new DataView(await load());
    const found = [];
    const list = [];
    for (let year = FIRST_YEAR, slot = 0; year <= LAST_YEAR; year++) {
      const length = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 864e5;
      for (let day = 0; day < length; day++, slot++) {
        const position = view.getUint32(slot * 12, true);
        list.push({ year: year - FIRST_YEAR, day, position });
        if (position) found.push(position);
      }
    }
    sorted = Uint32Array.from(found).sort();
    days = list;
  }

  const film = scene(canvas, (pen, width, height, seconds) => {
    if (!days) return;
    const time = seconds % END;
    // starts slowly, because half of all days appear in the first 70 million digits
    const read = BILLION * Math.min(1, time / RUN) ** 2.4;
    if (wide !== width > 640 || !picture) {
      wide = width > 640;
      sheet.width = wide ? DAYS : YEARS;
      sheet.height = wide ? YEARS : DAYS;
      picture = new ImageData(sheet.width, sheet.height);
    }
    const pixels = picture.data;
    pixels.fill(0);
    const lately = BILLION * Math.max(0, Math.min(1, (time - 0.7) / RUN)) ** 2.4;
    for (const { year, day, position } of days) {
      const at = (wide ? year * DAYS + day : day * YEARS + year) * 4;
      const known = position && position <= read;
      const fresh = known ? (position > lately ? (position - lately) / (read - lately) : 0) : 0;
      // from dark green to pale green, by way of orange
      pixels[at] = known ? 169 + (255 - 169) * fresh : 31;
      pixels[at + 1] = known ? 190 + (106 - 190) * fresh : 58;
      pixels[at + 2] = known ? 178 + (61 - 178) * fresh : 48;
      pixels[at + 3] = 255;
    }
    sheet.getContext("2d").putImageData(picture, 0, 0);
    pen.clearRect(0, 0, width, height);
    pen.imageSmoothingEnabled = false;
    pen.drawImage(sheet, 0, 0, width, height);

    let low = 0, high = sorted.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sorted[middle] <= read) low = middle + 1;
      else high = middle;
    }
    tell(read, low, days.length);

    if (time < RUN) return;
    const grow = Math.min(1, (time - RUN) / 0.8);
    const cellX = width / sheet.width, cellY = height / sheet.height;
    for (const { year, day, position } of days) {
      if (position) continue;
      const x = ((wide ? day : year) + 0.5) * cellX, y = ((wide ? year : day) + 0.5) * cellY;
      const beat = 11 + Math.sin(time * 5) * 2.5;
      pen.fillStyle = "#10241d";
      pen.beginPath();
      pen.arc(x, y, beat * grow, 0, 7);
      pen.fill();
      pen.strokeStyle = pen.fillStyle = "#ff6a3d";
      pen.lineWidth = 3;
      pen.stroke();
      pen.beginPath();
      pen.arc(x, y, 3, 0, 7);
      pen.fill();
      const date = new Date(Date.UTC(FIRST_YEAR + year, 0, 1 + day));
      const label = labels(date);
      const size = Math.max(13, Math.min(20, width / 40));
      pen.font = `600 ${size}px "Martian Mono", monospace`;
      const long = pen.measureText(label).width;
      const right = x + 22 + long < width;
      const start = right ? x + 20 : x - 20 - long;
      pen.globalAlpha = grow;
      pen.fillStyle = "#10241d";
      pen.fillRect(start - 6, y - size * 0.85, long + 12, size * 1.7);
      pen.fillStyle = "#ff6a3d";
      pen.textBaseline = "middle";
      pen.fillText(label, start, y + 1);
      pen.globalAlpha = 1;
    }
  }, { still: () => END - 1, prepare: () => prepare().then(() => film.restart(), () => {}) });
}
