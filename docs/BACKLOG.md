# Engineering backlog

*Drafted 2026-12-06 with the `product-owner` and `engineering:tech-debt` skills. Status: **proposal, for the founder to ratify or reorder.** Sources: CLAUDE.md §6, PRODUCT-CONCEPT-TUNING §12 and §14, TECH-STACK v2.1, the validation plan, and the code on `main` at `1f068bc`.*

*How to use it: work the NOW list top to bottom. When an item is done, move it to the log at the end with the date. Re-run both skills when Phase A closes or the order stops making sense. Scores and sizes are judgment, not measurement.*

---

## 1. Where things stand

Done: the pnpm workspace, the PDK (`Artifacts`, `DeviceSession`, capabilities, `MockArtifact`), and `WebArtifact`, tested against fakes and in desktop Chromium with simulated devices. That closes step 1 of the CLAUDE.md §6 build order, except for real-phone verification.

Nothing else in Phase A exists yet. CI has run on GitHub Actions since 2026-12-07: install, format check, lint, typecheck, test and build run on every push and pull request.

## 2. Priority stack

Rings: **Core** (Phase A fails without it), **Important** (the pilot is significantly weaker without it), **Enhancement** (better, not blocking), **Future** (parked). Sizes: S (a session), M (a few sessions), L (a week or more).

### NOW

| # | Item | Ring | Size | Why now | Done when | Gates |
|---|---|---|---|---|---|---|
| 1 | **Done 2026-12-07.** **CI on GitHub Actions**: install, typecheck, lint, test, build, format check on every push and PR | Core | S | Every gate and the charter test suite assume it; regressions currently ship silently | A failing test blocks the PR; `main` shows a green check | `code-review` |
| 2 | **Done 2026-12-07.** **Lint `packages/`** (ESLint for the three packages, same rules as `apps/web`) | Core | S | The PDK, runtime and voice loop are the core IP and are not linted | `pnpm lint` covers all four projects in CI | `code-review` |
| 3 | **Done 2026-12-07.** **Fix the barge-in test**: assert the queue is flushed, not only that the speaker keeps streaming | Core | S | Barge-in is required from v1 (§5); the voice loop will lean on this contract | The mock's flush is asserted; the test fails if `interrupt()` does nothing | `code-review` |
| 4 | **Real-phone check of `WebArtifact`** on an iPhone and an Android phone at `/dev/pdk` on the Vercel deployment | Core | S | Desktop Chromium is not a phone. iOS audio unlock, mic interruptions and echo cancellation only show on devices | Mic, tone, interrupt and still work on both; echo tested with speaker and earbuds; findings filed in the PDK README | `engineering:deploy-checklist` |
| 5 | **ADR: speech providers** (STT: Deepgram or streaming Whisper; TTS: ElevenLabs or equivalent) and the voice-loop latency budget per hop | Core | S | The voice loop cannot start without it, and the choice drives cost (TTS is 58% of the voice cost per FINANCIAL-MODEL-V1) | `docs/adr/0001-speech-providers.md` records choice, alternatives, EUR cost per conversational minute, EU data residency, and the p95 budget per hop | `engineering:system-design`, `engineering:architecture` |

### NEXT

