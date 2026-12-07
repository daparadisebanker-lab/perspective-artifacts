import type { ReactNode } from "react";

import { Seal } from "@/components/brand/seal";
import { STAGES, StageMark } from "@/components/brand/temple";
import { Wordmark } from "@/components/brand/wordmark";
import { Building } from "@/components/landing/building";
import { PAGE_PERSONA } from "@/components/landing/content";
import { Floor } from "@/components/landing/floor";
import { Photograph } from "@/components/landing/photograph";
import { ShellTag } from "@/components/landing/shell-tag";
import { WaitlistForm } from "@/components/landing/waitlist-form";

/**
 * The landing page: one vertical scroll that climbs the building, one floor
 * per section, in the Kit 06 system (docs/DESIGN-SYSTEM.md).
 *
 * Story (docs/BRAND-MYTH-ANALYSIS.md, adopted 2026-12-07): the atelier is the
 * world, the person who makes for love is the hero. The page says plainly what
 * the company makes before it says anything poetic. No ranks ("master"), no
 * prices (parked by the founder), no specs as headlines.
 *
 * Copy lines are drafts for the copy gates in CLAUDE.md §12. Nothing here may
 * describe the shell-ID connector or the memory-to-geometry method before
 * patent review.
 */
export default function Home() {
  return (
    <>
      <main>
        {/* I · The threshold: what it is, in one look */}
        <Hero />

        {/* II · Why now */}
        <Floor numeral="II" name="Why now" tone="ink">
          <div className="flex flex-col gap-8">
            <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
              Machines now make more than ever.{" "}
              <span className="italic">People still want to become more.</span>
            </p>
            <p className="text-ivory-muted max-w-2xl text-[17px] leading-relaxed">
              Today’s AI offers to write the poem, draw the image and finish the piece. For anyone
              who practises a craft, that misses the point: the making is the point. We are building
              the opposite, an AI that asks about your work and leaves the work to you.
            </p>
          </div>
        </Floor>

        {/* III · What it is */}
        <Floor numeral="III" name="What it is" id="what" tone="ivory">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="flex flex-col gap-10 md:col-span-7">
              <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.12]">
                Three things, made to work as one.
              </p>
              <dl className="flex flex-col gap-8">
                <Part
                  label="The frame"
                  text="Eyewear with open-ear audio, microphones and a small camera for single stills. No screen, ever. The frame itself is printed for your face."
                />
                <Part
                  label="The mentor"
                  text="One AI mentor for each craft you practise, shaped with people who practise that craft. Each has its own voice, its own character and its own memory of your work."
                />
                <Part
                  label="The practice"
                  text="A few simple rituals: opening a session, closing it, and finding a question waiting in the morning. They turn a tool into a habit of work."
                />
              </dl>
            </div>
            <div className="flex flex-col gap-4 md:col-span-5">
              <Building />
              <p className="text-ink-soft text-[15px] leading-relaxed">
                Think of a building with a floor for each of your practices. Each floor has its own
                mentor, who remembers only what happened there.
              </p>
            </div>
          </div>
        </Floor>

        {/* IV · A session */}
        <Floor numeral="IV" name="A session" id="session">
          <div className="flex flex-col gap-12">
            <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
              It speaks when you invite it.{" "}
              <span className="italic">Otherwise it lets you work.</span>
            </p>
            <ol className="grid gap-10 md:grid-cols-2 md:gap-x-6 md:gap-y-12">
              <Step
                numeral="I"
                title="Open"
                text="A deliberate touch on the frame. You say what you want to work on today. The mentor recalls where you left off, then goes quiet."
              />
              <Step
                numeral="II"
                title="Work"
                text="Ask it something, or say “look at this” and it takes one still, with a visible light. It answers about the work, briefly, and you can interrupt it at any time."
              />
              <Step
                numeral="III"
                title="Close"
                text="Close the session on purpose. The mentor names what you attempted, what held, and what to carry forward. A felt pulse says it has stopped listening."
                mark={<Seal size={44} />}
              />
              <Step
                numeral="IV"
                title="Overnight"
                text="While the frame rests in its case, the mentor goes back over the day. By morning it has one question for you. Never finished work."
              />
            </ol>
          </div>
        </Floor>

        {/* V · Separate minds */}
        <Floor numeral="V" name="One craft, one mind" tone="ivory">
          <div className="flex flex-col gap-12">
            <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
              Your painting mentor remembers what moved you.{" "}
              <span className="italic">Your writing mentor never heard about it.</span>
            </p>
            <p className="text-ink-soft max-w-2xl text-[17px] leading-relaxed">
              Each mentor’s memory is kept apart from the others, by design and in the database, not
              by a promise. Once in a while, and only if you allow it, your mentors meet in the
              Salon, compare short notes, and leave you one observation that crosses your crafts.
            </p>
          </div>
        </Floor>

        {/* VI · Growth */}
        <Floor numeral="VI" name="How a practice grows">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="flex flex-col gap-6 md:col-span-6">
              <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.12]">
                Four stages, <span className="italic">earned in the work.</span>
              </p>
              <p className="text-ink-soft text-[17px] leading-relaxed">
                No points, no streaks, no scores. When your practice changes, your mentor notices,
                its way of working with you deepens, and your frame can be reprinted to mark it.
              </p>
            </div>
            <ol className="flex flex-col md:col-span-6">
              {STAGES.map((stage, index) => (
                <li
                  key={stage}
                  className="border-stone flex items-center gap-5 border-t py-4 last:border-b"
                >
                  <StageMark numeral={PAGE_PERSONA.numeral} stage={stage} />
                  <span className="font-display text-2xl capitalize">{stage}</span>
                  <span className="text-ink-soft ml-auto max-w-[16rem] text-right text-[15px]">
                    {STAGE_LINES[index]}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Floor>

        {/* VII · What we refuse */}
        <Floor numeral="VII" name="What we will not build" tone="ink">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.12] md:col-span-5">
              What we leave out <span className="italic">is part of the design.</span>
            </p>
            <ul className="flex flex-col md:col-span-7">
              {REFUSALS.map((refusal) => (
                <li
                  key={refusal}
                  className="border-ivory/30 border-t py-3.5 text-[17px] leading-snug last:border-b"
                >
                  {refusal}
                </li>
              ))}
            </ul>
          </div>
        </Floor>

        {/* VIII · The frame as an object */}
        <Floor numeral="VIII" name="The shells" id="shells" tone="ivory">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="flex flex-col gap-6 md:col-span-7">
              <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.12]">
                An object made for your face,{" "}
                <span className="italic">not a gadget made for everyone.</span>
              </p>
              <p className="text-ink-soft max-w-xl text-[17px] leading-relaxed">
                One standard core holds the electronics. Around it sits a shell printed on demand in
                PA-11, a bio-nylon made from castor oil, then dyed and smoothed by hand. A new shell
                takes minutes to fit, so the object changes as your practice does.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <Photograph subject="the shell, held" className="aspect-square" />
                <Photograph subject="the lattice, close" className="aspect-square" />
              </div>
            </div>
            <div className="md:col-span-5">
              <ShellTag />
            </div>
          </div>
        </Floor>

        {/* IX · Who it is for */}
        <Floor numeral="IX" name="Who it is for">
          <div className="flex flex-col gap-8">
            <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
              For people who make for love, <span className="italic">and take it seriously.</span>
            </p>
            <p className="text-ink-soft max-w-2xl text-[17px] leading-relaxed">
              The designer who paints in the evening. The engineer back at the wheel after ten
              years. The writer who also cooks and draws. Several crafts, practised with care, and
              no one who sees the whole of it. The workshop used to give people a teacher at the
              bench. We want to give that to anyone, wherever they make.
            </p>
          </div>
        </Floor>

        {/* X · The founding circle */}
        <Floor numeral="X" name="The founding circle" id="waitlist" tone="ivory">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="flex flex-col gap-6 md:col-span-4">
              <p className="font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.05] font-light">
                Where we are <span className="italic">today.</span>
              </p>
              <p className="text-ink-soft text-[17px] leading-relaxed">
                Perspective Artifacts is in development in Paris. The mentors run first on a phone,
                opened with a small printed key; the eyewear follows. A small founding circle uses
                it in their own practice and shapes what comes next, with their consent.
              </p>
            </div>
            <div className="md:col-span-8">
              <WaitlistForm />
            </div>
          </div>
        </Floor>
      </main>

      <footer className="bg-bone">
        <div className="mx-auto max-w-[1200px] px-6 pb-12 md:px-[72px]">
          <div className="border-ink flex flex-wrap items-end justify-between gap-4 border-t-2 pt-4">
            <Wordmark variant="horizontal" className="text-xl" />
            <span className="label text-muted">Working name · Designed in Paris</span>
          </div>
        </div>
      </footer>
    </>
  );
}

