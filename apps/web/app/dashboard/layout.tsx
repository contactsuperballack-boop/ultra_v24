import { PortalHeader } from "@/components/PortalHeader";
import { RouteGuard } from "@/components/RouteGuard";
import { LowBalanceBanner } from "@/components/LowBalanceBanner";

const REALTOR_LINKS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/agency/dashboard", label: "Agency" },
  { href: "/dashboard/listings", label: "Listings" },
  { href: "/dashboard/listings/new", label: "New Listing" },
  { href: "/dashboard/developments", label: "Developments" },
  { href: "/dashboard/inquiries", label: "Inquiries" },
  { href: "/dashboard/verification", label: "Verification" },
  { href: "/dashboard/billing", label: "Billing" },
  { href: "/dashboard/subscription", label: "Ultra Pro" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-50">
      <PortalHeader title="ULTRA REALTOR" tone="emerald" links={REALTOR_LINKS} />
      <LowBalanceBanner />
      <RouteGuard>{children}</RouteGuard>
    </div>
  );
}
