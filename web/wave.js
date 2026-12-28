/**
 * π as a recording. Its digits are the sound wave itself: 48,000 digits a second, one for every sample.
 * At that speed π is noise. Then the date is caught and repeated, and the reading slows down to
 * STEADY digits a second: the tone falls until it comes apart into its eight digits.
 * No note is chosen here. The pitch is the speed of reading divided by the length of the date.
 */
export const SPEED = 48_000;
const STEADY = 5;
export const CAUGHT = 1.3, SLOW = 5.4; // seconds: the date is caught, the reading has slowed down
const MISSING = 3; // seconds of noise if there is no date to catch
/** How many digits of π the noise takes. */
export const NOISE = MISSING * SPEED;

/** A digit is a push of the loudspeaker: 0 to 4 pull, 5 to 9 push, 0 and 9 the hardest. It fades within its place. */
const FADE = 5;
export const push = (digit, x) => ((digit - 4.5) / 4.5) * Math.exp(-FADE * x);
const area = (digit, x) => ((digit - 4.5) / 4.5) * ((1 - Math.exp(-FADE * x)) / FADE);

/** When which digit is heard alone, in seconds. */
export const beatsOf = ({ before = "", digits, after = "" }) => {
  const end = SLOW + digits.length / STEADY;
  return [
    ...[...before].map((digit) => ({ digit: Number(digit), time: CAUGHT })),
    ...[...digits].map((digit, i) => ({ digit: Number(digit), loud: true, time: SLOW + i / STEADY })),
    ...[...after].map((digit) => ({ digit: Number(digit), time: end })),
  ];
};

/** The samples of the whole sound. `pi` are the first decimals of π, `date` is empty for a day that π does not contain. */
export function waveOf(pi, date) {
  const caught = date ? CAUGHT : MISSING;
  const slow = SLOW * SPEED, start = caught * SPEED;
  const samples = new Float32Array(date ? slow + (date.length / STEADY) * SPEED : start);
  for (let i = 0; i < start; i++) samples[i] = push(pi[i], 0) * 0.13 * Math.min(1, i / 2400, date ? 1 : (start - i) / 9600);
  if (!date) return samples;

  const digits = [...date].map(Number);
  const sums = [0];
  for (const digit of digits) sums.push(sums.at(-1) + area(digit, 1));
  const mean = sums.at(-1) / digits.length;
  // everything that was pushed up to a place on the endless repetition of the date
  const total = (place) => {
    const round = Math.floor(place / digits.length), rest = place - round * digits.length, whole = Math.min(digits.length - 1, Math.floor(rest));
    return round * sums.at(-1) + sums[whole] + area(digits[whole], rest - whole);
  };
  // the speed halves again and again, and the steady reading begins with the first digit
  const fall = Math.log(SPEED / STEADY) / (slow - start);
  const way = (i) => (1 - Math.exp(-fall * i)) / fall;
  const first = digits.length - (way(slow - start) % digits.length);
  let place = first, sum = total(place);
  for (let i = start; i < samples.length; i++) {
    const next = i < slow ? first + way(i + 1 - start) : first + way(slow - start) + ((i + 1 - slow) * STEADY) / SPEED;
    const now = total(next);
    const slowness = Math.min(1, (i - start) / (slow - start));
    samples[i] = ((now - sum) / (next - place) - mean) * (0.3 + 0.5 * slowness ** 2) * Math.min(1, (samples.length - i) / 480);
    [place, sum] = [next, now];
  }
  return samples;
}

let decimals;
/** The digits for the noise, computed by the C++ program in the visitor's browser. */
export const loadDigits = () =>
  (decimals ??= new Promise((done, failed) => {
    const worker = new Worker("worker.js");
    worker.onmessage = ({ data }) => {
      if ("stage" in data) return;
      worker.terminate();
      if (data.decimals) return done(data.decimals);
      decimals = undefined;
      failed(new Error("π could not be computed"));
    };
    worker.postMessage({ first: NOISE });
  }));
export const recordingOf = async (date) => waveOf(await loadDigits(), date);
