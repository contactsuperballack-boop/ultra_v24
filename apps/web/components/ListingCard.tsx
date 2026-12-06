"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { MapPin, BedDouble, Bath, Ruler, Heart, ImageOff, ArrowLeftRight } from "lucide-react";
import { useCompare } from "@/components/CompareProvider";
import { VerifiedTick } from "@/components/ui/VerifiedTick";
import { PriceDisplay } from "@/components/ui/PriceDisplay";


function freshnessLabel(publishedAt: string | Date | null): string | null {
  if (!publishedAt) return null;
  const days = Math.floor((Date.now() - new Date(publishedAt).getTime()) / (1000 * 60 * 60 * 24));
  if (days < 1) return "New today";
  if (days <= 3) return `${days}d ago`;
  if (days <= 14) return `${Math.floor(days / 7)}w ago`;
  return null; // Readiness §4B lists freshness as a signal, not a stale-listing shamer — omit once it stops being useful info
}

const TYPE_LABELS: Record<string, string> = { SALE: "For Sale", RENT: "To Let", LAND: "Land" };

export interface ListingCardData {
  id: string;
  title: string;
  area: string;
  city: string;
  type: string;
  priceNaira: bigint | number;
  priceFrequency?: "ONE_TIME" | "PER_YEAR" | "PER_MONTH";
  bedrooms: number | null;
  bathrooms: number | null;
  sizeSqm: number;
  publishedAt: string | Date | null;
  realtorProfile: { agencyName: string; verificationStatus: string; identityVerified?: boolean };
  // MVP Audit P0-5, fixed Sprint 3: this field was always present on the
  // API response (listings.search already includes it), just never
  // declared in this type or read by this component — the gradient below
  // rendered unconditionally regardless of whether real photos existed.
  photos?: { url: string }[];
}

/** Shared across the home search grid and the saved-listings page — one card definition, not two drifting copies. */
export function ListingCard({ listing, savedIds }: { listing: ListingCardData; savedIds?: string[] }) {
  const utils = trpc.useUtils();
  const toggleSave = trpc.savedListings.toggle.useMutation({
    onMutate: async () => {
      await utils.savedListings.ids.cancel();
      const prev = utils.savedListings.ids.getData();
      utils.savedListings.ids.setData(undefined, (old) =>
        old?.includes(listing.id) ? old.filter((id) => id !== listing.id) : [...(old ?? []), listing.id]
      );
      return { prev };
    },
    onError: (err, _vars, context) => {
      if (context?.prev) utils.savedListings.ids.setData(undefined, context.prev);
      // Don't just snap the heart back: say why.
      if (err.message === "Sign in required.") setSignInHint(true);
    },
    onSettled: () => utils.savedListings.ids.invalidate(),
  });

  const isSaved = savedIds?.includes(listing.id);
  const compare = useCompare();
  const isComparing = compare.ids.includes(listing.id);
  const pathname = usePathname();
  const [signInHint, setSignInHint] = useState(false);
  useEffect(() => {
    if (!signInHint) return;
    const id = setTimeout(() => setSignInHint(false), 5000);
    return () => clearTimeout(id);
  }, [signInHint]);
  const fresh = freshnessLabel(listing.publishedAt);
  // Two independent reasons to fall back to the gradient placeholder:
  // genuinely no photo on this listing, or a photo URL that 404s/fails to
  // load (a dead R2 link, a moved bucket, etc.) — the second case is why
  // this is state and not just a `listing.photos?.length` check.
  const firstPhotoUrl = listing.photos?.[0]?.url;
  const [imageFailed, setImageFailed] = useState(false);
  const showPhoto = firstPhotoUrl && !imageFailed;

  return (
    <div className="ultra-card ultra-card-hover relative block overflow-hidden">
      <Link href={`/listings/${listing.id}`}>
        <div className="relative h-44 bg-gradient-to-br from-brand-navy to-[#071C3D]">
          {showPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element -- plain
            // <img>, matching this codebase's existing convention
            // (dashboard/listings/new's own photo previews), and
            // deliberately not next/image: R2_PUBLIC_BASE_URL is
            // operator-configurable to any custom domain, but
            // next.config.js's remotePatterns only allowlists *.r2.dev —
            // next/image would silently reject a custom domain's photos.
            <img
              src={firstPhotoUrl}
              alt={listing.title}
              className="w-full h-full object-cover"
              width={640}
              height={360}
              decoding="async"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/40">
              <ImageOff size={22} />
            </div>
          )}
          <span className="absolute top-2 left-2 text-[10px] font-mono px-2 py-1 rounded-full bg-white/90 text-stone-800">
            {TYPE_LABELS[listing.type] ?? listing.type}
          </span>
          {fresh && (
            <span className="absolute top-2 right-2 text-[10px] font-mono px-2 py-1 rounded-full bg-emerald-800/90 text-white">{fresh}</span>
          )}
        </div>
      </Link>

      <button
        onClick={(e) => {
          e.preventDefault();
          toggleSave.mutate({ listingId: listing.id });
        }}
        className="absolute top-32 right-2 w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center"
        aria-label={isSaved ? "Unsave listing" : "Save listing"}
      >
        <Heart size={15} className={isSaved ? "fill-red-600 text-red-600" : "text-stone-500"} />
      </button>
      {signInHint && (
        <div role="status" className="absolute right-2 z-10 w-44 rounded-xl bg-stone-900 text-white text-xs p-3 shadow-lg" style={{ top: "11.5rem" }}>
          <Link href={`/auth/login?next=${encodeURIComponent(pathname || "/")}`} className="font-semibold underline">Sign in</Link> to save homes.
        </div>
      )}

      <Link href={`/listings/${listing.id}`}>
        <div className="p-4">
          <div className="font-display text-lg font-extrabold text-brand-navy">
            <PriceDisplay amount={listing.priceNaira} suffix={listing.type === "RENT" ? (listing.priceFrequency === "PER_MONTH" ? "/ month" : "/ year") : undefined} />
          </div>
          <div className="text-sm font-semibold text-stone-900 mt-1 line-clamp-1">{listing.title}</div>
          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
            <MapPin size={11} /> {listing.area}, {listing.city}
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              {listing.bedrooms != null && (
                <span className="flex items-center gap-1">
                  <BedDouble size={12} /> {listing.bedrooms}
                </span>
              )}
              {listing.bathrooms != null && (
                <span className="flex items-center gap-1">
                  <Bath size={12} /> {listing.bathrooms}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Ruler size={12} /> {listing.sizeSqm}m\u00b2
              </span>
            </div>
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500"><span className="truncate">{listing.realtorProfile.agencyName}</span>{listing.realtorProfile.identityVerified && <VerifiedTick size={13} />}</div>
        </div>
      </Link>
      <div className="px-4 pb-3">
        <button
          onClick={() => compare.toggle(listing.id)}
          disabled={!compare.canAdd(listing.id)}
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${isComparing ? "text-brand-navy" : "text-slate-500 hover:text-brand-navy"} disabled:opacity-40`}
          aria-pressed={isComparing}
        >
          <ArrowLeftRight size={13} /> {isComparing ? "Added to compare" : "Compare property"}
        </button>
      </div>
    </div>
  );
}
