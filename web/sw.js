/** Makes the page work without a connection. With one, the files always come fresh from the server. */
const CACHE = "pi-finder-13";
const PATIENCE = 4000; // milliseconds before a stored copy is used on a slow connection
/** All that the page needs. A test checks that no file is missing. The Lottie films are stored when they are first shown. */
const FILES = [
  "./", "de/", "en/", "fr/", "de/duo/", "en/duo/", "fr/duo/", "app.js", "app.webmanifest", "cards.js", "cards/brush.js", "cards/digits.js", "cards/distance.js", "cards/dots.js", "cards/face.js", "cards/mosaic.js", "cards/map.js", "cards/wave.js", "cards/poster.js", "cards/record.js", "cards/wheel.js",
  "cities.js", "code.js", "compare.js", "data/kurz.bin", "data/lang.bin", "dates.js", "days.js", "dial.js", "duo.js", "extras.js", "film.js",
  "fonts/familjen-grotesk.woff2", "fonts/martian-mono.woff2", "history.js", "icon.svg", "icons/192.png", "install.js", "kmp.js", "link.js", "listen.js", "lottie.js",
  "mp4.js", "more.css", "motion.js", "passage.js", "photo.js", "pi.js", "pi.wasm", "program.js", "scenes/calendar.js", "scenes/explore.js", "scenes/polygon.js", "scenes/race.js",
  "scenes/search.js", "scenes/split.js", "series.js", "share.js", "steps.js", "story.css", "story.js", "style.css", "texts.js", "wave.js", "worker.js", "working.js",
];

addEventListener("install", (event) => {
  skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});
addEventListener("activate", (event) =>
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith("pi-finder-") && name !== CACHE).map((name) => caches.delete(name))))
      .then(() => clients.claim()),
  ),
);

async function answer(event) {
  const cache = await caches.open(CACHE);
  const stored = () => cache.match(event.request, { ignoreSearch: true });
  const fresh = fetch(event.request).then((response) => {
    if (response.ok && response.status === 200) event.waitUntil(cache.put(event.request.url.split("?")[0], response.clone()));
    return response;
  });
  const late = new Promise((done) => setTimeout(done, PATIENCE)).then(stored);
  try {
    return (await Promise.race([fresh, late])) ?? (await fresh);
  } catch {
    return (await stored()) ?? Response.error();
  }
}
addEventListener("fetch", (event) => {
  const { method, url } = event.request;
  if (method === "GET" && url.startsWith(registration.scope)) event.respondWith(answer(event));
});
