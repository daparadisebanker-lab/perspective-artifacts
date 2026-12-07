import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { DeckCover } from "@/components/brand/deck-cover";
import { KeyFront, KeyReverse } from "@/components/brand/key";
import { PERSONAS } from "@/components/brand/personas";
import { Scaled } from "@/components/brand/scaled";
import { Seal } from "@/components/brand/seal";
import { Stamp } from "@/components/brand/stamp";
import { MakerTemple, PersonaTemple, StageMark } from "@/components/brand/temple";
import { Wordmark } from "@/components/brand/wordmark";
import { devPagesEnabled } from "@/lib/dev-pages";

export const metadata: Metadata = {
  title: "Brand specimens",
  robots: { index: false, follow: false },
};

/**
 * Brand specimens (kits A, C, D), drawn with the same components the product
 * uses. A specimen sheet, not a page of the product: the one-seal rule and
 * the one-tint rule apply to product pages, not to this sheet. Not the product:
 * hidden with the other dev pages (lib/dev-pages.ts).
 */
export default function BrandSpecimens() {
  if (!devPagesEnabled()) notFound();
  return (
    <main className="bg-bone text-ink mx-auto flex max-w-[1200px] flex-col gap-16 px-6 py-12 md:px-[72px]">
      <div className="border-ink label grid grid-cols-2 gap-6 border-t-2 pt-3 md:grid-cols-4">
        <span>Brand specimens</span>
        <span>Kit 06</span>
        <span>Perspective Artifacts</span>
        <span className="md:text-right">Working name</span>
      </div>

      <Section title="A · Logo system" note="BRAND-BOOK §7">
        <div className="grid gap-5 md:grid-cols-2">
          <Card
            label="Primary · stacked"
            note="Newsreader 400 over 300 italic · leading 1.0"
            lattice
          >
            <Wordmark className="text-[clamp(48px,6vw,76px)]" />
          </Card>
          <Card
            label="Seal · the closing mark"
            note="Oxblood · one per page · closes letters, the box, the session"
          >
            <Seal size={220} ring />
          </Card>
          <Card
            label="Horizontal · nav and footers"
            note="One line, roman then italic · min 120 px wide"
            short
          >
            <Wordmark variant="horizontal" className="text-[clamp(32px,4vw,48px)]" />
          </Card>
          <Card
            label="Stamp · core, app icon, favicon"
            note="DM Mono 400 · square · 96 / 48 / 24 px"
            short
          >
            <div className="flex items-end gap-6">
              <Stamp size={96} />
              <Stamp size={48} />
              <Stamp size={24} />
            </div>
          </Card>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            "bg-bone border border-stone",
            "bg-ink text-ivory",
            "bg-tint-amber",
            "bg-tint-sage",
          ].map((ground) => (
            <div key={ground} className={`flex h-[180px] items-center p-6 ${ground}`}>
              <Wordmark className="text-3xl" />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="D · The inner temples"
        note="Laser-engraved on dyed PA-11 · to confirm with the bureau"
      >
        <div className="flex flex-col gap-2.5 overflow-x-auto pb-2">
          <span className="label text-muted">Left temple · the maker · never changes</span>
          <MakerTemple />
        </div>
        <div className="flex flex-col gap-2.5 overflow-x-auto pb-2">
          <span className="label text-muted">
            Right temple · the persona · re-cut at each reprint
          </span>
          <PersonaTemple persona={PERSONAS.writer} stage="journeyman" salons={3} struck="09.2027" />
        </div>
        <div className="flex items-center gap-6">
          <span className="label text-muted">Stage marks</span>
          <StageMark numeral="III" stage="apprentice" />
          <StageMark numeral="III" stage="journeyman" />
          <StageMark numeral="III" stage="master" />
        </div>
      </Section>

      <Section title="D · The key · Phase 2" note="Printed in the shell grammar · NFC tag inside">
        <div className="grid gap-5 md:grid-cols-3">
          <KeyFront persona={PERSONAS.artist} />
          <KeyFront persona={PERSONAS.businessman} />
          <KeyReverse />
        </div>
      </Section>

      <Section title="C · Deck cover" note="1920 × 1080 · evidence register">
        <Scaled width={1920} height={1080} label="Deck cover, Perspective Artifacts, December 2026">
          <DeckCover persona={PERSONAS.writer} />
        </Scaled>
      </Section>
    </main>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <div className="border-ink flex flex-wrap items-baseline justify-between gap-2 border-b pb-2.5">
        <h2 className="font-display text-3xl">{title}</h2>
        <span className="label text-muted">{note}</span>
      </div>
      {children}
    </section>
  );
}

function Card({
  label,
  note,
  lattice = false,
  short = false,
  children,
}: {
  label: string;
  note: string;
  lattice?: boolean;
  short?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`bg-ivory border-stone flex flex-col justify-between gap-6 border p-8 ${
        short ? "min-h-[240px]" : "min-h-[440px]"
      } ${lattice ? "lattice" : ""}`}
    >
      <span className="label text-muted">{label}</span>
      <div className={short ? "" : "self-center"}>{children}</div>
      <span className="text-muted font-mono text-xs">{note}</span>
    </div>
  );
}
