"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { useAdminToast } from "@/components/admin/AdminShell";

interface BriefItem {
  id: string;
  referenceId: string;
  name: string;
  email: string;
  systemType: string;
  timeline: string;
  overview: string;
  status: "NEW" | "IN_REVIEW" | "QUOTED" | "WON" | "ARCHIVED";
  internalNotes: string;
  createdAt: string;
}

interface BriefsResponse {
  items: BriefItem[];
  newCount: number;
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

const STATUSES = ["all", "NEW", "IN_REVIEW", "QUOTED", "WON", "ARCHIVED"] as const;

function BriefsInner() {
  const sp = useSearchParams();
  const { pushToast } = useAdminToast();

  const [status, setStatus] = useState<string>(sp.get("status") || "all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<BriefsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<BriefItem | null>(null);
  const [editStatus, setEditStatus] = useState<BriefItem["status"]>("NEW");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BriefItem | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "15" });
      if (status !== "all") qs.set("status", status);
      if (debouncedSearch) qs.set("search", debouncedSearch);
      const res = await adminFetch<BriefsResponse>(
        `/api/admin/briefs?${qs.toString()}`
      );
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load client briefs.");
    } finally {
      setLoading(false);
    }
  }, [page, status, debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  const openInspector = (b: BriefItem) => {
    setSelected(b);
    setEditStatus(b.status);
    setEditNotes(b.internalNotes || "");
  };

  const saveInspector = async () => {
    if (!selected || saving) return;
    setSaving(true);
    try {
      await adminFetch(`/api/admin/briefs/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: editStatus, internalNotes: editNotes }),
      });
      pushToast(`Updated ${selected.referenceId}`);
      setSelected(null);
      load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/briefs/${deleteTarget.id}`, {
        method: "DELETE",
      });
      pushToast(`Deleted ${deleteTarget.referenceId}`);
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) setSelected(null);
      load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
            Inbound Pipeline
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
            Client Briefs{" "}
            {data && (
              <span className="font-mono text-base font-normal text-[#767f90] tabular-nums">
                ({data.pagination.total})
              </span>
            )}
          </h1>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/15 px-3 py-2 font-mono text-[10.5px] text-[#c5ccd8] uppercase hover:text-[#f5f3ee]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatus(st);
                setPage(1);
              }}
              className={`rounded-[5px] border px-3 py-1.5 font-mono text-[10.5px] uppercase transition-colors ${
                status === st
                  ? "border-[#1b8baa] bg-[#0e3b4d] text-[#f5f3ee]"
                  : "border-white/[0.1] bg-[#0c0e13] text-[#9ba3b0] hover:text-[#f5f3ee]"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-[290px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6c7484]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, email, or notes..."
            className="w-full rounded-[6px] border border-white/[0.11] bg-[#0c0e13] py-2 pl-9 pr-3 text-xs text-[#f5f3ee] placeholder-[#6c7484] focus:border-[#1b8baa] focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      {error ? (
        <div className="rounded-[10px] border border-[#d95c5c]/40 bg-[#170c0e] p-8 text-center text-xs text-[#f3a3a3]">
          {error}
        </div>
      ) : loading && !data ? (
        <div className="h-56 animate-pulse rounded-[10px] bg-[#0c0e13]" />
      ) : data && data.items.length === 0 ? (
        <div className="rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-12 text-center">
          <p className="font-display text-lg text-[#f5f3ee]">
            No client briefs yet
          </p>
          <p className="mt-1 text-xs text-[#8d96a6]">
            Submissions from the Scope Builder on your live portfolio will
            appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0c0e13]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#090b10] font-mono text-[10px] tracking-[0.12em] text-[#8d96a6] uppercase">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">System &amp; Window</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data?.items.map((b) => (
                  <tr
                    key={b.id}
                    className="cursor-pointer transition-colors hover:bg-white/[0.025]"
                    onClick={() => openInspector(b)}
                  >
                    <td className="px-4 py-3 font-mono text-[11px] text-[#c7934b]">
                      {b.referenceId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#f5f3ee]">
                        {b.name || "Prospect"}
                      </div>
                      <div className="text-[11px] text-[#767f90]">{b.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[#dce1ea]">{b.systemType}</div>
                      <div className="font-mono text-[10px] text-[#767f90]">
                        {b.timeline}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] uppercase ${
                          b.status === "NEW"
                            ? "border-[#c7934b]/55 bg-[#c7934b]/15 text-[#e4b672]"
                            : b.status === "WON"
                              ? "border-[#2ab684]/50 bg-[#2ab684]/12 text-[#5ce0af]"
                              : "border-white/15 bg-white/[0.04] text-[#c5ccd8]"
                        }`}
                      >
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[10.5px] text-[#767f90] tabular-nums">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </td>
                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        aria-label={`Delete ${b.referenceId}`}
                        className="rounded p-1.5 text-[#8d96a6] hover:bg-[#d95c5c]/15 hover:text-[#f3a3a3]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#090b10] px-4 py-3 text-xs text-[#8d96a6]">
              <span className="tabular-nums">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="inline-flex items-center gap-1 rounded border border-white/12 px-2.5 py-1 font-mono text-[11px] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded border border-white/12 px-2.5 py-1 font-mono text-[11px] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Slide-Over Brief Inspector */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setSelected(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <aside className="relative z-10 flex h-full w-full max-w-[520px] flex-col border-l border-white/10 bg-[#0a0c11] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <div className="font-mono text-[10px] text-[#c7934b]">
                  {selected.referenceId}
                </div>
                <h2 className="font-display text-lg font-semibold text-[#f5f3ee]">
                  {selected.name || selected.email}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded border border-white/12 p-1.5 text-[#9ba3b0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-white/[0.08] bg-[#0e1117] p-4 text-xs">
                <div>
                  <div className="font-mono text-[9.5px] text-[#767f90] uppercase">
                    System Type
                  </div>
                  <div className="mt-1 font-medium text-[#f5f3ee]">
                    {selected.systemType}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[9.5px] text-[#767f90] uppercase">
                    Target Window
                  </div>
                  <div className="mt-1 font-medium text-[#f5f3ee]">
                    {selected.timeline}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="font-mono text-[9.5px] text-[#767f90] uppercase">
                    Work Email
                  </div>
                  <div className="mt-1 text-[#4ec5e6]">{selected.email}</div>
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] text-[#8d96a6] uppercase">
                  Client Project Overview
                </div>
                <p className="mt-2 rounded-[6px] border border-white/[0.07] bg-[#0d1016] p-4 text-xs leading-[1.7] text-[#dce1ea]">
                  {selected.overview}
                </p>
              </div>

              <div>
                <label
                  htmlFor="brief-status-select"
                  className="mb-1.5 block font-mono text-[10px] text-[#8d96a6] uppercase"
                >
                  Pipeline Status
                </label>
                <select
                  id="brief-status-select"
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as BriefItem["status"])
                  }
                  className="w-full rounded-[6px] border border-white/12 bg-[#0e1117] px-3 py-2 text-xs text-[#f5f3ee]"
                >
                  <option value="NEW">New Inquiry</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="QUOTED">Proposal Sent</option>
                  <option value="WON">Project Won</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="brief-notes"
                  className="mb-1.5 block font-mono text-[10px] text-[#8d96a6] uppercase"
                >
                  Private Team Notes
                </label>
                <textarea
                  id="brief-notes"
                  rows={4}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Call notes, ballpark quote range, next follow-up..."
                  className="w-full rounded-[6px] border border-white/12 bg-[#0e1117] p-3 text-xs text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[#080a0e] px-6 py-4">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(
                  `Re: Your ${selected.systemType} Brief (${selected.referenceId}) — Emperor Smart Solutions`
                )}`}
                className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/15 px-3.5 py-2 font-mono text-[11px] text-[#f5f3ee] uppercase hover:border-[#1b8baa]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Reply Email</span>
              </a>
              <button
                type="button"
                disabled={saving}
                onClick={saveInspector}
                className="rounded-[5px] bg-[#0e3b4d] px-4 py-2 font-mono text-[11px] font-semibold text-[#f5f3ee] uppercase hover:bg-[#146b84]"
              >
                {saving ? "Saving..." : "Save Update"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[420px] rounded-[10px] border border-white/15 bg-[#0c0f15] p-6">
            <h3 className="font-display text-lg font-semibold text-[#f5f3ee]">
              Delete brief {deleteTarget.referenceId}?
            </h3>
            <p className="mt-2 text-xs text-[#9ba3b0]">
              This permanently deletes the inquiry record from{" "}
              <strong className="text-[#f5f3ee]">{deleteTarget.email}</strong>.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-[5px] border border-white/15 px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-[5px] bg-[#b53737] px-4 py-2 font-mono text-xs font-semibold text-white uppercase"
              >
                Delete Brief
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminBriefsPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded bg-[#0c0e13]" />}>
      <BriefsInner />
    </Suspense>
  );
}
