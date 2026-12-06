"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

const TARGETS = [
  { value: "/search", label: "All" },
  { value: "/buy", label: "Buy" },
  { value: "/to-let", label: "To Let" },
  { value: "/land", label: "Land" },
];

export function HomeSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [target, setTarget] = useState("/search");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `${target}?query=${encodeURIComponent(q.trim())}` : target);
      }}
      className="flex max-w-3xl flex-col gap-2 rounded-2xl border border-white/20 bg-white p-2 shadow-[0_18px_55px_rgba(0,0,0,0.2)] sm:flex-row"
    >
      <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Search in" className="min-h-12 rounded-xl border-0 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-200 sm:w-32">
        {TARGETS.map((t) => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>
      <div className="flex-1 relative">
        <Search size={16} className="absolute left-3 top-3.5 text-stone-500" />
        <input aria-label="Search by location, estate, or keyword" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by location, estate, or keyword" className="min-h-12 w-full rounded-xl border-0 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-100" />
      </div>
      <button type="submit" className="ultra-btn ultra-btn-primary min-h-12 rounded-xl px-7">Search</button>
    </form>
  );
}
