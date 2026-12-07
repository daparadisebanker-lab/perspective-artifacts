# Design system — Kit 06: Atelier, with Lattice and Tint

*The source of truth is BRAND-BOOK v1.2 §7 (Kit 06, chosen 2026-12-05). This document is how it is built in code: tokens, components, contrast checks and the rules for new screens. Kit 06 is the direction for the landing page and every screen and wireframe. Reference artboards are in `docs/brand/` (their inline styles hold the exact values), and the tokens are in `apps/web/src/app/globals.css`. Where this document and the brand book disagree, the brand book wins; fix this one.*

> A private press that prints on nylon. Atelier's bone paper, ink and single oxblood seal stay the brand. Lattice adds material honesty: the 12 px grid of the printed shell, mono spec labels, numbered sections. Tint adds the one moving part: colour arrives only when a mind is put on.

## Rules

**Always:** bone and ink first, hairline rules, roman numerals for floors, mono for any spec, the lattice as texture, one persona tint at a time and only while a mind is present, one seal per page.

**Never:** gradients, tints as text colours or in the brand shell, glossy renders, specs that overstate, any number that reads like a meter.

Proportion: the press dominates, nylon is the texture, one persona tint at a time, one seal per page.

## Colour

| Token (Tailwind) | Hex | Role |
|---|---|---|
| `bone` | `#EEE8DD` | The field |
| `ivory` | `#F7F3EC` | Raised surfaces; text on ink |
| `nylon` | `#D8D2C8` | Texture, with the lattice |
| `ink` | `#1B1916` | Text, the core, dark fields |
| `oxblood` | `#6B2420` | The seal (once per page), links, error text |
| `stone` | `#A79E90` | Hairlines only, never text |
| `ink-soft` | `#4A443C` | Secondary body text |
| `muted` | `#5E574D` | Labels and captions |
| `ivory-muted` | `#CFC6B8` | Labels on ink |

**Persona tints:** the lens, the lit floor, the threshold. Never the brand shell, never text.

| Token | Hex | Persona |
|---|---|---|
| `tint-rose` | `#C98A86` | The artist |
| `tint-sage` | `#8FA58A` | The botanist |
| `tint-amber` | `#C9A15A` | The writer |
| `tint-slate` | `#7E8FB0` | The businessman |

Contrast (WCAG 2.1, checked 2026-12-06): every text pairing above passes AA, the weakest being `muted` on `nylon` at 4.74:1. Ink on any tint passes (ink on amber 7.29:1). `stone` against `bone` is 2.17:1, so stone hairlines must never be the only thing that shows where a control is.

## Type

| Role | Face | Size | Tailwind |
|---|---|---|---|
| Display | Newsreader 300, roman and italic | 96–140 (fluid on small screens) | `font-display font-light` |
| Headline | Newsreader 400 | 32–44 | `font-display` |
| Body | Hanken Grotesk 400 | 16–17, line height 1.6 | `font-sans` (default) |
| Label | DM Mono 12, caps, 0.06em tracking | 12 | `label` utility |

Italic carries the turn of a sentence ("you put on *the third frame*"). Specs, dates, numerals and labels are always mono.

## Elements

Components live in `apps/web/src/components/brand/` and are shown together at `/dev/brand` (hidden with `HIDE_DEV_PAGES=1`). Reference artboards: `docs/brand/kit-a-…` to `kit-d-…`.

