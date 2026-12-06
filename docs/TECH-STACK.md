# Technology Stack — v2.1
*Companion to VENTURE-DOSSIER.md §10–11. Software and hardware architecture for the persona system, the building, and the smart core + printed shells.*

*v1 drafted 2026-07-04. **v2 revised 2026-07-19**: (a) integrates the technical-foundations doctrine (02-validation/technical-foundations/) — the Meta Wearables Device Access Toolkit study and the Perspective Device Kit — as the canonical hardware path, amending the v1 "Brilliant Labs for v1" recommendation; (b) applies the strategy memo's owed fixes (presence/sessions addendum); (c) re-bases manufacturing and partner references from the UK to the EU; (d) flags the camera question as a reopened trade-off.*

*__v2.1 revised 2026-12-05__: geography aligned to the **Paris founding base** (replaced Amsterdam, Nov 2026; market order EU → London/UK → US). Manufacturing, optical and ecosystem references re-based from NL to EU/France. The software and hardware architecture is unchanged. Camera, lenses, stages, the living shell and the NFC key are governed by **PRODUCT-CONCEPT-TUNING-2026-11-17** (ratified 2026-11-18), which overrides this document where they conflict. Decisions marked ✅ are working assumptions; ⚠️ are open trade-offs.*

---

## Part I — Software

### 1. The persona runtime (the core IP)

Each persona is not "a chatbot with a prompt." It is a bound stack of five components, and the binding is what's defensible:

| Component | Implementation | Notes |
|---|---|---|
| **Identity** | Versioned system prompt + persona charter (discipline, mentor archetype, city knowledge, maturity calibration) | Charter co-authored with the user during onboarding — the same conversation that designs the frame |
| **Memory** | Isolated per-persona namespace (see §2) | Memory never crosses floors except through the Salon — enforced at the database layer, not the prompt layer |
| **Voice** | Distinct TTS voice per persona (ElevenLabs or equivalent) | Voice is the persona's body until the frame exists |
| **Creativity quota** | Real sampling parameters (temperature, top-p) + prompt-level divergence framing, exposed as the divergence ↔ convergence dial | Marketing truth: it's an actual model parameter, not a skin |
| **State machine** | active → resting → gestating → salon | Activation ritual and haptic close are state transitions with side effects (warm-up generation, loop handoff) |

**Model strategy:**
- **Live conversation:** Claude Sonnet 5 (`claude-sonnet-5`) — latency-sensitive, streaming, tool-use for capture/recall.
- **Rest-mode gestation & Salon synthesis:** Claude Opus-tier (`claude-opus-4-8` or newer) — async and quality-dominant; runs overnight where latency is free (Batch API, 50% discount — FINANCIAL-MODEL-V1 A4).
- Model IDs pinned per persona version; upgrades are a deliberate event ("your mentor deepened"), never silent.
- Wording rule (binding, from the cultural brief): the claim is a **proprietary persona layer** — charters, memory architecture, pattern corpus — never "proprietary models."

### 2. Memory architecture

The retention moat from dossier §5 ("memory that compounds and cannot be exported") lives here.

- **Store:** Supabase Postgres + `pgvector`. One logical namespace per persona; **RLS policies enforce persona isolation** — the thesis ("separation creates profundity") is a database constraint.
- **Pipeline:** capture (audio/photo from artifact or phone) → transcription (streaming STT) → embedding → **episodic store** (raw moments) → nightly **synthesis pass** → **semantic store** (beliefs, taste, recurring threads the persona holds about you).
- **Rest mode = the synthesis pass, productized.** A scheduled job (Supabase `pg_cron` / edge functions, or a worker queue) runs gestation prompts over the day's episodic material plus any open loops handed off at the haptic close. Output: "gestated material" objects that light up the floor in the building app.
- **The Salon:** a scheduled multi-agent exchange. Each invited persona produces a sealed summary of its current threads; a mediator agent runs the exchange; the transcript becomes a dated artifact in the app. Technically cheap (~10p/session), deliberately scarce — rate-limited by subscription tier, not by cost. Exclusive to the top tier (dossier §5.1 amendment 1).

### 3. The voice loop

Target: **sub-second perceived latency** for live conversation — the mentor must feel present on a walk.

```
mic → streaming STT (Deepgram/Whisper-streaming) → Claude (streaming) → TTS (streaming, per-persona voice) → speaker
```

