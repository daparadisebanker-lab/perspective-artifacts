import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Artifacts } from "./artifacts";
import { MockArtifact } from "./mock/mock-artifact";
import { Publisher, StatePublisher } from "./publisher";
import { autoSelector, specificSelector } from "./selectors";
import type { AudioChunk, SessionState } from "./types";

function chunk(timestamp: number): AudioChunk {
  return { pcm: new Float32Array(160), sampleRate: 16000, channels: 1, timestamp };
}

function recordStates(publisher: StatePublisher<SessionState>): SessionState[] {
  const seen: SessionState[] = [];
  publisher.listen((state) => seen.push(state));
  return seen;
}

describe("Publisher / StatePublisher", () => {
  it("delivers to listeners until they unlisten", () => {
    const publisher = new Publisher<number>();
    const seen: number[] = [];
    const unlisten = publisher.listen((value) => seen.push(value));
    publisher.emit(1);
    unlisten();
    publisher.emit(2);
    expect(seen).toEqual([1]);
  });

  it("replays the current value and skips duplicates", () => {
    const state = new StatePublisher("a");
    const seen: string[] = [];
    state.listen((value) => seen.push(value));
    state.emit("a");
    state.emit("b");
    expect(seen).toEqual(["a", "b"]);
  });

  it("waitFor resolves on the first matching value", async () => {
    const state = new StatePublisher(0);
    const done = state.waitFor((value) => value >= 2);
    state.emit(1);
    state.emit(2);
    await expect(done).resolves.toBe(2);
  });
});

describe("Artifacts registry", () => {
  afterEach(() => Artifacts.reset());

  it("requires configure() before use", () => {
    expect(() => Artifacts.register(new MockArtifact())).toThrow(/configure/);
  });

  it("publishes registered devices and selects them", () => {
    Artifacts.configure();
    Artifacts.register(new MockArtifact({ id: "a" }));
    Artifacts.register(new MockArtifact({ id: "b" }));
    expect(Artifacts.devices.value.map((d) => d.id)).toEqual(["a", "b"]);
    expect(Artifacts.createSession(specificSelector("b")).deviceInfo.id).toBe("b");
    expect(() => Artifacts.createSession(specificSelector("zzz"))).toThrow(/selector/);
  });
});

describe("DeviceSession on MockArtifact", () => {
  let mock: MockArtifact;

  beforeEach(() => {
    Artifacts.configure();
    mock = new MockArtifact();
    Artifacts.register(mock);
  });

  afterEach(() => Artifacts.reset());

  it("starts when the artifact is already powered on and unfolded (README flow)", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    const seen = recordStates(session.state);
    await session.start();
    await session.state.waitFor((state) => state === "started");
    expect(seen).toEqual(["idle", "starting", "started"]);
  });

  it("waits in starting until the device powers on and unfolds", async () => {
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    expect(session.state.value).toBe("starting");
    mock.powerOn();
    expect(session.state.value).toBe("starting");
    mock.unfold();
    expect(session.state.value).toBe("started");
  });

  it("only starts from idle", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    await expect(session.start()).rejects.toThrow(/idle/);
  });

  it("doff pauses and don resumes; the app never drives these", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    mock.doff();
    expect(session.state.value).toBe("paused");
    mock.don();
    expect(session.state.value).toBe("started");
  });

  it("folding the hinge ends the session, and stopped is terminal", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    mock.fold();
    expect(session.state.value).toBe("stopped");
    mock.unfold();
    mock.don();
    expect(session.state.value).toBe("stopped");
    await expect(session.start()).rejects.toThrow(/idle/);
  });

  it("stop() closes the link and lands in stopped", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    const seen = recordStates(session.state);
    await session.start();
    await session.stop();
    expect(seen).toEqual(["idle", "starting", "started", "stopping", "stopped"]);
    expect(mock.linkState.value).toBe("disconnected");
  });

  it("forwards device errors without stopping the session", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    const errors: Error[] = [];
    session.errors.listen((error) => errors.push(error));
    await session.start();
    mock.simulateError(new Error("thermal"));
    expect(errors.map((e) => e.message)).toEqual(["thermal"]);
    expect(session.state.value).toBe("started");
  });

  it("capabilities attach only to a started session", async () => {
    const session = Artifacts.createSession(autoSelector());
    expect(() => session.addAudioIn({ sampleRate: 16000, channels: 1 })).toThrow(/started/);
    await session.start();
    expect(() => session.addAudioIn({ sampleRate: 16000, channels: 1 })).toThrow(/started/);
  });

  it("audio in delivers chunks only while streaming", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    const mic = session.addAudioIn({ sampleRate: 16000, channels: 1 });
    expect(mic).not.toBeNull();
    const received: number[] = [];
    mic?.chunks.listen((c) => received.push(c.timestamp));
    mock.feedAudio(chunk(1));
    mic?.start();
    mock.feedAudio(chunk(2));
    mic?.stop();
    mock.feedAudio(chunk(3));
    expect(received).toEqual([2]);
  });

  it("barge-in flushes what is queued and keeps the speaker streaming", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    const speaker = session.addAudioOut({ sampleRate: 24000, channels: 1 });
    expect(speaker).not.toBeNull();
    const [seen] = mock.speakers;
    speaker?.start();
    speaker?.play(chunk(1));
    speaker?.play(chunk(2));
    expect(seen?.queue.map((c) => c.timestamp)).toEqual([1, 2]);

    // The wearer speaks over the persona: the rest of its sentence must not play.
    speaker?.interrupt();
    expect(seen?.queue).toEqual([]);
    expect(seen?.interruptions).toBe(1);
    expect(speaker?.state.value).toBe("streaming");

    // The persona's next reply plays normally.
    speaker?.play(chunk(3));
    expect(seen?.queue.map((c) => c.timestamp)).toEqual([3]);
  });

  it("returns null for a capability the artifact lacks", async () => {
    Artifacts.reset();
    Artifacts.configure();
    const audioOnly = new MockArtifact({ id: "audio-only", capabilities: ["audioIn", "audioOut"] });
    Artifacts.register(audioOnly);
    audioOnly.powerOn();
    audioOnly.unfold();
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    expect(session.addCamera({ resolution: "low", frameRate: 2 })).toBeNull();
  });

  it("captures a single still on request", async () => {
    mock.powerOn();
    mock.unfold();
    const session = Artifacts.createSession(autoSelector());
    await session.start();
    const camera = session.addCamera({ resolution: "high", frameRate: 2 });
    const stills: string[] = [];
    camera?.photos.listen((photo) => stills.push(photo.mimeType));
    camera?.capturePhoto("image/jpeg");
    expect(stills).toEqual(["image/jpeg"]);
  });
});
