"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Save, X } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { useAdminToast } from "@/components/admin/AdminShell";

interface CategoryRow {
  id: string;
  slug: string;
  indexLabel: string;
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
  sortOrder: number;
  isVisible: boolean;
  projectCount: number;
}

export default function AdminCategoriesPage() {
  const { pushToast } = useAdminToast();
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    slug: "",
    indexLabel: "06",
    label: "",
    shortLabel: "",
    headline: "",
    summary: "",
    sortOrder: 60,
    isVisible: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ items: CategoryRow[] }>(
        "/api/admin/categories"
      );
      setItems(res.items);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not load categories",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (cat: CategoryRow) => {
    setCreating(false);
    setEditing(cat);
    setForm({
      slug: cat.slug,
      indexLabel: cat.indexLabel,
      label: cat.label,
      shortLabel: cat.shortLabel,
      headline: cat.headline,
      summary: cat.summary,
      sortOrder: cat.sortOrder,
      isVisible: cat.isVisible,
    });
  };

  const startCreate = () => {
    setEditing(null);
    setCreating(true);
    setForm({
      slug: "",
      indexLabel: String(items.length + 1).padStart(2, "0"),
      label: "",
      shortLabel: "",
      headline: "",
      summary: "",
      sortOrder: (items.length + 1) * 10,
      isVisible: true,
    });
  };

  const saveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await adminFetch(`/api/admin/categories/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            indexLabel: form.indexLabel,
            label: form.label,
            shortLabel: form.shortLabel,
            headline: form.headline,
            summary: form.summary,
            sortOrder: Number(form.sortOrder),
            isVisible: form.isVisible,
          }),
        });
        pushToast(`Saved "${form.label}"`);
      } else {
        await adminFetch("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify({
            ...form,
            sortOrder: Number(form.sortOrder),
          }),
        });
        pushToast(`Created category "${form.label}"`);
      }
      setEditing(null);
      setCreating(false);
      load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Save failed", "error");
    }
  };

  const toggleVisibility = async (cat: CategoryRow) => {
    try {
      await adminFetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isVisible: !cat.isVisible }),
      });
      pushToast(
        cat.isVisible ? `Hidden "${cat.label}"` : `Published "${cat.label}"`
      );
      load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
            Portfolio Taxonomy
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
            Categories
          </h1>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-[5px] bg-[#0e3b4d] px-4 py-2.5 font-mono text-[11px] font-semibold text-[#f5f3ee] uppercase hover:bg-[#146b84]"
        >
          <Plus className="h-4 w-4" />
          <span>New Category</span>
        </button>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-[10px] bg-[#0c0e13]" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.14em] text-[#c7934b] uppercase">
                      {cat.indexLabel} · {cat.shortLabel} · Order {cat.sortOrder}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#f5f3ee]">
                      {cat.label}
                    </h3>
                  </div>
                  <span className="rounded-full border border-white/12 px-2.5 py-0.5 font-mono text-[10px] text-[#9ba3b0] tabular-nums">
                    {cat.projectCount} projects
                  </span>
                </div>
                <p className="mt-2 text-xs font-medium text-[#dce1ea]">
                  {cat.headline}
                </p>
                <p className="mt-1 text-xs leading-[1.6] text-[#8d96a6]">
                  {cat.summary}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                <button
                  type="button"
                  onClick={() => toggleVisibility(cat)}
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                    cat.isVisible
                      ? "border-[#2ab684]/45 bg-[#2ab684]/10 text-[#5ce0af]"
                      : "border-white/15 bg-white/[0.04] text-[#8d96a6]"
                  }`}
                >
                  {cat.isVisible ? "Visible Live" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#4ec5e6] uppercase hover:text-[#f5f3ee]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(editing || creating) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveForm}
            className="w-full max-w-[520px] space-y-4 rounded-[10px] border border-white/15 bg-[#0c0f15] p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#f5f3ee]">
                {editing ? `Edit ${editing.label}` : "New Category"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
                className="text-[#8d96a6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#c5ccd8]">
                  Index
                </label>
                <input
                  required
                  value={form.indexLabel}
                  onChange={(e) =>
                    setForm({ ...form, indexLabel: e.target.value })
                  }
                  className="w-full rounded border border-white/12 bg-[#090b0f] px-3 py-2 font-mono text-xs text-[#f5f3ee]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#c5ccd8]">
                  Short Tab
                </label>
                <input
                  required
                  value={form.shortLabel}
                  onChange={(e) =>
                    setForm({ ...form, shortLabel: e.target.value })
                  }
                  className="w-full rounded border border-white/12 bg-[#090b0f] px-3 py-2 font-mono text-xs text-[#f5f3ee]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#c5ccd8]">
                  Sort Order
                </label>
                <input
                  type="number"
                  required
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) })
                  }
                  className="w-full rounded border border-white/12 bg-[#090b0f] px-3 py-2 font-mono text-xs text-[#f5f3ee]"
                />
              </div>
            </div>

            {creating && (
              <div>
                <label className="mb-1 block text-xs text-[#c5ccd8]">
                  Slug (lowercase, hyphens only)
                </label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="custom-automation"
                  className="w-full rounded border border-white/12 bg-[#090b0f] px-3 py-2 font-mono text-xs text-[#f5f3ee]"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs text-[#c5ccd8]">
                Category Name
              </label>
              <input
                required
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                className="w-full rounded border border-white/12 bg-[#090b0f] px-3 py-2 text-sm text-[#f5f3ee]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#c5ccd8]">
                Section Headline
              </label>
              <input
                required
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="w-full rounded border border-white/12 bg-[#090b0f] px-3 py-2 text-sm text-[#f5f3ee]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#c5ccd8]">
                Summary
              </label>
              <textarea
                required
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded border border-white/12 bg-[#090b0f] px-3 py-2 text-xs text-[#f5f3ee]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
                className="rounded border border-white/15 px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded bg-[#0e3b4d] px-4 py-2 font-mono text-xs font-semibold text-[#f5f3ee] uppercase hover:bg-[#146b84]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Category</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
