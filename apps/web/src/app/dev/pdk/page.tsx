import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { devPagesEnabled } from "@/lib/dev-pages";

import { PdkBench } from "./pdk-bench";

export const metadata: Metadata = {
  title: "PDK bench",
  robots: { index: false, follow: false },
};

/**
 * Development bench for the PDK on a real phone: session, microphone,
 * speaker and stills through WebArtifact. Not part of the product.
 *
 * Served everywhere, so a phone can reach it over HTTPS on the Vercel
 * deployment; hidden with the other dev pages (lib/dev-pages.ts).
 */
export default function PdkBenchPage() {
  if (!devPagesEnabled()) notFound();
  return <PdkBench />;
}
