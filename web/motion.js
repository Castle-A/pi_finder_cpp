/**
 * Everything that moves goes through here. It is loaded one screen ahead, starts once half of it can be seen,
 * begins again after it has left the screen, and one button stops it all. The page moves for everybody, whatever the
 * system asks for: that button is the way to calm it.
 */
let paused = false;
const movers = new Set();
const moversOf = (node) => [...movers].filter((mover) => mover.node === node);
const loader = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) if (isIntersecting) for (const mover of moversOf(target)) mover.prepare?.();
}, { rootMargin: "100%" });
const watcher = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting, intersectionRatio, intersectionRect } of entries)
    for (const mover of moversOf(target)) {
      // half of the drawing, or half of the screen when the drawing is taller than that
      const arrived = intersectionRatio >= 0.5 || intersectionRect.height >= innerHeight / 2;
      if (isIntersecting ? mover.visible || !arrived : !mover.visible) continue;
      mover.visible = isIntersecting;
      if (!isIntersecting) mover.rewind?.();
      mover.update();
    }
}, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });

export const isPaused = () => paused;
export function setPaused(value) {
  paused = value;
  for (const mover of movers) mover.update();
}

/**
 * Phones may clear every canvas while the page is in the background. `again` then draws it from scratch.
 * Returns a function that stops listening.
 */
export function whenLost(canvas, again) {
  const back = () => document.visibilityState === "visible" && again();
  canvas.addEventListener("contextrestored", again);
  document.addEventListener("visibilitychange", back);
  addEventListener("pageshow", back);
  return () => {
    canvas.removeEventListener("contextrestored", again);
    document.removeEventListener("visibilitychange", back);
    removeEventListener("pageshow", back);
  };
}

function add(mover) {
  movers.add(mover);
  loader.observe(mover.node);
  watcher.observe(mover.node);
  return () => {
    movers.delete(mover);
    loader.unobserve(mover.node);
    watcher.unobserve(mover.node);
    mover.stop?.();
  };
}

/**
 * A drawing on a canvas. `draw(pen, width, height, seconds)` paints one frame.
 * `still()`: the moment that is shown when nothing may move. `keep`: goes on where it was when it comes back.
 * `lost()`: called when the browser has thrown the drawings away.
 */
export function scene(canvas, draw, { still, prepare, lost, keep = false }) {
  const pen = canvas.getContext("2d");
  let time = paused ? still() : 0, last = 0, frame = 0, width = 0, height = 0;
  const paint = () => width && draw(pen, width, height, time);
  const step = (now) => {
    time += Math.min(now - last, 100) / 1000;
    last = now;
    paint();
    frame = requestAnimationFrame(step);
  };
  const fit = () => {
    ({ width, height } = canvas.getBoundingClientRect());
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  };
  const size = new ResizeObserver(fit);
  size.observe(canvas);
  const forget = whenLost(canvas, () => {
    lost?.();
    fit();
  });
  document.fonts.ready.then(paint);
  const remove = add({
    node: canvas,
    prepare,
    rewind() {
      if (keep || paused) return;
      time = 0;
      paint();
    },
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
      forget();
      remove();
    },
  };
}

/** Lights up a line of digits once it has been reached. It stays lit. */
export function light(node) {
  node.classList.toggle("waiting", !paused);
  return add({
    node,
    update() {
      if (this.visible || paused) node.classList.remove("waiting");
    },
  });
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
    rewind: () => paused || film?.goToAndStop(0, true),
    update() {
      if (mover.visible && !paused) film?.play();
      else film?.pause();
    },
    stop: () => film?.destroy(),
  };
  return add(mover);
}