| # | Item | Ring | Size | Depends on | Done when | Gates |
|---|---|---|---|---|---|---|
| 6 | **Voice loop v1**: one charter, in the browser, streaming STT to Claude (Sonnet-tier, ID verified) to streaming TTS, barge-in, earcons, per-hop p50/p95/p99 logging | Core | L | 3, 4, 5, API keys | First audio under 1.5 s at p95 on a mid-tier phone outdoors; the user can interrupt mid-sentence and be heard; latency percentiles logged per hop | `ai-support-engine`, `engineering:testing-strategy`, `code-review` |
| 7 | **Supabase project and persona schema**: `supabase init`, EU region, personas, charters, practice-ledger tables, one namespace per persona enforced by RLS, RLS tests | Core | M | Supabase account (open question 2) | A test proves persona A cannot read persona B's ledger through any client path; migrations only via the CLI | `security-review`, `engineering:deploy-checklist` |
| 8 | **Charter format, the first charter, and the charter test suite** (never makes the work, holds the crit structure, respects camera permission, stays in character) | Core | M | 1, the first discipline (open question 5) | The suite runs in CI; a charter change fails CI if it breaks any of the four properties | `engineering:testing-strategy`, `ai-support-engine` |
| 9 | **Telemetry foundation**: one event schema for activation completion, crit completion, session start by key or screen, stills per session, D30 ritual retention, morning-return opens | Core | M | 7 | Events land in Supabase from the bench; durations recorded internally and never shown (§3.3) | `security-review` (personal data), `code-review` |
| 10 | **Persona runtime: state machine and router** (active, resting, gestating, salon; activation and close as transitions with side effects) | Core | M | 6, 7, 8 | The runtime drives a session end to end on `MockArtifact` in tests | `engineering:system-design`, `code-review` |

Telemetry (9) sits before the pilot features on purpose: the pilot's only output is evidence, and events not recorded from the first session cannot be recovered.

### LATER (rest of Phase A)

| # | Item | Ring | Size | Depends on | Done when |
|---|---|---|---|---|---|
| 11 | **The NFC key**: a tag opens the persona's activation with no native app | Core | M | 9, 10 | Works on iPhone and Android; each session records key or screen |
| 12 | **The crit** at session close (what was attempted, what held, what goes to rest mode) | Core | M | 8, 10 | Every session closes with a crit; charter tests enforce its structure |
| 13 | **Stills on request**: "look" and "hold that", per-persona camera permission, visible capture indicator, separate consent, deletion | Core | M | 7, 10, consent decision (open question 6) | A persona without camera permission cannot capture; every capture is indicated; a user can delete any still |
| 14 | **Rest mode**: nightly gestation on Opus-tier via the Batch API, `pg_cron` or edge functions, output as questions and provocations | Important | L | 7, 10, 12 | The next activation opens with the gestated question |
| 15 | **The building view** with real gestated material: floors lit or dim by recency, persona rooms. Wireframed in Kit 06 with the threshold flow (2026-12-06, `/building`) | Important | L | 14 | One floor works end to end with real gestated material (§6: vertical slices) |
| 16 | **Landing page and waitlist**: built as a wireframe in Kit 06 (2026-12-06); launch blocked, see below | Important | M | 1, 7, 9 | Launch blockers below cleared; live on the real domain; copy passes BRAND-BOOK §10 |
| 17 | **PWA icons and install flow** | Important | S | — | Installs to the home screen on iPhone and Android |
| 18 | **Pilot extras** (tuning §12): living-shell texture preview, one scripted stage transition, gestated-question opening for half the cohort | Enhancement | L | 14, 15 | Each can be switched per cohort half for the A/B in tuning §12 |

**Landing page launch blockers** (item 16, all open):

- **Photography:** three placeholders mark where atelier photography goes (one printed shell shot like jewellery, the shell held, the lattice close). No stock imagery or renders may stand in (BRAND-BOOK §7).
- **The waitlist store:** the form validates but keeps nothing until the Supabase project exists (item 7); it tells the visitor so.
- **Privacy notice and consent wording:** needed before any email is stored (GDPR; the CNIL as lead authority).
- **Telemetry:** the page must be instrumented from day one (item 9).
- **Prices:** removed from the page on 2026-12-07 (pricing parked by the founder). BRAND-BOOK §8's section list, which includes priced tiers, is outdated for this page; the brand book's owner updates §8.
- **Copy:** the brand book's own lines are used where it gives them; the rest are drafts for the founder and the copy gates (CLAUDE.md §12).
- **Patent check:** confirm before launch that nothing on the page describes the shell-ID connector or the memory-to-geometry method (tuning §13).
- **"Designed in Paris":** kit B puts it in the hero strip and the footer carries it too. BRAND-BOOK §8 allows it "once the base is real": confirm before launch.
- **BRAND-BOOK §8:** still describes a near-black hero; kit B made it bone. The brand book's owner updates §8.
- **Domain.** The Vercel project exists (2026-12-07): perspective-artifacts.vercel.app.
- **Hide the dev pages:** set `HIDE_DEV_PAGES=1` in production, so the wireframes, `/dev/brand` and `/dev/pdk` answer "not found". They are public until then, by the founder's choice (2026-12-07).

