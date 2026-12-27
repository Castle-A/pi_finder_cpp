/** The Chudnovsky series, one term per step, with whole numbers of any size. The C++ version is in src/chudnovsky.hpp. */
const DIGITS = 2100;
const SCALE = 10n ** BigInt(DIGITS + 20);

function root(n) {
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  for (;;) {
    const next = (x + n / x) >> 1n;
    if (next >= x) return x;
    x = next;
  }
}

/** Yields the decimals of π as they stand after 1, 2, 3 ... terms. */
export function* approximations() {
  const top = 426880n * root(10005n * SCALE * SCALE);
  let m = 1n, l = 13591409n, x = 1n, sum = 0n;
  for (let k = 1n; ; k++) {
    sum += (SCALE * m * l) / x;
    yield ((top * SCALE) / sum).toString().slice(1, DIGITS + 1);
    const six = 12n * k - 6n;
    m = (m * (six ** 3n - 16n * six)) / k ** 3n;
    l += 545140134n;
    x *= -262537412640768000n;
  }
}

/** So many digits of `a` agree with `b`. */
export function agreement(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}

/** After 150 terms all 2,100 decimals are right. */
export const LAST_STEP = 150;
export const STEPS = [];
for (const decimals of approximations()) if (STEPS.push(decimals) === LAST_STEP) break;
export const PI = STEPS.at(-1);
