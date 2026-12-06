import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { findFloor, MOCK_FLOORS } from "@/components/building/mock";
import { ThresholdFlow } from "@/components/building/threshold-flow";
import { wireframesEnabled } from "@/lib/wireframes";

export const metadata: Metadata = {
  title: "The threshold",
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return MOCK_FLOORS.map((floor) => ({ persona: floor.persona }));
}

/**
 * The threshold flow (DESIGN-SYSTEM, BRAND-BOOK §7): frame off, the
 * threshold, in session, the close. One floor's session, end to end.
 */
export default async function ThresholdPage({ params }: { params: Promise<{ persona: string }> }) {
  if (!wireframesEnabled()) notFound();
  const { persona } = await params;
  const floor = findFloor(persona);
  if (!floor) notFound();
  return <ThresholdFlow floor={floor} />;
}
