"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, Home } from "lucide-react";
import { trpc } from "@/lib/trpc";

export interface PortalLink {
  href: string;
  label: string;
}

const TONES = {
  emerald: { bar: "bg-emerald-900", muted: "text-emerald-100", chip: "bg-emerald-800" },
  teal: { bar: "bg-teal-900", muted: "text-teal-100", chip: "bg-teal-800" },
} as const;

/**
 * Header for the ULTRA REALTOR and ULTRA PARTNER areas. The section links sit
 * in one dropdown (labelled with the page you are on) instead of a long row
 * that wraps on phones; notifications, the signed-in name and a way back to
 * the public site stay visible.
 */
export function PortalHeader({ title, links, tone }: { title: string; links: PortalLink[]; tone: keyof typeof TONES }) {
  const colors = TONES[tone];
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: me } = trpc.auth.me.useQuery(undefined, { retry: false });
  const name = me?.name && me.name.trim() !== "New User" ? me.name.trim() : "";

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  // The most specific match wins, so /dashboard/listings/new is "New Listing", not "Listings".
  const current = [...links].filter((link) => isActive(link.href)).sort((a, b) => b.href.length - a.href.length)[0];

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className={`border-b border-stone-200 ${colors.bar} px-4 py-2.5 text-white sm:px-5`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 text-sm font-semibold tracking-wide">{title}</span>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={open}
              className={`inline-flex items-center gap-1.5 rounded-lg ${colors.chip} px-3 py-1.5 text-sm font-medium hover:brightness-110`}
            >
              <span className="max-w-[10rem] truncate">{current?.label ?? "Menu"}</span>
              <ChevronDown size={14} className={open ? "rotate-180 transition-transform" : "transition-transform"} aria-hidden="true" />
            </button>
            {open && (
              <div role="menu" className="absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-stone-200 bg-white p-1.5 text-stone-700 shadow-xl">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    role="menuitem"
                    href={link.href}
                    aria-current={current?.href === link.href ? "page" : undefined}
                    className={`block rounded-lg px-3 py-2 text-sm hover:bg-stone-50 ${current?.href === link.href ? "bg-stone-100 font-semibold text-stone-900" : ""}`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 text-sm sm:gap-3">
          {name && <span className="hidden max-w-[10rem] truncate sm:inline" title={name}>{name}</span>}
          <Link href="/notifications" className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 ${colors.muted} hover:text-white`} aria-label="Notifications">
            <Bell size={16} aria-hidden="true" /> <span className="hidden sm:inline">Notifications</span>
          </Link>
          <Link href="/" className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 ${colors.muted} hover:text-white`} aria-label="Back to ULTRA">
            <Home size={16} aria-hidden="true" /> <span className="hidden sm:inline">ULTRA</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
