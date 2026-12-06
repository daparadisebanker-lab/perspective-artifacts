import type { MetadataRoute } from "next";

// Installable PWA (CLAUDE.md §2). Icons are still to be added to public/.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Perspective Artifacts",
    short_name: "Perspective",
    start_url: "/",
    display: "standalone",
    background_color: "#eee8dd",
    theme_color: "#eee8dd",
    icons: [],
  };
}
