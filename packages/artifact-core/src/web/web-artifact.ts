import { Publisher, StatePublisher, type Unlisten } from "../publisher";
import type { ArtifactAdapter } from "../adapter";
import type { AudioInStream, AudioOutStream } from "../capabilities/audio-stream";
import type { CameraStream } from "../capabilities/camera-stream";
import type {
  AudioChunk,
  AudioConfiguration,
  CameraConfiguration,
  CapabilityKind,
  DeviceEvent,
  DeviceInfo,
  LinkState,
  PermissionKind,
  PermissionStatus,
  PhotoData,
  StreamState,
  VideoFrame,
} from "../types";
import { createBrowserPlatform } from "./browser-platform";
import { LinearResampler, deinterleave, interleave, matchChannels } from "./resampler";
import type { MicrophoneSource, ScheduledPlayback, WebPlatform } from "./web-platform";

/** Scheduling headroom so the first chunk is not scheduled in the past. */
const SCHEDULE_LEAD_SECONDS = 0.01;

export interface WebArtifactOptions {
  id?: string;
  name?: string;
  capabilities?: CapabilityKind[];
  /** Injected in tests; defaults to the real browser. */
  platform?: WebPlatform;
}

/** What the capability streams need from their artifact. */
interface StreamHost {
  readonly platform: WebPlatform;
  reportError(error: unknown): void;
  setInterrupted(reason: string, interrupted: boolean): void;
  track(stream: Stoppable): void;
  untrack(stream: Stoppable): void;
}

interface Stoppable {
  stop(): void;
}

/**
 * WebArtifact: the phone itself as the artifact (Phase A). Microphone and
 * speaker through getUserMedia and Web Audio; stills through a camera that
 * opens only for the moment of capture.
 *
 * Device-driven transitions, as the PDK requires:
 * - the link connects on open() when the browser can do media at all;
 * - the session pauses when the OS takes the microphone or interrupts audio
 *   (a call, Siri) and resumes when it gives them back;
 * - a microphone that ends for good is reported as an error and its stream stops.
 *
 * Browser constraints the app must respect: HTTPS (or localhost), and the
 * first audio start inside a user gesture (iOS will not run audio otherwise).
 */
export class WebArtifact implements ArtifactAdapter {
  readonly info: DeviceInfo;
  readonly linkState = new StatePublisher<LinkState>("disconnected");
  readonly events = new Publisher<DeviceEvent>();

  private readonly platform: WebPlatform;
  private readonly host: StreamHost;
  private readonly streams = new Set<Stoppable>();
  private readonly interruptions = new Set<string>();
  private audioHasRun = false;
  private unlistenAudio: Unlisten | null = null;

  constructor(options: WebArtifactOptions = {}) {
    this.platform = options.platform ?? createBrowserPlatform();
    this.info = {
      id: options.id ?? "web-artifact",
      name: options.name ?? "This phone",
      kind: "web",
      capabilities: options.capabilities ?? ["audioIn", "audioOut", "camera"],
    };
    this.host = {
      platform: this.platform,
      reportError: (error) => this.reportError(error),
      setInterrupted: (reason, interrupted) => this.setInterrupted(reason, interrupted),
      track: (stream) => this.streams.add(stream),
      untrack: (stream) => this.streams.delete(stream),
    };
  }

  // ── ArtifactAdapter ──────────────────────────────────────────────────

  async open(): Promise<void> {
    if (!this.platform.mediaAvailable) {
      throw new Error(
        "WebArtifact needs a secure context (HTTPS or localhost) with getUserMedia and Web Audio",
      );
    }
    this.linkState.emit("connecting");
    this.unlistenAudio ??= this.platform.audioRunning.listen((running) =>
      this.onAudioRunning(running),
    );
    this.linkState.emit("connected");
  }

  async close(): Promise<void> {
    for (const stream of [...this.streams]) stream.stop();
    this.unlistenAudio?.();
    this.unlistenAudio = null;
    this.interruptions.clear();
    this.audioHasRun = false;
    this.linkState.emit("disconnected");
  }

  createAudioIn(config: AudioConfiguration): AudioInStream | null {
    if (!this.info.capabilities.includes("audioIn")) return null;
    return new WebAudioIn(this.host, config);
  }

  createAudioOut(config: AudioConfiguration): AudioOutStream | null {
    if (!this.info.capabilities.includes("audioOut")) return null;
    return new WebAudioOut(this.host, config);
  }

  createCamera(config: CameraConfiguration): CameraStream | null {
    if (!this.info.capabilities.includes("camera")) return null;
    return new WebCamera(this.host, config);
  }

