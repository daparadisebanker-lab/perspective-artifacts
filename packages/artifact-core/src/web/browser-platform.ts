import { Publisher, StatePublisher } from "../publisher";
import type { CameraConfiguration, PermissionKind, PhotoData } from "../types";
import type {
  MicrophoneSource,
  PlatformPermission,
  ScheduledPlayback,
  WebPlatform,
} from "./web-platform";

const WORKLET_NAME = "pdk-microphone-capture";

/** Frames per message from the audio thread: ~21 ms at 48 kHz. */
const WORKLET_BLOCK_FRAMES = 1024;

/**
 * Runs on the audio thread. Copies microphone input into fixed blocks and
 * posts each block (one Float32Array per channel) to the main thread.
 * Writes no output, so the node is silent.
 */
const WORKLET_SOURCE = `
class PdkMicrophoneCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.blocks = null;
    this.filled = 0;
  }
  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0) return true;
    if (!this.blocks || this.blocks.length !== input.length) {
      this.blocks = input.map(() => new Float32Array(${WORKLET_BLOCK_FRAMES}));
      this.filled = 0;
    }
    const frames = input[0].length;
    let offset = 0;
    while (offset < frames) {
      const take = Math.min(frames - offset, ${WORKLET_BLOCK_FRAMES} - this.filled);
      for (let c = 0; c < input.length; c++) {
        this.blocks[c].set(input[c].subarray(offset, offset + take), this.filled);
      }
      this.filled += take;
      offset += take;
      if (this.filled === ${WORKLET_BLOCK_FRAMES}) {
        this.port.postMessage(this.blocks, this.blocks.map((block) => block.buffer));
        this.blocks = input.map(() => new Float32Array(${WORKLET_BLOCK_FRAMES}));
        this.filled = 0;
      }
    }
    return true;
  }
}
registerProcessor("${WORKLET_NAME}", PdkMicrophoneCapture);
`;

/** Requested still sizes, portrait, matching the PDK's camera ladder. */
const STILL_SIZES: Record<CameraConfiguration["resolution"], { width: number; height: number }> = {
  low: { width: 360, height: 640 },
  medium: { width: 504, height: 896 },
  high: { width: 720, height: 1280 },
};

/** Lets auto-exposure settle; a camera's first frames are often dark. */
const STILL_SETTLE_MS = 300;

const STILL_QUALITY = 0.92;

/**
 * The real browser behind WebArtifact. One AudioContext serves capture and
 * playback (created lazily, so nothing touches Web Audio until audio is
 * used). Safe to construct during server rendering: every browser API is
 * reached only inside a method.
 */
