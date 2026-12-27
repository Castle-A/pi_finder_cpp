import { isPaused } from "../motion.js";

const CLOSEST = 40;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/**
 * Zoom and pan for a sheet of cells on a canvas: pinch, drag, keys and the wheel.
 * Whoever is scrolling the page rolls past the map without zooming it. `x` and `y` are the middle of the view, from 0 to 1.
 */
export function explore(canvas, { left, top, size, changed, pointed, picked }) {
  const view = { zoom: 1, x: 0.5, y: 0.5 };
  const pointers = new Map();
  let frame = 0, moved = 0, spread = 0;

  const inside = () => {
    const box = canvas.getBoundingClientRect();
    return { width: box.width - left, height: box.height - top, box };
  };
  function set(zoom, x, y) {
    cancelAnimationFrame(frame);
    put(zoom, x, y);
  }
  function put(zoom, x, y) {
    view.zoom = clamp(zoom, 1, CLOSEST);
    const half = 0.5 / view.zoom;
    view.x = clamp(x, half, 1 - half);
    view.y = clamp(y, half, 1 - half);
    // one finger scrolls the page until the map has been zoomed
    canvas.style.touchAction = view.zoom > 1 ? "none" : "pan-y";
    changed();
  }
  /** Zooms so that the point under (clientX, clientY) stays where it is. */
  function zoomAt(factor, clientX, clientY) {
    const { width, height, box } = inside();
    const px = (clientX - box.left - left) / width - 0.5, py = (clientY - box.top - top) / height - 0.5;
    const zoom = clamp(view.zoom * factor, 1, CLOSEST);
    set(zoom, view.x + px / view.zoom - px / zoom, view.y + py / view.zoom - py / zoom);
  }
  function cellAt({ clientX, clientY }) {
    const { width, height, box } = inside();
    const px = (clientX - box.left - left) / width, py = (clientY - box.top - top) / height;
    if (px < 0 || py < 0 || px > 1 || py > 1) return [-1, -1];
    const { columns, rows } = size();
    return [Math.floor((view.x + (px - 0.5) / view.zoom) * columns), Math.floor((view.y + (py - 0.5) / view.zoom) * rows)];
  }
  /** A finger cannot hit a day that is only a few pixels wide: the first touches bring the map closer. */
  function tooSmall() {
    const { width, height } = inside();
    const { columns, rows } = size();
    return Math.min(width / columns, height / rows) * view.zoom < 18;
  }
  function approach(event) {
    const [column, row] = cellAt(event);
    const { columns, rows } = size();
    if (column >= 0) glide(view.zoom * 4, (column + 0.5) / columns, (row + 0.5) / rows);
  }
  function glide(zoom, x, y) {
    cancelAnimationFrame(frame);
    if (isPaused()) return put(zoom, x, y);
    const from = { ...view }, start = performance.now();
    const step = (now) => {
      const t = ease(Math.min(1, (now - start) / 1100));
      put(from.zoom * (zoom / from.zoom) ** t, from.x + (x - from.x) * t, from.y + (y - from.y) * t);
      if (now - start < 1100) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    if (!pointers.size) moved = 0;
    pointers.set(event.pointerId, event);
    spread = 0;
  });
  canvas.addEventListener("pointermove", (event) => {
    const before = pointers.get(event.pointerId);
    if (!before) return event.pointerType === "mouse" && pointed(...cellAt(event));
    pointers.set(event.pointerId, event);
    const { width, height } = inside();
    const dx = event.clientX - before.clientX, dy = event.clientY - before.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const now = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (spread) zoomAt(now / spread, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      spread = now;
      moved = 99;
    } else if (view.zoom > 1 && moved > 6) set(view.zoom, view.x - dx / width / view.zoom, view.y - dy / height / view.zoom);
  });
  const lift = (event) => {
    if (!pointers.delete(event.pointerId)) return;
    spread = 0;
    if (event.type !== "pointerup" || pointers.size || moved > 6) return;
    if (event.pointerType !== "mouse" && tooSmall()) return approach(event);
    picked(...cellAt(event));
  };
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", lift);
  canvas.addEventListener("pointerleave", () => pointed(-1, -1));
  let scrolled = 0;
  addEventListener("scroll", () => (scrolled = performance.now()), { passive: true });
  canvas.addEventListener("wheel", (event) => {
    const pinch = event.ctrlKey || event.metaKey; // that is how a trackpad reports two fingers
    if (!pinch && performance.now() - scrolled < 250) return;
    if (!pinch && event.deltaY > 0 && view.zoom === 1) return; // nothing left to zoom out: the page moves on
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 33 : 1);
    zoomAt(Math.exp(-clamp(pixels, -120, 120) * (pinch ? 0.01 : 0.003)), event.clientX, event.clientY);
  }, { passive: false });
  // two fingers belong to the map, not to the zoom of the browser
  for (const type of ["touchstart", "touchmove"])
    canvas.addEventListener(type, (event) => event.touches.length > 1 && event.preventDefault(), { passive: false });
  canvas.addEventListener("gesturestart", (event) => event.preventDefault());
  canvas.addEventListener("keydown", (event) => {
    const step = 0.15 / view.zoom;
    const keys = {
      ArrowLeft: () => set(view.zoom, view.x - step, view.y),
      ArrowRight: () => set(view.zoom, view.x + step, view.y),
      ArrowUp: () => set(view.zoom, view.x, view.y - step),
      ArrowDown: () => set(view.zoom, view.x, view.y + step),
      "+": () => zoom(1.6),
      "-": () => zoom(1 / 1.6),
      0: () => glide(1, 0.5, 0.5),
    };
    if (!keys[event.key] || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    keys[event.key]();
  });

  const zoom = (factor) => glide(clamp(view.zoom * factor, 1, CLOSEST), view.x, view.y);
  return {
    zoom,
    all: () => glide(1, 0.5, 0.5),
    reset() {
      cancelAnimationFrame(frame);
      Object.assign(view, { zoom: 1, x: 0.5, y: 0.5 });
      canvas.style.touchAction = "pan-y";
    },
    /** Position of the sheet on the canvas and size of one cell. */
    area(width, height, columns, rows) {
      const cellX = ((width - left) / columns) * view.zoom, cellY = ((height - top) / rows) * view.zoom;
      return { cellX, cellY, x: left + (width - left) / 2 - view.x * columns * cellX, y: top + (height - top) / 2 - view.y * rows * cellY };
    },
    /** Glides until all the given cells are in view. */
    fly(cells) {
      const { columns, rows } = size();
      const xs = cells.map(([x]) => (x + 0.5) / columns), ys = cells.map(([, y]) => (y + 0.5) / rows);
      const wide = Math.max(...xs) - Math.min(...xs), high = Math.max(...ys) - Math.min(...ys);
      glide(clamp(0.6 / Math.max(wide, high, 0.01), 1, 14), (Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2);
    },
  };
}
