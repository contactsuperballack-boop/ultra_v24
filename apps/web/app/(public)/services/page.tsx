"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { Sparkles, Wrench, House, ShieldCheck } from "lucide-react";
import { ServiceDepartmentCard } from "@/components/ui/ServiceDepartmentCard";
import { ProviderCard } from "@/components/ui/ProviderCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";



const DEPARTMENTS = [
  { value: "SMART_HOME_INSTALLATIONS", label: "Smart Home Installations", description: "Solar installations, CCTV installations and security systems.", examples: "Solar · CCTV · Security systems", icon: House },
  { value: "LUXURY", label: "Luxury", description: "Painting and furniture services for refined spaces.", examples: "Painting · Furniture", icon: Sparkles },
  { value: "ELECTRICAL_PLUMBING", label: "Electrical & Plumbing", description: "Essential electrical and plumbing work for homes and properties.", examples: "Electrical · Plumbing", icon: Wrench },
  { value: "CLEANING_MOVE_IN", label: "Cleaning & Move-In", description: "Cleaning and move-in support for homes and properties.", examples: "Cleaning · Move-In", icon: House },
  { value: "FUMIGATION_PEST_CONTROL", label: "Fumigation & Pest Control", description: "Fumigation and pest-control services.", examples: "Fumigation · Pest control", icon: ShieldCheck },
] as const;

export default function ServicesSearchPage() {
  const [department, setDepartment] = useState<(typeof DEPARTMENTS)[number]["value"] | undefined>(undefined);
  const { data, isLoading, error } = trpc.providers.search.useQuery({ department, limit: 20 });

  return (
    <main className="ultra-container py-10 sm:py-14">
      <section className="mb-10 rounded-3xl bg-brand-navy p-7 text-white sm:p-10">
        <div className="text-xs tracking-[0.2em] text-blue-100 font-mono mb-3">ULTRA HOME SERVICES · ABUJA</div>
        <h1 className="text-3xl sm:text-4xl font-semibold max-w-2xl leading-tight">Find service specialists for the systems, finishes and services your property needs.</h1>
        <p className="text-sm sm:text-base text-white/70 mt-4 max-w-2xl leading-relaxed">Discover service providers, review their offerings and send a request directly through ULTRA. Provider verification is limited to the checks shown on each profile.</p>
        <Link href="/partner/verification" className="inline-flex mt-6 rounded-xl bg-white text-brand-navy px-5 py-3 text-sm font-semibold hover:bg-blue-50">Become a service partner</Link>
      </section>

      <SectionHeader eyebrow="Explore services" title="What does your property need?" description="Choose a department to find relevant service providers." action={<button onClick={() => setDepartment(undefined)} className="text-xs font-semibold text-brand-navy underline underline-offset-4">View all</button>} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {DEPARTMENTS.map((d) => <ServiceDepartmentCard key={d.value} title={d.label} description={d.description} examples={d.examples} icon={d.icon} active={department === d.value} onClick={() => setDepartment(department === d.value ? undefined : d.value)} />)}
      </div>

      <SectionHeader eyebrow="Provider directory" title={department ? DEPARTMENTS.find((d) => d.value === department)?.label ?? "Service providers" : "Available service providers"} action={<span className="text-xs text-slate-500">Abuja, Nigeria</span>} />
      {isLoading && <div className="text-stone-500 text-sm py-8">Loading providers…</div>}
      {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-4">Couldn't load providers: {error.message}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {data?.items.map((provider) => <ProviderCard key={provider.id} provider={provider} />)}
      </div>
      {data && data.items.length === 0 && <EmptyState title="No providers listed yet" description="There are no providers in this department at the moment. Check back as the Abuja pilot cohort is onboarded." />}

      <section className="mt-14 border-t border-stone-200 pt-8 grid sm:grid-cols-3 gap-6">
        {[{n:"01",t:"Choose a service",d:"Browse a department and compare provider offerings."},{n:"02",t:"Send a request",d:"Describe the work and share your preferred timing."},{n:"03",t:"Coordinate in ULTRA",d:"Track the request and communicate through your account."}].map((x) => <div key={x.n}><div className="text-xs font-mono text-brand-navy mb-2">{x.n}</div><h3 className="font-semibold text-stone-900">{x.t}</h3><p className="text-sm text-stone-600 mt-1">{x.d}</p></div>)}
      </section>
    </main>
  );
}
