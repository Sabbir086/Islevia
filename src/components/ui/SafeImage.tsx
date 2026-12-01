"use client";

import { useState } from "react";

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}

export function SafeImage({
  src,
  alt,
  fallbackTitle,
  className = "",
  loading = "lazy",
  fetchPriority = "auto",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-surface-soft px-6 py-8 text-center ${className}`}
      >
        <span className="text-xs font-medium uppercase tracking-wider text-forest">
          Vespera Placeholder
        </span>
        <span className="mt-1 text-base font-semibold text-foreground">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