const STAGE_LINES = [
  "The mentor learns how you work.",
  "It names your habits, and challenges them.",
  "Longer critique, and the traditions behind your craft.",
  "You work as peers. The frame carries your own mark.",
] as const;

const REFUSALS = [
  "No screen in the eyewear. It is audio first.",
  "It never makes the work: no generated images, text or music.",
  "No video. Single stills, only when you ask, with a visible light.",
  "It does not listen until you open a session.",
  "No feed, no streaks, no scores.",
  "Your work is never used to train AI models.",
] as const;

/** The threshold: bone field, one object, one door (kit B). */
function Hero() {
  return (
    <section aria-label="The threshold" className="bg-bone text-ink flex min-h-dvh flex-col">
      <nav
        aria-label="Main"
        className="border-stone mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-b px-[clamp(20px,5vw,72px)] py-7"
      >
        <a href="#" aria-label="Perspective Artifacts, top of the page" className="text-ink">
          <Wordmark variant="horizontal" className="text-2xl" />
        </a>
        <div className="flex flex-wrap items-center gap-7 text-[15px]">
          <a href="#what" className="text-ink hover:text-oxblood py-3">
            What it is
          </a>
          <a href="#session" className="text-ink hover:text-oxblood py-3">
            A session
          </a>
          <a href="#waitlist" className="text-ink hover:text-oxblood border-ink border-b py-3">
            Founding circle
          </a>
        </div>
      </nav>

      <div className="mx-auto flex w-full max-w-[1440px] grow flex-wrap items-center gap-[clamp(32px,5vw,72px)] px-[clamp(20px,5vw,72px)] py-[clamp(40px,6vw,88px)]">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-7">
          <span className="label text-muted tracking-[0.08em]">
            A mentor for each craft you practise
          </span>
          <h1 className="font-display text-[clamp(44px,5.6vw,84px)] leading-[1.02] font-light tracking-[-0.015em]">
            AI that helps you make, <span className="italic">and never makes it for you.</span>
          </h1>
          <p className="text-ink-soft max-w-[34rem] text-[19px] leading-[1.6]">
            Perspective Artifacts makes eyewear with a mentor inside: one for each craft you
            practise. It listens only when you invite it, asks about your work, remembers your
            practice, and leaves the making to you.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#waitlist"
              className="bg-ink text-ivory hover:bg-ink-soft hover:text-ivory inline-flex min-h-[52px] items-center justify-center px-7 text-base font-medium"
            >
              Join the founding circle
            </a>
            <a href="#session" className="text-ink border-ink border-b py-1">
              See how a session works
            </a>
          </div>
        </div>

        <figure className="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
          <div
            role="img"
            aria-label="Photograph to come: one printed shell on bone paper, shot like jewellery in daylight, lens tinted"
            className="bg-nylon lattice-mid relative flex aspect-[4/5] max-h-[640px] items-center justify-center overflow-hidden"
          >
            <span
              aria-hidden="true"
              className={`absolute -top-[10%] -right-[12%] aspect-square w-[70%] rounded-full opacity-50 ${PAGE_PERSONA.tint}`}
            />
            <span
              aria-hidden="true"
              className="bg-ivory border-stone relative flex max-w-[70%] flex-col gap-1.5 border px-6 py-5"
            >
              <span className="label text-muted">Photograph to come</span>
              <span className="text-[15px] leading-normal">
                One printed shell on bone paper, shot like jewellery in daylight, lens tinted.
              </span>
            </span>
          </div>
          <figcaption className="label text-muted flex justify-between">
            <span>
              Nº {PAGE_PERSONA.number} · {PAGE_PERSONA.name}
            </span>
            <span>PA-11 · 1 of 1</span>
          </figcaption>
        </figure>
      </div>

      <div className="border-stone label text-muted mx-auto flex w-full max-w-[1440px] flex-wrap justify-between gap-3 border-t px-[clamp(20px,5vw,72px)] py-[18px]">
        <span>Floor I of X — the threshold</span>
        <span>In development · Paris</span>
      </div>
    </section>
  );
}

function Part({ label, text }: { label: string; text: string }) {
  return (
    <div className="border-stone flex flex-col gap-2 border-t pt-4">
      <dt className="font-display text-3xl">{label}</dt>
      <dd className="text-ink-soft max-w-xl text-[17px] leading-relaxed">{text}</dd>
    </div>
  );
}

function Step({
  numeral,
  title,
  text,
  mark,
}: {
  numeral: string;
  title: string;
  text: string;
  mark?: ReactNode;
}) {
  return (
    <li className="border-stone flex flex-col gap-4 border-t pt-4">
      <span className="label text-muted">{numeral}</span>
      <div className="flex items-center gap-4">
        {mark}
        <h3 className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-snug">{title}</h3>
      </div>
      <p className="text-ink-soft max-w-md text-[17px] leading-relaxed">{text}</p>
    </li>
  );
}
