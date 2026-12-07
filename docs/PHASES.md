# Phases: one vocabulary, a shareable proof at every step, and the model plan

*Drafted 2026-12-07. Proposal for the founder. It reconciles TECH-STACK v2.1's hardware ladder with the 22 Nov reference set; TECH-STACK and the tuning doc still win where they speak. Pricing and the validation hypotheses are parked.*

**The rule this doc adds:** every phase must produce something that can be **shown to an investor, a jury or a consulate within a week of being asked**, even if the phase itself slips. A phase is not "in progress" for months with nothing to show; each one has a minimum proof that is cut first and polished later.

---

## 1. One vocabulary

The documents use four numbering systems for the same road. This repo keeps **TECH-STACK's letters** for build phases and treats the others as aliases.

| Repo phase | What runs | PDFs call it | Hardware stage (Hardware Blueprint p.11) | Go-to-market (Business deck p.10) |
|---|---|---|---|---|
| **A · Phone** (now) | Phone + NFC key; the full persona engine | "Phase 2 · phone prototype", "Phase 2 pilot" | 0 · Pilot key | 1 · Waitlist |
| **B · On-face** | Meta glasses via DAT for demos; looks-like and works-like prototypes in parallel | *not covered: the PDFs go straight from the phone to their own eyewear* | 1 · Looks-like / works-like | 1 → 2 |
| **C · Custom core** (post-seed) | Our smart core and shells | "Pilot · first eyewear" | 2 · EVT → 3 · DVT → 4 · PVT | 2 · Founding members (PVT units) |
| **Launch** | Production eyewear | "Launch · production" | 5 · MP | 3 · EU launch → 4 · UK → 5 · US |

In new docs and code, write **Phase A / B / C / Launch**. Write "Phase 2" only when quoting the PDFs; there it means the validation period, which runs across Phase A and into B.

---

## 2. The shareable proof for each phase

Each phase lists:

- **Minimum proof:** what we can always show.
- **Full proof:** what closes the phase.
- **Who it is for.**

The two pitch dialects (STRATEGY-ALIGNMENT §3) decide the running order: principles first for French and Italian juries, the demo first for UK, US and Dutch readers.

### Phase A · Phone

| | Proof | Status |
|---|---|---|
| A0 · **The atelier online** | The site: landing, the building, a persona room, the threshold (Kit 06) | **Exists**: perspective-artifacts.vercel.app |
| A1 · **The threshold, working** | One persona, real voice. Tap the key → the room assembles → speak → interrupt it → "look at this" → the crit → the seal. Shown live and as a 2-minute film | Needs backlog 4–6, 8, 10–12 |
| A2 · **The night between** | The next morning the persona opens with a question it gestated overnight from yesterday's session (rest mode) | Needs backlog 14 |
| A3 · **The pilot record** | Founding-circle users practising for weeks: ritual adherence, returns after a gap, their words (consented) | Needs a pilot |
| Deck | Kit C cover; evidence register (BRAND-BOOK §9) | Cover exists |

- **Minimum proof:** A0 plus a recorded A1, even with a single persona and a scripted session.
- **Who it is for:** incubator juries, pre-seed angels, the French Tech Visa file (innovation recognition), persona authors.

**A1 is the most important artifact in the company right now.** Blue Ocean's tipping-point move for investors is "make them experience it", and Culture Map insight 7 says applications-first audiences need the demo before the principles. A1 is the thing every backlog item from 4 to 12 builds toward, so it should be cut as a film as soon as it works once.

### Phase B · On-face

| | Proof |
|---|---|
| B1 · **On the face** | The same threshold, running on Meta glasses through `DATArtifact`. Same PDK, same runtime: the proof that nothing above the PDK changed |
| B2 · **The object** | A printed PA-11 shell worn on real faces (consented photos); weight dummies at 35, 45 and 55 g |
| B3 · **The evidence pack** | The pilot record plus shell try-ons, gathered into one document |

- **Minimum proof:** B2 photographs plus B1 filmed once.
- **Who it is for:** seed investors, hardware partners, a second-country visa file if needed.

### Phase C · Custom core

| | Proof |
|---|---|
| C1 · **Works-like core** | Our electronics running the same threshold. `CoreArtifact` passes the same PDK test suite as `MockArtifact` |
| C2 · **Founding members** | Numbered first shells, members' stories at 3 and 6 months |

- **Minimum proof:** C1 on a bench rig.
- **Who it is for:** Series A, certification partners, press.

---

## 3. What the phases mean for the backlog

