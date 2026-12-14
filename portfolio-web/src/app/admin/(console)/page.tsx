"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FolderKanban,
  Globe,
  Inbox,
  Plus,
  RefreshCw,
  Star,
  Tags,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-client";

interface OverviewData {
  kpis: {
    publishedProjects: number;
    draftProjects: number;
    liveInteractiveDemos: number;
    featuredProjects: number;
    newBriefs: number;
    totalBriefs: number;
    visibleCategories: number;
    totalCategories: number;
  };
  categoryBreakdown: {
    id: string;
    slug: string;
    indexLabel: string;
    label: string;
    isVisible: boolean;
    publishedCount: number;
  }[];
  urgentQueue: {
    newBriefs: {
      id: string;
      referenceId: string;
      name: string;
      email: string;
      systemType: string;
      timeline: string;
      createdAt: string;
    }[];
    draftProjects: {
      id: string;
      name: string;
      sector: string;
      updatedAt: string;
    }[];
  };
  recentActivity: {
    id: string;
    actorEmail: string;
    action: string;
    summary: string;
    createdAt: string;
  }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<OverviewData>("/api/admin/overview");
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-64 animate-pulse rounded-[6px] bg-white/[0.06]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-[8px] border border-white/[0.07] bg-[#0c0e13]"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-64 animate-pulse rounded-[8px] bg-[#0c0e13] lg:col-span-7" />
          <div className="h-64 animate-pulse rounded-[8px] bg-[#0c0e13] lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-[10px] border border-[#d95c5c]/40 bg-[#170c0e] p-8 text-center">
        <p className="font-display text-lg text-[#f5f3ee]">
          Couldn&apos;t load dashboard overview
        </p>
        <p className="mt-1 text-xs text-[#f3a3a3]">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 inline-flex items-center gap-2 rounded-[5px] bg-[#f5f3ee] px-4 py-2 font-mono text-xs font-semibold text-[#060709] uppercase"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const maxCatCount = Math.max(
    1,
    ...data.categoryBreakdown.map((c) => c.publishedCount)
  );

  const kpiCards = [
    {
      label: "Published Projects",
      value: data.kpis.publishedProjects,
      sub: `${data.kpis.draftProjects} drafts saved`,
      href: "/admin/projects?status=published",
      icon: FolderKanban,
    },
    {
      label: "Live Interactive Demos",
      value: data.kpis.liveInteractiveDemos,
      sub: "Direct viewport sites",
      href: "/admin/projects?demoMode=live-iframe",
      icon: Globe,
    },
    {
      label: "Featured Showcases",
      value: data.kpis.featuredProjects,
      sub: "Bento hero cards",
      href: "/admin/projects?featured=true",
      icon: Star,
    },
    {
      label: "New Client Briefs",
      value: data.kpis.newBriefs,
      sub: `${data.kpis.totalBriefs} total inquiries`,
      href: "/admin/briefs?status=NEW",
      icon: Inbox,
      highlight: data.kpis.newBriefs > 0,
    },
    {
      label: "Active Categories",
      value: data.kpis.visibleCategories,
      sub: `of ${data.kpis.totalCategories} configured`,
      href: "/admin/categories",
      icon: Tags,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Command Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
            Command Center
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
            Portfolio Overview
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/15 px-3 py-2 font-mono text-[10.5px] text-[#c5ccd8] uppercase hover:border-white/30 hover:text-[#f5f3ee]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <Link
            href="/admin/projects?create=1"
            className="inline-flex items-center gap-2 rounded-[5px] bg-[#0e3b4d] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#f5f3ee] uppercase transition-colors hover:bg-[#146b84]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Project</span>
          </Link>
        </div>
      </div>

      {/* Tier 1: 5 Clickable KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`group flex flex-col justify-between rounded-[8px] border p-4 transition-all hover:border-[#1b8baa]/60 ${
                card.highlight
                  ? "border-[#c7934b]/45 bg-[#15120c]"
                  : "border-white/[0.08] bg-[#0c0e13]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#9ba3b0] uppercase">
                  {card.label}
                </span>
                <Icon
                  className={`h-4 w-4 ${
                    card.highlight ? "text-[#c7934b]" : "text-[#4ec5e6]"
                  }`}
                />
              </div>
              <div className="mt-3 font-display text-3xl font-semibold text-[#f5f3ee] tabular-nums">
                {card.value}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#767f90]">
                <span>{card.sub}</span>
                <ArrowRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Tier 2: Category Distribution (60%) + Urgent Action Queue (40%) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#f5f3ee]">
                Published Projects by Category
              </h2>
              <p className="text-xs text-[#8d96a6]">
                Click any category to filter its live portfolio projects.
              </p>
            </div>
            <Link
              href="/admin/categories"
              className="font-mono text-[10.5px] text-[#4ec5e6] uppercase hover:underline"
            >
              Manage →
            </Link>
          </div>

          <div className="mt-5 space-y-3.5">
            {data.categoryBreakdown.map((cat) => {
              const pct = Math.max(
                6,
                Math.round((cat.publishedCount / maxCatCount) * 100)
              );
              return (
                <Link
                  key={cat.id}
                  href={`/admin/projects?category=${cat.slug}`}
                  className="block rounded-[6px] p-2 transition-colors hover:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#dce1ea]">
                      <span className="mr-2 font-mono text-[10px] text-[#c7934b]">
                        {cat.indexLabel}
                      </span>
                      {cat.label}
                      {!cat.isVisible && (
                        <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-[#8d96a6] uppercase">
                          Hidden
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-xs text-[#f5f3ee] tabular-nums">
                      {cat.publishedCount}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#0e3b4d] to-[#1b8baa]"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#f5f3ee]">
                Needs Your Attention
              </h2>
              <p className="text-xs text-[#8d96a6]">
                Unreviewed inquiries and unpublished drafts.
              </p>
            </div>
            <Link
              href="/admin/briefs"
              className="font-mono text-[10.5px] text-[#4ec5e6] uppercase hover:underline"
            >
              All Briefs →
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {data.urgentQueue.newBriefs.length === 0 &&
            data.urgentQueue.draftProjects.length === 0 ? (
              <div className="rounded-[6px] border border-white/[0.06] bg-[#080a0e] p-5 text-center text-xs text-[#8d96a6]">
                Everything is reviewed and up to date.
              </div>
            ) : (
              <>
                {data.urgentQueue.newBriefs.map((b) => (
                  <Link
                    key={b.id}
                    href={`/admin/briefs?status=NEW`}
                    className="flex items-center justify-between gap-3 rounded-[6px] border border-[#c7934b]/30 bg-[#c7934b]/[0.06] px-3.5 py-3 transition-colors hover:border-[#c7934b]/60"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[#e4b672]">
                          {b.referenceId}
                        </span>
                        <span className="truncate text-xs font-semibold text-[#f5f3ee]">
                          {b.systemType} · {b.timeline}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#a1a8b5]">
                        {b.name ? `${b.name} (${b.email})` : b.email}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[#e4b672] uppercase">
                      Review →
                    </span>
                  </Link>
                ))}

                {data.urgentQueue.draftProjects.map((p) => (
                  <Link
                    key={p.id}
                    href={`/admin/projects?status=draft`}
                    className="flex items-center justify-between gap-3 rounded-[6px] border border-white/[0.07] bg-[#080a0e] px-3.5 py-2.5 transition-colors hover:border-white/20"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-[#f5f3ee]">
                        Draft: {p.name}
                      </div>
                      <div className="truncate text-[11px] text-[#767f90]">
                        {p.sector}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[#4ec5e6] uppercase">
                      Publish →
                    </span>
                  </Link>
                ))}
              </>
            )}
          </div>
        </section>
      </div>

      {/* Tier 3: Compact Recent Activity Feed */}
      <section className="rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#f5f3ee]">
            Recent Workspace Activity
          </h2>
          <Link
            href="/admin/activity"
            className="font-mono text-[10.5px] text-[#4ec5e6] uppercase hover:underline"
          >
            View All →
          </Link>
        </div>

        <div className="mt-4 divide-y divide-white/[0.06]">
          {data.recentActivity.length === 0 ? (
            <p className="py-4 text-xs text-[#767f90]">
              No changes recorded yet.
            </p>
          ) : (
            data.recentActivity.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="rounded-[3px] border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] text-[#4ec5e6] uppercase">
                    {log.action.replace(/_/g, " ")}
                  </span>
                  <span className="text-[#dce1ea]">{log.summary}</span>
                </div>
                <span className="font-mono text-[10px] text-[#767f90] tabular-nums">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
