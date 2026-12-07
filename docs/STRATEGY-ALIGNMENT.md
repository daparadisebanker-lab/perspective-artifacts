# Strategy alignment: how Blue Ocean and the Culture Map steer the build

*Drafted 2026-12-07 from the 22 Nov reference set (`docs/reference/2026-11-22/`). It adds rules for building and reviewing; it changes no ratified decision. Pricing and the validation hypotheses are parked (see the reference README).*

The two decks answer different questions:

- **Blue Ocean** decides *what we build and refuse*.
- **The Culture Map** decides *how what we build behaves with each person*.

The brand (BRAND-BOOK v1.2, Kit 06) is how both show up on a surface. Everything below is a check we can run against a screen, a feature or a pitch.

---

## 1. The architecture in one table

From Culture Map p.17. Upper layers set meaning; lower layers set delivery. A local change that contradicts an upper layer is rejected, however well it tests.

| Layer | Question | Source | Fixed or flexes |
|---|---|---|---|
| 1 · Why it matters | Machines make more; people want to become more | Cultural branding | Fixed |
| 2 · What we offer | The value curve and the refusal list (§2) | Blue Ocean | Refusals fixed; creations evolve |
| 3 · Which culture we carry | Workshop culture, with a calibrated band per scale (§3) | Culture Map | Core fixed; bands limit flexing |
| 4 · For whom | Archetypes, markets, schools | Audience | Flexes by market and archetype |
| 5 · How it shows up | Mentor dials, voice, Salon formats, partner approach | All | Flexes by person, every session |

---

## 2. Blue Ocean: the refusal list is a review gate

### The ERRC grid, as the repo already enforces it

| Action | Item | Where the repo holds it |
|---|---|---|
| **Eliminate** | Display and AR overlay | CLAUDE.md §3.7 |
| | Content generation of any kind | §3.4 (mentors never make the work) |
| | Social feed, default sharing | — **add to the review gate** |
| | Always-on capture, video | §3.5 (glance, not gaze) |
| | Streaks, scores, gamified metrics | §3.3 (no meters); BRAND-BOOK §10 |
| **Reduce** | Assistant breadth: craft topics only | Charter scope |
| | Camera use: invited stills | §3.5 |
| | Cloud compute: short, chosen sessions | Session as the unit of use (§3.8) |
| | Integrations and app ecosystem | — **add to the review gate** |
| **Raise** | Craft expertise (authored personas) | Charters, `charters/` |
| | Frame personalisation | Parametric doctrine |
| | Calm and privacy (signals, EU data, no training on user work) | §9; PHASES §4 |
| | Continuity (practice memory) | Practice ledger |
| | Presence (hands-free, at the bench) | Voice loop, NFC key |
| **Create** | Stages and stage shells | Tuning §4 |
| | Discipline personas with character and boundaries | Persona runtime |
| | Rituals: opening, close, morning thought, rest mode | Threshold flow, rest mode |
| | The Salon, artist editions | Salon (§4) |
| | Membership that keeps memory when paused | — product decision, later |

**The value-innovation test** (Blue Ocean p.3), applied to every new feature: *does it raise value for the maker, and does it lower or at least not raise our cost?* If it does neither, it goes.

### Pioneers lead, settlers stay quiet

Blue Ocean p.14 sorts the portfolio into three groups:

- **Pioneers:** discipline personas with memory, stage shells, rituals and rest mode, authored shells.
- **Migrators:** membership tiers, editions, face-scan fitting, the Salon.
- **Settlers:** open-ear audio, companion-app basics, the charging case, prescription lenses.

Rules for this repo:

- Every demo, landing section and pitch **leads with a pioneer**. Settlers must work well and are never the message.
- **Warning sign:** if most of the backlog's NOW items are settlers (battery, codecs, app plumbing), we are drifting back to the red ocean. Check this when the backlog is re-ranked (CLAUDE.md §12, product-owner gate).

### Tagline and noncustomers

- **Tagline:** "A master at your bench" is retired (2026-12-07: no "master" language for now). The landing hero line is "AI that helps you make, and never makes it for you."
- **Who we design first screens for:** tier-two noncustomers. These are people who refuse smart glasses *and* generative AI for the same reasons: surveillance, the gadget look, loss of authorship.
- Every surface should answer those three fears without being asked:
  - **visible signals**, not hidden capture
  - **an object**, not a gadget
  - **the work stays yours**

---

## 3. The Culture Map: fixed core, flexed delivery

### The rule that resolves most conflicts

> **Be explicit about rules, implicit about meaning.**

