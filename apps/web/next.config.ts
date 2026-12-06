import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; Next compiles them.
  transpilePackages: [
    "@perspective/artifact-core",
    "@perspective/persona-runtime",
    "@perspective/voice-loop",
  ],
};

export default nextConfig;