Core items are 13 of 18 (72%), above the product-owner skill's 40% guideline. That reflects Phase A's purpose: the build order in CLAUDE.md §6 is the minimum the pilot needs, and only items 14 to 18 can slip without invalidating the pilot.

### Added 2026-12-07 from the strategy set (STRATEGY-ALIGNMENT, PHASES)

| # | Item | Ring | Size | Depends on | Done when |
|---|---|---|---|---|---|
| 19 | **Cut the A1 film**: the threshold working end to end, one persona, about 2 minutes. The shareable proof for investors, juries and the visa file (PHASES §2, VISA-OPTIONS §1) | Core | S | 6, 8, 10–12 working once | A film exists and is in the share kit; recut when the product moves |
| 20 | **ADR: session states in three layers** (transport in the PDK, turns with tokens, persona across days); the cloud can never move QUIET → SPEAKING | Core | S | — | ADR in `docs/adr/`; backlog 10 builds against it; fuzz test planned |
| 21 | **ADR: the five mentor dials** (directness, argument, teaching order, explicitness, pace), their bands and limits; never inferred from nationality, name or language | Important | S | 8 | ADR in `docs/adr/`; charter schema has the dials; a charter test asserts no inference |
| 22 | **Threshold wireframe: name the intent** ("Today I want to…") at activation, and let the close ask about it | Important | S | — | Step added to `/threshold/[persona]`; the close refers to the intent |

Notes for existing items:

- **5** uses the per-hop latency budget and the EU-residency criteria in PHASES §4.
- **6 and 14** need a model-route decision before real users: Anthropic API for development, an EU-region route for the pilot (PHASES §4).
- **9** starts from the content-free event schema in PHASES §4, plus a returns-after-a-gap measure.
- **10** waits for 20.

### PARKED (with revisit triggers)

| Item | Revisit when |
|---|---|
| The Salon | Rest mode (14) runs reliably for a month |
| Three.js configurator | The industrial designer publishes the versioned parametric schema and the bureau quotes are in |
| Expo shell and `DATArtifact` (Phase B, Meta glasses) | The Phase A pilot reports, and the camera-usage data asks for on-face stills |
| `CoreArtifact` (Phase C) | Post-seed |
| Pattern corpus (cross-user learning) | A consent design exists and the pilot cohort has finished |
| Lenses and the optical flow | An optical partner is named |
| Anti-aliasing in the resampler | Real street-noise recordings show the aliasing matters for STT accuracy |

## 3. Technical debt

Scored with the `engineering:tech-debt` method: priority = (impact + risk) × (6 − effort), each 1 to 5. All items confirmed against the code on `main`.

| Item | Type | I | R | E | Priority | Where it goes |
|---|---|---|---|---|---|---|
| No CI | Infrastructure | 5 | 5 | 1 | **50** | Done 2026-12-07 |
| Echo cancellation versus barge-in untested on phones | Test | 4 | 5 | 2 | **36** | NOW 4 |
| Barge-in test does not assert the flush (`pdk.test.ts`) | Test | 2 | 4 | 1 | **30** | Done 2026-12-07 |
| ESLint does not cover `packages/` | Infrastructure | 2 | 3 | 1 | **25** | Done 2026-12-07 |
| `CameraStream.frames` still public; "glance, not gaze" enforced only by convention | Architecture | 2 | 4 | 2 | **24** | Decision first (open question 4), then a small change |
| Stale model IDs in TECH-STACK (`claude-sonnet-5`, `claude-opus-4-8`) | Documentation | 1 | 3 | 1 | **20** | Fix in the Project's copy, then re-sync `docs/`; the code pins verified IDs regardless |
| No PWA icons | Code | 2 | 2 | 1 | **20** | LATER 17 |
| Resampler has no anti-aliasing filter | Code | 2 | 2 | 2 | **16** | PARKED |
| `Artifacts.register` silently replaces a device with the same ID | Code | 1 | 2 | 1 | **15** | With the next PDK change |
| `Artifacts.reset()` is test-only but public | Code | 1 | 2 | 1 | **15** | With the next PDK change |

