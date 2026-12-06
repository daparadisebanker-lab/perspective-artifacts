import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { StageMark } from "@/components/brand/temple";
import { findFloor, MOCK_FLOORS } from "@/components/building/mock";
import { MOCK_ROOMS } from "@/components/building/room-mock";
import { WireframeNote } from "@/components/building/wireframe-note";
import { wireframesEnabled } from "@/lib/wireframes";

export const metadata: Metadata = {
  title: "A floor",
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return MOCK_FLOORS.map((floor) => ({ persona: floor.persona }));
}

/**
 * A persona's room (TECH-STACK §5): what rest mode left this morning, the
 * threads, and the practice ledger. Frame off, so bone and ink: the room
 * takes the persona's tint only once the threshold opens. Stills can be
 * deleted from here (PRODUCT-CONCEPT-TUNING §13).
 */
export default async function FloorPage({ params }: { params: Promise<{ persona: string }> }) {
  if (!wireframesEnabled()) notFound();
  const { persona } = await params;
  const floor = findFloor(persona);
  const room =
    floor && persona in MOCK_ROOMS ? MOCK_ROOMS[persona as keyof typeof MOCK_ROOMS] : null;
  if (!floor || !room) notFound();
  const { info } = floor;

  return (
    <main className="bg-bone text-ink min-h-dvh">
      <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col gap-12 px-6 py-8">
        <header className="border-ink flex items-baseline justify-between border-t-2 pt-3">
          <Link href="/building" className="label text-ink hover:text-oxblood">
            ← The building
          </Link>
          <span className="label text-muted">Floor {info.numeral}</span>
        </header>

        <div className="flex items-start gap-4">
          <StageMark numeral={info.numeral} stage={floor.stage} />
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[clamp(40px,10vw,56px)] leading-[1.02] font-light">
              {info.name}
            </h1>
            <p className="label text-muted">
              Nº {info.number} · {floor.stage} since {room.stageSince}
            </p>
          </div>
        </div>

        <Section title={floor.lit ? "Waiting this morning" : "Resting"}>
          {floor.lit ? (
            <div className="flex flex-col gap-5">
              <p className="font-display text-2xl leading-snug italic">“{floor.question}”</p>
              {room.provocation ? (
                <p className="border-stone text-ink-soft border-l pl-4 text-[17px] leading-relaxed">
                  {room.provocation}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-ink-soft text-[17px] leading-relaxed">
              Nothing new since you were last here. The question it held for you is still the same.
            </p>
          )}
          <Link
            href={`/threshold/${floor.persona}`}
            className="bg-ink text-ivory hover:bg-ink-soft hover:text-ivory self-start px-6 py-3.5 font-medium"
          >
            Open the threshold
          </Link>
        </Section>

        <Section title="Threads">
          <ul className="flex flex-col">
            {room.threads.map((thread) => (
              <li
                key={thread.name}
                className="border-stone flex items-baseline justify-between gap-4 border-b py-3 last:border-b-0"
              >
                <span className="font-display text-xl">{thread.name}</span>
                <span className="label text-muted shrink-0">since {thread.since}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="The ledger">
          <ol className="flex flex-col">
            {room.ledger.map((entry) => (
              <li
                key={`${entry.date}-${entry.kind}-${entry.text}`}
                className="border-stone grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-b py-4 last:border-b-0"
              >
                <span className="label text-muted pt-1">{entry.date}</span>
                <span className="label pt-1">{entry.kind}</span>
                {entry.kind === "Still" ? (
                  <div className="col-start-2 flex items-start gap-4">
                    <span
                      role="img"
                      aria-label={`Still to come: ${entry.text}`}
                      className="bg-nylon lattice-mid border-stone h-20 w-20 shrink-0 border"
                    />
                    <span className="flex flex-col gap-2">
                      <span className="text-[17px] leading-snug">{entry.text}</span>
                      <span className="label text-muted">Kept on this floor only</span>
                      <button
                        type="button"
                        className="text-oxblood border-oxblood self-start border-b text-[15px]"
                      >
                        Delete this still
                      </button>
                    </span>
                  </div>
                ) : (
                  <span className="col-start-2 text-[17px] leading-snug">{entry.text}</span>
                )}
              </li>
            ))}
          </ol>
          <p className="text-ink-soft text-[15px] leading-relaxed">
            What this mind knows, the others have never heard.
          </p>
        </Section>

        <Section title="The stage">
          <p className="text-ink-soft text-[17px] leading-relaxed">
            {info.name} judges when your practice has moved on. It is earned in sessions, never on a
            timer, and a new shell is printed when it happens.
          </p>
        </Section>

        <div className="mt-auto">
          <WireframeNote>a persona’s room, frame off</WireframeNote>
        </div>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-5">
      <h2 className="label border-ink border-t pt-3">{title}</h2>
      {children}
    </section>
  );
}
