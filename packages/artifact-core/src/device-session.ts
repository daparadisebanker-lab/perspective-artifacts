import { Publisher, StatePublisher, type Unlisten } from "./publisher";
import type { ArtifactAdapter } from "./adapter";
import type { AudioInStream, AudioOutStream } from "./capabilities/audio-stream";
import type { CameraStream } from "./capabilities/camera-stream";
import type { AudioConfiguration, CameraConfiguration, LinkState, SessionState } from "./types";

/**
 * DeviceSession — the PDK's copy of DAT's central abstraction.
 *
 * Rules (all inherited from the proven contract):
 * - The device drives every transition; the app observes `state`.
 * - Capabilities attach only to a `started` session.
 * - `paused` means hold: don't restart, wait for `started` or `stopped`.
 * - `stopped` is terminal: create a new session to reconnect.
 */
export class DeviceSession {
  readonly state = new StatePublisher<SessionState>("idle");
  readonly errors = new Publisher<Error>();

  private readonly unlistens: Unlisten[] = [];

  constructor(private readonly adapter: ArtifactAdapter) {}

  get deviceInfo() {
    return this.adapter.info;
  }

  async start(): Promise<void> {
    if (this.state.value !== "idle") {
      throw new Error(`Session can only start from idle (was ${this.state.value})`);
    }
    this.state.emit("starting");

    // The link publisher replays its current value on listen. A link that is
    // still "disconnected" before open() has run is the starting point, not a
    // disconnect, so only a drop from connecting/connected counts as one.
    let previousLink: LinkState | null = null;

    this.unlistens.push(
      this.adapter.linkState.listen((link) => {
        const dropped =
          link === "disconnected" && previousLink !== null && previousLink !== "disconnected";
        previousLink = link;
        if (link === "connected" && this.state.value === "starting") {
          this.state.emit("started");
        }
        if (dropped && this.state.value !== "idle") {
          // Hinge folded, battery died, out of range — terminal, always.
          this.forceStop();
        }
      }),
      this.adapter.events.listen((event) => {
        switch (event.type) {
          case "paused":
            if (this.state.value === "started") this.state.emit("paused");
            break;
          case "resumed":
            if (this.state.value === "paused") this.state.emit("started");
            break;
          case "error":
            this.errors.emit(event.error);
            break;
        }
      }),
    );

    try {
      await this.adapter.open();
    } catch (error) {
      this.errors.emit(error instanceof Error ? error : new Error(String(error)));
      this.forceStop();
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (this.state.value === "stopped" || this.state.value === "stopping") return;
    this.state.emit("stopping");
    try {
      await this.adapter.close();
    } finally {
      this.forceStop();
    }
  }

  addAudioIn(config: AudioConfiguration): AudioInStream | null {
    this.assertStarted("addAudioIn");
    return this.adapter.createAudioIn(config);
  }

  addAudioOut(config: AudioConfiguration): AudioOutStream | null {
    this.assertStarted("addAudioOut");
    return this.adapter.createAudioOut(config);
  }

  addCamera(config: CameraConfiguration): CameraStream | null {
    this.assertStarted("addCamera");
    return this.adapter.createCamera(config);
  }

  private assertStarted(operation: string): void {
    if (this.state.value !== "started") {
      throw new Error(`${operation} requires a started session (state is ${this.state.value})`);
    }
  }

  private forceStop(): void {
    for (const unlisten of this.unlistens) unlisten();
    this.unlistens.length = 0;
    this.state.emit("stopped");
  }
}
