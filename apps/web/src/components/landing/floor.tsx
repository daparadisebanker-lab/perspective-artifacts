import type { ReactNode } from "react";

type Tone = "bone" | "ivory" | "ink";

const tones: Record<Tone, string> = {
  bone: "bg-bone text-ink",
  ivory: "bg-ivory text-ink",
  ink: "bg-ink text-ivory",
};

/**
 * One floor of the landing page. The page is the building: each section is a
 * floor, numbered in roman numerals from the threshold up (BRAND-BOOK §8).
 */
export function Floor({
  numeral,
  name,
  id,
  tone = "bone",
  children,
}: {
  numeral: string;
  name: string;
  id?: string;
  tone?: Tone;
  children: ReactNode;
}) {
  const rule = tone === "ink" ? "border-ivory" : "border-ink";
  const label = tone === "ink" ? "text-ivory-muted" : "text-muted";
  return (
    <section id={id} aria-label={name} className={tones[tone]}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 py-16 md:gap-12 md:px-[72px] md:py-24">
        <div className={`flex items-baseline justify-between border-t pt-3 ${rule}`}>
          <h2 className={`label ${label}`}>{name}</h2>
          <span className={`label ${label}`} aria-hidden="true">
            {numeral}
          </span>
        </div>
        {children}
      </div>
    </section>
  );
}
