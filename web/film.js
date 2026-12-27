import { END, FORMATS } from "./cards/brush.js";
import { recordingOf, SPEED } from "./wave.js";

const RATE = 30, BITS = 6_000_000;
const VIDEO = [["avc1.640028", "avc"], ["avc1.4d0028", "avc"], ["avc1.42002a", "avc"], ["vp09.00.40.08", "vp9"]];
const AUDIO = [["mp4a.40.2", "aac"], ["opus", "opus"]];

async function supported(Encoder, list, options) {
  for (const [codec, name] of list) {
    const config = { codec, ...options };
    if ((await Encoder.isConfigSupported(config).catch(() => ({}))).supported) return { config, name };
  }
}

/** Can this browser make films at all? */
export const canFilm = async () =>
  "VideoEncoder" in window && Boolean(await supported(VideoEncoder, VIDEO, { width: FORMATS.story.width, height: FORMATS.story.height, bitrate: BITS, framerate: RATE }));

const failure = {};
function encoder(Encoder, config, output) {
  const made = new Encoder({ output, error: (error) => (failure.error = error) });
  made.configure(config);
  return made;
}

async function addSound(muxer, config, date) {
  const samples = new Float32Array(END * SPEED);
  samples.set((await recordingOf(date)).subarray(0, samples.length));
  const voice = encoder(AudioEncoder, config, (chunk, meta) => muxer.addAudioChunk(chunk, meta));
  const size = SPEED / 10;
  for (let from = 0; from < samples.length; from += size) {
    const data = new AudioData({ format: "f32-planar", sampleRate: SPEED, numberOfFrames: size, numberOfChannels: 1, timestamp: (from / SPEED) * 1e6, data: samples.slice(from, from + size) });
    voice.encode(data);
    data.close();
  }
  await voice.flush();
  voice.close();
}

/**
 * Turns a design into an MP4 file, frame by frame and with the sound of the date.
 * `draw(canvas, seconds)` paints one frame. `date` is what sounds, or null for a silent film. `signal` stops the work.
 */
export async function film(draw, { width, height }, date, { progress, signal }) {
  failure.error = undefined;
  const { Muxer, ArrayBufferTarget } = await import("./mp4.js");
  const size = { width, height };
  const video = await supported(VideoEncoder, VIDEO, { ...size, bitrate: BITS, framerate: RATE });
  const audio = date !== null && "AudioEncoder" in window && (await supported(AudioEncoder, AUDIO, { sampleRate: SPEED, numberOfChannels: 1, bitrate: 128_000 }));
  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    fastStart: "in-memory",
    video: { codec: video.name, ...size, frameRate: RATE },
    ...(audio && { audio: { codec: audio.name, sampleRate: SPEED, numberOfChannels: 1 } }),
  });
  if (audio) await addSound(muxer, audio.config, date);

  const canvas = document.createElement("canvas");
  const pictures = encoder(VideoEncoder, video.config, (chunk, meta) => muxer.addVideoChunk(chunk, meta));
  try {
    for (let i = 0; i < END * RATE; i++) {
      signal.throwIfAborted();
      if (failure.error) throw failure.error;
      draw(canvas, i / RATE);
      const frame = new VideoFrame(canvas, { timestamp: (i / RATE) * 1e6, duration: 1e6 / RATE });
      pictures.encode(frame, { keyFrame: i % (RATE * 2) === 0 });
      frame.close();
      progress(i / (END * RATE));
      // leaves the page time to breathe, and the encoder time to keep up
      do await new Promise((next) => setTimeout(next)); while (pictures.encodeQueueSize > 4 && !failure.error);
    }
    await pictures.flush();
    if (failure.error) throw failure.error;
  } finally {
    if (pictures.state !== "closed") pictures.close();
  }
  muxer.finalize();
  return new Blob([muxer.target.buffer], { type: "video/mp4" });
}
