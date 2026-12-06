import { Publisher, StatePublisher } from "../publisher";
import type { ArtifactAdapter } from "../adapter";
import type { AudioInStream, AudioOutStream } from "../capabilities/audio-stream";
import type { CameraStream } from "../capabilities/camera-stream";
import type {
  AudioChunk,
  AudioConfiguration,
  CameraConfiguration,
  DeviceEvent,
  DeviceInfo,
  LinkState,
  PermissionKind,
  PermissionStatus,
  PhotoData,
  StreamState,
  VideoFrame,
} from "../types";

/**
 * MockArtifact — the PDK's MockDeviceKit. A fully simulated artifact so
 * the persona system, voice loop, and UI are built and tested with zero
 * hardware (the mock-first lesson from the DAT SDK).
 *
 * The lifecycle verbs map 1:1 to real glasses physics:
 *   powerOn/powerOff — battery
 *   unfold/fold      — hinge as connectivity switch (fold kills the link)
 *   don/doff         — wearing state (doff pauses sessions)
 */
export class MockArtifact implements ArtifactAdapter {
  readonly info: DeviceInfo;
  readonly linkState = new StatePublisher<LinkState>("disconnected");
  readonly events = new Publisher<DeviceEvent>();

  private poweredOn = false;
  private unfolded = false;
  private readonly permissions = new Map<PermissionKind, PermissionStatus>();
  private readonly audioIns: MockAudioIn[] = [];
  private readonly cameras: MockCamera[] = [];
  private readonly audioOuts: MockAudioOut[] = [];

  constructor(info?: Partial<DeviceInfo>) {
    this.info = {
      id: info?.id ?? "mock-artifact-1",
      name: info?.name ?? "Mock Artifact",
      kind: "mock",
      capabilities: info?.capabilities ?? ["audioIn", "audioOut", "camera"],
    };
  }

  // ── Simulated physics ────────────────────────────────────────────────

  powerOn(): void {
    this.poweredOn = true;
    this.refreshLink();
  }

  powerOff(): void {
    this.poweredOn = false;
    this.refreshLink();
  }

  unfold(): void {
    this.unfolded = true;
    this.refreshLink();
  }

  fold(): void {
    this.unfolded = false;
    this.refreshLink();
  }

  don(): void {
    this.events.emit({ type: "resumed" });
  }

  doff(): void {
    this.events.emit({ type: "paused" });
  }

  // ── Mock controls (test/demo hooks) ──────────────────────────────────

  setPermission(kind: PermissionKind, status: PermissionStatus): void {
    this.permissions.set(kind, status);
  }

  /** Push simulated microphone audio into every active AudioInStream. */
  feedAudio(chunk: AudioChunk): void {
    for (const stream of this.audioIns) stream.feed(chunk);
  }

  /**
   * The speakers created on this artifact, oldest first, for tests to see
   * what is queued and whether barge-in flushed it.
   */
  get speakers(): readonly MockSpeaker[] {
    return this.audioOuts;
  }

  /** Push a simulated camera frame into every active CameraStream. */
  feedFrame(frame: VideoFrame): void {
    for (const camera of this.cameras) camera.feed(frame);
  }

  simulateError(error: Error): void {
    this.events.emit({ type: "error", error });
  }

  // ── ArtifactAdapter ──────────────────────────────────────────────────

  async open(): Promise<void> {
    if (!this.poweredOn || !this.unfolded) {
      this.linkState.emit("connecting");
      return; // stays connecting until powered on and unfolded
    }
    this.linkState.emit("connected");
  }

  async close(): Promise<void> {
    this.linkState.emit("disconnected");
  }

  createAudioIn(config: AudioConfiguration): AudioInStream | null {
    if (!this.info.capabilities.includes("audioIn")) return null;
    const stream = new MockAudioIn(config);
    this.audioIns.push(stream);
    return stream;
  }

  createAudioOut(config: AudioConfiguration): AudioOutStream | null {
    if (!this.info.capabilities.includes("audioOut")) return null;
    const stream = new MockAudioOut(config);
    this.audioOuts.push(stream);
    return stream;
  }

  createCamera(config: CameraConfiguration): CameraStream | null {
    if (!this.info.capabilities.includes("camera")) return null;
    const camera = new MockCamera(config);
    this.cameras.push(camera);
    return camera;
  }

  async checkPermission(kind: PermissionKind): Promise<PermissionStatus> {
    return this.permissions.get(kind) ?? "granted";
  }

  async requestPermission(kind: PermissionKind): Promise<PermissionStatus> {
    return this.permissions.get(kind) ?? "granted";
  }

  private refreshLink(): void {
    const shouldConnect = this.poweredOn && this.unfolded;
    if (!shouldConnect) {
      // A pending open() keeps waiting for the device; only a live link drops.
      if (this.linkState.value === "connected") this.linkState.emit("disconnected");
    } else if (this.linkState.value === "connecting") {
      this.linkState.emit("connected");
    }
  }
}

// ── Mock capability implementations ────────────────────────────────────

class MockAudioIn implements AudioInStream {
  readonly state = new StatePublisher<StreamState>("stopped");
  readonly chunks = new Publisher<AudioChunk>();

  constructor(readonly config: AudioConfiguration) {}

  start(): void {
    this.state.emit("streaming");
  }

  stop(): void {
    this.state.emit("stopped");
  }

  feed(chunk: AudioChunk): void {
    if (this.state.value === "streaming") this.chunks.emit(chunk);
  }
}

/** What a test can see of a mock speaker. */
export interface MockSpeaker {
  /** Chunks queued for playback and not yet heard. Barge-in empties it. */
  readonly queue: readonly AudioChunk[];
  /** How many times barge-in flushed the queue. */
  readonly interruptions: number;
}

class MockAudioOut implements AudioOutStream, MockSpeaker {
  readonly state = new StatePublisher<StreamState>("stopped");
  readonly queue: AudioChunk[] = [];
  /** How many times barge-in flushed the queue. */
  interruptions = 0;

  constructor(readonly config: AudioConfiguration) {}

  start(): void {
    this.state.emit("streaming");
  }

  stop(): void {
    this.state.emit("stopped");
  }

  play(chunk: AudioChunk): void {
    if (this.state.value === "streaming") this.queue.push(chunk);
  }

  interrupt(): void {
    this.interruptions += 1;
    this.queue.length = 0;
  }
}

class MockCamera implements CameraStream {
  readonly state = new StatePublisher<StreamState>("stopped");
  readonly frames = new Publisher<VideoFrame>();
  readonly photos = new Publisher<PhotoData>();

  private lastFrame: VideoFrame | null = null;

  constructor(readonly config: CameraConfiguration) {}

  start(): void {
    this.state.emit("streaming");
  }

  stop(): void {
    this.state.emit("stopped");
  }

  feed(frame: VideoFrame): void {
    this.lastFrame = frame;
    if (this.state.value === "streaming") this.frames.emit(frame);
  }

  capturePhoto(format: PhotoData["mimeType"]): void {
    this.photos.emit({
      data: new Uint8Array(0),
      mimeType: format,
      timestamp: this.lastFrame?.timestamp ?? Date.now(),
    });
  }
}
