"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Seal } from "@/components/brand/seal";
import { StageMark } from "@/components/brand/temple";

import type { findFloor } from "./mock";
import { WireframeNote } from "./wireframe-note";

type Floor = NonNullable<ReturnType<typeof findFloor>>;

/**
 * The four steps, as BRAND-BOOK §7 names them. In the product the artifact
 * drives every transition (the PDK's DeviceSession): the key or the frame
 * opens the threshold, doffing pauses, the close is deliberate. In this
 * wireframe the step rail at the foot stands in for the device.
 */
const STEPS = [
  { numeral: "I", name: "Frame off" },
  { numeral: "II", name: "The threshold" },
  { numeral: "III", name: "In session" },
  { numeral: "IV", name: "The close" },
] as const;

type Step = 0 | 1 | 2 | 3;

export function ThresholdFlow({ floor }: { floor: Floor }) {
  const [step, setStep] = useState<Step>(0);
  const [released, setReleased] = useState(false);
  const [still, setStill] = useState<"none" | "capturing" | "kept">("none");
  // The tint enters as a circle and settles; it never wipes, and leaves the same way.
  const tinted = (step === 1 || step === 2 || step === 3) && !released;

  useEffect(() => {
    if (still !== "capturing") return;
    const timer = setTimeout(() => setStill("kept"), 1200);
    return () => clearTimeout(timer);
  }, [still]);

  const goTo = (next: Step) => {
    setStep(next);
    setReleased(false);
    if (next !== 2) setStill("none");
  };

  const { info } = floor;

  return (
    <main className="bg-bone text-ink relative min-h-dvh overflow-hidden">
      {/* The persona's light. Ink stays ink on top of it. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-[38%] left-1/2 aspect-square w-[260vmax] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-[2400ms] ease-out motion-reduce:transition-none ${info.tint} ${
          tinted ? "starting:scale-0 scale-100" : "scale-0"
        }`}
      />

      <div className="relative mx-auto flex min-h-dvh max-w-[560px] flex-col gap-10 px-6 py-8">
        <header className="border-ink flex items-center justify-between gap-4 border-t-2 pt-3">
          <span className="flex items-center gap-3">
            <StageMark numeral={info.numeral} stage={floor.stage} />
            <span className="flex flex-col">
              <span className="font-display text-xl leading-tight">{info.name}</span>
              <span className="label">
                Nº {info.number} · {floor.stage}
              </span>
            </span>
          </span>
          <span className="label" aria-live="polite">
            {STEPS[step].numeral} · {STEPS[step].name}
          </span>
        </header>

        <section className="flex flex-1 flex-col justify-center gap-8" aria-live="polite">
          {step === 0 ? <FrameOff floor={floor} onOpen={() => goTo(1)} /> : null}
          {step === 1 ? <Threshold floor={floor} onBegin={() => goTo(2)} /> : null}
          {step === 2 ? (
            <InSession
              floor={floor}
              still={still}
              onLook={() => setStill("capturing")}
              onClose={() => goTo(3)}
            />
          ) : null}
          {step === 3 ? (
            <Close floor={floor} released={released} onRelease={() => setReleased(true)} />
          ) : null}
        </section>

        <footer className="flex flex-col gap-4">
          <nav aria-label="Wireframe steps" className="grid grid-cols-4 gap-2">
            {STEPS.map((item, index) => (
              <button
                key={item.numeral}
                type="button"
                onClick={() => goTo(index as Step)}
                aria-current={index === step ? "step" : undefined}
                className={`label border-t pt-2 text-left ${
                  index === step ? "border-ink border-t-2" : "border-stone"
                }`}
              >
                {item.numeral}
                <span className="block normal-case">{item.name}</span>
              </button>
            ))}
          </nav>
          <WireframeNote>the device drives these steps in the product</WireframeNote>
        </footer>
      </div>
    </main>
  );
}

function FrameOff({ floor, onOpen }: { floor: Floor; onOpen: () => void }) {
  return (
    <>
      <p className="label">The building · floor {floor.info.numeral}</p>
      <h1 className="font-display text-[clamp(40px,10vw,56px)] leading-[1.02] font-light">
        {floor.info.name} is <span className="italic">resting.</span>
      </h1>
      <p className="text-ink-soft text-[17px] leading-relaxed">
        Touch its key to your phone, or open the threshold here. Once glasses arrive, putting on the
        frame does the same.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onOpen}
          className="bg-ink text-ivory px-6 py-3.5 font-medium"
        >
          Open the threshold
        </button>
        <Link href="/building" className="text-ink border-ink self-center border-b py-1">
          Back to the building
        </Link>
      </div>
    </>
  );
}

function Threshold({ floor, onBegin }: { floor: Floor; onBegin: () => void }) {
  return (
    <>
      <p className="label">The room assembles</p>
      <h1 className="font-display text-[clamp(32px,8vw,44px)] leading-[1.12] italic">
        “{floor.question}”
      </h1>
      <p className="text-[17px] leading-relaxed">
        The question {floor.info.name.toLowerCase()} held overnight. Answer aloud when you are
        ready; the session continues the last.
      </p>
      <button
        type="button"
        onClick={onBegin}
        className="bg-ink text-ivory self-start px-6 py-3.5 font-medium"
      >
        Begin
      </button>
    </>
  );
}

function InSession({
  floor,
  still,
  onLook,
  onClose,
}: {
  floor: Floor;
  still: "none" | "capturing" | "kept";
  onLook: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <p className="label">Listening</p>
      <p className="font-display text-[clamp(28px,7vw,38px)] leading-[1.15]">
        The session is spoken. <span className="italic">Put the phone away;</span>{" "}
        {floor.info.name.toLowerCase()} is in your earbuds.
      </p>
      <div className="border-ink flex flex-col gap-3 border-t pt-4">
        <p className="text-[15px] leading-relaxed">
          Say “look” to show the work, or “hold that” to keep what moved you. The camera opens for
          one still and closes again.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onLook}
            disabled={still === "capturing"}
            className="border-ink border px-5 py-3 font-medium disabled:opacity-60"
          >
            Look
          </button>
          <span className="label" role="status">
            {still === "capturing" ? "● Camera open · one still" : null}
            {still === "kept" ? "Still kept on this floor only" : null}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="bg-ink text-ivory self-start px-6 py-3.5 font-medium"
      >
        Close the session
      </button>
    </>
  );
}

function Close({
  floor,
  released,
  onRelease,
}: {
  floor: Floor;
  released: boolean;
  onRelease: () => void;
}) {
  if (released) {
    return (
      <>
        <Seal size={96} ring />
        <h1 className="font-display text-[clamp(36px,9vw,48px)] leading-[1.05] font-light">
          Released to <span className="italic">rest mode.</span>
        </h1>
        <p className="text-ink-soft text-[17px] leading-relaxed">
          {floor.info.name} will gestate what you gave it. A question will be waiting in the
          morning.
        </p>
        <Link href="/building" className="text-ink border-ink self-start border-b py-1">
          Back to the building
        </Link>
      </>
    );
  }
  return (
    <>
      <p className="label">The crit</p>
      <dl className="flex flex-col">
        {(
          [
            ["What was attempted", floor.crit.attempted],
            ["What held", floor.crit.held],
            ["What goes to rest mode", floor.crit.rest],
          ] as const
        ).map(([term, text]) => (
          <div key={term} className="border-ink flex flex-col gap-1.5 border-t py-4">
            <dt className="label">{term}</dt>
            <dd className="font-display text-2xl leading-snug">{text}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={onRelease}
        className="bg-ink text-ivory self-start px-6 py-3.5 font-medium"
      >
        I release this loop to you
      </button>
    </>
  );
}
