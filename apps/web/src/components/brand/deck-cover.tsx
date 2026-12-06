import type { Persona } from "./personas";
import { Seal } from "./seal";

/**
 * The deck cover (kit C), drawn at 1920 × 1080. The deck runs the evidence
 * register (BRAND-BOOK §9): the atelier only at the edges, here the cover.
 */
export function DeckCover({
  persona,
  audience = "[Programme or investor name]",
  presenter = "Muaaz · Founder",
  phase = "Phase 2 · evidence and validation",
  date = "December 2026",
}: {
  persona: Persona;
  audience?: string;
  presenter?: string;
  phase?: string;
  date?: string;
}) {
  return (
    <div className="bg-bone text-ink relative grid h-[1080px] w-[1920px] grid-cols-12 grid-rows-[auto_1fr_auto] gap-x-8 overflow-hidden px-[120px] py-24">
      <div className="border-ink col-span-12 grid grid-cols-4 gap-8 border-t-2 pt-3.5 font-mono text-base tracking-[0.06em] uppercase">
        <span>Perspective Artifacts</span>
        <span>Working name</span>
        <span>Paris</span>
        <span className="text-right">{date}</span>
      </div>

      <div className="col-span-8 flex flex-col gap-9 self-center">
        <div className="font-display flex flex-col gap-1 text-[168px] leading-[0.95] tracking-[-0.02em]">
          <span className="font-normal">Perspective</span>
          <span className="font-light italic">Artifacts</span>
        </div>
        <p className="text-ink-soft max-w-[1000px] text-[30px] leading-[1.4]">
          A wearable system of discipline-specific AI minds. One intelligent core, many selves.
        </p>
      </div>

      <div className="relative col-span-4 h-[460px] w-[460px] self-center justify-self-end">
        <div className="bg-nylon lattice-strong absolute inset-0" />
        <div
          aria-hidden="true"
          className={`absolute -bottom-[90px] -left-[90px] h-[300px] w-[300px] rounded-full opacity-60 ${persona.tint}`}
        />
        <div className="absolute top-9 right-9">
          <Seal size={120} />
        </div>
      </div>

      <div className="border-stone text-muted col-span-12 grid grid-cols-3 gap-8 border-t pt-[18px] font-mono text-base uppercase">
        <span>{audience}</span>
        <span>{presenter}</span>
        <span className="text-right">{phase}</span>
      </div>
    </div>
  );
}
