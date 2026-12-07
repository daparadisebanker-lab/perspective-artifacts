import type { Persona } from "./personas";

/**
 * Stages soften the frame of the numeral, one step per stage: square for
 * Begin, a slight radius for Pattern, a deep radius for Depth, a circle for
 * Authorship. Earned, never bought. Chosen by the founder on 2026-12-07
 * (Product and Ritual System, p.10).
 */
export type Stage = "begin" | "pattern" | "depth" | "authorship";

export const STAGES: readonly Stage[] = ["begin", "pattern", "depth", "authorship"];

const STAGE_SHAPE: Record<Stage, string> = {
  begin: "rounded-none",
  pattern: "rounded-[6px]",
  depth: "rounded-[14px]",
  authorship: "rounded-full",
};

export function StageMark({
  numeral,
  stage,
  className = "",
}: {
  numeral: string;
  stage: Stage;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`Floor ${numeral}, ${stage}`}
      className={`font-display inline-flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-current text-base ${STAGE_SHAPE[stage]} ${className}`}
    >
      {numeral}
    </span>
  );
}

const BAND =
  "bg-shell-dyed text-engraving flex h-[76px] min-w-max items-center gap-7 rounded-[6px_38px_38px_6px] px-10";

/** Left inner temple (kit D): the maker. Never changes. */
export function MakerTemple() {
  return (
    <div className={BAND}>
      <span className="font-display flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-current text-[15px] italic">
        P·A
      </span>
      <span className="font-display text-[22px]">
        Perspective <span className="font-light italic">Artifacts</span>
      </span>
      <span className="font-mono text-sm tracking-[0.1em]">PARIS · PA-11 · 1 OF 1</span>
    </div>
  );
}

/**
 * Right inner temple (kit D): the persona, re-cut at each reprint. One dot
 * per Salon attended, like growth rings: only the shape is recorded, never
 * what was said. Inside only; nothing on the outside of the frame.
 */
export function PersonaTemple({
  persona,
  stage,
  salons,
  struck,
}: {
  persona: Persona;
  stage: Stage;
  salons: number;
  struck: string;
}) {
  return (
    <div className={BAND}>
      <span className="font-mono text-[15px] tracking-[0.1em] uppercase">
        Nº {persona.number} · {persona.name}
      </span>
      <StageMark numeral={persona.numeral} stage={stage} />
      <span
        role="img"
        aria-label={`${salons} Salon ${salons === 1 ? "mark" : "marks"}`}
        className="flex items-center gap-2"
      >
        {Array.from({ length: salons }, (_, index) => (
          <span key={index} className="bg-engraving h-2.5 w-2.5 rounded-full" />
        ))}
      </span>
      <span className="ml-auto font-mono text-sm tracking-[0.1em]">STRUCK {struck}</span>
    </div>
  );
}
