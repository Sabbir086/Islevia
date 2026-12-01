import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DwipPath — Vespera Edition",
    short_name: "DwipPath",
    description:
      "Nature-first island discovery and offline-capable trip-request prototype for Vespera's fictional islands.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAFCF8",
    theme_color: "#14532D",
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
