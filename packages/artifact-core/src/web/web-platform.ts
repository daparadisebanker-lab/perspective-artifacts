import type { Publisher, StatePublisher } from "../publisher";
import type { CameraConfiguration, PermissionKind, PhotoData } from "../types";

/**
 * The browser surface WebArtifact depends on, kept narrow so the adapter's
 * logic is tested against a fake (no hardware, no browser) while the real
 * implementation stays a thin layer over getUserMedia and Web Audio
 * (`createBrowserPlatform`).
 */
export interface WebPlatform {
  /** False outside a secure context, or without getUserMedia / Web Audio. */
  readonly mediaAvailable: boolean;

  /**
   * Whether audio processing is running. Browsers start audio suspended
   * until a user gesture, and the OS can interrupt it (a phone call, Siri).
   * Microphone capture and playback both stall while this is false.
   */
  readonly audioRunning: StatePublisher<boolean>;

  /**
   * Ask the browser to run audio. Call it synchronously inside a user
   * gesture where possible: iOS only allows it there. May stay pending
   * until the browser allows audio.
   */
  resumeAudio(): Promise<void>;

  /** Milliseconds, monotonic. */
  now(): number;

  /** Open the microphone with echo cancellation, noise suppression and gain control. */
  openMicrophone(channels: 1 | 2): Promise<MicrophoneSource>;

  /** The output clock, in seconds. */
  outputTime(): number;

  /** Schedule planar PCM for playback at `when` (output-clock seconds). */
  schedulePlayback(
    channels: Float32Array[],
    sampleRate: number,
    when: number,
    onEnded: () => void,
  ): ScheduledPlayback;

  /**
   * Open the camera, take one still, close the camera. The camera is never
   * left open between stills (glance, not gaze).
   */
  captureStill(config: CameraConfiguration, mimeType: PhotoData["mimeType"]): Promise<Uint8Array>;

  /** Read the permission state without prompting. */
  queryPermission(kind: PermissionKind): Promise<PlatformPermission>;

  /**
   * Prompt for a permission by briefly opening the device, then close it.
   * Rejects with the browser's error (a DOMException) on refusal.
   */
  promptPermission(kind: PermissionKind): Promise<void>;
}

export type PlatformPermission = "granted" | "denied" | "prompt" | "unsupported";

/** Raw microphone PCM at the device's native rate, one Float32Array per channel. */
export interface MicrophoneSource {
  readonly sampleRate: number;
  readonly frames: Publisher<Float32Array[]>;
  /** The OS taking the microphone away and giving it back, or losing it for good. */
  readonly interruptions: Publisher<"interrupted" | "resumed" | "ended">;
  close(): void;
}

export interface ScheduledPlayback {
  /** Stop now, whether or not playback has started. */
  stop(): void;
}
