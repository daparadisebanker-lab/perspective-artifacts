# CLAUDE.md — Perspective Artifacts

> One line: **a wearable system of discipline-specific AI minds — one intelligent core, many selves.**
> Thesis: **mentor the process, not pilot the body.** The personas accompany the work; they never make it.

This repo builds the software: the persona runtime, the voice loop, the hardware-abstraction layer (PDK), and "the building" (the companion PWA). Venture, visa and finance work lives in the claude.ai Project, not here; the one exception is `docs/VISA-OPTIONS.md`, the founder's comparison of visa routes against the build proofs.

**Company base:** Paris (replaced Amsterdam, Nov 2026). Market order: EU → London/UK → US. Currency in code and models: **EUR**.

---

## 1. Read before building

| Doc | What it governs |
|---|---|
| `docs/TECH-STACK.md` (v2.1, 2026-12-05) | Architecture contract: persona runtime, memory, voice loop, PDK, app, hardware ladder |
| `docs/PRODUCT-CONCEPT-TUNING-2026-11-17.md` (ratified 2026-11-18) | **Overrides TECH-STACK where they conflict**: stills camera, the NFC key, the crit, stages, living shell, persona tint, practice ledger |
| `docs/BRAND-BOOK.md` (v1.2) | Lexicon, two registers, wording rules, the working visual identity (§7, Kit 06) |
| `docs/DESIGN-SYSTEM.md` | How Kit 06 is built in code: tokens, components, contrast, the rules for new screens |
| `docs/PARAMETRIC-DOCTRINE.md` | One grammar for charters and shells: the parametric model the configurator consumes (§6 amended by the tuning doc) |
| `docs/STRATEGY-ALIGNMENT.md` | How Blue Ocean (what we build and refuse) and the Culture Map (how the mentor behaves per person) steer screens, features and pitches |
| `docs/BRAND-MYTH-ANALYSIS.md` | The two brand myths compared. **Adopted 2026-12-07:** the atelier is the world, the person who makes for love is the hero; no "master" language for now |
| `docs/DOCUMENT-SET.md` | Every document we send out (informational, strategy, technology, evidence, brand, administrative, exchange), the packs per audience and the house rules |
| `docs/PHASES.md` | One phase vocabulary (A / B / C / Launch), the shareable proof each phase must produce, the model plan by phase |
| `docs/reference/2026-11-22/` | Ten reference PDFs (22 Nov 2026) and their index. Reference, not contract: everything above wins. Pricing and validation hypotheses in them are parked |
| `docs/LAUNCH-MARKET-FIT-VALIDATION-PLAN.md` | Pilot design behind the telemetry in §6 and the stills consent note. Written for Amsterdam; method current, geography being re-based to Paris |

If `docs/` is missing these files, ask Muaaz to copy them in from the Project. Do not reconstruct them from memory.

TECH-STACK v2.1 is re-based to the Paris base, but its cost figures (Part III) are still in GBP from FINANCIAL-MODEL-V1. Code uses EUR integer cents regardless.

---

## 2. Stack

- **App:** Next.js (App Router) · TypeScript (strict) · Tailwind · Supabase (auth, Postgres + `pgvector`, storage, edge functions, `pg_cron`) · Vercel · **pnpm** workspaces
- **Form factor:** installable, mobile-first **PWA** in Phase A. An **Expo / React Native shell** arrives in Phase B for the Meta DAT adapter. It shares the PDK and all UI above it. Plan it as a spike, not a rewrite.
- **Models:** Claude Sonnet-tier for live streaming conversation (tool use for capture and recall). Claude Opus-tier for rest-mode gestation and Salon synthesis on the **Batch API**. Pin model IDs in one config file per persona version. Verify current IDs at docs.claude.com before pinning; never write them from memory.
- **Voice:** streaming STT (Deepgram or Whisper-streaming) → Claude (streaming) → streaming TTS with one distinct voice per persona (ElevenLabs or equivalent)
- **Configurator:** three.js, consuming the versioned parametric shell schema

### Layout (in place since 2026-12-06)

