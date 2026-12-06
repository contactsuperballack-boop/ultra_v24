"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { uploadFile } from "@/lib/upload";
import { Check, Upload, Loader2 } from "lucide-react";
import { HOME_SERVICE_DEPARTMENTS, HOME_SERVICE_SPECIALTIES, specialtySelectionError } from "@ultra/db/src/services";

type ServiceValue = (typeof HOME_SERVICE_SPECIALTIES)[number]["value"];

export default function PartnerVerificationPage() {
  const { data: profile, isLoading, refetch } = trpc.providers.myProfile.useQuery();
  const presignDoc = trpc.uploads.presignVerificationDoc.useMutation();
  const apply = trpc.providers.applyForVerification.useMutation({ onSuccess: () => refetch() });

  const [businessName, setBusinessName] = useState("");
  const [department, setDepartment] = useState<string>("");
  const [categories, setCategories] = useState<string[]>([]);
  const [cacRegistrationNo, setCacRegistrationNo] = useState("");
  const [idDoc, setIdDoc] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const departmentServices = HOME_SERVICE_SPECIALTIES.filter((item) => item.department === department);

  function chooseDepartment(value: string) {
    setDepartment(value);
    setCategories([]); // a service from another group can never carry over
  }

  async function handleSubmit() {
    if (!idDoc) {
      setError("An identity document is required.");
      return;
    }
    const selectionError = specialtySelectionError(categories);
    if (!department || selectionError) {
      setError(selectionError ?? "Choose your service group first.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      // Remediation (Phase 1 trust boundary repair, item 3) — store the
      // R2 object key, not a public URL. No fetchable URL exists for a
      // verification doc anymore; reading it back requires an admin
      // calling providers.adminGetVerificationDocUrl.
      const { key: idDocumentUrl } = await uploadFile(idDoc, (input) => presignDoc.mutateAsync(input), { optimise: false, purpose: "verification-doc" });
      await apply.mutateAsync({
        businessName,
        categories: categories as ServiceValue[],
        cacRegistrationNo: cacRegistrationNo || undefined,
        idDocumentUrl,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  }

  if (isLoading) return <main className="max-w-lg mx-auto px-6 py-10 text-sm text-stone-500">Loading…</main>;

  if (profile?.verificationStatus === "VERIFIED") {
    return (
      <main className="max-w-lg mx-auto px-6 py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-5">
          <Check size={24} className="text-teal-800" />
        </div>
        <h1 className="text-xl font-semibold text-stone-900 mb-2">Your application is approved</h1>
        <p className="text-sm text-stone-600 mb-6">
          Next, set up your public profile and add your offerings so customers can find and book you.
        </p>
        <div className="flex gap-3 justify-center">
          <a href="/partner/profile" className="text-sm font-semibold text-teal-800 underline">
            Create profile
          </a>
          <a href="/partner/offerings" className="text-sm font-semibold text-teal-800 underline">
            Add offerings
          </a>
        </div>
      </main>
    );
  }

  if (profile?.verificationStatus === "PENDING_REVIEW") {
    return (
      <main className="max-w-lg mx-auto px-6 py-20 text-center">
        <h1 className="text-xl font-semibold text-stone-900 mb-2">Application under review</h1>
        <p className="text-sm text-stone-600">
          Submitted as <strong>{profile.businessName}</strong>. Our team hand-reviews the first cohort of applications directly — most decisions land within a few business days.
        </p>
      </main>
    );
  }

  return (
    <main className="max-w-lg mx-auto px-6 py-10">
      <h1 className="text-2xl font-semibold text-stone-900 mb-1">Provider verification</h1>
      <p className="text-sm text-stone-500 mb-8">Verification is required before you can add offerings or receive job requests.</p>

      {profile?.verificationStatus === "REJECTED" && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900 mb-6">
          Your previous application wasn't approved. You can submit a new one below.
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">Business name</label>
          <input
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Chinedu Electricals"
            className="w-full border border-stone-300 rounded-xl px-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">1. Service group</label>
          <p className="text-xs text-stone-500 mb-3">Pick the one group you work in. A provider registers in a single group.</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {HOME_SERVICE_DEPARTMENTS.map((group) => (
              <label key={group.value} className={`flex cursor-pointer flex-col rounded-xl border px-3 py-2.5 text-sm ${department === group.value ? "border-teal-700 bg-teal-50 text-teal-900" : "border-stone-300 text-stone-700"}`}>
                <input type="radio" name="service-group" value={group.value} checked={department === group.value} onChange={() => chooseDepartment(group.value)} className="sr-only" />
                <span className="font-semibold">{group.label}</span>
                <span className="text-xs text-stone-500">{group.description}</span>
              </label>
            ))}
          </div>
        </div>

        {department && (
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">2. Your service</label>
            <p className="text-xs text-stone-500 mb-3">Choose the service you provide inside this group. After approval you add your offers (what you do and your prices) under Offerings. ULTRA reviews your details before approval.</p>
            <div className="grid grid-cols-2 gap-2">
              {departmentServices.map((service) => (
                <label key={service.value} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${categories.includes(service.value) ? "border-teal-700 bg-teal-50 text-teal-900" : "border-stone-300 text-stone-700"}`}>
                  <input type="radio" name="service" value={service.value} checked={categories.includes(service.value)} onChange={() => setCategories([service.value])} className="sr-only" />
                  {service.label}
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">CAC registration number (optional)</label>
          <input
            value={cacRegistrationNo}
            onChange={(e) => setCacRegistrationNo(e.target.value)}
            placeholder="RC-1234567"
            className="w-full border border-stone-300 rounded-xl px-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">Identity document</label>
          {idDoc ? (
            <div className="flex items-center gap-3 border border-stone-200 rounded-xl p-3">
              <span className="text-xs text-stone-700 flex-1 truncate">{idDoc.name}</span>
              <button onClick={() => setIdDoc(null)} className="text-xs text-stone-500">
                Remove
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-stone-300 rounded-xl p-4 flex items-center gap-3 cursor-pointer text-stone-500">
              <Upload size={16} />
              <span className="text-xs">A government-issued ID (JPEG, PNG, or PDF)</span>
              <input type="file" accept="image/jpeg,image/png,application/pdf" className="hidden" onChange={(e) => setIdDoc(e.target.files?.[0] ?? null)} />
            </label>
          )}
        </div>

        {error && <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

        <button
          onClick={handleSubmit}
          disabled={uploading || !businessName || !idDoc || !department || categories.length === 0}
          className="w-full bg-teal-800 text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {uploading && <Loader2 size={15} className="animate-spin" />}
          {uploading ? "Submitting…" : "Submit application"}
        </button>
      </div>
    </main>
  );
}
