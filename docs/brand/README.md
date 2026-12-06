# Brand reference artboards

Exported design mockups: reference values, not production code. Their inline styles hold the exact values that the components in `apps/web/src/components/brand/` and `components/landing/` replicate. The runtime the exports shipped with (`support.js`, `vendor/`) is not kept, so open them as source. To see them rendered, run `pnpm dev` and open `/dev/brand`.

| File | Kit | Built as |
|---|---|---|
| `kit-06-atelier-lattice-tint.dc.html` | Kit 06, the system | Tokens in `globals.css` |
| `kit-a-logo-system.dc.html` | A · Logo system | `Wordmark`, `Seal`, `Stamp` |
| `kit-b-landing-hero.dc.html` | B · Landing page hero | The hero in `app/page.tsx` |
| `kit-c-deck-cover.dc.html` | C · Deck cover | `DeckCover` |
| `kit-d-temple-mark-and-key.dc.html` | D · Inner-temple mark and NFC key | `MakerTemple`, `PersonaTemple`, `StageMark`, `KeyFront`, `KeyReverse` |

Source of truth: BRAND-BOOK v1.2 §7.
