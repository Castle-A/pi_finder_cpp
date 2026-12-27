/** The page as an app: works without a connection, and can be put on the home screen where the browser offers it. */
const button = document.querySelector("#install");
let offer;

if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  offer = event;
  button.hidden = false;
});
button.addEventListener("click", async () => {
  offer?.prompt();
  await offer?.userChoice;
  offer = undefined;
  button.hidden = true;
});
addEventListener("appinstalled", () => (button.hidden = true));
