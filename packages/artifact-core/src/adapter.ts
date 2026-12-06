import type { Publisher, StatePublisher } from "./publisher";
import type { AudioInStream, AudioOutStream } from "./capabilities/audio-stream";
import type { CameraStream } from "./capabilities/camera-stream";
import type {
  AudioConfiguration,
  CameraConfiguration,
  DeviceEvent,
  DeviceInfo,
  LinkState,
  PermissionKind,
  PermissionStatus,
} from "./types";

/**
 * The adapter contract every artifact implements. This is the seam that
 * keeps everything above the PDK hardware-agnostic:
 *
 *   WebArtifact  — phone/browser mic + speakers (Phase A, today)
 *   DATArtifact  — Meta glasses via the Wearables DAT (Phase B)
 *   CoreArtifact — Perspective's own hardware (Phase C)
 *   MockArtifact — simulated device for tests and demos (always)
 *
 * Adapters push reality up (link state, device events); sessions and
 * capabilities observe. Nothing above this file may branch on which
 * adapter it is talking to.
 */
export interface ArtifactAdapter {
  readonly info: DeviceInfo;
  readonly linkState: StatePublisher<LinkState>;
  readonly events: Publisher<DeviceEvent>;

  /** Bring the transport up (BLE/BT/Wi-Fi/getUserMedia/loopback). */
  open(): Promise<void>;
  close(): Promise<void>;

  /** Capability factories — return null when the artifact lacks one. */
  createAudioIn(config: AudioConfiguration): AudioInStream | null;
  createAudioOut(config: AudioConfiguration): AudioOutStream | null;
  createCamera(config: CameraConfiguration): CameraStream | null;

  checkPermission(kind: PermissionKind): Promise<PermissionStatus>;
  requestPermission(kind: PermissionKind): Promise<PermissionStatus>;
}
