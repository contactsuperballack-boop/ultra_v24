import { VerifiedTick } from "@/components/ui/VerifiedTick";

/** Kept for existing imports; the identity mark is now the plain blue tick (no "VR" monogram). */
export function TrustBadge({ className = "", label = "Identity reviewed by ULTRA" }: { className?: string; label?: string }) {
  return <VerifiedTick size={16} label={label} className={className} />;
}
