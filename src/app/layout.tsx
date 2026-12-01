import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_TITLE =
  "Islevia — Smart Island Discovery & Weather-Aware Trip Planner";
const SITE_DESCRIPTION =
  "Islevia is an offline-capable island discovery and trip-planning platform designed to make coastal exploration more informed and accessible.";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Islevia",
    type: "website",
    images: [
      {
        url: "/images/hero/sonadia-beach-hero.webp",
        alt: "Sonadia Beach, Bangladesh — Islevia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/hero/sonadia-beach-hero.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#14532D",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
