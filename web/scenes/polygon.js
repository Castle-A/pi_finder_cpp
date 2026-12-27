import { scene } from "../motion.js";

const STAGE = 2.6; // seconds per number of sides
const STAGES = 5; // 6, 12, 24, 48, 96
const HEXAGON = 0.8; // the first shape only waits this long
const POINTS = 5760;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Distance from the centre to the edge of a polygon around the unit circle, in direction `angle`. */
const edge = (sides, angle) => {
  const part = (2 * Math.PI) / sides;
  return 1 / Math.cos((((angle % part) + part) % part) - part / 2);
};

/** Archimedes doubles the sides while the camera moves in, so that the gap stays visible. */
export function polygon(canvas, show) {
  let shown = 0;
  return scene(canvas, (pen, width, height, seconds) => {
    const time = (seconds + STAGE - HEXAGON) % (STAGE * STAGES + 1.5);
    const stage = Math.min(STAGES - 1, Math.floor(time / STAGE));
    const sides = 6 * 2 ** stage;
    const change = stage === 0 ? 1 : ease(Math.min(1, (time - stage * STAGE) / 1.4));
    const back = time > STAGE * STAGES ? ease(Math.min(1, (time - STAGE * STAGES) / 1.5)) : 0;
    if (shown !== sides) show((shown = sides));

    const zoom = 2 ** (Math.max(0, stage - 1 + change) * 0.85 * (1 - back));
    const radius = Math.min(width, height) * 0.42 * zoom;
    // the camera drifts from the centre to a point on the rim
    const near = 1 - 1 / zoom;
    const centreX = width / 2 - near * radius * Math.cos(-0.6);
    const centreY = height / 2 - near * radius * Math.sin(-0.6);
    const shape = (distance) => {
      pen.beginPath();
      for (let i = 0; i <= POINTS; i++) {
        const angle = (i / POINTS) * 2 * Math.PI;
        const r = radius * distance(angle);
        pen.lineTo(centreX + r * Math.cos(angle), centreY + r * Math.sin(angle));
      }
      pen.fill();
    };
    const blend = (n, angle) => (stage === 0 ? edge(n, angle) : edge(n / 2, angle) * (1 - change) + edge(n, angle) * change);
    const inner = (n, angle) => {
      const at = (m) => Math.cos(Math.PI / m) * edge(m, angle);
      return stage === 0 ? at(n) : at(n / 2) * (1 - change) + at(n) * change;
    };
    // seen through a magnifying glass
    const lens = Math.min(width, height) / 2 - 2;
    pen.clearRect(0, 0, width, height);
    pen.save();
    pen.beginPath();
    pen.arc(width / 2, height / 2, lens, 0, 7);
    pen.fillStyle = "#1f3a30";
    pen.fill();
    pen.clip();
    pen.fillStyle = "#ff6a3d";
    shape((angle) => blend(sides, angle));
    pen.fillStyle = "#e9f1eb";
    shape(() => 1);
    pen.fillStyle = "#335a4a";
    shape((angle) => inner(sides, angle));
    pen.restore();
  }, { still: () => STAGE * 0.9 + HEXAGON });
}
