"use client";

import { useEffect, useRef, useState } from "react";

import {
  Artifacts,
  WebArtifact,
  autoSelector,
  type AudioInStream,
  type AudioOutStream,
  type CameraStream,
  type DeviceSession,
  type PermissionStatus,
  type SessionState,
  type StreamState,
} from "@perspective/artifact-core";

const TONE_RATE = 24000;
const TONE_CHUNK_FRAMES = 480; // 20 ms, the size streamed TTS arrives in

/** The adapter registered at boot. Only boot code holds it; the bench drives the PDK. */
let phone: WebArtifact | null = null;

/** Boot-time registration, done once per page load (React may run effects twice). */
function ensureArtifact(): WebArtifact {
  if (phone) return phone;
  Artifacts.configure();
  phone = new WebArtifact();
  Artifacts.register(phone);
  return phone;
}

export function PdkBench() {
  const session = useRef<DeviceSession | null>(null);
  const mic = useRef<AudioInStream | null>(null);
  const speaker = useRef<AudioOutStream | null>(null);
  const camera = useRef<CameraStream | null>(null);

  const [sessionState, setSessionState] = useState<SessionState | "none">("none");
  const [micState, setMicState] = useState<StreamState>("stopped");
  const [speakerState, setSpeakerState] = useState<StreamState>("stopped");
  const [chunks, setChunks] = useState(0);
  const [samples, setSamples] = useState(0);
  const [level, setLevel] = useState(0);
  const [stillUrl, setStillUrl] = useState<string | null>(null);
  const [stillBytes, setStillBytes] = useState(0);
  const [permissions, setPermissions] = useState<Record<string, PermissionStatus>>({});
  const [log, setLog] = useState<string[]>([]);

  const note = (line: string) => setLog((lines) => [line, ...lines].slice(0, 12));

  useEffect(() => {
    ensureArtifact();
    return () => {
      session.current?.stop().catch((error: unknown) => console.error(error));
    };
  }, []);

  useEffect(
    () => () => {
      if (stillUrl) URL.revokeObjectURL(stillUrl);
    },
    [stillUrl],
  );

  async function openSession() {
    const next = Artifacts.createSession(autoSelector());
    session.current = next;
    next.state.listen(setSessionState);
    next.errors.listen((error) => note(`error: ${error.name}: ${error.message}`));
    try {
      await next.start();
    } catch (error) {
      note(`start failed: ${String(error)}`);
    }
  }

  function startMic() {
    const stream = session.current?.addAudioIn({ sampleRate: 16000, channels: 1 });
    if (!stream) return note("no microphone on this artifact");
    mic.current = stream;
    stream.state.listen(setMicState);
    stream.chunks.listen((chunk) => {
      let sum = 0;
      for (const sample of chunk.pcm) sum += sample * sample;
      setLevel(Math.sqrt(sum / Math.max(1, chunk.pcm.length)));
      setChunks((count) => count + 1);
      setSamples((count) => count + chunk.pcm.length);
    });
    stream.start();
  }

  function startSpeaker() {
    const stream = session.current?.addAudioOut({ sampleRate: TONE_RATE, channels: 1 });
    if (!stream) return note("no speaker on this artifact");
    speaker.current = stream;
    stream.state.listen(setSpeakerState);
    stream.start();
  }

  /** Two seconds of a soft 440 Hz tone, sent the way streamed TTS will be. */
  function playTone() {
    const out = speaker.current;
    if (!out) return;
    const total = TONE_RATE * 2;
    for (let offset = 0; offset < total; offset += TONE_CHUNK_FRAMES) {
      const pcm = new Float32Array(TONE_CHUNK_FRAMES);
      for (let index = 0; index < pcm.length; index++) {
        pcm[index] = 0.2 * Math.sin((2 * Math.PI * 440 * (offset + index)) / TONE_RATE);
      }
      out.play({ pcm, sampleRate: TONE_RATE, channels: 1, timestamp: 0 });
    }
    note("tone queued");
  }

  function captureStill() {
    let stream = camera.current;
    if (!stream) {
      stream = session.current?.addCamera({ resolution: "high", frameRate: 2 }) ?? null;
      if (!stream) return note("no camera on this artifact");
      camera.current = stream;
      stream.photos.listen((photo) => {
        setStillBytes(photo.data.byteLength);
        setStillUrl(URL.createObjectURL(new Blob([photo.data.slice()], { type: photo.mimeType })));
        note(`still: ${photo.data.byteLength} bytes`);
      });
      stream.start();
    }
    stream.capturePhoto("image/jpeg");
  }

  async function closeSession() {
    try {
      await session.current?.stop();
    } catch (error) {
      note(`stop failed: ${String(error)}`);
    }
  }

  async function checkPermissions() {
    // Permissions sit on the adapter itself in the PDK contract.
    const artifact = ensureArtifact();
    try {
      setPermissions({
        microphone: await artifact.checkPermission("microphone"),
        camera: await artifact.checkPermission("camera"),
      });
    } catch (error) {
      note(`permission check failed: ${String(error)}`);
    }
  }

  const started = sessionState === "started";

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 px-6 py-10 font-sans">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-4xl font-medium">PDK bench</h1>
        <p className="text-ink-soft text-sm">Development only. WebArtifact on this device.</p>
      </header>

      <section className="flex flex-wrap gap-2">
        <Action
          onClick={openSession}
          disabled={sessionState !== "none" && sessionState !== "stopped"}
        >
          Open session
        </Action>
        <Action onClick={startMic} disabled={!started || micState !== "stopped"}>
          Start microphone
        </Action>
        <Action onClick={startSpeaker} disabled={!started || speakerState !== "stopped"}>
          Start speaker
        </Action>
        <Action onClick={playTone} disabled={speakerState !== "streaming"}>
          Play tone
        </Action>
        <Action
          onClick={() => speaker.current?.interrupt()}
          disabled={speakerState !== "streaming"}
        >
          Interrupt
        </Action>
        <Action onClick={captureStill} disabled={!started}>
          Capture still
        </Action>
        <Action onClick={checkPermissions}>Check permissions</Action>
        <Action onClick={() => void closeSession()} disabled={!started}>
          Close session
        </Action>
      </section>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-sm" data-testid="readout">
        <dt>session</dt>
        <dd data-testid="session">{sessionState}</dd>
        <dt>microphone</dt>
        <dd data-testid="mic">{micState}</dd>
        <dt>chunks</dt>
        <dd data-testid="chunks">{chunks}</dd>
        <dt>samples</dt>
        <dd data-testid="samples">{samples}</dd>
        <dt>speaker</dt>
        <dd data-testid="speaker">{speakerState}</dd>
        <dt>still</dt>
        <dd data-testid="still">{stillBytes}</dd>
        <dt>permissions</dt>
        <dd data-testid="permissions">
          {Object.entries(permissions)
            .map(([kind, status]) => `${kind}: ${status}`)
            .join(", ") || "-"}
        </dd>
      </dl>

      <div className="bg-paper-deep h-2 w-full" aria-label="Microphone level">
        <div className="bg-ink h-2" style={{ width: `${Math.min(100, level * 400)}%` }} />
      </div>

      {stillUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- a local blob URL
        <img src={stillUrl} alt="Captured still" className="border-rule w-full border" />
      ) : null}

      <ol className="text-ink-soft font-mono text-xs" data-testid="log">
        {log.map((line, index) => (
          <li key={`${index}-${line}`}>{line}</li>
        ))}
      </ol>
    </main>
  );
}

function Action({
  children,
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="border-ink rounded-none border px-3 py-2 text-sm disabled:opacity-30"
    >
      {children}
    </button>
  );
}