  async checkPermission(kind: PermissionKind): Promise<PermissionStatus> {
    if (!this.platform.mediaAvailable) return "unavailable";
    const state = await this.platform.queryPermission(kind);
    if (state === "granted") return "granted";
    if (state === "denied") return "denied";
    return "notDetermined";
  }

  async requestPermission(kind: PermissionKind): Promise<PermissionStatus> {
    if (!this.platform.mediaAvailable) return "unavailable";
    try {
      await this.platform.promptPermission(kind);
      return "granted";
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") return "denied";
      if (
        name === "NotFoundError" ||
        name === "OverconstrainedError" ||
        name === "NotReadableError"
      ) {
        return "unavailable";
      }
      throw error;
    }
  }

  // ── Device-driven pause / resume ─────────────────────────────────────

  private onAudioRunning(running: boolean): void {
    if (running) {
      this.audioHasRun = true;
      this.setInterrupted("audio", false);
    } else if (this.audioHasRun) {
      // Suspended before it ever ran means "waiting for a gesture", not an interruption.
      this.setInterrupted("audio", true);
    }
  }

  private setInterrupted(reason: string, interrupted: boolean): void {
    const wasPaused = this.interruptions.size > 0;
    if (interrupted) this.interruptions.add(reason);
    else this.interruptions.delete(reason);
    const isPaused = this.interruptions.size > 0;
    if (!wasPaused && isPaused) this.events.emit({ type: "paused" });
    if (wasPaused && !isPaused) this.events.emit({ type: "resumed" });
  }

  private reportError(error: unknown): void {
    this.events.emit({
      type: "error",
      error: error instanceof Error ? error : new Error(String(error)),
    });
  }
}

// ── Capabilities ───────────────────────────────────────────────────────

/**
 * Microphone: native-rate PCM from the platform, fitted to the requested
 * channel count and resampled to the requested rate. Chunks are interleaved
 * when stereo. Timestamps run on the sample clock from the moment the
 * microphone opened, so they stay monotonic across dropped blocks.
 */
class WebAudioIn implements AudioInStream {
  readonly state = new StatePublisher<StreamState>("stopped");
  readonly chunks = new Publisher<AudioChunk>();

  private source: MicrophoneSource | null = null;
  private resamplers: LinearResampler[] = [];
  private unlistens: Unlisten[] = [];
  private generation = 0;
  private micInterrupted = false;
  private audioRunning = false;
  private startTime = 0;
  private inputFrames = 0;

  constructor(
    private readonly host: StreamHost,
    private readonly config: AudioConfiguration,
  ) {}

  start(): void {
    if (this.state.value !== "stopped") return;
    const generation = ++this.generation;
    this.host.track(this);
    this.state.emit("starting");
    // Synchronously, so a start() inside a tap counts as the user gesture.
    this.host.platform.resumeAudio().then(undefined, (error) => this.host.reportError(error));
    this.host.platform.openMicrophone(this.config.channels).then(
      (source) => {
        if (generation === this.generation) this.attach(source);
        else source.close(); // stopped while the browser was still opening it
      },
      (error) => {
        if (generation === this.generation) this.stop();
        this.host.reportError(error);
      },
    );
  }

  stop(): void {
    this.generation++;
    for (const unlisten of this.unlistens) unlisten();
    this.unlistens = [];
    this.source?.close();
    this.source = null;
    if (this.micInterrupted) this.host.setInterrupted("microphone", false);
    this.micInterrupted = false;
    this.host.untrack(this);
    this.state.emit("stopped");
  }

  private attach(source: MicrophoneSource): void {
    this.source = source;
    this.startTime = this.host.platform.now();
    this.inputFrames = 0;
    this.resamplers = Array.from(
      { length: this.config.channels },
      () => new LinearResampler(source.sampleRate, this.config.sampleRate),
    );
    this.unlistens.push(
      source.frames.listen((frames) => this.onFrames(source, frames)),
      source.interruptions.listen((event) => this.onInterruption(event)),
      this.host.platform.audioRunning.listen((running) => {
        this.audioRunning = running;
        this.refresh();
      }),
    );
    this.refresh();
  }

