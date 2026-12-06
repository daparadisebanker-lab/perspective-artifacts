import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Artifacts } from "../artifacts";
import { Publisher, StatePublisher } from "../publisher";
import { autoSelector } from "../selectors";
import type { DeviceSession } from "../device-session";
import type { AudioChunk, CameraConfiguration, PermissionKind, PhotoData } from "../types";
import { LinearResampler, deinterleave, interleave, matchChannels } from "./resampler";
import { WebArtifact } from "./web-artifact";
import type {
  MicrophoneSource,
  PlatformPermission,
  ScheduledPlayback,
  WebPlatform,
} from "./web-platform";

/** Let pending promise callbacks run. */
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function ramp(start: number, length: number): Float32Array {
  return Float32Array.from({ length }, (_, index) => start + index);
}

class FakeMicrophone implements MicrophoneSource {
  readonly frames = new Publisher<Float32Array[]>();
  readonly interruptions = new Publisher<"interrupted" | "resumed" | "ended">();
  closed = false;
  constructor(readonly sampleRate = 48000) {}
  close(): void {
    this.closed = true;
  }
}

interface FakePlayback {
  channels: Float32Array[];
  sampleRate: number;
  when: number;
  stopped: boolean;
  end: () => void;
}

class FakePlatform implements WebPlatform {
  mediaAvailable = true;
  readonly audioRunning = new StatePublisher(false);
  clock = 1000;
  outputClock = 5;
  resumeCalls = 0;
  micRequests: {
    channels: 1 | 2;
    resolve: (source: MicrophoneSource) => void;
    reject: (error: unknown) => void;
  }[] = [];
  playbacks: FakePlayback[] = [];
  scheduleError: Error | null = null;
  still: Promise<Uint8Array> = Promise.resolve(new Uint8Array([1, 2, 3]));
  stillRequests: { config: CameraConfiguration; mimeType: PhotoData["mimeType"] }[] = [];
  permission: PlatformPermission = "prompt";
  promptError: Error | null = null;

  async resumeAudio(): Promise<void> {
    this.resumeCalls++;
  }
  now(): number {
    return this.clock;
  }
  openMicrophone(channels: 1 | 2): Promise<MicrophoneSource> {
    return new Promise((resolve, reject) => this.micRequests.push({ channels, resolve, reject }));
  }
  outputTime(): number {
    return this.outputClock;
  }
  schedulePlayback(
    channels: Float32Array[],
    sampleRate: number,
    when: number,
    onEnded: () => void,
  ): ScheduledPlayback {
    if (this.scheduleError) throw this.scheduleError;
    const playback: FakePlayback = { channels, sampleRate, when, stopped: false, end: onEnded };
    this.playbacks.push(playback);
    return { stop: () => (playback.stopped = true) };
  }
  captureStill(config: CameraConfiguration, mimeType: PhotoData["mimeType"]): Promise<Uint8Array> {
    this.stillRequests.push({ config, mimeType });
    return this.still;
  }
  async queryPermission(_kind: PermissionKind): Promise<PlatformPermission> {
    return this.permission;
  }
  async promptPermission(_kind: PermissionKind): Promise<void> {
    if (this.promptError) throw this.promptError;
  }
}

function domError(name: string): Error {
  const error = new Error(name);
  error.name = name;
  return error;
}

describe("LinearResampler", () => {
  it("decimates 48 kHz to 16 kHz identically across block boundaries", () => {
    const resampler = new LinearResampler(48000, 16000);
    const input = ramp(0, 3000);
    const blocks = [input.subarray(0, 1024), input.subarray(1024, 2048), input.subarray(2048)];
    const output = blocks.flatMap((block) => [...resampler.process(block)]);
    // Every third input sample; the last ones wait for more input.
    expect(output).toEqual(Array.from({ length: output.length }, (_, index) => index * 3));
    expect(output.length).toBeGreaterThanOrEqual(999);
  });

  it("interpolates when upsampling 16 kHz to 48 kHz", () => {
    const resampler = new LinearResampler(16000, 48000);
    const output = [...resampler.process(ramp(0, 4)), ...resampler.process(ramp(4, 4))];
    output.forEach((value, index) => expect(value).toBeCloseTo(index / 3, 5));
  });

  it("copies through at equal rates and restarts cleanly after reset", () => {
    expect([...new LinearResampler(16000, 16000).process(ramp(0, 3))]).toEqual([0, 1, 2]);
    const resampler = new LinearResampler(48000, 16000);
    resampler.process(ramp(100, 10));
    resampler.reset();
    expect(resampler.process(ramp(0, 7))[0]).toBe(0);
  });

  it("rejects non-positive rates", () => {
    expect(() => new LinearResampler(0, 16000)).toThrow(/rates/);
  });
});

