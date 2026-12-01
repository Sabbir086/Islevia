import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_TITLE =
  "Islevia — Vespera Archipelago | Discover Beyond the Shore.";
const SITE_DESCRIPTION =
  "Islevia is an offline-first, weather-aware digital intelligence and discovery platform for the fictional Vespera Archipelago (Niltir, Mossreach, Tideglass, Rainhaven).";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/branding/islevia-logo.png",
    shortcut: "/branding/islevia-logo.png",
    apple: "/branding/islevia-logo.png",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Islevia",
    type: "website",
    images: [
      {
        url: "/images/hero/vespera-hero.webp",
        alt: "Vespera Archipelago landscape — Islevia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/hero/vespera-hero.webp"],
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
