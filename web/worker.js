importScripts("pi.js");

const DIGITS = 1_000_000;
const NEIGHBOURS = 14;
let ready;

/** Computes the first million digits of π once, in the visitor's browser. */
async function compute() {
  const pi = await createPi();
  const start = performance.now();
  pi.ccall("pi_compute", null, ["number"], [DIGITS]);
  const seconds = (performance.now() - start) / 1000;
  return { pi, seconds, decimals: pi.UTF8ToString(pi.ccall("pi_digits", "number", [], [])) };
}

onmessage = async ({ data: digits }) => {
  try {
    const { pi, seconds, decimals } = await (ready ??= compute());
    const position = pi.ccall("pi_find", "number", ["string"], [digits]);
    const start = position - 1;
    const end = start + digits.length;
    postMessage(position ? { digits, seconds, position, before: decimals.slice(Math.max(0, start - NEIGHBOURS), start), after: decimals.slice(end, end + NEIGHBOURS) } : { digits, seconds });
  } catch {
    ready = undefined;
    postMessage({ digits, failed: true });
  }
};
