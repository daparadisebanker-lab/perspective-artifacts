import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PdkBench } from "./pdk-bench";

export const metadata: Metadata = {
  title: "PDK bench",
  robots: { index: false, follow: false },
};

/**
 * Development bench for the PDK on a real phone: session, microphone,
 * speaker and stills through WebArtifact. Not part of the product.
 *
 * Served by `next dev`, and by a production build only when
 * ENABLE_PDK_BENCH=1 (set it on a Vercel preview to test on phones, which
 * need HTTPS). Never set it in production.
 */
export default function PdkBenchPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_PDK_BENCH !== "1") notFound();
  return <PdkBench />;
}
