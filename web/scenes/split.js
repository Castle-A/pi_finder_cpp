import { PI } from "../series.js";
import { scene } from "../motion.js";

const CORES = ["#ff6a3d", "#ffc0a6", "#a9beb2", "#587c6b"];
const LEAVES = 16;
const ROOT = 6.6, DIVIDE = 7.6, WRITE = 8.4, END = 14;
const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

/** The order in which split() works: each core finishes its own quarter first, then the halves meet. */
const JOBS = [];
for (let core = 0; core < 4; core++) {
  let time = 0.3;
  const run = (level, index) => {
    if (level > 0) {
      run(level - 1, index * 2);
      run(level - 1, index * 2 + 1);
    }
    JOBS.push({ level, index, core, time });
    time += 0.42 + level * 0.14;
  };
  run(2, core);
}
JOBS.push({ level: 3, index: 0, core: 0, time: 4.4 }, { level: 3, index: 1, core: 2, time: 4.4 }, { level: 4, index: 0, core: 0, time: 5.5 });

/** Sixteen terms become one fraction on four cores. `line(n)` marks the line of code that is at work. */
export function split(canvas, line) {
  return scene(canvas, (pen, width, height, seconds) => {
    const time = seconds % END;
    const cell = width / LEAVES;
    const gap = Math.max(2, cell * 0.06);
    const row = height / 6.4;
    pen.clearRect(0, 0, width, height);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    let current = 0;
    for (const { level, index, core, time: start } of JOBS) {
      if (time < start) continue;
      const span = 2 ** level;
      const age = ease((time - start) / 0.5);
      const y = level * row + (level ? (age - 1) * row : 0);
      const middle = (index + 0.5) * span * cell;
      const half = (span * cell * (0.55 + 0.45 * age)) / 2 - gap;
      pen.globalAlpha = age * (level < 4 && time > ROOT ? 0.35 : 1);
      pen.fillStyle = CORES[core];
      pen.beginPath();
      pen.roundRect(middle - half, y + gap, half * 2, row - gap * 2, 5);
      pen.fill();
      const size = Math.min(row * 0.34, 17);
      const from = index * span, to = from + span - 1;
      const label = level === 0 ? `${from}` : `k ${from}…${to}`;
      pen.font = `600 ${size}px "Martian Mono", monospace`;
      if (pen.measureText(label).width < half * 2 - 4) {
        pen.fillStyle = "#10241d";
        pen.fillText(label, middle, y + row / 2 + 1);
      }
      if (time - start < 0.5) current = level === 0 ? 0 : level > 2 ? 1 : 2;
      pen.globalAlpha = 1;
    }
    if (time > ROOT) current = 3;
    if (time > DIVIDE) current = 4;
    if (time > WRITE) {
      const count = Math.floor(Math.min(1, (time - WRITE) / 3.5) * LEAVES * 14);
      const size = Math.max(9, Math.min(17, width / 40));
      pen.font = `600 ${size}px "Martian Mono", monospace`;
      pen.textAlign = "left";
      pen.fillStyle = "#ff6a3d";
      const perLine = Math.floor((width - gap * 2) / (size * 0.75));
      const text = `3.${PI.slice(0, count)}`;
      for (let i = 0; i * perLine < text.length; i++) {
        const y = 5 * row + size * (1 + i * 1.35);
        if (y < height) pen.fillText(text.slice(i * perLine, (i + 1) * perLine), gap, y);
      }
    }
    line(current);
  }, { still: () => END - 0.5 });
}
