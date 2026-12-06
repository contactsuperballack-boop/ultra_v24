"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Heart, ArrowLeftRight, UserRound, ChevronDown } from "lucide-react";
import { session } from "@/lib/session";
import { HOME_SERVICES_ENABLED } from "@/lib/featureFlags";
import { trpc } from "@/lib/trpc";
import { useCompare } from "@/components/CompareProvider";

export const MAIN_NAV = [
  { href: "/buy", label: "Buy" },
  { href: "/to-let", label: "To Let" },
  { href: "/land", label: "Land" },
  { href: "/mortgage", label: "Mortgage" },
  { href: "/services", label: "Services" },
] as const;

export function SiteHeader() {
  const [signedIn, setSignedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const pathname = usePathname();
  const compare = useCompare();
  const { data: savedIds } = trpc.savedListings.ids.useQuery(undefined, {
    enabled: signedIn,
    retry: false,
  });
  const savedCount = savedIds?.length ?? 0;
  const { data: me } = trpc.auth.me.useQuery(undefined, { enabled: signedIn, retry: false });
  const displayName = me?.name && me.name.trim() !== "New User" ? me.name.trim() : "";
  const accountLabel = displayName ? displayName.split(" ")[0] : "My account";
  const signInHref = pathname && !pathname.startsWith("/auth")
    ? `/auth/login?next=${encodeURIComponent(pathname)}`
    : "/auth/login";

  useEffect(() => {
    setSignedIn(!!session.accessToken);
  }, [pathname]);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => setAccountOpen(false), [pathname]);

  const active = (href: string) => pathname === href || pathname?.startsWith(href + "/");
  const linkCls = (href: string) =>
    `rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-colors ${active(href) ? "bg-blue-50 text-brand-navy" : "text-slate-600 hover:bg-slate-50 hover:text-brand-navy"}`;

  const accountLinks = signedIn ? [
    { href: "/account", label: "My account" },
    { href: "/messages", label: "Messages" },
    ...(HOME_SERVICES_ENABLED ? [{ href: "/bookings", label: "Bookings" }] : []),
    { href: "/notifications", label: "Notifications" },
    { href: "/support", label: "Help & Support" },
    { href: "/saved-searches", label: "Saved searches" },
    { href: "/my-inspections", label: "My inspections" },
  ] : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-[0_1px_8px_rgba(11,42,90,0.035)] backdrop-blur-xl">
      <div className="ultra-container flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="group inline-flex shrink-0 items-center" aria-label="ULTRA home">
          <Image src="/ultra-logo.png" alt="ULTRA" width={150} height={40} priority className="h-9 w-auto object-contain" />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {MAIN_NAV.map((item) => <Link key={item.href} href={item.href} className={linkCls(item.href)}>{item.label}</Link>)}
        </nav>

        <div className="hidden lg:flex items-center gap-1.5">
          <Link href="/saved-properties" className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-brand-navy" aria-label={`Saved properties, ${savedCount} saved`}>
            <Heart size={15} /> Saved <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-600">{savedCount}</span>
          </Link>
          {compare.ids.length > 0 && <Link href="/compare" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-2 text-[13px] font-semibold text-brand-navy" aria-label={`Compare ${compare.ids.length} properties`}><ArrowLeftRight size={15} /> Compare <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] tabular-nums">{compare.ids.length}</span></Link>}
          {signedIn ? (
            <div className="relative">
              <button type="button" onClick={() => setAccountOpen((value) => !value)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50" aria-expanded={accountOpen} aria-haspopup="menu">
                <UserRound size={15} /> <span className="max-w-[9rem] truncate">{accountLabel}</span> <ChevronDown size={13} />
              </button>
              {accountOpen && <div role="menu" className="absolute right-0 top-12 z-50 min-w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">{displayName && <div className="border-b border-slate-100 px-3 pb-2 pt-1.5 text-xs text-slate-500">Signed in as <span className="font-semibold text-slate-800">{displayName}</span></div>}{accountLinks.map((item) => <Link role="menuitem" key={item.href} href={item.href} className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-brand-navy">{item.label}</Link>)}</div>}
            </div>
          ) : <Link href={signInHref} className="rounded-lg px-3 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-brand-navy">Sign in</Link>}
          <Link href="/dashboard/verification" className="ml-1 inline-flex min-h-10 items-center rounded-xl bg-brand-navy px-4 py-2.5 text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-[#123A78]">List with us</Link>
        </div>

        <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-brand-navy hover:bg-slate-50 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open} aria-controls="ultra-mobile-menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && <div id="ultra-mobile-menu" className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
        <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1">
          {MAIN_NAV.map((item) => <Link key={item.href} href={item.href} className={linkCls(item.href)}>{item.label}</Link>)}
        </nav>
        <div className="my-3 h-px bg-slate-100" />
        <div className="grid grid-cols-2 gap-1">
          <Link href="/saved-properties" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Heart size={16} /> Saved ({savedCount})</Link>
          {compare.ids.length > 0 && <Link href="/compare" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-navy hover:bg-blue-50"><ArrowLeftRight size={16} /> Compare ({compare.ids.length})</Link>}
        </div>
        {signedIn && displayName && <div className="mt-2 px-3 text-xs text-slate-500">Signed in as <span className="font-semibold text-slate-800">{displayName}</span></div>}
        {signedIn ? <div className="mt-2 grid grid-cols-2 gap-1">{accountLinks.map((item) => <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">{item.label}</Link>)}</div> : <Link href={signInHref} className="mt-2 block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign in</Link>}
        <div className="mt-3 grid grid-cols-1 gap-2">
          <Link href="/dashboard/verification" className="ultra-btn ultra-btn-primary w-full">List with us</Link>
          {HOME_SERVICES_ENABLED && <Link href="/partner/verification" className="ultra-btn ultra-btn-outline w-full">Offer services</Link>}
        </div>
      </div>}
    </header>
  );
}
