import type { LucideIcon } from "lucide-react";

export function ServiceDepartmentCard({ title, description, examples, icon: Icon, active, onClick }: {
  title: string;
  description: string;
  examples: string;
  icon: LucideIcon;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={`group rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none ${active ? "border-brand-navy bg-blue-50 ring-1 ring-brand-navy" : "border-slate-200 bg-white hover:border-blue-200"}`}>
      <span className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${active ? "bg-brand-navy text-white" : "bg-blue-50 text-brand-navy group-hover:bg-blue-100"}`}><Icon size={20} /></span>
      <span className="block font-display text-sm font-bold text-slate-900">{title}</span>
      <span className="mt-2 block text-sm leading-6 text-slate-500">{description}</span>
      <span className="mt-3 block text-xs font-medium text-slate-400">{examples}</span>
    </button>
  );
}
