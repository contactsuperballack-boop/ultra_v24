import { PortalHeader } from "@/components/PortalHeader";
import { RouteGuard } from "@/components/RouteGuard";
import { HOME_SERVICES_ENABLED } from "@/lib/featureFlags";

const PARTNER_LINKS = [
  { href: "/partner/dashboard", label: "Overview" },
  { href: "/partner/verification", label: "Verification" },
  { href: "/partner/profile", label: "Profile" },
  { href: "/partner/offerings", label: "Offerings" },
  { href: "/partner/requests", label: "Requests" },
  { href: "/partner/billing", label: "Billing" },
  { href: "/partner/subscription", label: "Ultra Pro" },
];

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  // Provider onboarding remains gated until the approved Home Services
  // pilot environment explicitly enables HOME_SERVICES_ENABLED.
  if (!HOME_SERVICES_ENABLED) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="text-lg font-semibold text-stone-900 mb-2">Provider onboarding — coming soon</h1>
          <p className="text-sm text-stone-500">
            ULTRA's home services program is in a supervised pilot with a small hand-picked cohort of providers
            and isn't open for public sign-up yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <PortalHeader title="ULTRA PARTNER" tone="teal" links={PARTNER_LINKS} />
      <RouteGuard>{children}</RouteGuard>
    </div>
  );
}
