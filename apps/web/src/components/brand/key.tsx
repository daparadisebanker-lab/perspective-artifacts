import type { Persona } from "./personas";
import { Seal } from "./seal";

const ARCH =
  "flex h-[260px] w-[200px] flex-col items-center justify-center rounded-[100px_100px_16px_16px]";

/**
 * The key (kit D, Phase 2): arch-shaped like a lens, printed in nylon on the
 * same lattice as the shells, with an NFC tag inside. A validation
 * instrument and the first sample for the bureau quotes, not a product line.
 */
export function KeyFront({ persona }: { persona: Persona }) {
  return (
    <figure className="flex flex-col items-center gap-3.5">
      <div className={`${ARCH} bg-nylon lattice-mid border-stone gap-[18px] border`}>
        <span aria-hidden="true" className={`h-24 w-24 rounded-full ${persona.tint}`} />
        <span className="font-display text-3xl">{persona.numeral}</span>
      </div>
      <figcaption className="label">
        Nº {persona.number} · {persona.name}
      </figcaption>
    </figure>
  );
}

/** The reverse: the seal over the NFC tag. */
export function KeyReverse() {
  return (
    <figure className="flex flex-col items-center gap-3.5">
      <div className={`${ARCH} bg-ink text-ivory gap-3.5`}>
        <Seal size={60} />
        <span className="text-center font-mono text-[11px] leading-relaxed tracking-[0.08em] uppercase">
          Touch to
          <br />
          open the threshold
        </span>
      </div>
      <figcaption className="label">Reverse · seal over the tag</figcaption>
    </figure>
  );
}
