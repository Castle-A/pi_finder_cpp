import { FIRST_YEAR, LAST_YEAR } from "../dates.js";
import { scene } from "../motion.js";
import { explore } from "./explore.js";

const BILLION = 1e9;
const RUN = 15; // seconds for the pass over the first billion digits
const YEARS = LAST_YEAR - FIRST_YEAR + 1;
const DAYS = 366;
const LEFT = 46, TOP = 26; // room for the names of years and months
const MARK = "#ff6a3d", INK = "#10241d", QUIET = "#a9beb2";
const EARLY = [233, 241, 235], LATE = [62, 104, 86], DARK = [27, 51, 42], FRESH = [255, 106, 61];
const mix = (a, b, t) => a.map((from, i) => from + (b[i] - from) * t);

/** Place of a date in the calendar: always the same column for the same day, also in years without 29 February. */
const columnOf = (date) => Math.round((Date.UTC(2000, date.getUTCMonth(), date.getUTCDate()) - Date.UTC(2000, 0, 1)) / 864e5);

/**
 * Every day from 1900 to 2030 is a dot. It lights up when the pass over the first billion digits reaches it.
 * The positions are the real ones from data/lang.bin. Afterwards the calendar can be explored like a map.
 */
export function calendar(canvas, { load, tell, pick, language }) {
  const sheet = document.createElement("canvas");
  const ink = sheet.getContext("2d", { willReadFrequently: true }); // kept in main memory
  let days, sorted, wide, finished = false, painted = false, marks = [], hover;
  const size = () => ({ columns: wide ? DAYS : YEARS, rows: wide ? YEARS : DAYS });
  const spot = ({ year, column }) => (wide ? [column, year] : [year, column]);
  const written = ({ date }) => date.toISOString().slice(0, 10).split("-").reverse().join(".");

  async function prepare() {
    if (days) return;
    const view = new DataView(await load());
    days = [];
    for (let time = Date.UTC(FIRST_YEAR, 0, 1); time < Date.UTC(LAST_YEAR + 1, 0, 1); time += 864e5) {
      const date = new Date(time);
      days.push({ date, year: date.getUTCFullYear() - FIRST_YEAR, column: columnOf(date), position: view.getUint32(days.length * 12, true) });
    }
    sorted = Uint32Array.from(days, (day) => day.position).filter(Boolean).sort();
    film.restart();
  }

  /** How many days have been found once `read` digits are read. */
  function foundBy(read) {
    let low = 0, high = sorted.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sorted[middle] <= read) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  /** Paints one pixel per day: pale when it comes early in π, dark when it comes late. */
  function colour(read, lately) {
    const { columns, rows } = size();
    sheet.width = columns;
    sheet.height = rows;
    const picture = new ImageData(columns, rows);
    for (const day of days) {
      const [x, y] = spot(day);
      const { position } = day;
      let tone = DARK;
      if (position && position <= read) {
        tone = mix(EARLY, LATE, 1 - Math.exp(-position / 1.4e8));
        if (position > lately) tone = mix(tone, FRESH, (position - lately) / (read - lately));
      }
      picture.data.set([...tone, 255], (y * columns + x) * 4);
    }
    ink.putImageData(picture, 0, 0);
  }

  function axes(pen, width, height, area) {
    const month = new Intl.DateTimeFormat(language(), { month: "short", timeZone: "UTC" });
    const months = Array.from({ length: 12 }, (_, i) => ({ at: columnOf(new Date(Date.UTC(2000, i, 1))), text: month.format(Date.UTC(2000, i, 1)) }));
    const cell = wide ? area.cellY : area.cellX;
    const every = [1, 2, 5, 10, 20, 50].find((n) => n * cell > (wide ? 20 : 46)) ?? 50;
    const years = [];
    for (let year = 0; year < YEARS; year += every) years.push({ at: year, text: `${FIRST_YEAR + year}` });
    pen.fillStyle = INK;
    pen.fillRect(0, 0, width, TOP);
    pen.fillRect(0, 0, LEFT, height);
    pen.fillStyle = QUIET;
    pen.font = '500 13px "Familjen Grotesk", sans-serif';
    pen.textAlign = "left";
    pen.textBaseline = "middle";
    for (const { at, text } of wide ? months : years) {
      const x = area.x + at * area.cellX;
      if (x >= LEFT - 1 && x + pen.measureText(text).width <= width) pen.fillText(text, x, TOP / 2);
    }
    for (const { at, text } of wide ? years : months) {
      const y = area.y + (at + (wide ? 0.5 : 0)) * area.cellY + (wide ? 0 : 7);
      if (y > TOP + 4 && y < height - 4) pen.fillText(text, 0, y);
    }
  }

  function label(pen, width, x, y, text) {
    pen.font = `600 ${width > 640 ? 17 : 13}px "Martian Mono", monospace`;
    pen.textAlign = "left";
    pen.textBaseline = "middle";
    const long = pen.measureText(text).width;
    const start = x + 24 + long < width ? x + 18 : Math.max(LEFT + 6, x - 18 - long);
    pen.fillStyle = INK;
    pen.fillRect(start - 6, y - 14, long + 12, 28);
    pen.fillStyle = MARK;
    pen.fillText(text, start, y + 1);
  }

  const film = scene(canvas, (pen, width, height, seconds) => {
    if (!days) return;
    if (wide !== width > 640) {
      wide = width > 640;
      painted = false;
      map.reset();
    }
    const running = !finished && seconds < RUN;
    if (running || !painted) {
      // starts slowly, because half of all days appear in the first 70 million digits
      const read = running ? BILLION * (seconds / RUN) ** 2.4 : BILLION;
      colour(read, running ? BILLION * Math.max(0, (seconds - 0.7) / RUN) ** 2.4 : BILLION);
      painted = !running;
      tell(read, foundBy(read), days.length);
    }
    const { columns, rows } = size();
    const area = map.area(width, height, columns, rows);
    pen.clearRect(0, 0, width, height);
    pen.save();
    pen.beginPath();
    pen.rect(LEFT, TOP, width - LEFT, height - TOP);
    pen.clip();
    pen.imageSmoothingEnabled = false;
    pen.drawImage(sheet, area.x, area.y, columns * area.cellX, rows * area.cellY);
    const close = Math.min(area.cellX, area.cellY);
    if (close > 7) grid(pen, width, height, area);
    const place = (day) => spot(day).map((at, i) => (i ? area.y + (at + 0.5) * area.cellY : area.x + (at + 0.5) * area.cellX));

    const beat = running ? 0 : 10 + Math.sin(seconds * 4) * 2;
    const shown = running ? [] : marks.length ? marks : days.filter((day) => !day.position);
    if (marks.length === 2 && !running) {
      pen.strokeStyle = MARK;
      pen.lineWidth = 3;
      pen.beginPath();
      for (const day of marks) pen.lineTo(...place(day));
      pen.stroke();
    }
    for (const day of shown) {
      const [x, y] = place(day);
      const near = close > 20;
      pen.beginPath();
      if (near) pen.rect(x - area.cellX / 2, y - area.cellY / 2, area.cellX, area.cellY);
      else pen.arc(x, y, beat, 0, 7);
      pen.fillStyle = INK;
      if (!near) pen.fill();
      pen.strokeStyle = MARK;
      pen.lineWidth = near ? 4 : 3;
      pen.stroke();
      if (near) label(pen, width, x - 18, y + area.cellY / 2 + 17, written(day));
      else label(pen, width, x, y, written(day));
    }
    if (hover && !running) {
      const [x, y] = place(hover);
      pen.strokeStyle = MARK;
      pen.lineWidth = 2;
      pen.strokeRect(x - area.cellX / 2 - 1, y - area.cellY / 2 - 1, area.cellX + 2, area.cellY + 2);
      if (!shown.includes(hover)) label(pen, width, x, y - 26 < TOP + 14 ? y + 30 : y - 26, written(hover));
    }
    pen.restore();
    axes(pen, width, height, area);
  }, { still: () => RUN, keep: true, lost: () => (painted = false), prepare: () => prepare().catch(() => {}) });

  /** Close up, every day gets its edges and, closer still, its date. */
  function grid(pen, width, height, area) {
    const { columns, rows } = size();
    const firstX = Math.max(0, Math.floor((LEFT - area.x) / area.cellX)), lastX = Math.min(columns, Math.ceil((width - area.x) / area.cellX));
    const firstY = Math.max(0, Math.floor((TOP - area.y) / area.cellY)), lastY = Math.min(rows, Math.ceil((height - area.y) / area.cellY));
    pen.strokeStyle = INK;
    pen.lineWidth = Math.min(3, area.cellX * 0.08);
    pen.beginPath();
    for (let x = firstX; x <= lastX; x++) {
      pen.moveTo(area.x + x * area.cellX, 0);
      pen.lineTo(area.x + x * area.cellX, height);
    }
    for (let y = firstY; y <= lastY; y++) {
      pen.moveTo(0, area.y + y * area.cellY);
      pen.lineTo(width, area.y + y * area.cellY);
    }
    pen.stroke();
    if (area.cellX < 42 || area.cellY < 24) return;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `600 ${Math.min(15, area.cellX / 4.6)}px "Martian Mono", monospace`;
    for (const day of days) {
      const [x, y] = spot(day);
      if (x < firstX || x >= lastX || y < firstY || y >= lastY) continue;
      pen.fillStyle = !day.position ? MARK : day.position < 2e8 ? INK : "#e9f1eb";
      pen.fillText(written(day).slice(0, 5), area.x + (x + 0.5) * area.cellX, area.y + (y + 0.5) * area.cellY + 1);
    }
  }

  const at = (column, row) => days?.find((day) => { const [x, y] = spot(day); return x === column && y === row; });
  const finish = () => {
    finished = true;
    film.paint();
  };
  const map = explore(canvas, {
    left: LEFT,
    top: TOP,
    size,
    changed: finish,
    pointed(column, row) {
      const day = at(column, row);
      if (day === hover) return;
      hover = day;
      film.paint();
    },
    picked(column, row) {
      const day = at(column, row);
      if (day) pick(written(day));
    },
  });

  return {
    ...map,
    /** The entry of a day, or undefined while the table is not there. */
    async find({ day, month, year }) {
      await prepare();
      const time = Date.UTC(year, month - 1, day);
      return days.find((entry) => entry.date.getTime() === time);
    },
    /** Marks one or two days and flies there. */
    mark(list, fly = true) {
      marks = list;
      hover = undefined;
      finish();
      if (fly && list.length) map.fly(list.map(spot));
    },
    replay() {
      marks = [];
      hover = undefined;
      finished = painted = false;
      map.reset();
      film.restart();
    },
    paint: film.paint,
  };
}
