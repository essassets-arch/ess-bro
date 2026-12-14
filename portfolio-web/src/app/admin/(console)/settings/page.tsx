"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { useAdminToast } from "@/components/admin/AdminShell";
import {
  DEFAULT_SITE_SETTINGS,
  PublicSiteSettings,
} from "@/lib/portfolio-loader";

export default function AdminSettingsPage() {
  const { pushToast } = useAdminToast();
  const [form, setForm] = useState<PublicSiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch<{ settings: PublicSiteSettings }>("/api/admin/settings")
      .then((res) => setForm(res.settings))
      .catch((err) =>
        pushToast(
          err instanceof Error ? err.message : "Could not load settings",
          "error"
        )
      )
      .finally(() => setLoading(false));
  }, [pushToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await adminFetch("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      pushToast("Live portfolio settings saved");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-72 animate-pulse rounded-[10px] bg-[#0c0e13]" />;
  }

  const field = (
    key: keyof PublicSiteSettings,
    label: string,
    multiline = false
  ) => (
    <div>
      <label
        htmlFor={`set-${key}`}
        className="mb-1.5 block text-xs font-medium text-[#c5ccd8]"
      >
        {label}
      </label>
      {multiline ? (
        <textarea
          id={`set-${key}`}
          rows={3}
          required
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
        />
      ) : (
        <input
          id={`set-${key}`}
          required
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
        />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-white/[0.08] pb-5">
        <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
          Live Content Control
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
          Site Settings
        </h1>
        <p className="mt-1 text-xs text-[#8d96a6]">
          Changes saved here update the live public homepage and contact blocks
          immediately.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="space-y-4 rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-6">
          <h2 className="font-display text-base font-semibold text-[#f5f3ee]">
            Hero &amp; Brand Copy
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {field("companyName", "Company Legal Name")}
            {field("tagline", "Brand Tagline")}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {field("heroKicker", "Hero Eyebrow Label")}
            {field("primaryCtaLabel", "Primary CTA Button Label")}
          </div>
          {field("heroHeadline", "Hero Headline (use line breaks for rhythm)", true)}
          {field("heroSubtitle", "Hero Subtitle", true)}
        </section>

        <section className="space-y-4 rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-6">
          <h2 className="font-display text-base font-semibold text-[#f5f3ee]">
            Global Contacts &amp; Commercial Details
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {field("salesEmail", "Sales Email")}
            {field("contactEmail", "General Contact Email")}
            {field("phone", "Phone Number")}
            {field("whatsappUrl", "WhatsApp Direct URL")}
            {field("gstin", "GSTIN")}
            {field("currenciesNote", "Accepted Currencies Note")}
          </div>
          {field("overlapNote", "US / UK Timezone Overlap Note")}
          {field("officeAddress", "Office Address & Hours", true)}
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-[6px] bg-[#0e3b4d] px-6 py-3 font-mono text-xs font-semibold text-[#f5f3ee] uppercase hover:bg-[#146b84] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Save Live Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