- **Wordmark** (kit A, `Wordmark`): stacked is the primary, Newsreader 400 "Perspective" over 300 italic "Artifacts", leading 1.0, lines left-aligned. `variant="horizontal"` is one line, roman then italic, for navigation and footers (at least 120 px wide). Ink on light, ivory on dark, ink on any tint. Clear space: the height of the "P". Never in a tint, outlined, shadowed or centred.
- **The seal** (kit A, `Seal`): oxblood circle, "P·A" in Newsreader 300 italic ivory. The large seal takes an inner ring (`ring`, `#C98E87`, inset about 5.5%). Once per page; it closes letters, the box and the session.
- **The stamp** (kit A, `Stamp`): "PA" in DM Mono on an ink square at 96, 48 or 24 px. The core, the app icon, the favicon.
- **The building** (`Building`): a contents page, not a dashboard. Floors in roman numerals, hairline rows; the floor in use takes its persona tint, in italic.
- **The shell tag** (`ShellTag`): the object's spec in mono caps on ivory inside an ink panel. Never overstated.
- **The lattice**: a 12 px grid drawn as a pattern: `lattice` (6%), `lattice-mid` (10%, photographs and the key), `lattice-strong` (12%, the deck). Texture, not a gradient.
- **Section header** (`Floor`): a 1 px rule, the name in a mono label, the floor numeral on the right.
- **The hero** (kit B): bone field; a nav bar of the horizontal wordmark and three links over a stone hairline; mono eyebrow, light display headline with the italic turn, body at 19 px, one ink door ("Join the founding waitlist") with "Limited · instrumented · first" beside it; the photograph on nylon lattice with the page persona's tint entering as a circle at 50%; a mono strip "Floor I of X — the threshold · Designed in Paris". Kit B replaces BRAND-BOOK §8's near-black hero field.
- **On the object** (kit D, `MakerTemple`, `PersonaTemple`, `StageMark`): engraving `#D9C7BC` on dyed PA-11 `#3B2A2A`. Left temple, the maker, never changes; right temple, the persona, re-cut at each reprint: Nº and name, the stage mark (square for Begin, a slight radius for Pattern, a deep radius for Depth, a circle for Authorship), one dot per Salon attended. Object colours, not screen colours: use them only to draw the object.
- **The key** (kit D, `KeyFront`, `KeyReverse`): an arch like a lens, nylon lattice, the persona's tint as a circle over its numeral; the reverse is ink with the seal over the NFC tag ("Touch to open the threshold"). A Phase 2 validation instrument, not a product line.
- **The deck cover** (kit C, `DeckCover`): 1920 × 1080, bone, the stacked wordmark at 168 px, the 12-column grid, a lattice square with the seal and one tint. The deck runs the evidence register (BRAND-BOOK §9): the atelier stays at the edges.

## The threshold flow (how colour enters and leaves a session)

| Step | Surface | Colour |
|---|---|---|
| I · Frame off | The building, quiet | Bone and ink only. The brand at rest |
| II · The threshold | The key is touched | The lens colour enters as a circle and settles; it never wipes. About 30 seconds |
| III · In session | The persona's room | The room is that mind's colour; ink stays ink on top of it |
| IV · The close | Released to rest mode | The tint leaves; the seal closes the session |

Motion follows BRAND-BOOK §7: slow, physical, one idea at a time, nothing bounces, transitions read as putting on and taking off. Respect `prefers-reduced-motion`.

## Screens (wireframes)

Mock data. Served everywhere, production included, until `HIDE_DEV_PAGES=1` is set before launch (`apps/web/src/lib/dev-pages.ts`).

- **The building** (`/building`): the companion app's home, frame off, so bone and ink only. Floors top first, each with its stage mark (the floor numeral in the stage's frame), the persona's name, Lit or Dim, and the gestated question in italic when one is waiting. A dim floor is set in `muted`; nothing counts, nothing times. Each floor opens its room; touching its key goes straight to its threshold.
- **A persona's room** (`/floor/[persona]`): reached from the building. Frame off, so bone and ink. What rest mode left this morning (the gestated question in italic, a provocation beside a stone rule), "Open the threshold", the threads that run through the practice, the practice ledger (date, kind, one line; never transcripts), and the stage, judged by the mentor and never shown as progress. A still in the ledger shows that it is kept on this floor only, with "Delete this still" in oxblood (not wired in the wireframe).
- **The threshold flow** (`/threshold/[persona]`): the four steps below, one floor end to end. The tint grows from a circle over about 2.4 s (none with `prefers-reduced-motion`), then the room is that colour and every word on it is ink: `muted` and `ink-soft` fail contrast on a tint. In session the screen says little, because the session is spoken; the one control is "Look", and the camera state is always shown. The close is the crit (what was attempted, what held, what goes to rest mode), then "I release this loop to you": the tint leaves and the seal, the page's only one, closes the session. In the product the device drives each step; the wireframe's step rail stands in for it.

## Applying it to new screens

1. Start on bone with ink; add a tint only where a mind is present, and only one.
2. Number floors in roman numerals; put every spec in mono.
3. Use hairlines (`stone`, or `ink` for section rules) instead of boxes and shadows.
4. Mark where a photograph belongs with `Photograph`; no stock imagery, no renders.
5. Pass the screen gates in CLAUDE.md §12 before merging.
