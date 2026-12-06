import type { StatePublisher, Publisher } from "../publisher";
import type { AudioChunk, StreamState } from "../types";

/**
 * Audio capabilities — the PDK's primary extension over DAT.
 * Meta keeps the audio path system-owned (reserved for "Hey Meta");
 * Perspective Artifacts is voice-first, so audio is a first-class,
 * attachable capability like any other stream.
 */

/** Microphone → companion. Feeds STT and barge-in VAD. */
export interface AudioInStream {
  readonly state: StatePublisher<StreamState>;
  readonly chunks: Publisher<AudioChunk>;
  start(): void;
  stop(): void;
}

/** Companion → speakers. Fed by streamed TTS, sentence-chunked. */
export interface AudioOutStream {
  readonly state: StatePublisher<StreamState>;
  /** Queue a chunk for playback. */
  play(chunk: AudioChunk): void;
  /**
   * Barge-in: flush the playback queue immediately. The voice loop calls
   * this when VAD detects the wearer speaking over the persona.
   */
  interrupt(): void;
  start(): void;
  stop(): void;
}
