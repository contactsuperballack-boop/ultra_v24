import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";
import { TrustBadge } from "@/components/ui/TrustBadge";

const SPECIALTY_LABELS: Record<string, string> = {
  PAINTING: "Painting", PLUMBING: "Plumbing", FUMIGATION: "Fumigation", ELECTRICAL: "Electrical",
  SOLAR: "Solar installations", CCTV: "CCTV installations", SECURITY_SYSTEMS: "Security systems",
  FURNITURE: "Furniture", CLEANING: "Cleaning", MOVE_IN: "Move-In", PEST_CONTROL: "Pest control",
};

type ProviderCardData = {
  id: string;
  businessName: string;
  subscriptionTier: string;
  subscriptionExpiresAt: Date | string | null;
  offerings: { category: string }[];
  serviceArea: string;
  identityVerified?: boolean;
};

export function ProviderCard({ provider }: { provider: ProviderCardData }) {
  const isPremium = provider.subscriptionTier === "PREMIUM" && provider.subscriptionExpiresAt && new Date(provider.subscriptionExpiresAt) > new Date();
  const initials = provider.businessName.split(" ").map((word) => word[0]).slice(0, 2).join("");
  const specialties = [...new Set(provider.offerings.map((offering) => SPECIALTY_LABELS[offering.category] ?? offering.category))];
  return (
    <Link href={`/services/${provider.id}`} className="ultra-card ultra-card-hover block p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 font-display text-sm font-extrabold text-brand-navy">{initials}</div>
        <div className="flex items-center gap-2">{provider.identityVerified && <TrustBadge />}{isPremium && <span className="ultra-badge border-amber-200 bg-amber-50 text-amber-800"><Sparkles size={10}/> PREMIUM</span>}</div>
      </div>
      <h3 className="flex items-center gap-1 text-sm font-bold text-slate-900">{provider.businessName}</h3>
      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{specialties.join(" · ") || "Home services"}</p>
      <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500"><MapPin size={13} className="text-brand-navy" />{provider.serviceArea}</div>
    </Link>
  );
}