export function createBrowserPlatform(): WebPlatform {
  const hasMedia =
    typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getUserMedia === "function";
  const hasAudio = typeof AudioContext !== "undefined" && typeof AudioWorkletNode !== "undefined";

  const audioRunning = new StatePublisher(false);
  let context: AudioContext | null = null;
  let worklet: Promise<void> | null = null;

  function audioContext(): AudioContext {
    if (context) return context;
    const created = new AudioContext({ latencyHint: "interactive" });
    created.addEventListener("statechange", () => audioRunning.emit(created.state === "running"));
    audioRunning.emit(created.state === "running");
    context = created;
    return created;
  }

  function mediaDevices(): MediaDevices {
    if (!hasMedia) throw new Error("getUserMedia is unavailable (insecure context?)");
    return navigator.mediaDevices;
  }

  function loadWorklet(ctx: AudioContext): Promise<void> {
    worklet ??= (async () => {
      const url = URL.createObjectURL(new Blob([WORKLET_SOURCE], { type: "text/javascript" }));
      try {
        await ctx.audioWorklet.addModule(url);
      } finally {
        URL.revokeObjectURL(url);
      }
    })().catch((error: unknown) => {
      worklet = null; // let the next attempt retry
      throw error;
    });
    return worklet;
  }

  return {
    mediaAvailable: hasMedia && hasAudio,
    audioRunning,

    async resumeAudio() {
      const ctx = audioContext();
      if (ctx.state !== "running") await ctx.resume();
    },

    now: () => performance.now(),

    async openMicrophone(channels) {
      const stream = await mediaDevices().getUserMedia({
        audio: {
          channelCount: { ideal: channels },
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      try {
        const ctx = audioContext();
        await loadWorklet(ctx);
        return connectMicrophone(ctx, stream, channels);
      } catch (error) {
        stopTracks(stream);
        throw error;
      }
    },

    outputTime: () => audioContext().currentTime,

    schedulePlayback(channels, sampleRate, when, onEnded): ScheduledPlayback {
      const ctx = audioContext();
      const frames = channels[0]?.length ?? 0;
      const buffer = ctx.createBuffer(channels.length, frames, sampleRate);
      channels.forEach((data, index) => buffer.getChannelData(index).set(data));
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      node.addEventListener("ended", () => {
        node.disconnect();
        onEnded();
      });
      node.start(when);
      return { stop: () => node.stop() };
    },

    async captureStill(config, mimeType) {
      const { width, height } = STILL_SIZES[config.resolution];
      const stream = await mediaDevices().getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: width },
          height: { ideal: height },
        },
        audio: false,
      });
      const video = document.createElement("video");
      try {
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;
        await video.play();
        await new Promise((resolve) => setTimeout(resolve, STILL_SETTLE_MS));
        return await encodeFrame(video, mimeType);
      } finally {
        video.srcObject = null;
        stopTracks(stream);
      }
    },

    async queryPermission(kind) {
      if (typeof navigator === "undefined" || !navigator.permissions) return "unsupported";
      try {
        const status = await navigator.permissions.query({ name: kind as PermissionName });
        return status.state satisfies PlatformPermission;
      } catch (error) {
        // Some browsers do not know the "microphone"/"camera" names and throw TypeError.
        if (error instanceof TypeError) return "unsupported";
        throw error;
      }
    },

    async promptPermission(kind: PermissionKind) {
      const stream = await mediaDevices().getUserMedia(
        kind === "microphone" ? { audio: true } : { video: true },
      );
      stopTracks(stream);
    },
  };
}

function connectMicrophone(
  ctx: AudioContext,
  stream: MediaStream,
  channels: 1 | 2,
): MicrophoneSource {
  const frames = new Publisher<Float32Array[]>();
  const interruptions = new Publisher<"interrupted" | "resumed" | "ended">();

  const source = ctx.createMediaStreamSource(stream);
  // "explicit" makes the browser mix the input to exactly `channels`.
  const node = new AudioWorkletNode(ctx, WORKLET_NAME, {
    numberOfInputs: 1,
    numberOfOutputs: 1,
    outputChannelCount: [1],
    channelCount: channels,
    channelCountMode: "explicit",
    channelInterpretation: "speakers",
  });
  node.port.onmessage = (event: MessageEvent<Float32Array[]>) => frames.emit(event.data);
  source.connect(node);
  // Connected so the audio thread keeps pulling the node; its output is silence.
  node.connect(ctx.destination);

  const track = stream.getAudioTracks()[0];
  const onMute = () => interruptions.emit("interrupted");
  const onUnmute = () => interruptions.emit("resumed");
  const onEnded = () => interruptions.emit("ended");
  track?.addEventListener("mute", onMute);
  track?.addEventListener("unmute", onUnmute);
  track?.addEventListener("ended", onEnded);

  return {
    sampleRate: ctx.sampleRate,
    frames,
    interruptions,
    close() {
      node.port.onmessage = null;
      source.disconnect();
      node.disconnect();
      track?.removeEventListener("mute", onMute);
      track?.removeEventListener("unmute", onUnmute);
      track?.removeEventListener("ended", onEnded);
      stopTracks(stream);
    },
  };
}

async function encodeFrame(
  video: HTMLVideoElement,
  mimeType: PhotoData["mimeType"],
): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const graphics = canvas.getContext("2d");
  if (!graphics) throw new Error("2D canvas is unavailable");
  graphics.drawImage(video, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Still encoding failed"))),
      mimeType,
      STILL_QUALITY,
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

function stopTracks(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}
