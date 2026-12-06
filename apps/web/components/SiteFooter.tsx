import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from "@/lib/support";
import { HOME_SERVICES_ENABLED, MORTGAGE_ENABLED } from "@/lib/featureFlags";

const EXPLORE = [
  { href: "/buy", label: "Buy a property" },
  { href: "/to-let", label: "Find a rental" },
  { href: "/land", label: "Explore land" },
  ...(MORTGAGE_ENABLED ? [{ href: "/mortgage", label: "Mortgage calculator" }] : []),
  ...(HOME_SERVICES_ENABLED ? [{ href: "/services", label: "Home services" }] : []),
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-[#F8FAFD]">
      <div className="ultra-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center" aria-label="ULTRA home">
            <Image src="/ultra-logo.png" alt="ULTRA" width={140} height={37} className="h-8 w-auto object-contain" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">A property marketplace for Abuja, with clear review steps and accountable listings.</p>
          <p className="mt-3 text-xs font-medium text-slate-400">Verified Property Marketplace</p>
        </div>
        <nav aria-label="Explore properties" className="flex flex-col items-start gap-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-900">Explore</h2>
          {EXPLORE.map((item) => <Link key={item.href} href={item.href} className="text-sm text-slate-500 transition-colors hover:text-brand-navy">{item.label}</Link>)}
        </nav>
        <nav aria-label="For customers and partners" className="flex flex-col items-start gap-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-900">Get started</h2>
          <Link href="/saved-properties" className="text-sm text-slate-500 hover:text-brand-navy">Saved properties</Link>
          <Link href="/dashboard/verification" className="text-sm text-slate-500 hover:text-brand-navy">List with ULTRA</Link>
          {HOME_SERVICES_ENABLED && <Link href="/partner/verification" className="text-sm text-slate-500 hover:text-brand-navy">Become a service partner</Link>}
          <Link href="/support" className="text-sm text-slate-500 hover:text-brand-navy">Help & support</Link>
        </nav>
        <div className="flex flex-col items-start gap-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-900">Contact & legal</h2>
          {SUPPORT_EMAIL && <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm text-slate-500 hover:text-brand-navy">{SUPPORT_EMAIL}</a>}
          {SUPPORT_WHATSAPP && <a href={`https://wa.me/${SUPPORT_WHATSAPP}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-navy">WhatsApp support <ArrowUpRight size={13} /></a>}
          <Link href="/privacy" className="text-sm text-slate-500 hover:text-brand-navy">Privacy policy</Link>
          <Link href="/terms" className="text-sm text-slate-500 hover:text-brand-navy">Terms of service</Link>
        </div>
      </div>
      <div className="border-t border-slate-200/80">
        <div className="ultra-container flex flex-col gap-2 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} ULTRA. All rights reserved.</span>
          <span>Abuja, Nigeria</span>
        </div>
      </div>
    </footer>
  );
}