- Nothing is reordered. A0 exists, and items 4–12 already build A1.
- **One addition:** cut the A1 film as soon as one persona runs end to end, before polish. It is logged in the backlog as a NOW-adjacent item.
- **The always-ready share kit:** the live site, the latest film, a one-page summary in the evidence register and the deck. Keep it current at every phase.
- **Hide the dev pages (`HIDE_DEV_PAGES=1`) only when the landing page launches.** Until then the wireframes are part of A0, by the founder's choice.

---

## 4. The model and system plan by phase

TECH-STACK and CLAUDE.md §2 already fix the tiers:

- **Sonnet-tier** for live conversation.
- **Opus-tier** on the Batch API for rest mode and the Salon.

The AI blueprint adds where those models run and what surrounds them. Model IDs are never written here; they are pinned per persona version after checking docs.claude.com.

| Job | Model | A · Phone | B · On-face | C · Custom core | Notes |
|---|---|---|---|---|---|
| Live mentor | Claude, Sonnet-tier, streaming | Anthropic API for development and the founder's own demos | **EU-region** route once real users' voices flow | Same | The blueprint names AWS Bedrock or Google Vertex EU regions. Confirm the wanted tier is offered in an EU region before choosing. Decide in an ADR before the pilot starts |
| Stills (vision) | Same live model, image input | Phone camera | Glasses camera | Core camera | One still, only in a listening turn (CLAUDE.md §3.5) |
| Rest mode, Salon | Claude, Opus-tier, Batch API | Nightly job; founder reviews the thoughts | Automated selection | Same | No thought beats a weak one: a selection threshold, silence below it |
| Guardrail checks | Small, fast tier or small classifiers | Rule list + one model check: never makes the work, one voice, length | Add safety and wellbeing checks | Same | Runs before any audio is made |
| Speech-to-text | Streaming, EU-hosted | Bake-off (backlog 5) | Chosen | Same | Choose on latency, multilingual accuracy, EU residency, no training on user data, a DPA in place |
| Text-to-speech | Streaming, one voice per persona | Bake-off (backlog 5) | Chosen | Same | Same criteria plus a recognisable voice per persona |
| End of turn | Browser VAD in A; small on-device model on the core in C | Browser | Phone | Core | Nothing leaves before a turn |
| Memory search | Multilingual embeddings, `pgvector` | EU Supabase | Same | Same | Per-persona namespaces, RLS (CLAUDE.md §3.2) |

### Latency budget

Proposed per-hop budget for the backlog 5 ADR. It is the AI blueprint's, and fits CLAUDE.md §5 (first audio < 1.5 s).

| Hop | Target |
|---|---|
| End-of-turn detection | ~300 ms |
| Relay | ~100 ms |
| STT final text | ~200 ms |
| Persona first sentence | ~500 ms |
| TTS first audio | ~250 ms |
| Play | ~50 ms |
| **Total** | **≈ 1.4 s**, stretch goal under 1 s |

The techniques that make it fit:

- Retrieve memory while the user is still speaking.
- Make the persona's opening sentence short.
- Cache the fixed parts of the persona prompt.
- Keep STT, the model and TTS in one region.
- Use earcons to mask the wait.

### Session states: three layers, not three rival models

| Layer | States | Owner | Source |
|---|---|---|---|
| Transport | idle, starting, started, paused, stopping, stopped | The PDK `DeviceSession`: the device drives | `packages/artifact-core` |
| Turn | OFF → QUIET → LISTENING → SPEAKING → back to QUIET → CLOSED | The device owns the true state. The cloud may only send audio while holding a **turn token** issued at the user's invitation | AI blueprint p.4 |
| Persona | active → resting → gestating → salon | The persona runtime, across days | TECH-STACK, CLAUDE.md §4 |

How the turn layer works:

- **The cloud can never move QUIET → SPEAKING.** That is "no ambient coaching" enforced by structure, not by a prompt.
- Only two scripted turns are allowed: the activation greeting and the close question.
- A fuzz test that tries to make the cloud speak unprompted is a release blocker.

This needs an ADR before the runtime state machine (backlog 10) is built; it is logged in the backlog.

### Memory layers

The blueprint's four layers fit the practice ledger:

| Layer | What it holds | Lifetime |
|---|---|---|
| L0 · Audio | Streamed for transcription | Never stored |
| L1 · Transcript | The session's turns | Until rest mode runs, then deleted |
| L2 · Session summary | Intent, crit, kept stills | Shown in the room |
| L3 · Practice memory | Structured facts + embeddings | Editable and deletable item by item |

### Events

The blueprint's content-free event schema should be the starting point for backlog 9 (telemetry). Its events are:

- `session.activated`
- `session.invited`
- `still.captured`
- `session.closed` (ritual, auto or lost)
- `rest.thought_played`
- `salon.note_read`
- `stage.reached`

Add a returns-after-a-gap measure next to adherence (Culture Map). No transcript, audio, image or memory content ever enters the event store.
