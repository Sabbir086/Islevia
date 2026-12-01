"use client";

import { useState } from "react";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "h-9 w-auto" }: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <span className="text-lg font-semibold tracking-tight text-forest">
        Islevia
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/branding/islevia-logo.png"
      alt="Islevia logo"
      onError={() => setHasError(true)}
      className={`object-contain ${className}`}
    />
  );
}