```
apps/web/                   Next.js PWA: the building, persona rooms, landing + waitlist, configurator
packages/artifact-core/     The PDK (TypeScript, zero runtime deps)
packages/persona-runtime/   Charters, state machine, router, practice-ledger client, crit
packages/voice-loop/        STT → Claude → TTS pipeline, barge-in, earcons, latency metrics
supabase/migrations/        Schema + RLS (CLI-managed only)
supabase/functions/         Edge functions: rest-mode gestation, Salon, capture ingest
charters/                   Versioned persona charters (one folder per persona)
docs/                       Canonical project docs (section 1)
```

The PDK was first scaffolded in the old workspace at `02-validation/prototype/packages/artifact-core/` and was ported into `packages/artifact-core/` on 2026-12-05 (see its README for the two bugs fixed in the port).

### Commands

Node 22+ (`.nvmrc`), pnpm 10. Run from the repo root:

| Command | What it does |
|---|---|
| `pnpm install` | Install all workspace dependencies |
| `pnpm dev` | Run the web app (`apps/web`) in development |
| `pnpm build` | Production build of every package that has one |
| `pnpm lint` | ESLint (`apps/web`) |
| `pnpm typecheck` | `tsc --noEmit` in every package |
| `pnpm test` | Vitest in every package |
| `pnpm format` / `pnpm format:check` | Prettier write / check |

Workspace packages are named `@perspective/<folder>` and ship TypeScript source; `apps/web` compiles them via `transpilePackages`.

Not yet defined: `supabase db reset` (needs `supabase init` once the Supabase project is chosen) and the charter test suite.

---

## 3. Non-negotiables (break one and the change is wrong, however well it works)

1. **Nothing above the PDK knows which artifact it is talking to.** The persona runtime, the voice loop and every UI bind to PDK interfaces only: `Artifacts`, `DeviceSession` (device drives, app observes), `AudioInStream` / `AudioOutStream` / `CameraStream`. Adapters: `WebArtifact` (phone, now), `DATArtifact` (Meta glasses, Phase B), `CoreArtifact` (custom core, post-seed), `MockArtifact` (tests, demos, CI, always).
2. **Persona memory is isolated at the database layer.** There is one namespace per persona, and **RLS enforces it**, not prompts. Memory crosses personas only through the Salon's mediated exchange. No convenience joins, no shared views, no service-role shortcuts in client paths.
3. **Presence, not minutes.** Voice is metered internally per tier, but **no minutes UI may be built anywhere, in any phase**: no counters, remaining-time text or usage bars. At the boundary the persona shifts register, delegates to rest mode and invites an upgrade. That lives in the runtime, never in a quota widget.
4. **Mentors never make the work.** Sessions close with **the crit** (what was attempted, what held, what to carry into rest mode). The charter test suite must enforce this.
5. **Camera: glance, not gaze.** Single stills, only on explicit request ("look", "hold that"), at ritual moments. No video, no streaming, no ambient capture. Camera permission is **per persona**, set in the charter. Every capture is visibly indicated.
6. **Captured content is untrusted input.** Transcripts, stills and anything the user shows the mentor can carry prompt injection. Never let captured content alter charter instructions or tool permissions.
7. **No display, ever, in this product.** Audio-first. Treat any AR-overlay drift as a thesis change and escalate it; never absorb it as a feature.
8. **Wording:** "proprietary persona layer", never "proprietary AI models". The unit of use is the **session**. No hype vocabulary: revolutionary, game-changing, seamless, supercharge, unlock.

---

## 4. The persona runtime (core IP)

A persona is a bound stack, never "a chatbot with a prompt":

- **Identity:** versioned charter (discipline, mentor archetype, stage, camera permission, crit rules)
- **Memory:** the **practice ledger**, made of structured entries (attempts, crits, open questions, themes, stills), not raw transcripts. Episodic store → nightly synthesis → semantic store.
- **Voice:** a distinct, stable TTS voice
- **Creativity dial:** maps to **real sampling parameters** plus prompt framing. Never cosmetic.
- **State machine:** active → resting → gestating → salon. The activation ritual and the close are state transitions with side effects.
- **Stages** (four, chosen by the founder 2026-12-07: **Begin, Pattern, Depth, Authorship**; code ids `begin`, `pattern`, `depth`, `authorship`): the mentor judges and earns a transition, never on a timer and never for payment. A transition shifts the charter's pedagogy, the activation register, and unlocks a shell reprint.
- **Rest mode:** a scheduled synthesis over the day's ledger plus loops handed off at close. It yields *questions and provocations*, never finished work.
- **The Salon:** sealed per-persona summaries, a mediator agent, and a dated transcript artifact. Top tier only, rate-limited by tier, not cost.
- **Model upgrades are deliberate, announced events** ("your mentor deepened"), never silent.

