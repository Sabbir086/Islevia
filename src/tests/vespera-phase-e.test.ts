import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

test("1. All Vespera public image assets and branding files exist on disk", () => {
  const requiredAssets = [
    "public/branding/islevia-logo.png",
    "public/images/hero/vespera-hero.webp",
    "public/images/islands/niltir.webp",
    "public/images/islands/mossreach.webp",
    "public/images/islands/tideglass.webp",
    "public/images/islands/rainhaven.webp",
    "public/icons/icon-192.svg",
    "public/icons/icon-512.svg",
  ];

  for (const rel of requiredAssets) {
    assert.ok(
      fs.existsSync(path.join(process.cwd(), rel)),
      `Missing asset: ${rel}`,
    );
  }
});

test("2. Root layout sets metadataBase and VesperaIslandCard deep-links to /plan?island=", () => {
  const layout = fs.readFileSync(
    path.join(process.cwd(), "src/app/layout.tsx"),
    "utf8",
  );
  const card = fs.readFileSync(
    path.join(process.cwd(), "src/components/vespera/VesperaIslandCard.tsx"),
    "utf8",
  );

  assert.match(layout, /metadataBase:\s*new URL/);
  assert.match(card, /href=\{`\/plan\?island=\$\{island\.slug\}`\}/);
});

test("3. All active navigation routes have corresponding App Router page files", () => {
  const routeFiles = [
    "src/app/page.tsx",
    "src/app/islands/page.tsx",
    "src/app/islands/[slug]/page.tsx",
    "src/app/routes/page.tsx",
    "src/app/conditions/page.tsx",
    "src/app/providers/page.tsx",
    "src/app/plan/page.tsx",
    "src/app/requests/page.tsx",
    "src/app/api/inquiries/route.ts",
  ];

  for (const rel of routeFiles) {
    assert.ok(
      fs.existsSync(path.join(process.cwd(), rel)),
      `Missing route file: ${rel}`,
    );
  }
});
