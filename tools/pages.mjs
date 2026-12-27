// Schreibt web/<sprache>/index.html und web/<sprache>/duo/index.html aus web/index.html.
// Die Texte stehen schon darin, damit beim Laden nichts verrutscht.
// WhatsApp und andere lesen für die Vorschau nur das HTML, ohne JavaScript: Jede Sprache braucht dafür eine eigene Adresse.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { EXTRAS } from "../web/extras.js";
import { STORY } from "../web/story.js";
import { LANGS, TEXTS } from "../web/texts.js";

const SITE = "https://castle-a.github.io/pi_finder_cpp/";
const web = new URL("../web/", import.meta.url);
const source = readFileSync(new URL("index.html", web), "utf8");

const safe = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function page(lang, duo) {
  const path = `${lang}/${duo ? "duo/" : ""}`;
  const { title, description } = TEXTS[lang];
  const texts = { ...TEXTS[lang], ...STORY[lang], ...EXTRAS[lang] };
  const swap = [
    [/ *<script data-start>[^]*?<\/script>\n/, ""],
    [/(data-t="(\w+)"[^>]*>)[^<]*(?=<\/)/g, (_, tag, key) => tag + safe(texts[key])],
    ['<html lang="en">', `<html lang="${lang}" data-page="${lang}">`],
    ['<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <base href="${duo ? "../../" : "../"}" />`],
    [/<title>.*<\/title>/, `<title>${title}</title>`],
    [/(name="description" content=")[^"]*/, `$1${description}`],
    [/(rel="canonical" href=")[^"]*/, `$1${SITE}${lang}/`],
    [/(og:title" content=")[^"]*/, `$1${duo ? EXTRAS[lang].inviteText : title}`],
    [/(og:description" content=")[^"]*/, `$1${duo ? EXTRAS[lang].inviteAbout : description}`],
    [/(og:image" content=")[^"]*/, `$1${SITE}og/${lang}${duo ? "-duo" : ""}.png`],
    [/(og:url" content=")[^"]*/, `$1${SITE}${path}`],
  ];
  const html = swap.reduce((text, [from, to]) => {
    if (text.search(from) < 0) throw new Error(`${path}: ${from} fehlt in index.html`);
    return text.replace(from, to);
  }, source);
  mkdirSync(new URL(path, web), { recursive: true });
  writeFileSync(new URL(`${path}index.html`, web), html);
}

for (const lang of LANGS) for (const duo of [false, true]) page(lang, duo);
