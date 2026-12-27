import { reads } from "../kmp.js";
import { scene } from "../motion.js";
import { PI } from "../series.js";

const COUNT = 640;
const SECONDS = 4; // for the search that never goes back
const TRACKS = {
  pi: { pattern: "999983", text: PI.slice(0, COUNT) },
  nines: { pattern: "99999998", text: `${"9".repeat(COUNT - 1)}8` },
};
const QUIET = "#587c6b", LIGHT = "#e9f1eb", INK = "#10241d";
const mix = (a, b, t) => `rgb(${a.map((from, i) => Math.round(from + (b[i] - from) * t))})`;
/** Read once: green. Read again and again: more and more orange. */
const heat = (times) => mix([51, 90, 74], [255, 106, 61], Math.min(1, (times - 1) / 6));

/** Two searches in the same digits, both with the same number of comparisons per second. */
export function race(canvas, { labels, number }) {
  let track;
  const film = scene(canvas, (pen, width, height, seconds) => {
    if (!track) return;
    const wide = width > 700;
    const gap = wide ? 40 : 28;
    const lane = { width: wide ? (width - gap) / 2 : width, height: wide ? height : (height - gap) / 2 };
    const done = Math.floor((seconds / SECONDS) * track.lanes[1].length);
    pen.clearRect(0, 0, width, height);
    track.lanes.forEach((order, i) => {
      const left = wide ? i * (lane.width + gap) : 0, top = wide ? 0 : i * (lane.height + gap);
      const steps = Math.min(done, order.length);
      const times = new Uint8Array(COUNT);
      for (let n = 0; n < steps; n++) times[order[n]]++;
      pen.textAlign = "left";
      pen.textBaseline = "alphabetic";
      pen.fillStyle = LIGHT;
      pen.font = '600 18px "Familjen Grotesk", sans-serif';
      pen.fillText(labels().names[i], left, top + 18);
      pen.fillStyle = "#ff6a3d";
      pen.font = '600 24px "Martian Mono", monospace';
      const count = number(steps);
      pen.fillText(count, left, top + 52);
      pen.fillStyle = "#a9beb2";
      pen.font = '500 16px "Familjen Grotesk", sans-serif';
      pen.fillText(steps === order.length ? labels().finished : labels().unit, left + count.length * 18.6 + 12, top + 51);

      const columns = 32, rows = COUNT / columns;
      const cellX = lane.width / columns, cellY = (lane.height - 70) / rows;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.font = `600 ${Math.min(cellX * 0.95, cellY * 0.72)}px "Martian Mono", monospace`;
      const now = steps < order.length ? order[steps] : -1;
      for (let n = 0; n < COUNT; n++) {
        const x = left + (n % columns) * cellX, y = top + 70 + Math.floor(n / columns) * cellY;
        if (times[n]) {
          pen.fillStyle = heat(times[n]);
          pen.fillRect(x, y, cellX + 0.5, cellY + 0.5);
        }
        if (n === now) {
          pen.fillStyle = LIGHT;
          pen.fillRect(x, y, cellX, cellY);
        }
        pen.fillStyle = n === now || times[n] > 3 ? INK : times[n] ? LIGHT : QUIET;
        pen.fillText(track.text[n], x + cellX / 2, y + cellY / 2 + 1);
      }
    });
  }, { still: () => 60 });
  return {
    /** Starts with "pi" or "nines". Returns how many comparisons each search needs. */
    start(name) {
      const { pattern, text } = TRACKS[name];
      track = { text, lanes: reads(pattern, text) };
      film.restart();
      return track.lanes.map((order) => order.length);
    },
    paint: film.paint,
  };
}
