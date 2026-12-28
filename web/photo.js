import { frameOf } from "./cards/face.js";
import { cropOf } from "./cards/mosaic.js";

const $ = (selector) => document.querySelector(selector);
const LARGEST = 1400, CLOSEST = 5;

/**
 * The photo for the portrait. It is read in the browser and never sent anywhere.
 * `format()` is the chosen one, `moved(done, fresh)` is called whenever the picture has changed, `failed()` if it cannot be read.
 */
export function startPhoto(stage, { format, active, moved, failed }) {
  const input = $("#photo-file"), slider = $("#photo-zoom");
  let photo;

  input.addEventListener("change", async () => {
    const [file] = input.files;
    input.value = "";
    if (!file) return;
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
      await image.decode();
      const scale = Math.min(1, LARGEST / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.naturalWidth * scale, image.naturalHeight * scale].map(Math.round);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      photo = { canvas, x: 0.5, y: 0.45, zoom: 1 };
      slider.value = 1;
      moved(true, true);
    } catch {
      failed();
    } finally {
      URL.revokeObjectURL(image.src);
    }
  });

  function zoomTo(zoom) {
    photo.zoom = Math.min(CLOSEST, Math.max(1, zoom));
    slider.value = photo.zoom;
  }
  slider.max = CLOSEST;
  slider.addEventListener("input", () => {
    zoomTo(Number(slider.value));
    moved(false);
  });
  slider.addEventListener("change", () => moved(true));

  // one finger moves the photo, two bring it closer
  const fingers = new Map();
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  stage.addEventListener("pointerdown", (event) => {
    if (!photo || !active()) return;
    stage.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  stage.addEventListener("pointermove", (event) => {
    const last = fingers.get(event.pointerId);
    if (!last) return;
    const before = fingers.size === 2 && spread();
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (before) zoomTo((photo.zoom * spread()) / before);
    const crop = cropOf(photo, frameOf(format())), shown = stage.clientWidth * (frameOf(format()).width / format().width);
    const step = crop.w / shown / fingers.size, { width, height } = photo.canvas;
    // starts from where the picture really is, so that it follows the finger at once after it has reached an edge
    photo.x = (crop.x + crop.w / 2 - (event.clientX - last.x) * step) / width;
    photo.y = (crop.y + crop.h / 2 - (event.clientY - last.y) * step) / height;
    moved(false);
  });
  for (const end of ["pointerup", "pointercancel"])
    stage.addEventListener(end, (event) => {
      if (fingers.delete(event.pointerId) && !fingers.size) moved(true);
    });

  $("#photo-other").addEventListener("click", () => input.click());
  return { choose: () => input.click(), get: () => photo };
}
