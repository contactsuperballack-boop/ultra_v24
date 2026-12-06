import { Check } from "lucide-react";

/**
 * The single verification mark: a blue tick. It is shown next to a realtor's
 * or provider's name only when ULTRA has reviewed their identity documents and
 * phone number. It says nothing about a property's title, so the wording in
 * the label (and the tooltip where it is shown) must stay "reviewed".
 */
export function VerifiedTick({ size = 16, className = "", label = "Identity reviewed by ULTRA" }: { size?: number; className?: string; label?: string }) {
  return (
    <span role="img" aria-label={label} title={label} style={{ width: size, height: size }} className={`inline-flex shrink-0 items-center justify-center rounded-full bg-blue-600 text-white ${className}`}>
      <Check size={Math.max(8, Math.round(size * 0.62))} strokeWidth={3.5} aria-hidden="true" />
    </span>
  );
}