## 4. Open questions (decisions needed before building)

1. **Speech providers and keys.** Which STT and TTS providers, and who holds the Anthropic, STT and TTS keys? Blocks 5 and 6.
2. **Accounts and regions.** Who owns the Supabase and Vercel projects? Recommendation: an EU region for Supabase (GDPR, with the CNIL as lead authority). Blocks 4 and 7.
3. ~~**Move the landing page earlier?**~~ **Resolved 2026-12-06:** the founder asked for it now, in Kit 06. Built as a wireframe; launch waits on the blockers under section 2.
4. **Narrow the camera interface to stills only?** For the hardware architect: remove `frames` and `start()`/`stop()` from the public `CameraStream`, keeping DAT's shape inside the Phase B adapter only.
5. **The first charter.** Which discipline and mentor carry the voice loop v1 and the first charter tests? Stage criteria are to be written with practitioners (tuning §8.2), so pick one with a practitioner available.
6. **Stills consent.** What leaves the device, how long stills are kept, and how deletion works, before item 13 is built (tuning §13, CLAUDE.md §9).
7. **Final stage names.** **Decided 2026-12-07:** four stages, Begin, Pattern, Depth, Authorship (Product and Ritual System p.10). In code since the same day.

## 5. Success criteria for Phase A

Phase A is done when a pilot participant can:

- tap a key or the screen and enter a persona's activation, opening with a gestated question;
- talk with the mentor on a walk, interrupting at will, with first audio under 1.5 s at p95;
- show the mentor something ("look") and get a crit at the close;
- find gestated material in the building the next morning;

and every one of those moments is recorded in the telemetry of item 9, ready for the comparisons in tuning §12 (key versus screen, with versus without the gestated question).

## 6. Log

| Date | Item | Note |
|---|---|---|
| 2026-12-06 | PDK port, `WebArtifact` | On `main` at `1f068bc`. Real-phone check is NOW 4 |
| 2026-12-06 | Kit 06 (BRAND-BOOK v1.2 §7); landing page wireframe | Kits A to D built as components (`/dev/brand`); hero rebuilt to kit B; landing launch blocked (item 16) |
| 2026-12-06 | Building view and threshold flow wireframes | Mock data; `/building` and `/threshold/[persona]`, hidden with `HIDE_DEV_PAGES=1` |
| 2026-12-07 | Persona room wireframe | `/floor/[persona]`: what rest mode left, threads, the practice ledger, still deletion |
| 2026-12-07 | NOW 1 CI, NOW 2 lint `packages/` | GitHub Actions on every push to `main` and `claude/**` and every PR. Typed ESLint for the packages; `no-floating-promises` is an error |
| 2026-12-07 | NOW 3 barge-in test | Fails if `interrupt()` does not flush the queue (checked by breaking it). `MockArtifact.speakers` exposes the queue |
| 2026-12-07 | Strategy set filed | Ten PDFs in `docs/reference/2026-11-22/`; STRATEGY-ALIGNMENT, PHASES and VISA-OPTIONS drafted; items 19–22 added. Pricing and validation hypotheses parked by the founder |
| 2026-12-07 | Stages renamed; myth analysis | Four stages Begin, Pattern, Depth, Authorship in code and docs (stage marks step square → circle in four). "Atelier" kept as tier and brand reference. BRAND-MYTH-ANALYSIS drafted |
| 2026-12-07 | Landing page rebuilt; document set outlined | Combined myth adopted. The page now says what the company makes first: what it is, a session, separate minds, four stages, what we will not build, the shells, who it is for, where we are. Prices removed. DOCUMENT-SET outlines the outgoing documents and packs |
