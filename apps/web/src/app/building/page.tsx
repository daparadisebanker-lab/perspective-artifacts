import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PERSONAS } from "@/components/brand/personas";
import { StageMark } from "@/components/brand/temple";
import { Wordmark } from "@/components/brand/wordmark";
import { MOCK_FLOORS } from "@/components/building/mock";
import { WireframeNote } from "@/components/building/wireframe-note";
import { wireframesEnabled } from "@/lib/wireframes";

export const metadata: Metadata = {
  title: "The building",
  robots: { index: false, follow: false },
};

/**
 * The building (TECH-STACK §5, BRAND-BOOK §4): the companion app's home.
 * A contents page, not a dashboard. Floors are lit when gestated material is
 * waiting and dim when quiet. Frame off, so bone and ink only: a tint
 * appears only once a mind is put on, at the threshold.
 */
export default function BuildingPage() {
  if (!wireframesEnabled()) notFound();
  const floors = MOCK_FLOORS;
  const waiting = floors.find((floor) => floor.lit);

  return (
    <main className="bg-bone text-ink min-h-dvh">
      <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col gap-10 px-6 py-8">
        <header className="border-ink flex items-baseline justify-between border-t-2 pt-3">
          <Wordmark variant="horizontal" className="text-xl" />
          <span className="label text-muted">Morning</span>
        </header>

        <div className="flex flex-col gap-3">
          <h1 className="font-display text-[clamp(40px,10vw,56px)] leading-[1.02] font-light">
            The <span className="italic">building.</span>
          </h1>
          {waiting ? (
            <p className="text-ink-soft text-[17px] leading-relaxed">
              Your minds rested overnight. Questions are waiting on the lit floors.
            </p>
          ) : (
            <p className="text-ink-soft text-[17px] leading-relaxed">
              Every floor is quiet this morning.
            </p>
          )}
        </div>

        <nav aria-label="Floors">
          <ol className="border-ink flex flex-col border-t">
            {floors.map((floor) => {
              const persona = PERSONAS[floor.persona];
              return (
                <li key={floor.persona} className="border-stone border-b">
                  <Link
                    href={`/floor/${floor.persona}`}
                    className={`group flex items-start gap-4 py-5 ${
                      floor.lit ? "text-ink" : "text-muted"
                    } hover:text-ink`}
                  >
                    <StageMark numeral={persona.numeral} stage={floor.stage} />
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-display text-2xl">{persona.name}</span>
                        <span className="label">{floor.lit ? "Lit" : "Dim"}</span>
                      </span>
                      {floor.lit ? (
                        <span className="font-display text-ink-soft text-lg leading-snug italic">
                          “{floor.question}”
                        </span>
                      ) : (
                        <span className="text-[15px]">
                          Resting. Nothing new since your last visit.
                        </span>
                      )}
                      <span className="label text-muted">
                        {floor.stage} · worn {floor.lastSession}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        <p className="text-ink-soft text-[15px] leading-relaxed">
          Choose a floor to enter its room, or touch a key to your phone to go straight to its
          threshold.
        </p>

        <div className="mt-auto">
          <WireframeNote>the building, frame off</WireframeNote>
        </div>
      </div>
    </main>
  );
}
