import Link from "next/link";
import type { DestinationSiteRow, SiteDirection } from "@/lib/supabase";
import { SafeImage } from "@/components/ui/SafeImage";

export function VerificationBadge({ isVerified }: { isVerified: boolean }) {
  return isVerified ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/40 bg-surface-soft/95 px-2.5 py-1 text-[11px] font-semibold text-forest shadow-xs backdrop-blur-xs">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden="true" />
      Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50/95 px-2.5 py-1 text-[11px] font-semibold text-amber-950 shadow-xs backdrop-blur-xs">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-600" aria-hidden="true" />
      Draft · Pending verification
    </span>
  );
}

export const DIRECTION_SITE_IMAGES: Readonly<
  Record<
    SiteDirection,
    {
      readonly src: string;
      readonly alt: string;
      readonly objectPosition: string;
      readonly label: string;
    }
  >
> = {
  north: {
    src: "/images/sites/north-coastal-trees-and-shelter.webp",
    alt: "Coastal trees, sandy clearing and small shelter — visual assignment for North Side",
    objectPosition: "object-center",
    label: "North",
  },
  south: {
    src: "/images/sites/south-red-crab-beach.webp",
    alt: "Red crab on open sandy beach — visual assignment for South Side",
    objectPosition: "object-center",
    label: "South",
  },
  east: {
    src: "/images/sites/east-sunset-beach-camping.webp",
    alt: "Sunset, beach and camping tents — visual assignment for East Side",
    objectPosition: "object-[center_60%]",
    label: "East",
  },
  west: {
    src: "/images/sites/west-open-coastal-grassland.webp",
    alt: "Open grassy coastal landscape with grazing sheep — visual assignment for West Side",
    objectPosition: "object-[center_55%]",
    label: "West",
  },
};

export function SonadiaSiteCard({ site }: { site: DestinationSiteRow }) {
  const mappedImage = DIRECTION_SITE_IMAGES[site.direction];
  const imageSrc = site.cover_image_url ?? mappedImage.src;
  const imageAlt = site.cover_image_url
    ? `${site.name} of Sonadia Island`
    : mappedImage.alt;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border-subtle bg-background shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-soft">
        <SafeImage
          src={imageSrc}
          alt={imageAlt}
          fallbackTitle={`${site.name} · Sonadia Island`}
          loading="lazy"
          className={`h-full w-full object-cover ${mappedImage.objectPosition} transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
        />

        {/* Dark gradient overlay for readable top badges and bottom title */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A2E1A]/85 via-[#0A2E1A]/20 to-[#0A2E1A]/45"
          aria-hidden="true"
        />

        {/* Top-left Direction Badge & Top-right Verification Badge */}
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-white/25 bg-foreground/65 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
            {mappedImage.label} Side
          </span>
          <VerificationBadge isVerified={site.is_verified} />
        </div>

        {/* Bottom-left Site Title over image */}
        <div className="absolute inset-x-4 bottom-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/80">
            Sonadia Island
          </p>
          <h3 className="mt-0.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
            {site.name}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-foreground/80">
          {site.short_description}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <span className="text-xs text-foreground/65">
            {site.access_notes ? "Access info available" : "Access info pending"}
          </span>

          <Link
            href={`/sonadia/${site.direction}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-background transition-colors hover:bg-emerald focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Explore this site
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