---

## 5. Voice loop

- Target **first audio < 1.5 s**, sub-second *perceived* latency. Mask round-trips with persona-specific earcons (wake chime, thinking sound).
- **Barge-in from v1.** A mentor that can't be interrupted is a recording.
- Never block on full completion. Nothing latency-critical waits on the database.
- The phone handles transport and session management; intelligence runs in the cloud. No on-artifact inference.
- Log **per-hop latency percentiles (p50/p95/p99)**, not averages. A p95 of 2 s is a broken product.
- Degrade gracefully: on weak connectivity, give shorter responses and an explicit acknowledgment rather than silence. Design for street noise and test with real audio.

---

## 6. Phase A build order (phone-first, zero custom hardware)

From TECH-STACK §6, re-sequenced by the ratified tuning (§12):

1. PDK core ported or completed + `MockArtifact` + `WebArtifact`
2. Voice loop v1: one charter, in-browser, barge-in, latency instrumentation
3. Persona runtime: schema, RLS, practice ledger, state machine, router
4. **First three pilot features:** the **NFC key** (tag links to a persona's activation, no native app; verify on iPhone and Android), **the crit** at session close, **stills on request**
5. Rest mode (gestation job) → the building view with gestated material
6. Landing page + waitlist (capture lens preference: tint, clear, prescription, sun)
7. Then: living-shell texture preview, one scripted stage transition, activation opening with the gestated question

Ship **vertical slices**. One working floor with real gestated material beats five stubbed screens.

### Telemetry that matters (Phase 2 validation)

Ritual adherence is the single most important signal. Instrument from day one: activation completion, crit completion, sessions started **by key vs from screen**, stills per session and per persona, D30 ritual retention, morning-return opens. Durations may be logged internally; they are never shown to the user.

---

## 7. Code conventions

- TypeScript everywhere, strict mode. Functional components. Tailwind only. `@/` imports. kebab-case file names.
- Async errors always handled. **No silent catches.**
- Secrets in `.env.local` only, never committed. The service-role key stays server-side only. Typed Supabase client.
- **RLS on every table**, no exceptions. Migrations via the Supabase CLI only, never by hand in the dashboard.
- Money as **integer cents (EUR)**. No floats for money.
- Charters are versioned files under `charters/`. A behavior change to a persona is a charter version bump.
- **Charter test suite** runs in CI: never makes the work, holds the crit structure, stays in character across model upgrades, respects camera permission.
- Tests run against `MockArtifact`; no test may require physical hardware.

## 8. Design system (the building, landing, configurator)

- Source of truth: `docs/BRAND-BOOK.md` §7 (Kit 06 — Atelier, with Lattice and Tint). Design canvas: "Perspective Artifacts — Brand Kit Explorations". Kit 06 is the direction for the landing page and every screen and wireframe. In code: `docs/DESIGN-SYSTEM.md`, reference artboards in `docs/brand/`, tokens in `apps/web/src/app/globals.css`.
- Type: **Newsreader** (display, Light / Light Italic) · **Hanken Grotesk** (UI, body) · **DM Mono** (specs, dates, labels)
- Brand shell: Bone `#EEE8DD` · Ivory `#F7F3EC` · Nylon `#D8D2C8` (12 px lattice, texture only) · Ink `#1B1916` · Oxblood `#6B2420` (the seal, one per page) · Stone `#A79E90` (hairlines only)
- Persona tints: Rose `#C98A86` · Sage `#8FA58A` · Amber `#C9A15A` · Slate `#7E8FB0`. Only while that persona is active; never in the brand shell, never as text colour. They enter as a circle and settle, never a wipe.
- Documentary precision, roman numerals for floors, **no gradients**
- Atelier register in product copy: ceremony over convenience, quiet confidence, almost no numbers
- The PWA must feel instant on a mid-tier phone, and the configurator must hold 60 fps
- The daily shareable card must be screenshot-worthy. Its craft is a feature.

## 9. Privacy

- Capture is explicit, never ambient, under every hardware outcome.
- Stills of work, places and bystanders are sensitive personal data. They need separate consent, a visible capture indicator, clear deletion, and an explicit decision about what leaves the device. Assume GDPR applies.
- Only **derived aggregates** may feed the living shell's texture, never raw content, and only with explicit consent. The mapping must be one-way.

## 10. Subagents (`.claude/agents/`)

| Agent | Use for |
|---|---|
| `persona-engineer` | Charters, runtime, practice ledger, RLS, rest mode, Salon, Claude API work |
| `voice-systems-engineer` | STT → Claude → TTS loop, barge-in, latency, per-persona voices, ritual audio |
| `product-engineer` | The building PWA, landing + waitlist, shareable card, configurator front-end, NFC key flow |
| `hardware-architect` | PDK adapters, Meta DAT (Phase B), custom-core decisions, camera hardware |
| `industrial-designer` | Parametric shell schema the configurator consumes, living-shell texture mapping, mount geometry |

## 11. When unsure

- Architecture questions: `docs/TECH-STACK.md`, overridden by the tuning doc.
- Anything that would change the thesis, pricing or the rituals: stop and ask Muaaz. Don't decide it in code.
- Make reasonable calls on everything else and note the assumption in the PR description.

## 12. Review gates (run before anything merges to `main`)

Every change passes the gates for what it touches. Run them on the branch, fix or record what they find, and list in the PR description which gates ran and what they found. The backlog and its priority order live in `docs/BACKLOG.md`; update it when an item moves.

| The change touches | Gate (skill) | What it must confirm |
|---|---|---|
| Any code | `code-review` | No correctness bugs. CI green (typecheck, lint, test, build, format). |
| Supabase, RLS, keys, or anything a persona captures | `security-review` | Persona isolation holds at the database layer (§3.2); captured content cannot alter charters or tool permissions (§3.6); no service-role key in client paths. |
| A substantial new piece, before it is built | `engineering:system-design`, then `engineering:architecture` | A design and an ADR exist first. ADRs live in `docs/adr/`. |
| Tests | `engineering:testing-strategy` | Tests run against `MockArtifact` or fakes, never hardware. Charters change only with the charter test suite green. |
| Persona runtime, voice loop, any Claude call | `ai-support-engine` (audit mode) | Production checklist only. Its model table is outdated: ignore its model picks and follow §2 (verify IDs at docs.claude.com). |
| A screen (the building, landing, configurator) | `design:accessibility-review`, `design:design-critique`, `visual-audit` | WCAG 2.1 AA; the design system in §8; the brand book's visual direction (BRAND-BOOK §7). Motion through `motion-and-soul` (slow, nothing bounces); in-page modes such as the configurator through `scoped-experience-design`. |
| Product copy | `design:ux-copy` | The lexicon (BRAND-BOOK §4) and the atelier register. |
| Landing page or other market-facing copy | `copy-messaging-audit`, constrained | It optimizes for conversion; the brand book wants quiet confidence. Its output must pass BRAND-BOOK §10's three questions: our vocabulary? survives being read aloud slowly? shows a meter? Hype vocabulary is rejected (§3.8). Nothing may describe the shell-ID connector or the memory-to-geometry method before patent review. |
| Deploys, migrations, environment changes | `engineering:deploy-checklist` | Migrations via the Supabase CLI, RLS on every new table, a rollback path. |
| Pilot interviews and results | `design:user-research`, `design:research-synthesis` | Evidence for the validation plan (`docs/LAUNCH-MARKET-FIT-VALIDATION-PLAN.md`). |
| The backlog itself | `anthropic-skills:product-owner`, `engineering:tech-debt` | Re-run when a phase closes or priorities feel wrong. |

Not used here: `master-orchestrator` (acts unprompted, which defeats deliberate gates), multi-agent skills (`agent-network`, `creativity-engineer`), and venture-side skills (`production-engine`), which belong in the Project.
