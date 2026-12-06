/**
 * Core types for the Perspective Device Kit (PDK).
 *
 * Modeled on the session/capability contract of Meta's Wearables DAT
 * (see 02-validation/technical-foundations/RESEARCH-SMART-GLASSES-UNDER-THE-HOOD.md §3):
 * the device owns every state transition; application code only observes.
 */

export type DeviceIdentifier = string;

/** Which physical (or simulated) artifact backs a device. */
export type ArtifactKind = "web" | "dat" | "core" | "mock";

export type CapabilityKind = "audioIn" | "audioOut" | "camera";

export interface DeviceInfo {
  id: DeviceIdentifier;
  name: string;
  kind: ArtifactKind;
  capabilities: CapabilityKind[];
}

/**
 * Session lifecycle — identical to DAT's DeviceSession states.
 * `stopped` is terminal: create a new session to reconnect.
 */
export type SessionState = "idle" | "starting" | "started" | "paused" | "stopping" | "stopped";

/** Stream (capability) lifecycle — mirrors DAT's Stream states. */
export type StreamState =
  "stopped" | "waitingForDevice" | "starting" | "streaming" | "paused" | "stopping";

/** Transport link between companion and artifact. */
export type LinkState = "disconnected" | "connecting" | "connected";

/**
 * Events the device pushes up to a session. The session never causes
 * these — it reacts. (DAT lesson: don't infer transition causes.)
 */
export type DeviceEvent =
  | { type: "paused" } // system preemption, doffed, another session took over
  | { type: "resumed" }
  | { type: "error"; error: Error };

export type PermissionKind = "microphone" | "camera";

export type PermissionStatus =
  "granted" | "grantedOnce" | "denied" | "notDetermined" | "unavailable";

/**
 * Camera stream configuration — DAT's exact quality ladder, kept so the
 * DATArtifact adapter maps 1:1. Degradation policy: resolution steps down
 * first, then frame rate, never below 15 fps.
 */
export interface CameraConfiguration {
  resolution: "low" | "medium" | "high"; // 360x640 | 504x896 | 720x1280
  frameRate: 2 | 7 | 15 | 24 | 30;
}

export interface AudioConfiguration {
  sampleRate: 16000 | 24000 | 48000;
  channels: 1 | 2;
}

/** A chunk of PCM audio flowing to or from the artifact. */
export interface AudioChunk {
  /** Samples in [-1, 1], interleaved (L R L R ...) when `channels` is 2. */
  pcm: Float32Array;
  sampleRate: number;
  channels: number;
  /** Milliseconds, monotonic, device clock. */
  timestamp: number;
}

export interface VideoFrame {
  bitmap: ImageBitmap | null;
  width: number;
  height: number;
  timestamp: number;
}

export interface PhotoData {
  data: Uint8Array;
  mimeType: "image/jpeg" | "image/png";
  timestamp: number;
}
