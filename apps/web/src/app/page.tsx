import { Seal } from "@/components/brand/seal";
import { Wordmark } from "@/components/brand/wordmark";
import { Building } from "@/components/landing/building";
import { PAGE_PERSONA, TIERS } from "@/components/landing/content";
import { Floor } from "@/components/landing/floor";
import { Photograph } from "@/components/landing/photograph";
import { ShellTag } from "@/components/landing/shell-tag";
import { WaitlistForm } from "@/components/landing/waitlist-form";

/**
 * The landing page: BRAND-BOOK §8, one vertical scroll that climbs the
 * building, one floor per section, in the Kit 06 system (docs/DESIGN-SYSTEM.md).
 *
 * Copy is the brand book's own lines where it gives them; new lines are drafts
 * for the copy gates in CLAUDE.md §12. Nothing here may describe the shell-ID
 * connector or the memory-to-geometry method before patent review.
 */
export default function Home() {
  return (
    <>
      <main>
        {/* I · Threshold (kit B) */}
        <Hero />

        {/* II · The lobby with no floors */}
        <Floor numeral="II" name="The lobby with no floors" tone="ink">
          <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
            Today’s AI is one voice for everything. It answers the painter and the negotiator in the
            same tone, from the same memory. <span className="italic">A lobby with no floors.</span>
          </p>
        </Floor>

        {/* III · The building */}
        <Floor numeral="III" name="The building" id="building" tone="ivory">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="flex flex-col gap-8 md:col-span-7">
              <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.12]">
                Instead of walking to the third floor, you put on{" "}
                <span className="italic">the third frame.</span>
              </p>
              <p className="text-ink-soft max-w-xl text-[17px] leading-relaxed">
                Picture a building with a floor for each of your practices: the writing floor, the
                ceramics floor, the kitchen. Each is fully realised, with its own mind and its own
                memory. No one has that real estate, so each room is made small enough to wear. One
                building, many floors, one owner.
              </p>
            </div>
            <div className="md:col-span-5">
              <Building />
            </div>
          </div>
        </Floor>

        {/* IV · The minds */}
        <Floor numeral="IV" name="The minds">
          <div className="flex flex-col gap-12">
            <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
              Your artist remembers what moved you.{" "}
              <span className="italic">Your businessman never heard about it.</span>
            </p>
            <div className="grid gap-8 md:grid-cols-2 md:gap-6">
              <Mind
                name="The artist"
                text="She knows the exhibitions in your city, and which painting stopped you last spring. She asks what you saw in it."
              />
              <Mind
                name="The businessman"
                text="He holds your negotiations: who conceded what, and the question you meant to ask next. He has never seen a painting of yours."
              />
            </div>
            <p className="text-ink-soft text-[17px]">What one knows, the other has never heard.</p>
          </div>
        </Floor>

        {/* V · The ritual */}
        <Floor numeral="V" name="The ritual" tone="ivory">
          <div className="grid gap-12 md:grid-cols-2 md:gap-6">
            <Step
              label="The threshold"
              title="Put a frame on and the room assembles around you."
              text="The mentor opens with the question it held overnight, so each session continues the last."
            />
            <Step
              label="The close"
              title="Take the frame off deliberately."
              text="Show the mentor the work and hear the crit. The loop is theirs now; it will be gestated by morning."
              mark={<Seal size={52} />}
            />
          </div>
          <p className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-snug italic">
            Delay is not a limitation. It is where the depth comes from.
          </p>
        </Floor>

        {/* VI · Rest mode */}
        <Floor numeral="VI" name="Rest mode">
          <div className="grid gap-8 md:grid-cols-12 md:gap-6">
            <p className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] font-light md:col-span-7">
              A studio that works <span className="italic">while you sleep.</span>
            </p>
            <p className="text-ink-soft text-[17px] leading-relaxed md:col-span-5 md:self-end">
              While you are away, each mind returns to what you gave it. By morning there are
              questions waiting for you. Never finished work: the work stays yours.
            </p>
          </div>
        </Floor>

        {/* VII · The Salon */}
        <Floor numeral="VII" name="The Salon" tone="ivory">
          <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
            Once in a while, your minds meet. The Salon is that meeting,{" "}
            <span className="italic">reserved for those who live here.</span>
          </p>
        </Floor>

        {/* VIII · The shells */}
        <Floor numeral="VIII" name="The shells" id="shells">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="flex flex-col gap-6 md:col-span-7">
              <p className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.12]">
                Each mind has its own shell,{" "}
                <span className="italic">designed in conversation</span> with its mentor.
              </p>
              <p className="text-ink-soft max-w-xl text-[17px] leading-relaxed">
                Printed on demand in PA-11, a castor-oil-derived bio-nylon, then dyed and
                vapor-smoothed. On-demand printing leaves no unsold stock. Every pair is singular.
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

        {/* IX · Presence */}
        <Floor numeral="IX" name="Presence" tone="ivory">
          <div className="flex flex-col gap-10">
            <p className="font-display max-w-3xl text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15]">
              Choose the <span className="italic">rhythm</span> of your practice.
            </p>
            <ul className="grid gap-6 md:grid-cols-3">
              {TIERS.map((tier) => (
                <li key={tier.name} className="border-ink flex flex-col gap-3 border-t pt-4">
                  <h3 className="font-display text-3xl">{tier.name}</h3>
                  <p className="text-[17px]">{tier.rhythm}</p>
                  <p className="text-ink-soft">{tier.minds}</p>
                  <p className="label text-muted mt-2">{tier.price} a month</p>
                </li>
              ))}
            </ul>
          </div>
        </Floor>

        {/* X · The waitlist */}
        <Floor numeral="X" name="The founding waitlist" id="waitlist">
          <div className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="flex flex-col gap-6 md:col-span-4">
              <p className="font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.05] font-light">
                The founding <span className="italic">cohort.</span>
              </p>
              <p className="text-ink-soft text-[17px] leading-relaxed">
                It is small and it comes first. Its members shape the first minds, and their
                sessions are studied closely, with their consent.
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
          <a href="#building" className="text-ink hover:text-oxblood py-3">
            The building
          </a>
          <a href="#shells" className="text-ink hover:text-oxblood py-3">
            The shells
          </a>
          <a href="#waitlist" className="text-ink hover:text-oxblood border-ink border-b py-3">
            Founding waitlist
          </a>
        </div>
      </nav>

      <div className="mx-auto flex w-full max-w-[1440px] grow flex-wrap items-center gap-[clamp(32px,5vw,72px)] px-[clamp(20px,5vw,72px)] py-[clamp(40px,6vw,88px)]">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-7">
          <span className="label text-muted tracking-[0.08em]">
            One intelligent core, many selves
          </span>
          <h1 className="font-display text-[clamp(44px,5.6vw,84px)] leading-[1.02] font-light tracking-[-0.015em]">
            You wear the glasses and you accept{" "}
            <span className="italic">who you are becoming.</span>
          </h1>
          <p className="text-ink-soft max-w-[34rem] text-[19px] leading-[1.6]">
            A wearable system of discipline-specific minds. Each frame is a room for one practice,
            with its own mentor, its own memory and its own light.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#waitlist"
              className="bg-ink text-ivory hover:bg-ink-soft hover:text-ivory inline-flex min-h-[52px] items-center justify-center px-7 text-base font-medium"
            >
              Join the founding waitlist
            </a>
            <span className="label text-muted">Limited · instrumented · first</span>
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
        <span>Designed in Paris</span>
      </div>
    </section>
  );
}

function Mind({ name, text }: { name: string; text: string }) {
  return (
    <div className="border-stone flex flex-col gap-3 border-t pt-4">
      <h3 className="font-display text-3xl">{name}</h3>
      <p className="text-ink-soft max-w-md text-[17px] leading-relaxed">{text}</p>
    </div>
  );
}

function Step({
  label,
  title,
  text,
  mark,
}: {
  label: string;
  title: string;
  text: string;
  mark?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <span className="label text-muted">{label}</span>
      <div className="flex items-start gap-4">
        {mark}
        <h3 className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-snug">{title}</h3>
      </div>
      <p className="text-ink-soft max-w-md text-[17px] leading-relaxed">{text}</p>
    </div>
  );
}
