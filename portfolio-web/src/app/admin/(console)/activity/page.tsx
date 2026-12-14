"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";

interface AuditRow {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

interface ActivityResponse {
  items: AuditRow[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export default function AdminActivityPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ActivityResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<ActivityResponse>(
        `/api/admin/activity?page=${page}&limit=25`
      );
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
            Change History
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
            Activity Log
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

      {loading && !data ? (
        <div className="h-64 animate-pulse rounded-[10px] bg-[#0c0e13]" />
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0c0e13]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#090b10] font-mono text-[10px] tracking-[0.12em] text-[#8d96a6] uppercase">
                <tr>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Summary</th>
                  <th className="px-4 py-3">Team Member</th>
                  <th className="px-4 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data?.items.map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <span className="rounded border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] text-[#4ec5e6] uppercase">
                        {row.action.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#dce1ea]">{row.summary}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#9ba3b0]">
                      {row.actorEmail}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[10.5px] text-[#767f90] tabular-nums">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#090b10] px-4 py-3 text-xs text-[#8d96a6]">
              <span className="tabular-nums">
                Page {data.pagination.page} of {data.pagination.totalPages} (
                {data.pagination.total} events)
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
    </div>
  );
}
