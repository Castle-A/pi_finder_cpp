import { whenLost } from "./motion.js";

const START = "3,14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651328230664709384460955058223172535940812848111745028410270193852110555964462294895493038196";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ease = (t) => 1 - (1 - t) ** 4;

/** A disc with the digits of π on its rim. It turns until the digits that were found stand on top. */
export class Dial {
  constructor(canvas) {
    this.canvas = canvas;
    this.pen = canvas.getContext("2d");
    this.tape = START;
    this.mark = [-1, -1];
    this.point = ",";
    this.centre = 0.5;
    new ResizeObserver(() => this.resize()).observe(canvas);
    whenLost(canvas, () => this.resize());
    document.fonts.load("600 40px 'Martian Mono'").then(() => this.draw());
  }

  resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    Object.assign(this, { width, height });
    this.canvas.width = width * ratio;
    this.canvas.height = height * ratio;
    this.pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    const styles = getComputedStyle(this.canvas);
    this.colours = { rim: styles.color, mark: styles.accentColor };
    this.draw();
  }

  /** 3.14 in English, 3,14 elsewhere. */
  setPoint(point) {
    this.point = point;
    this.draw();
  }

  /** Puts one place of the tape on top, at once. */
  show(centre) {
    cancelAnimationFrame(this.frame);
    this.centre = centre;
    this.draw();
  }

  /** Turns to `digits`, shown between its real neighbours. */
  turnTo({ before, digits, after }) {
    cancelAnimationFrame(this.frame);
    const here = Math.round(this.centre);
    const seen = this.tape.slice(Math.max(0, here - 20), here + 20);
    const from = Math.min(here, 20);
    const way = reduced.matches ? "" : START.slice(12, 100);
    const lead = seen + way + before;
    this.tape = lead + digits + after;
    this.mark = [lead.length, lead.length + digits.length];
    const to = lead.length + (digits.length - 1) / 2;
    if (reduced.matches) {
      this.centre = to;
      this.draw();
      return Promise.resolve();
    }
    return new Promise((done) => {
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / 2400, 1);
        this.centre = from + (to - from) * ease(t);
        this.draw();
        if (t < 1) this.frame = requestAnimationFrame(step);
        else done();
      };
      this.frame = requestAnimationFrame(step);
    });
  }

  draw() {
    const { pen, width, height, tape, centre } = this;
    if (!width) return;
    pen.clearRect(0, 0, width, height);
    // eight digits always fit, with two neighbours on each side
    const size = Math.min(width / 9.6, 76);
    const gap = size * 0.79;
    const radius = Math.max(width * 0.95, 620);
    const rim = radius - size * 1.05;
    pen.textAlign = "center";
    pen.textBaseline = "alphabetic";
    pen.font = `600 ${size}px "Martian Mono", monospace`;
    const reach = Math.ceil((width / 2 + size) / gap) + 4;
    for (let i = Math.max(0, Math.floor(centre) - reach); i <= Math.min(tape.length - 1, centre + reach); i++) {
      const angle = ((i - centre) * gap) / rim;
      const marked = i >= this.mark[0] && i < this.mark[1];
      pen.save();
      pen.translate(width / 2, radius);
      pen.rotate(angle);
      pen.globalAlpha = marked ? 1 : Math.max(0.16, 0.75 - Math.abs(angle) * 1.1);
      pen.fillStyle = marked ? this.colours.mark : this.colours.rim;
      pen.fillText(tape[i] === "," ? this.point : tape[i], 0, -rim);
      pen.fillRect(-1, -radius + size * 0.12, 2, size * (marked ? 0.16 : 0.09));
      pen.restore();
    }
  }
}
