import type { StatePublisher, Publisher } from "../publisher";
import type { PhotoData, StreamState, VideoFrame } from "../types";

/**
 * Camera capability — same shape as DAT's Stream (state machine,
 * frame publisher, photo capture) so the Phase B DATArtifact adapter
 * is a thin mapping. Phase A/C artifacts may not expose it at all;
 * `DeviceSession.addCamera()` returns null when unsupported.
 */
export interface CameraStream {
  readonly state: StatePublisher<StreamState>;
  readonly frames: Publisher<VideoFrame>;
  readonly photos: Publisher<PhotoData>;
  start(): void;
  stop(): void;
  capturePhoto(format: PhotoData["mimeType"]): void;
}
