import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Islevia — Vespera Archipelago",
    short_name: "Islevia",
    description:
      "Islevia — The Digital Intelligence Platform for Vespera Archipelago. Discover Beyond the Shore.",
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
