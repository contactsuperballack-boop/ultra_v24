"use client";

import Link from "next/link";
import { Building2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { SectionHeader } from "@/components/ui/SectionHeader";

const naira = (n: number | null) => (n == null ? "" : `₦${Number(n).toLocaleString("en-NG")}`);

/** Up to three developments that currently have units available. Renders nothing when there are none. */
export function HomeDevelopments() {
  const { data } = trpc.developments.list.useQuery({ limit: 3 });
  if (!data || data.length === 0) return null;
  return (
    <section>
      <SectionHeader eyebrow="Property projects" title="Explore developments" description="Discover developments with current availability information." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {data.map((d) => (
          <Link key={d.id} href={`/developments/${d.id}`} className="ultra-card ultra-card-hover overflow-hidden">
            <div className="relative h-36 bg-gradient-to-br from-brand-navy to-[#071C3D]">
              {d.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- see ListingCard.tsx: plain <img> is deliberate
                <img src={d.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <Building2 className="absolute inset-0 m-auto text-white/40" size={28} />
              )}
            </div>
            <div className="p-4">
              <div className="text-sm font-bold text-slate-900">{d.name}</div>
              <div className="text-xs text-slate-500">{d.area} · {d.summary.availableCount} unit{d.summary.availableCount === 1 ? "" : "s"} available</div>
              {d.summary.minPriceNaira != null && <div className="text-xs font-semibold text-brand-navy mt-1">From {naira(d.summary.minPriceNaira)}</div>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
