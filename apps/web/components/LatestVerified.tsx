"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { ListingCard } from "@/components/ListingCard";
import { ListingGridSkeleton } from "@/components/ListingCardSkeleton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export function LatestVerified() {
  const { data, isLoading } = trpc.listings.search.useQuery({ verifiedOnly: true, limit: 6 });
  const { data: savedIds } = trpc.savedListings.ids.useQuery();

  return (
    <section>
      <SectionHeader eyebrow="Recently published" title="Latest reviewed listings" description="Review property details and contact the realtor through ULTRA." action={<Link href="/search" className="text-sm font-semibold text-brand-navy">View all →</Link>} />
      {isLoading && <ListingGridSkeleton count={3} />}
      {data && data.items.length === 0 && <EmptyState title="No listings available yet" description="New reviewed listings will appear here as they are approved for publication." />}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {data?.items.map((l) => (
          <ListingCard key={l.id} listing={l as any} savedIds={savedIds} />
        ))}
      </div>
    </section>
  );
}
