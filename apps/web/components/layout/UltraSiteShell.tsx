import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CompareProvider } from "@/components/CompareProvider";

export function UltraSiteShell({ children }: { children: React.ReactNode }) {
  return (
    <CompareProvider>
      <div className="flex min-h-screen flex-col bg-[var(--background)]">
        <SiteHeader />
        <div className="min-h-0 flex-1">{children}</div>
        <SiteFooter />
      </div>
    </CompareProvider>
  );
}