- **Explicit:** privacy, consent, what is recorded and what is kept. Short, literal, checkable, everywhere.
- **Implicit:** ceremony, myth, the floor's mood, the tint. This is the atelier register Kit 06 already speaks.

### PA's band on each scale (p.7)

| Scale | Our fixed rule |
|---|---|
| Communicating | Explicit about rules and privacy, implicit about meaning |
| Evaluating | Frank about the work, never about the person |
| Persuading | Try first; principles on request |
| Leading | Authority earned through the work, not rank: "the master serves the apprentice's work" |
| Deciding | The maker always decides |
| Trusting | Earn task trust first (the crit), relationship trust over time (memory) |
| Disagreeing | Argue about the work, at an intensity the person chose |
| Scheduling | Fixed ritual anchors, flexible practice; **no streaks, in any market** |

### The five mentor dials (p.11): a persona-runtime requirement

Each persona exposes five dials. They are set by the person in onboarding (three example-based questions: "which note would you rather hear?"), refined from reactions, and bounded by the fixed rules above.

| Dial | Range | Hard floor |
|---|---|---|
| Feedback directness | frank ↔ cushioned | Explicit praise for progress is always included |
| Argument intensity | debates ↔ questions only | Never about the person |
| Teaching order | principle first ↔ try it first | Default: try first |
| Explicitness | spells it out ↔ suggests | Safety and privacy are always explicit |
| Pace and prompts | fixed times ↔ when I'm ready | No streaks either way |

**Ethical rule, enforced in code:** a dial is never inferred from nationality, name, language or location. It is asked, then learned. A charter test should assert this.

The dials belong to the persona runtime (charter schema + per-user settings), with the substance written by persona authors and the dials changing delivery only. Specifying them is an ADR before code (CLAUDE.md §12). Logged in the backlog.

### Two pitch dialects

Culture Map insight 7. It matters for investors and for the visa file (see `docs/VISA-OPTIONS.md`):

| Audience | Lead with | Then |
|---|---|---|
| French and Italian juries, schools, partners | Principles: the manifesto, the refusal list, the myth | The demo |
| UK, US and Dutch investors and endorsers | The demo: a real session, a real maker | The principles |

One deck, two running orders. The evidence register (BRAND-BOOK §9) holds in both.

### Hidden insights that touch the build

| # | Insight | What it changes here |
|---|---|---|
| 1 | Calibration is the moat: platforms ship one style worldwide | The dials are pioneer work, not polish |
| 2 | Metrics have a time culture | Add **"returns after a gap"** next to adherence in telemetry (CLAUDE.md §6). Never surface it to the user |
| 4 | Stage marks need a high-context code | Kit D's temple marks (square, rounded, circle) are right: legible to insiders, discreet to everyone else. Keep them unlabelled in public surfaces |
| 5 | The master must serve the work | Copy never puts the mentor above the maker |
| 6 | The Salon is a French export | Salon format is a per-market setting later; the data model shouldn't hard-code one format |
| 8 | The company is cross-cultural | A team culture charter (feedback format, who decides what, how time works) before the first hire: venture-side, not this repo |

---

## 4. How the current build measures up

| Surface | Holds | To watch |
|---|---|---|
| Landing (Kit 06) | No meters, no glow, no renders; atelier register; Paris as origin | Lead section is the object and the floors (pioneers). Keep any spec talk out |
| Building view | Floors as rooms, roman numerals, no counts | The "dim since" date is fine; never add a "days since" count |
| Threshold flow | Deliberate activation, tint enters as a circle, the overnight question, stills on request, the crit and the seal at close | It has **no step for naming the intent** ("Today I want to…"), which the ritual system makes the frame of every session and the subject of the close question (p.4, p.7). Worth adding to the wireframe |
| Persona room | Ledger, threads, stage | "Threads" must never become a chat window: the app is for before and after, never during (Product and Ritual System p.12) |
| PDK | Device drives, app observes | The session-state ADR (PHASES §4) sits above it |

---

## 5. Open decisions (the founder's)

1. **Stage names: decided 2026-12-07.** Four stages: Begin, Pattern, Depth, Authorship. Plain words, no rank, so they hold in egalitarian markets; the temple marks step from square to circle in four.
2. **The myth: decided 2026-12-07.** The combined myth (atelier world, lover hero), see `docs/BRAND-MYTH-ANALYSIS.md`. Two finalists: the living atelier and the lover's practice; "the amateur's atelier" is the proposed fusion and the most portable. Build-now items work for both: stage shells, ritual opening and close, workshop fittings, the refusal list.
3. **Tier naming: decided 2026-12-07.** The "Atelier" collision with Kit 06 is fine; the name is kept as a brand reference.
