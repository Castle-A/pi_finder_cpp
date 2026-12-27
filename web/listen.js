/** Two octaves of the pentatonic scale: ten notes for ten digits, and no two of them clash. */
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21].map((step) => 261.63 * 2 ** (step / 12));
const QUICK = 0.17, SLOW = 0.4;
let sound, stop;

function note(digit, start, length, loud) {
  const volume = sound.createGain();
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(loud ? 0.26 : 0.09, start + 0.012);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length * (loud ? 2.6 : 1.8));
  volume.connect(sound.destination);
  const voices = loud ? [[1, "triangle"], [0.5, "sine"]] : [[1, "sine"]];
  return voices.map(([factor, type]) => {
    const voice = sound.createOscillator();
    voice.type = type;
    voice.frequency.value = NOTES[digit] * factor;
    voice.connect(volume);
    voice.start(start);
    voice.stop(start + length * 3);
    return voice;
  });
}

/** Plays what stands on the disc: the neighbours quick and quiet, the date slow and clear. Resolves at the end. */
export function listen(dial) {
  stop?.();
  sound ??= new AudioContext();
  sound.resume();
  const { tape, mark: [from, to] } = dial;
  const first = Math.max(0, from - 9);
  const beats = [];
  let time = sound.currentTime + 0.35;
  for (let i = first; i < tape.length; i++) {
    const loud = i >= from && i < to;
    if (!/\d/.test(tape[i])) continue;
    beats.push({ i, time, voices: note(Number(tape[i]), time, loud ? SLOW : QUICK, loud) });
    time += loud ? SLOW : QUICK;
  }
  return new Promise((done) => {
    let frame;
    stop = () => {
      stop = undefined;
      cancelAnimationFrame(frame);
      for (const { voices } of beats) for (const voice of voices) voice.stop();
      dial.show((from + to - 1) / 2);
      done();
    };
    const step = () => {
      const now = sound.currentTime;
      const at = beats.findLastIndex((beat) => beat.time <= now);
      if (at >= 0) {
        const { i, time: start } = beats[at];
        // glides to the next digit a little before its note
        const next = beats[at + 1]?.time ?? start + QUICK;
        dial.show(i + (at + 1 < beats.length ? Math.max(0, (now - start) / (next - start) - 0.6) / 0.4 : 0));
      }
      if (now > time + 0.5) return stop?.();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });
}
export const silence = () => stop?.();
