import { ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";
import { HomeSearch } from "@/components/HomeSearch";
import { CategoryTiles } from "@/components/CategoryTiles";
import { ExploreByLocation } from "@/components/ExploreByLocation";
import { LatestVerified } from "@/components/LatestVerified";
import { HomeDevelopments } from "@/components/HomeDevelopments";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PreviewNotice } from "@/components/ui/PreviewNotice";

export default function Home() {
  return (
    <main>
      <section className="relative isolate overflow-hidden bg-[var(--surface-navy)] text-white">
        <div className="absolute inset-0 -z-10 ultra-hero-glow" />
        <div className="ultra-container py-16 sm:py-24">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" /> Abuja property, presented clearly
            </div>
            <h1 className="font-display max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              Find a place that feels <span className="text-[#E6C47D]">right.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              Explore homes, land and rentals from realtors whose identity details have been reviewed. Clear information helps you make a more informed enquiry.
            </p>
            <div className="mt-8"><HomeSearch /></div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/55">
              <span>Homes for sale</span><span>Rentals</span><span>Land</span><span>Home services</span>
            </div>
          </div>
        </div>
      </section>

      <div className="ultra-container flex flex-col gap-14 py-10 sm:py-14">
        <section>
          <SectionHeader eyebrow="Explore ULTRA" title="Start with what you need" description="Browse the main property categories and services in one place." />
          <CategoryTiles />
        </section>
        <ExploreByLocation />
        <section className="rounded-3xl bg-brand-navy p-6 text-white sm:flex sm:items-center sm:gap-6 sm:p-8">
          <div className="mb-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#E6C47D] sm:mb-0"><ShieldCheck size={25} /></div>
          <div className="flex-1">
            <div className="font-display text-lg font-bold">Reviewed with care. Presented clearly.</div>
            <p className="mt-1.5 max-w-3xl text-sm leading-6 text-white/70">Realtor identity details are reviewed, and listings are reviewed against ULTRA’s listing standards before publication. This is not a title or ownership guarantee.</p>
          </div>
          <Link href="/buy" className="mt-5 inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#E6C47D] hover:text-white sm:mt-0">Explore homes <ArrowRight size={15} /></Link>
        </section>
        <HomeDevelopments />
        <LatestVerified />
        <PreviewNotice>ULTRA reviews identity information and listing submissions. Reviews do not independently establish property title, ownership or legal status.</PreviewNotice>
      </div>
    </main>
  );
}
