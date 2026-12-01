import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Islevia — Vespera Edition",
    short_name: "Islevia",
    description:
      "Islevia is an offline-capable island discovery and trip-planning platform designed to make coastal exploration more informed and accessible.",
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