- Barge-in (user interrupts mid-sentence) required from v1 — mentors that can't be interrupted feel like recordings. (Meta's transaction-preemption pattern, applied to audio.)
- Latency doctrine, adopted from the Meta study: mask the cloud round-trip with earcon choreography (persona-specific chime on wake, thinking sound); target first-audio < 1.5s; never block on full completion; wake events carry a persona hint (per-persona wake words — "Marcus", "Ada").
- Phone does transport and session management; cloud does intelligence. No on-artifact inference in v1.

### 3.1 Presence, not minutes (strategy-memo addendum — binds all engineering)

Voice allowances are **minute-metered internally** (100/250/600 min/mo per tier — FINANCIAL-MODEL-V1 §3) but **surfaced to the user exclusively as sessions and rhythm** per dossier §5.2. **No minutes UI may be built, anywhere, in any phase** — no counters, no remaining-time surfaces, no usage bars. Boundary behavior is register shift + rest-mode delegation + upgrade invitation, implemented in the persona runtime, not in a quota widget.

### 4. The Perspective Device Kit (PDK) — the hardware-abstraction core ✅

*Promoted in v2 from the technical-foundations doc to a first-class stack component. Scaffolded at `02-validation/prototype/packages/artifact-core/` (TypeScript, zero runtime deps).*

The PDK is a direct translation of the proven shapes in Meta's Wearables Device Access Toolkit (DAT), studied from the cloned SDK repos: an `Artifacts` entry point, `DeviceSession` state machine (**device drives, app observes** — six states), attachable capabilities (`AudioInStream` / `AudioOutStream` / `CameraStream`), typed publishers throughout, and **mock hardware as a first-class module** (`MockArtifact`, with the same lifecycle verbs as physical glasses: powerOn/unfold/don/doff/fold).

**The one non-negotiable: nothing above the PDK may know which artifact it's talking to.** The persona runtime, the voice loop, and every UI bind to PDK interfaces only. Adapters:

| Adapter | Hardware | Phase |
|---|---|---|
| `WebArtifact` | The phone itself (WebAudio/getUserMedia) | **A — now** |
| `DATArtifact` | Meta Ray-Ban glasses via DAT (native shell, Developer Mode) | **B — validation** |
| `CoreArtifact` | Our custom smart core | **C — post-seed** |
| `MockArtifact` | Simulated device (tests, demos, CI) | always |

This is what lets the product demo on a phone this month, demo on-face via Meta's glasses without a BOM, and swap in our own core without rewriting anything. It is also the honest answer to "you can't build glasses": the foundation is hardware-independent by construction.

### 5. The building (companion app)

- **Stack:** Next.js (App Router) · TypeScript · Tailwind · Supabase (auth + db + storage) · Vercel. pnpm.
- **v1 form:** installable PWA, mobile-first — avoids app-store latency during validation. **A native shell (Expo/React Native) becomes necessary at Phase B** — the DATArtifact adapter needs native BLE/DAT registration; plan it as the Phase B spike, not a rewrite (the PWA and the shell share the PDK and all UI above it).
- **Surfaces:** the building view (floors lit/dim by recency), per-floor persona rooms (gestated material, memory threads), the daily shareable card (the Whoop-score equivalent), Salon scheduling, frame designer.
- **Frame designer:** three.js configurator driving the parametric shell model (Part II §4) — the same UI the mentor conversation manipulates.

### 6. Phone-first prototype (Phase A/2 proof)

Everything in §1–§5 demos with **zero custom hardware**: phone mic + camera + earbuds. Build order (from FOUNDATIONS-ARCHITECTURE, steps 1–5 need zero hardware and zero Meta approval): PDK core ✅ scaffolded → WebArtifact adapter → voice loop v1 (one charter, in-browser) → persona runtime (schema, RLS, rest mode, router) → landing page + configurator on the same schema. The mock-first lesson from Meta's own SDK applies: **the software world grows before the device exists.**

---

## Part II — Hardware

### 1. Core decision: audio-first ✅ (display: never; camera: stills on request — see §5)

The personas **converse**; nothing in the concept requires AR overlay. Dropping the display cuts BOM cost ~60–70% vs display glasses, doubles realistic battery life, keeps weight in normal-eyewear range (critical when the shell is a fashion object), and sidesteps the hardest optics engineering in the industry. Counter-positioning bonus: every display-glasses company sells *seeing more*; we sell *becoming someone*.

