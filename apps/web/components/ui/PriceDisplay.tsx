export function formatNaira(value: bigint | number) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Price on request";
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`;
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function PriceDisplay({ amount, suffix, className = "" }: { amount: bigint | number; suffix?: string; className?: string }) {
  return <span className={className}>{formatNaira(amount)}{suffix && <span className="ml-1 text-xs font-normal text-slate-500">{suffix}</span>}</span>;
}
