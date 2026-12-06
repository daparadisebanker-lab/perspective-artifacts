/**
 * Streaming linear-interpolation resampler for one channel. State carries
 * across blocks, so a stream cut into arbitrary blocks resamples the same as
 * one long buffer.
 *
 * Known limit: there is no anti-aliasing filter, so downsampling (48 kHz to
 * 16 kHz for STT) folds content above the new Nyquist back into the band.
 * Speech carries little energy there, which makes this acceptable for v1.
 * Revisit with real street-noise recordings (CLAUDE.md §5).
 */
export class LinearResampler {
  private readonly step: number;
  /** Read position for the next output sample, relative to the carried sample. */
  private position = 0;
  /** The last input sample of the previous block. */
  private carried: number | null = null;

  constructor(
    readonly inputRate: number,
    readonly outputRate: number,
  ) {
    if (!(inputRate > 0) || !(outputRate > 0)) {
      throw new Error(`Invalid resample rates ${inputRate} -> ${outputRate}`);
    }
    this.step = inputRate / outputRate;
  }

  process(input: Float32Array): Float32Array {
    if (this.inputRate === this.outputRate) return input.slice();
    if (input.length === 0) return new Float32Array(0);

    const carried = this.carried;
    const offset = carried === null ? 0 : 1;
    const length = input.length + offset;
    const sampleAt = (index: number): number =>
      index < offset ? (carried as number) : (input[index - offset] as number);

    const output = new Float32Array(
      Math.max(0, Math.ceil((length - 1 - this.position) / this.step)),
    );
    let written = 0;
    let position = this.position;
    // Interpolate only between two known samples; a position on the very last
    // sample waits for the next block, where that sample is carried at index 0.
    while (position < length - 1) {
      const index = Math.floor(position);
      const fraction = position - index;
      const a = sampleAt(index);
      output[written++] = a + (sampleAt(index + 1) - a) * fraction;
      position += this.step;
    }

    this.position = position - (length - 1);
    this.carried = input[input.length - 1] as number;
    return written === output.length ? output : output.slice(0, written);
  }

  reset(): void {
    this.position = 0;
    this.carried = null;
  }
}

/** Interleave planar channels into one buffer (L R L R ...). */
export function interleave(channels: Float32Array[]): Float32Array {
  const [first] = channels;
  if (!first) return new Float32Array(0);
  if (channels.length === 1) return first;
  const frames = first.length;
  const output = new Float32Array(frames * channels.length);
  for (let frame = 0; frame < frames; frame++) {
    for (let channel = 0; channel < channels.length; channel++) {
      output[frame * channels.length + channel] = channels[channel]?.[frame] ?? 0;
    }
  }
  return output;
}

/** Split an interleaved buffer into planar channels. */
export function deinterleave(pcm: Float32Array, channelCount: number): Float32Array[] {
  if (channelCount <= 1) return [pcm];
  const frames = Math.floor(pcm.length / channelCount);
  const channels = Array.from({ length: channelCount }, () => new Float32Array(frames));
  for (let frame = 0; frame < frames; frame++) {
    for (let channel = 0; channel < channelCount; channel++) {
      (channels[channel] as Float32Array)[frame] = pcm[frame * channelCount + channel] ?? 0;
    }
  }
  return channels;
}

/** Fit planar audio to the wanted channel count: average down, duplicate up. */
export function matchChannels(channels: Float32Array[], wanted: number): Float32Array[] {
  if (channels.length === wanted || channels.length === 0) return channels;
  if (wanted === 1) {
    const frames = channels[0]?.length ?? 0;
    const mono = new Float32Array(frames);
    for (const channel of channels) {
      for (let frame = 0; frame < frames; frame++)
        mono[frame] = (mono[frame] ?? 0) + (channel[frame] ?? 0);
    }
    for (let frame = 0; frame < frames; frame++) mono[frame] = (mono[frame] ?? 0) / channels.length;
    return [mono];
  }
  const source = channels[0] as Float32Array;
  return Array.from({ length: wanted }, (_, index) => channels[index] ?? source);
}
