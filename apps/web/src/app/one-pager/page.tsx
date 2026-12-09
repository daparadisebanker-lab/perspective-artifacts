import type { Metadata } from "next";
import { Seal } from "@/components/brand/seal";
import { Wordmark } from "@/components/brand/wordmark";

/**
 * PA-A1, the one-pager: one A4 sheet for juries, investors and partners.
 * The canonical text is docs/outgoing/PA-A1-one-pager.md; this page copies it
 * word for word. Change the markdown first, then this page, then re-export
 * the PDF (docs/outgoing/README.md).
 */
export const metadata: Metadata = {
  title: "One-pager · Perspective Artifacts",
  robots: { index: false, follow: false },
};

const VERSION = "PA-A1 · v0.1 · 2026-12";

const WHY_NOW = [
  "AI has made output cheap. People who make things fear losing the skill and the authorship that made the work theirs.",
  "A craft still takes years, and someone to learn from. Most people who make for love work alone.",
  "People with more than one practice have no one who sees the whole.",
] as const;

const PARTS = [
  {
    term: "The frame.",
    text: "A standard core and a shell printed on demand in PA-11, a plant-based nylon. Shells change as the practice grows.",
  },
  {
    term: "The mentor.",
    text: "One per discipline, with its own voice and its own memory of your practice. The memories are kept apart at the database layer, not by instruction.",
  },
  {
    term: "The practice.",
    text: "A session opens with a key, the work happens with the mentor listening, and it closes with the crit: what was attempted, what held, what to carry forward. Overnight the mentor returns one question. A practice grows through four stages: Begin, Pattern, Depth, Authorship.",
  },
] as const;

const REFUSALS = [
  "No screen in the eyewear. It is audio first.",
  "It never makes the work: no generated images, text or music.",
  "No video. Single stills, only when you ask, with a visible light.",
  "It does not listen until you open a session.",
  "No feed, no streaks, no scores.",
  "Your work is never used to train AI models.",
] as const;

const HARD_TO_COPY = [
  "It runs against the platforms' model: it refuses to generate, to watch all day, or to keep you scrolling.",
  "Each mentor builds a practice memory over months. That memory belongs to the person and stays with the mentor.",
  "Mentors are shaped with working craftspeople, and each one adjusts to how its person likes to be taught.",
  "The printed shell ties the object to the practice.",
] as const;

const STATUS = [
  {
    term: "Done:",
    text: "the public site, the hardware-abstraction layer (built and tested), the wireframes of the product.",
  },
  {
    term: "Next:",
    text: "a working mentor on the phone, opened with a printed key; a two-minute film of a session; a pilot with the founding circle.",
  },
  { term: "Then:", text: "Phase B on existing smart glasses, Phase C on our own core." },
] as const;

const LOOKING_FOR = [
  "Incubation in Paris.",
  "Craftspeople to help shape the first mentors.",
  "Print and optical partners.",
  "Early conversations with pre-seed investors.",
] as const;

export default function OnePager() {
  return (
    <main className="bg-nylon lattice-mid flex min-h-dvh justify-center py-10 print:block print:bg-none print:p-0">
      <style>{`@page { size: A4; margin: 0; }`}</style>
      <article
        aria-label="Perspective Artifacts, one-pager"
        className="bg-bone text-ink flex h-[297mm] w-[210mm] flex-col overflow-hidden px-[16mm] pt-[13mm] pb-[11mm] shadow-[0_1px_0_rgb(27_25_22/0.12)] print:shadow-none"
      >
        <header className="border-stone flex items-baseline justify-between border-b pb-[4mm]">
          <Wordmark variant="horizontal" className="text-[19px]" />
          <p className="label text-muted !text-[9.5px]">{VERSION} · Paris · In development</p>
        </header>

        <section className="pt-[7mm] pb-[6mm]">
          <h1 className="font-display max-w-[178mm] text-[32px] leading-[1.08] font-light tracking-[-0.01em]">
            AI that helps you make, <span className="italic">and never makes it for you.</span>
          </h1>
          <p className="text-ink-soft mt-[4mm] max-w-[160mm] text-[12.5px] leading-[1.55]">
            Perspective Artifacts makes eyewear with a mentor inside: one for each craft you
            practise. It is audio only, with no screen. It listens only when you invite it. It asks,
            it remembers your practice, and it never makes the work for you.
          </p>
        </section>

        <div className="border-stone grid flex-1 grid-cols-2 gap-x-[9mm] border-t pt-[5mm]">
          <div className="flex flex-col gap-[5.5mm]">
            <Block numeral="I" title="Why now">
              <List items={WHY_NOW} />
            </Block>
            <Block numeral="II" title="What it is">
              <Terms items={PARTS} />
            </Block>
            <Block numeral="III" title="Who it is for">
              <p>
                People who make for love, and take it seriously. First: people with two or more
                serious practices, in Paris. Then the EU, the UK and the US.
              </p>
            </Block>
            <Block numeral="IV" title="Why it is hard to copy">
              <List items={HARD_TO_COPY} />
            </Block>
          </div>

          <div className="flex flex-col gap-[5.5mm]">
            <Block numeral="V" title="What we will not build" dark>
              <List items={REFUSALS} />
            </Block>
            <Block numeral="VI" title="Where we are · Phase A, phone first">
              <Terms items={STATUS} />
            </Block>
            <Block numeral="VII" title="Technology in brief">
              <p>
                Phone first, no custom hardware yet. Frontier language models run in the cloud,
                hosted in the EU before real users. Streaming voice, with a target of first audio in
                about 1.5 seconds.
              </p>
            </Block>
            <Block numeral="VIII" title="Team">
              <p>
                <span className="text-muted">[Founder, one line: to be filled from A3.]</span> A
                practice across art, design, education and trade, with hands-on experience of import
                and freight.
              </p>
            </Block>
            <Block numeral="IX" title="What we are looking for">
              <List items={LOOKING_FOR} />
            </Block>
          </div>
        </div>

        <footer className="border-stone mt-[5mm] flex items-center justify-between border-t pt-[4mm]">
          <div className="flex flex-col gap-[1mm]">
            <p className="font-display text-[15px] leading-tight font-light italic">
              For people who make for love, and take it seriously.
            </p>
            <p className="label text-muted !text-[9.5px]">
              perspective-artifacts.vercel.app · [contact address: to be filled]
            </p>
          </div>
          <Seal size={40} />
        </footer>
      </article>
    </main>
  );
}

function Block({
  numeral,
  title,
  dark = false,
  children,
}: {
  numeral: string;
  title: string;
  dark?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`text-[11.2px] leading-[1.5] ${dark ? "bg-ink text-ivory -mx-[3mm] -mt-[3mm] px-[3mm] py-[3mm]" : "text-ink-soft"}`}
    >
      <h2 className={`label mb-[1.5mm] !text-[9.5px] ${dark ? "text-ivory-muted" : "text-muted"}`}>
        {numeral} · {title}
      </h2>
      {children}
    </section>
  );
}

function List({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-col gap-[1mm]">
      {items.map((item) => (
        <li key={item} className="flex gap-[2mm]">
          <span aria-hidden="true">–</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Terms({ items }: { items: readonly { term: string; text: string }[] }) {
  return (
    <dl className="flex flex-col gap-[1.2mm]">
      {items.map(({ term, text }) => (
        <div key={term}>
          <dt className="text-ink inline font-medium">{term}</dt> <dd className="inline">{text}</dd>
        </div>
      ))}
    </dl>
  );
}
