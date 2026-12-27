/** Everything that moves goes through here: it runs only while it is on screen, and one button stops it all. */
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let paused = calm.matches;
const movers = new Set();
const watcher = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries)
    for (const mover of movers)
      if (mover.node === target) {
        mover.visible = isIntersecting;
        if (isIntersecting) mover.prepare?.();
        mover.update();
      }
}, { rootMargin: "120px" });

export const isPaused = () => paused;
export function setPaused(value) {
  paused = value;
  for (const mover of movers) mover.update();
}

function add(mover) {
  movers.add(mover);
  watcher.observe(mover.node);
  return () => {
    movers.delete(mover);
    watcher.unobserve(mover.node);
    mover.stop?.();
  };
}

/**
 * A drawing on a canvas. `draw(pen, width, height, seconds)` paints one frame.
 * `still()`: the moment that is shown when nothing may move.
 */
export function scene(canvas, draw, { still, prepare }) {
  const pen = canvas.getContext("2d");
  let time = paused ? still() : 0, last = 0, frame = 0, width = 0, height = 0;
  const paint = () => width && draw(pen, width, height, time);
  const step = (now) => {
    time += Math.min(now - last, 100) / 1000;
    last = now;
    paint();
    frame = requestAnimationFrame(step);
  };
  const size = new ResizeObserver(() => {
    ({ width, height } = canvas.getBoundingClientRect());
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  });
  size.observe(canvas);
  document.fonts.ready.then(paint);
  const remove = add({
    node: canvas,
    prepare,
    update() {
      cancelAnimationFrame(frame);
      if (!this.visible) return;
      if (paused) return paint();
      last = performance.now();
      frame = requestAnimationFrame(step);
    },
    stop: () => cancelAnimationFrame(frame),
  });
  return {
    paint,
    restart() {
      time = paused ? still() : 0;
      paint();
    },
    remove() {
      size.disconnect();
      remove();
    },
  };
}

let player;
const loadPlayer = () =>
  (player ??= new Promise((done, failed) => {
    const script = Object.assign(document.createElement("script"), { src: "lottie.js", onload: () => done(globalThis.lottie), onerror: failed });
    document.head.append(script);
  }));

/** Plays web/anim/<name>.json in `node`. The file is only loaded once the node comes near. */
export function lottie(node, name, { loop = true } = {}) {
  let film, asked;
  const mover = {
    node,
    async prepare() {
      if (asked) return;
      asked = true;
      try {
        const [lib, data] = await Promise.all([loadPlayer(), fetch(`anim/${name}.json`).then((answer) => answer.json())]);
        if (!movers.has(mover)) return;
        film = lib.loadAnimation({ container: node, renderer: "svg", loop, autoplay: false, animationData: data });
        film.goToAndStop(film.totalFrames * (loop ? 0.5 : 0.8), true);
        if (!paused) film.goToAndStop(0, true);
        mover.update();
      } catch {
        asked = false; // the page reads just as well without it
      }
    },
    update() {
      if (mover.visible && !paused) film?.play();
      else film?.pause();
    },
    stop: () => film?.destroy(),
  };
  return add(mover);
}
