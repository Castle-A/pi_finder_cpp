/**
 * The place in π where a date stands, for the portrait. The digits lie in https://github.com/Castle-A/pi-digits:
 * piece n holds the decimals from n * CORE on, and some more on both sides, so that one piece is always enough.
 * The server only learns which piece was asked for. More than a hundred dates share one.
 */
const CORE = 1_200_000, BEFORE = 24_000, AFTER = 1_200, TOTAL = 1_000_000_000;

/** Twelve digits lie in five bytes: four groups of three, ten bits each. */
function unpack(bytes, from, to) {
  let text = "";
  for (let i = Math.floor(from / 12); i * 12 < to; i++) {
    const [a, b, c, d, e] = bytes.subarray(i * 5, i * 5 + 5);
    for (const group of [(a << 2) | (b >> 6), ((b & 63) << 4) | (c >> 4), ((c & 15) << 6) | (d >> 2), ((d & 3) << 8) | e]) text += String(group).padStart(3, "0");
  }
  return text.slice(from % 12, (from % 12) + to - from);
}

/** The digits around a position, counted from 1, out of its piece. `at` is where the position lies in the text. */
export function excerpt(bytes, position) {
  const first = Math.floor((position - 1) / CORE) * CORE - BEFORE; // decimal at the beginning of the piece
  const from = Math.max(0, position - 1 - BEFORE), to = Math.min(TOTAL, position - 1 + AFTER);
  const text = unpack(bytes, from - first, to - first);
  return from ? { text, at: position - 1 - from } : { text: `3${text}`, at: position };
}

export async function passageOf(position) {
  const name = String(Math.floor((position - 1) / CORE)).padStart(4, "0");
  const answer = await fetch(new URL(`../pi-digits/digits/${name}.bin`, import.meta.url));
  if (!answer.ok) throw new Error(name);
  return excerpt(new Uint8Array(await answer.arrayBuffer()), position);
}