describe("channel helpers", () => {
  it("interleaves and deinterleaves symmetrically", () => {
    const left = Float32Array.from([1, 3]);
    const right = Float32Array.from([2, 4]);
    const mixed = interleave([left, right]);
    expect([...mixed]).toEqual([1, 2, 3, 4]);
    expect(deinterleave(mixed, 2).map((c) => [...c])).toEqual([
      [1, 3],
      [2, 4],
    ]);
  });

  it("averages down to mono and duplicates up to stereo", () => {
    const mono = matchChannels([Float32Array.from([1, 3]), Float32Array.from([3, 5])], 1);
    expect(mono.map((c) => [...c])).toEqual([[2, 4]]);
    expect(matchChannels([Float32Array.from([7])], 2).map((c) => [...c])).toEqual([[7], [7]]);
  });
});

describe("WebArtifact", () => {
  let platform: FakePlatform;
  let artifact: WebArtifact;

  beforeEach(() => {
    Artifacts.configure();
    platform = new FakePlatform();
    artifact = new WebArtifact({ platform });
    Artifacts.register(artifact);
  });

  afterEach(() => Artifacts.reset());

  async function startedSession(): Promise<DeviceSession> {
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    expect(session.state.value).toBe("started");
    return session;
  }

  describe("session lifecycle", () => {
    it("connects on open, so a session starts at once", async () => {
      const session = await startedSession();
      expect(session.deviceInfo.kind).toBe("web");
      expect(artifact.linkState.value).toBe("connected");
    });

    it("fails to start without a secure media context", async () => {
      platform.mediaAvailable = false;
      const session = Artifacts.createSession(autoSelector());
      const errors: string[] = [];
      session.errors.listen((error) => errors.push(error.message));
      await expect(session.start()).rejects.toThrow(/secure context/);
      expect(session.state.value).toBe("stopped");
      expect(errors).toHaveLength(1);
    });

    it("does not pause while audio waits for its first gesture", async () => {
      const session = await startedSession();
      platform.audioRunning.emit(false);
      expect(session.state.value).toBe("started");
    });

    it("pauses when the OS interrupts running audio, and resumes after", async () => {
      const session = await startedSession();
      platform.audioRunning.emit(true);
      platform.audioRunning.emit(false);
      expect(session.state.value).toBe("paused");
      platform.audioRunning.emit(true);
      expect(session.state.value).toBe("started");
    });

    it("stop() closes every open stream and disconnects", async () => {
      const session = await startedSession();
      const mic = session.addAudioIn({ sampleRate: 16000, channels: 1 });
      const speaker = session.addAudioOut({ sampleRate: 24000, channels: 1 });
      mic?.start();
      speaker?.start();
      const microphone = new FakeMicrophone();
      platform.micRequests[0]?.resolve(microphone);
      await flush();
      await session.stop();
      expect(microphone.closed).toBe(true);
      expect(mic?.state.value).toBe("stopped");
      expect(speaker?.state.value).toBe("stopped");
      expect(artifact.linkState.value).toBe("disconnected");
    });
  });

  describe("audio in", () => {
    async function openMic(channels: 1 | 2 = 1, nativeRate = 48000) {
      const session = await startedSession();
      const mic = session.addAudioIn({ sampleRate: 16000, channels });
      const chunks: AudioChunk[] = [];
      mic?.chunks.listen((chunk) => chunks.push(chunk));
      mic?.start();
      const microphone = new FakeMicrophone(nativeRate);
      platform.micRequests[0]?.resolve(microphone);
      await flush();
      return { session, mic, chunks, microphone };
    }

    it("asks for audio inside the start() call, so a tap counts as the gesture", async () => {
      const session = await startedSession();
      const mic = session.addAudioIn({ sampleRate: 16000, channels: 1 });
      mic?.start();
      expect(platform.resumeCalls).toBe(1);
      expect(mic?.state.value).toBe("starting");
    });

    it("waits for running audio, then streams resampled chunks on the sample clock", async () => {
      const { mic, chunks, microphone } = await openMic();
      expect(mic?.state.value).toBe("waitingForDevice");
      microphone.frames.emit([ramp(0, 1024)]); // dropped: not streaming yet
      platform.audioRunning.emit(true);
      expect(mic?.state.value).toBe("streaming");
      microphone.frames.emit([ramp(0, 1024)]);
      microphone.frames.emit([ramp(1024, 1024)]);
      expect(chunks).toHaveLength(2);
      expect(chunks[0]?.sampleRate).toBe(16000);
      expect(chunks[0]?.pcm.length).toBe(341);
      // Sample clock: 1024 frames at 48 kHz are 21.33 ms each, counted from open.
      expect(chunks[0]?.timestamp).toBeCloseTo(1000 + (1024 / 48000) * 1000, 6);
      expect(chunks[1]?.timestamp).toBeCloseTo(1000 + (2048 / 48000) * 1000, 6);
    });

    it("interleaves stereo chunks", async () => {
      const { chunks, microphone } = await openMic(2, 16000);
      platform.audioRunning.emit(true);
      microphone.frames.emit([Float32Array.from([1, 3]), Float32Array.from([2, 4])]);
      expect([...(chunks[0]?.pcm ?? [])]).toEqual([1, 2, 3, 4]);
      expect(chunks[0]?.channels).toBe(2);
    });

    it("pauses the stream and the session while the OS holds the microphone", async () => {
      const { session, mic, microphone } = await openMic();
      platform.audioRunning.emit(true);
      microphone.interruptions.emit("interrupted");
      expect(mic?.state.value).toBe("paused");
      expect(session.state.value).toBe("paused");
      microphone.interruptions.emit("resumed");
      expect(mic?.state.value).toBe("streaming");
      expect(session.state.value).toBe("started");
    });

    it("reports a microphone that ends for good and stops the stream", async () => {
      const { session, mic, microphone } = await openMic();
      const errors: string[] = [];
      session.errors.listen((error) => errors.push(error.message));
      microphone.interruptions.emit("ended");
      expect(errors[0]).toMatch(/microphone ended/);
      expect(mic?.state.value).toBe("stopped");
      expect(microphone.closed).toBe(true);
    });

    it("closes a microphone that arrives after stop()", async () => {
      const session = await startedSession();
      const mic = session.addAudioIn({ sampleRate: 16000, channels: 1 });
      mic?.start();
      mic?.stop();
      const late = new FakeMicrophone();
      platform.micRequests[0]?.resolve(late);
      await flush();
      expect(late.closed).toBe(true);
      expect(mic?.state.value).toBe("stopped");
    });

    it("reports a refused microphone and returns to stopped", async () => {
      const session = await startedSession();
      const errors: string[] = [];
      session.errors.listen((error) => errors.push(error.name));
      const mic = session.addAudioIn({ sampleRate: 16000, channels: 1 });
      mic?.start();
      platform.micRequests[0]?.reject(domError("NotAllowedError"));
      await flush();
      expect(mic?.state.value).toBe("stopped");
      expect(errors).toEqual(["NotAllowedError"]);
    });
  });

  describe("audio out", () => {
    async function openSpeaker() {
      const session = await startedSession();
      const speaker = session.addAudioOut({ sampleRate: 24000, channels: 1 });
      speaker?.start();
      return { session, speaker };
    }

    function tts(frames: number): AudioChunk {
      return { pcm: new Float32Array(frames), sampleRate: 24000, channels: 1, timestamp: 0 };
    }

    it("drops chunks until audio runs", async () => {
      const { speaker } = await openSpeaker();
      expect(speaker?.state.value).toBe("waitingForDevice");
      speaker?.play(tts(240));
      expect(platform.playbacks).toHaveLength(0);
    });

    it("schedules chunks back to back on the output clock", async () => {
      const { speaker } = await openSpeaker();
      platform.audioRunning.emit(true);
      speaker?.play(tts(2400)); // 100 ms
      speaker?.play(tts(2400));
      const [first, second] = platform.playbacks;
      expect(first?.when).toBeCloseTo(5.01, 6);
      expect(second?.when).toBeCloseTo(5.11, 6);
    });

    it("barge-in stops everything queued and restarts from the current clock", async () => {
      const { speaker } = await openSpeaker();
      platform.audioRunning.emit(true);
      speaker?.play(tts(2400));
      speaker?.play(tts(2400));
      speaker?.interrupt();
      expect(platform.playbacks.every((playback) => playback.stopped)).toBe(true);
      platform.outputClock = 5.03;
      speaker?.play(tts(240));
      expect(platform.playbacks[2]?.when).toBeCloseTo(5.04, 6);
      expect(speaker?.state.value).toBe("streaming");
    });

    it("forgets chunks that finished playing", async () => {
      const { speaker } = await openSpeaker();
      platform.audioRunning.emit(true);
      speaker?.play(tts(240));
      platform.playbacks[0]?.end();
      speaker?.interrupt();
      expect(platform.playbacks[0]?.stopped).toBe(false);
    });

    it("reports a chunk the browser cannot play", async () => {
      const { session, speaker } = await openSpeaker();
      const errors: string[] = [];
      session.errors.listen((error) => errors.push(error.message));
      platform.audioRunning.emit(true);
      platform.scheduleError = new Error("unsupported sample rate");
      speaker?.play(tts(240));
      expect(errors).toEqual(["unsupported sample rate"]);
    });
  });

  describe("camera: glance, not gaze", () => {
    it("opens nothing on start and never emits frames", async () => {
      const session = await startedSession();
      const camera = session.addCamera({ resolution: "high", frameRate: 2 });
      const frames: unknown[] = [];
      camera?.frames.listen((frame) => frames.push(frame));
      camera?.start();
      await flush();
      expect(platform.stillRequests).toHaveLength(0);
      expect(frames).toHaveLength(0);
    });

    it("captures one still on request", async () => {
      const session = await startedSession();
      const camera = session.addCamera({ resolution: "high", frameRate: 2 });
      const photos: PhotoData[] = [];
      camera?.photos.listen((photo) => photos.push(photo));
      camera?.capturePhoto("image/jpeg");
      await flush();
      expect(platform.stillRequests).toEqual([
        { config: { resolution: "high", frameRate: 2 }, mimeType: "image/jpeg" },
      ]);
      expect([...(photos[0]?.data ?? [])]).toEqual([1, 2, 3]);
    });

    it("refuses an overlapping capture and reports failures", async () => {
      const session = await startedSession();
      const errors: string[] = [];
      session.errors.listen((error) => errors.push(error.message));
      const camera = session.addCamera({ resolution: "low", frameRate: 2 });
      platform.still = Promise.reject(domError("NotAllowedError"));
      platform.still.catch(() => undefined); // handled by the adapter below
      camera?.capturePhoto("image/png");
      camera?.capturePhoto("image/png");
      await flush();
      expect(errors).toEqual(["A still is already being captured", "NotAllowedError"]);
    });
  });

  describe("permissions", () => {
    it("maps the browser's permission states", async () => {
      platform.permission = "granted";
      expect(await artifact.checkPermission("microphone")).toBe("granted");
      platform.permission = "denied";
      expect(await artifact.checkPermission("camera")).toBe("denied");
      platform.permission = "prompt";
      expect(await artifact.checkPermission("camera")).toBe("notDetermined");
      platform.permission = "unsupported";
      expect(await artifact.checkPermission("microphone")).toBe("notDetermined");
    });

    it("maps prompt outcomes and rethrows unknown failures", async () => {
      expect(await artifact.requestPermission("microphone")).toBe("granted");
      platform.promptError = domError("NotAllowedError");
      expect(await artifact.requestPermission("microphone")).toBe("denied");
      platform.promptError = domError("NotFoundError");
      expect(await artifact.requestPermission("camera")).toBe("unavailable");
      platform.promptError = domError("AbortError");
      await expect(artifact.requestPermission("camera")).rejects.toThrow("AbortError");
    });

    it("reports unavailable without a media context", async () => {
      platform.mediaAvailable = false;
      expect(await artifact.checkPermission("microphone")).toBe("unavailable");
      expect(await artifact.requestPermission("camera")).toBe("unavailable");
    });
  });
});