The Meta teardown study adds the physics: **audio-only wear ≈ 15–25 mW average draw → all-day device; active camera ≈ 150–300 mW → an hours device.** Power is the budget that rules everything.

### 2. The hardware path: phone → Meta DAT → custom core ✅ (v2 amendment of dossier open question 3)

*v1 recommended Brilliant Labs as the v1 partner core, and the dossier marked that DECIDED. The technical-foundations work (2026-07-05) supersedes it with a cheaper, lower-risk ladder; the dossier should ratify this amendment.*

- **Phase A (now):** no hardware. The phone is the artifact. Ship the persona system.
- **Phase B (validation):** ride **Meta Ray-Ban glasses via DAT** from the native shell — real on-face demos for interviews, incubator pitches, and validation cohorts **without a BOM**. Register in the Wearables developer program; Developer Mode is free. Constraint held honestly: DAT is a developer program — it carries no consumer-distribution rights and Meta owns the platform; Phase B is a validation instrument and demo surface, not a shippable product channel.
- **Phase C (custom core):** the seed-round deliverable (below).
- **Founding-cohort hardware (the 300-unit era) ⚠️ open:** the financial model prices a Brilliant-Labs-class partner core (£350/unit, breakeven bundle). The DAT path may replace or defer this — options: (a) founding cohort runs phone-first + user-owned Meta glasses via DAT where possible, (b) Brilliant Labs dev-kit cohort as modeled, (c) smaller dev-kit cohort + earlier custom core. Owner: hardware-architect, decided with incubator/investor input; financial-model v2 re-costs whichever path wins. Brilliant Labs supply risk (v1's residual) becomes moot under (a).

### 3. v2 custom smart core (the one SKU)

Everything below lives in the **temples/chassis** — the part that is never retooled:

| Subsystem | Working choice | Rationale |
|---|---|---|
| Compute | MCU-class with always-on wake-word DSP island — **phone-tethered, not standalone** | The Meta pattern: dedicated silicon islands, main cores sleep; glasses are a sensor+speaker terminal; intelligence in the cloud via the phone. Standalone SoC deferred until unit economics justify it |
| Reference platform | Qualcomm S5/S7 audio platforms (audio-first) rather than AR1-class | No display. Stills-on-request (§5) needs a light image path, not an AR-class ISP; nRF54/Ambiq remain candidates for the control MCU |
| Audio in | Dual-mic beamforming (5-mic-array-inspired, cost-reduced) | Walk-and-talk in street noise is the primary use case |
| Audio out | Open-ear micro-speakers | Situational awareness on city walks; no ear fatigue |
| Haptics | LRA actuator in right temple | The deactivation ritual is a hardware feature — the haptic close is felt, not tapped |
| Battery | Split cells, both temples; **charging case as the real capacity** (the Meta lesson: the case is part of the power architecture); hinge as power switch | Balance + all-day conversational (not continuous) use |
| Connectivity | BLE control plane + BT Classic audio plane (+ Wi-Fi offload only if still transfer needs it) | Three radios, three traffic classes — matched to the proven pattern |
| **Shell interface** | Magnetic-mechanical mount, spring-pin electrical contact for shell ID chip | **The connector is patentable surface.** Shell ID chip = the physical persona key: docking the artist shell *is* the activation signal |

### 4. Persona shells — parametric manufacturing

- **Process:** SLS, **PA-11 bio-nylon** (castor-oil derived — the sustainability story is real and stated exactly that narrowly). Dyed + vapor-smoothed finish to luxury-eyewear feel.
- **Design system:** one parametric master model (silhouette, thickness, texture field, bridge, color) with hard constraints baked in — printability, optical fit, core-mount geometry are non-negotiable dimensions; taste ranges are the tunable ones. Built in Grasshopper or a code-native geometry kernel; exposed through the mentor conversation + three.js configurator.
- **Production (EU, run from the Paris base):** **EU SLS bureaus print on demand.** Phase 2 action: three bureau quotes on the actual master geometry. Current candidates: Oceanz (Ede, NL — PA-11, eyewear experience) and Materialise / Parts on Demand (Leuven, BE); add a France-based SLS bureau to the shortlist. All sit inside the EU single market, so prototypes move between bureau and base without customs. Zero inventory, zero retooling, per-unit margin holds at any volume. The Veneto finishing-house track (cultural brief §2) is unchanged. UK bureaus return to the plan if/when a UK entity does.
- **Optical lenses:** an EU optical partner for prescription and sun lenses (none identified yet — see PRODUCT-CONCEPT-TUNING §7 for the lens ladder and what must be verified). A Cubitts-class London partnership belongs to the Series-B-era file.
- **Retail economics:** shells retail at ~3.5–4× print-and-finish cost (71–76% GM — FINANCIAL-MODEL-V1 §4.3).

### 5. The camera question — resolved: glance, not gaze

**Resolved 2026-11-18 by PRODUCT-CONCEPT-TUNING §6:** single stills only, on explicit request, at ritual moments; no video, no streaming, no ambient capture; camera permission set per persona in the charter; every capture visibly indicated. The final hardware call follows Phase B data, since the custom core is a post-seed deliverable. The trade table below is kept as the reasoning record.

v1 specified a 12MP capture-on-request camera; the technical-foundations doc argued a **camera-less audio artifact** was the honest Phase C target. The trade, as it was stated:

| | Camera stays | Camera-less |
|---|---|---|
| Product | "Capture what moves you" stays literal — the artist-mentor sees the painting | Capture moves to the phone (deliberate, slower — arguably *more* in-thesis) |
| Power | Hours-device when active (150–300 mW); dual-battery pressure | All-day device (15–25 mW); simpler thermals |
| BOM / engineering | ISP-class SoC, LED circuitry, more radios (Wi-Fi offload) | Audio SoC only; cheapest possible core |
| Privacy/trust | Non-defeatable hardware LED required; social-acceptability burden | The burden disappears entirely — strongest possible trust story |
| Competitive | Fights Meta on its strongest ground (imaging) | Concedes imaging, doubles down on the persona moat |

Owner: hardware-architect + persona-engineer. Infrequent stills should keep average draw near the audio-only figure (unverified; confirm on the bench). Rest mode gestates over *what you chose to capture*.

### 6. Privacy & trust as hardware

- Capture is explicit (voice command / temple tap), never ambient — under every hardware outcome.
- Non-defeatable capture LED, hardware-wired to sensor power (the Meta pattern: firmware refuses to capture if the LED is obstructed).
- Rest mode gestates over chosen captures, not passive surveillance — a positioning line and an architecture decision simultaneously. GDPR applies from day one; with a French entity, the CNIL is the lead supervisory authority.
- This is also ecosystem strategy: Europe's responsible-tech scene actively seeks working examples of deliberately bounded AI, and privacy-as-hardware is our entry ticket to that discourse (cultural brief §5; Amsterdam's Waag circuit stays a named node in the five-city portfolio).

