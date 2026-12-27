import { CAUGHT, recordingOf, SLOW, SPEED } from "./wave.js";

let context, stop;
const STEP = 0.2;

/** Plays the date that stands on the disc, or only noise if π does not contain it. The disc turns along. Resolves at the end. */
export async function listen(dial, date) {
  stop?.();
  context ??= new AudioContext();
  context.resume();
  // an iPhone would otherwise stay silent while its ring switch is off
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  let cancelled = false;
  stop = () => (cancelled = true);
  const samples = await recordingOf(date);
  if (cancelled) return;
  const buffer = context.createBuffer(1, samples.length, SPEED);
  buffer.copyToChannel(samples, 0);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  const start = context.currentTime + 0.05;
  source.start(start);
  const { mark: [from, to], centre } = dial;
  const first = Math.max(0, from - 80);
  await new Promise((done) => {
    let frame;
    stop = () => {
      stop = undefined;
      cancelAnimationFrame(frame);
      source.stop();
      if (date) dial.show(centre);
      done();
    };
    const step = () => {
      const now = context.currentTime - start;
      if (now > samples.length / SPEED + 0.4) return stop?.();
      if (date && now >= SLOW) {
        // every digit comes to the top just before it is heard
        const place = Math.min(to - from - 1, (now - SLOW) / STEP);
        const whole = Math.floor(place);
        dial.show(Math.min(to - 1, from + whole + Math.max(0, place - whole - 0.6) / 0.4));
      } else if (date) dial.show(first + (from - first) * (1 - (1 - Math.max(0, now) / SLOW) ** (1 + CAUGHT)));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });
}
export const silence = () => stop?.();
