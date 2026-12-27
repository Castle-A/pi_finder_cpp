import { trace } from "../kmp.js";
import { scene } from "../motion.js";

const ease = (t) => (t >= 1 ? 1 : t <= 0 ? 0 : 1 - (1 - t) ** 3);

/** The pattern slides along the digits of π. `line(n)` marks the line of code that is at work. */
export function search(canvas, line) {
  let pattern = "", text = "", run;
  const film = scene(canvas, (pen, width, height, seconds) => {
    if (!run) return;
    const time = seconds % run.end;
    let at = 0;
    while (at + 1 < run.steps.length && run.steps[at + 1].time <= time) at++;
    const step = run.steps[at];
    const age = ease((time - step.time) / (step.kind === "fall" ? 0.45 : 0.25));
    const started = time >= run.steps[0].time;
    const cell = Math.min(58, width / (pattern.length + 4.5));
    const head = step.i - (step.kind !== "fall" && at > 0 && run.steps[at - 1].i !== step.i ? 1 - age : 0);
    const left = width * 0.5 + (pattern.length * cell) / 2 - cell / 2 - head * cell;
    const top = height * 0.2;
    pen.clearRect(0, 0, width, height);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `600 ${cell * 0.62}px "Martian Mono", monospace`;

    const done = started && step.matched === pattern.length;
    // place of the pattern: its first `matched` digits lie under the last ones read
    const place = (s, matched) => s.i + (s.kind === "fall" ? 0 : 1) - matched;
    const to = place(step, step.kind === "miss" ? 0 : step.matched);
    const from = step.kind === "fall" ? step.i - step.from : step.kind === "miss" ? step.i : to;
    const x = from + (to - from) * age;

    for (let i = 0; i < text.length; i++) {
      const middle = left + i * cell;
      if (middle < -cell || middle > width + cell) continue;
      const read = started && i <= step.i;
      const inside = done && i > run.found - pattern.length && i <= run.found;
      pen.fillStyle = inside ? "#ff6a3d" : read ? "#e9f1eb" : "#587c6b";
      pen.fillText(text[i], middle, top);
    }
    // the digit that is being read
    pen.strokeStyle = step.kind === "match" ? "#ff6a3d" : "#a9beb2";
    pen.lineWidth = 2.5;
    pen.beginPath();
    pen.roundRect(left + step.i * cell - cell * 0.46, top - cell * 0.56, cell * 0.92, cell * 1.08, 6);
    pen.stroke();

    const row = top + cell * 1.35;
    for (let i = 0; i < pattern.length; i++) {
      const middle = left + (x + i) * cell;
      const hit = started && i < step.matched;
      pen.fillStyle = hit ? "#ff6a3d" : "#2b4a3e";
      pen.beginPath();
      pen.roundRect(middle - cell * 0.46, row - cell * 0.5, cell * 0.92, cell, 6);
      pen.fill();
      pen.font = `600 ${cell * 0.62}px "Martian Mono", monospace`;
      pen.fillStyle = hit ? "#10241d" : "#e9f1eb";
      pen.fillText(pattern[i], middle, row + cell * 0.04);
      const asked = step.kind === "fall" && i === step.from - 1;
      pen.font = `600 ${cell * (asked ? 0.44 : 0.32)}px "Martian Mono", monospace`;
      pen.fillStyle = asked ? "#ff6a3d" : "#a9beb2";
      pen.fillText(run.border[i], middle, row + cell * 0.95);
    }
    line(done ? 2 : step.kind === "fall" ? 0 : 1);
  }, { still: () => (run ? run.end - 0.5 : 0) });
  return {
    /** Shows how `digits` is found; `before` and `after` are its neighbours in π. */
    play(digits, before, after) {
      pattern = digits;
      text = before + digits + after;
      run = trace(digits, text);
      film.restart();
    },
  };
}
