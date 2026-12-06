import Link from "next/link";
import { Home, Key, Trees, Landmark, Wrench } from "lucide-react";
import { MORTGAGE_ENABLED } from "@/lib/featureFlags";

const TILES = [
  { href: "/buy", label: "Buy", sub: "Homes for sale", icon: Home },
  { href: "/to-let", label: "To Let", sub: "Rentals", icon: Key },
  { href: "/land", label: "Land", sub: "Plots", icon: Trees },
  { href: "/mortgage", label: "Mortgage", sub: MORTGAGE_ENABLED ? "Estimate repayments" : "Coming soon", icon: Landmark },
  { href: "/services", label: "Services", sub: "Home services", icon: Wrench },
];

export function CategoryTiles() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      {TILES.map((t) => (
        <Link key={t.href} href={t.href} className="ultra-card ultra-card-hover flex flex-col items-start gap-3 p-4 hover:border-blue-200 sm:p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-navy">
            <t.icon size={20} />
          </span>
          <span>
            <span className="block text-sm font-bold text-slate-900">{t.label}</span>
            <span className="block text-xs text-slate-500">{t.sub}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