  private onFrames(source: MicrophoneSource, frames: Float32Array[]): void {
    const length = frames[0]?.length ?? 0;
    const timestamp = this.startTime + (this.inputFrames / source.sampleRate) * 1000;
    this.inputFrames += length;
    if (this.state.value !== "streaming") {
      // A gap in the signal: do not interpolate across it.
      for (const resampler of this.resamplers) resampler.reset();
      return;
    }
    const fitted = matchChannels(frames, this.config.channels);
    const resampled = fitted.map((channel, index) =>
      (this.resamplers[index] as LinearResampler).process(channel),
    );
    if ((resampled[0]?.length ?? 0) === 0) return;
    this.chunks.emit({
      pcm: interleave(resampled),
      sampleRate: this.config.sampleRate,
      channels: this.config.channels,
      timestamp,
    });
  }

  private onInterruption(event: "interrupted" | "resumed" | "ended"): void {
    if (event === "ended") {
      this.host.reportError(new Error("The microphone ended (unplugged, revoked or taken over)"));
      this.stop();
      return;
    }
    this.micInterrupted = event === "interrupted";
    this.host.setInterrupted("microphone", this.micInterrupted);
    this.refresh();
  }

  private refresh(): void {
    if (!this.source) return;
    if (this.micInterrupted) this.state.emit("paused");
    else this.state.emit(this.audioRunning ? "streaming" : "waitingForDevice");
  }
}

/**
 * Speaker: chunks are scheduled back to back on the output clock, so
 * streamed TTS plays gaplessly. `interrupt()` is barge-in: everything queued
 * stops at once. Chunks played while not streaming are dropped, as on every
 * artifact; wait for `streaming` before playing.
 */
class WebAudioOut implements AudioOutStream {
  readonly state = new StatePublisher<StreamState>("stopped");

  private readonly scheduled = new Set<ScheduledPlayback>();
  private nextStart = 0;
  private unlistenAudio: Unlisten | null = null;

  constructor(
    private readonly host: StreamHost,
    readonly config: AudioConfiguration,
  ) {}

  start(): void {
    if (this.state.value !== "stopped") return;
    this.host.track(this);
    this.state.emit("starting");
    this.host.platform.resumeAudio().then(undefined, (error) => this.host.reportError(error));
    this.unlistenAudio = this.host.platform.audioRunning.listen((running) => {
      if (!running) this.interrupt(); // the output clock froze; queued timing is void
      this.state.emit(running ? "streaming" : "waitingForDevice");
    });
  }

  stop(): void {
    this.interrupt();
    this.unlistenAudio?.();
    this.unlistenAudio = null;
    this.host.untrack(this);
    this.state.emit("stopped");
  }

  play(chunk: AudioChunk): void {
    if (this.state.value !== "streaming") return;
    const channels = deinterleave(chunk.pcm, chunk.channels);
    const frames = channels[0]?.length ?? 0;
    if (frames === 0) return;
    const startAt = Math.max(
      this.host.platform.outputTime() + SCHEDULE_LEAD_SECONDS,
      this.nextStart,
    );
    try {
      const playback: ScheduledPlayback = this.host.platform.schedulePlayback(
        channels,
        chunk.sampleRate,
        startAt,
        () => this.scheduled.delete(playback),
      );
      this.scheduled.add(playback);
      this.nextStart = startAt + frames / chunk.sampleRate;
    } catch (error) {
      // e.g. a sample rate this browser cannot play
      this.host.reportError(error);
    }
  }

  interrupt(): void {
    for (const playback of this.scheduled) playback.stop();
    this.scheduled.clear();
    this.nextStart = 0;
  }
}

/**
 * Camera, glance not gaze: the camera opens only for the instant of a
 * `capturePhoto` and closes straight after; the browser's own camera
 * indicator shows for exactly that moment. `start()` arms the stream and
 * opens nothing. `frames` never emits on this artifact.
 */
class WebCamera implements CameraStream {
  readonly state = new StatePublisher<StreamState>("stopped");
  readonly frames = new Publisher<VideoFrame>();
  readonly photos = new Publisher<PhotoData>();

  private capturing = false;

  constructor(
    private readonly host: StreamHost,
    private readonly config: CameraConfiguration,
  ) {}

  start(): void {
    if (this.state.value !== "stopped") return;
    this.host.track(this);
    this.state.emit("streaming");
  }

  stop(): void {
    this.host.untrack(this);
    this.state.emit("stopped");
  }

  capturePhoto(format: PhotoData["mimeType"]): void {
    if (this.capturing) {
      this.host.reportError(new Error("A still is already being captured"));
      return;
    }
    this.capturing = true;
    this.host.platform.captureStill(this.config, format).then(
      (data) => {
        this.capturing = false;
        this.photos.emit({ data, mimeType: format, timestamp: this.host.platform.now() });
      },
      (error) => {
        this.capturing = false;
        this.host.reportError(error);
      },
    );
  }
}
