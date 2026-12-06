# @perspective/artifact-core

The **Perspective Device Kit (PDK)**: the hardware-agnostic foundation of Perspective Artifacts,
modeled on the session/capability architecture of Meta's Wearables Device Access Toolkit (DAT).
Zero runtime dependencies.

Architecture contract: `docs/TECH-STACK.md` Part I §4, overridden by
`docs/PRODUCT-CONCEPT-TUNING-2026-11-17.md` where they conflict. Non-negotiables: `CLAUDE.md` §3.

## The contract

- The **device drives every state transition**; application code observes publishers. Sessions:
  `idle → starting → started → paused → stopping → stopped` (`stopped` is terminal; create a new
  session to reconnect).
- **Capabilities attach to started sessions**: `AudioInStream`, `AudioOutStream` (first-class here,
  unlike DAT, because the product is voice-first; `interrupt()` is the barge-in hook) and
  `CameraStream`.
- **Adapters** implement `ArtifactAdapter`: `MockArtifact` (included), `WebArtifact` (next),
  `DATArtifact` (Phase B), `CoreArtifact` (post-seed). Nothing above the PDK may branch on adapter
  type.

## Usage

```ts
import { Artifacts, autoSelector, MockArtifact } from "@perspective/artifact-core";

Artifacts.configure();

const mock = new MockArtifact();
Artifacts.register(mock);
mock.powerOn();
mock.unfold();

const session = Artifacts.createSession(autoSelector());
await session.start();
await session.state.waitFor((s) => s === "started");

const mic = session.addAudioIn({ sampleRate: 16000, channels: 1 });
mic?.chunks.listen((chunk) => {
  // → streaming STT → persona router → Claude → TTS
});
mic?.start();

mock.doff(); // session pauses
mock.don(); // session resumes
```

`MockArtifact` lifecycle verbs map to real glasses physics: `powerOn/powerOff` (battery),
`unfold/fold` (hinge as connectivity switch; folding ends the session), `don/doff` (wearing;
doffing pauses). Test hooks: `feedAudio`, `feedFrame`, `simulateError`, `setPermission`.

## Camera: glance, not gaze

The ratified product rule is single stills, on explicit request, at ritual moments: no video, no
streaming, no ambient capture, with camera permission set per persona. `CameraStream` keeps DAT's
shape (a frame publisher plus `capturePhoto`) so the Phase B `DATArtifact` adapter stays a thin
mapping, but **nothing above the PDK may consume `frames`**. Use `capturePhoto` only. Narrowing the
public interface to stills-only is an open decision for the hardware-architect.

## History

Scaffolded 2026-07-05 in the old workspace (`02-validation/prototype/packages/artifact-core/`).
Ported here 2026-12-05 with three changes:

1. Imports are relative inside the package. `@/` would resolve against the consuming app when this
   package is consumed as source.
2. Fixed `DeviceSession.start()`: the link publisher replays its current `"disconnected"` value on
   listen, which the original read as a disconnect, so every session stopped immediately (the
   README flow above ended in `stopped`).
3. Fixed `MockArtifact`: powering on before unfolding while a session was waiting dropped the
   pending connection. A pending open now keeps waiting until the device is ready.

Tests: `src/pdk.test.ts`, all against `MockArtifact`. Next: the `WebArtifact` adapter
(getUserMedia/WebAudio), then voice loop v1 on top.