---

## Part III — Cost shape (first-order)

| Item | Order of magnitude |
|---|---|
| Cloud inference per active user/month (live Sonnet + nightly Opus gestation) | £3.02 light / £11.20 typical / £29.28 heavy at Y1 pricing; typical falls to ~£7.50–8.60 with volume TTS + caching (FINANCIAL-MODEL-V1 §2.4) |
| Phase B on-face demos (Meta DAT, Developer Mode) | ~£0 marginal beyond a pair of Meta Ray-Bans (~£299) |
| Partner-core dev kit, if the founding cohort uses one (§ II.2) | ~£300–500/unit, no tooling |
| Custom core BOM at 1k units (audio-first) | ~£80–120 target; £160 landed |
| SLS shell, printed + finished, per unit | ~£25–60 → retail at 3.4–4.1× print-and-finish cost (71–76% GM — FINANCIAL-MODEL-V1 §4) |

*The shape (low-BOM vessel, subscription carries margin, shells are high-margin personalization) is the claim. Figures are still GBP from FINANCIAL-MODEL-V1; FINANCIAL-MODEL v2 re-bases the currency to EUR and the bureau quotes to the EU shortlist. Code uses EUR integer cents throughout.*

**Hardened 2026-07-04** in `03-business-plan/FINANCIAL-MODEL-V1.md`: voice loop = 5.93p/conversational minute (TTS is 58% of it, not the LLM); typical user £11.20/mo inference. The "subscription-margin-compatible" claim holds **only with the per-tier presence bounds** (internally 100/250/600 min/mo — surfaced as sessions per §I.3.1, never as a meter). The allowance ladder is a load-bearing design decision, not a pricing detail.
