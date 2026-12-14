"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { useAdminToast } from "@/components/admin/AdminShell";
import {
  AdminCategoryOption,
  AdminProjectRecord,
  ProjectEditorDrawer,
} from "@/components/admin/ProjectEditorDrawer";

interface ProjectsResponse {
  items: AdminProjectRecord[];
  categories: AdminCategoryOption[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function ProjectsManagerInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { pushToast } = useAdminToast();

  const [searchInput, setSearchInput] = useState(sp.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(sp.get("search") || "");
  const [category, setCategory] = useState(sp.get("category") || "all");
  const [demoMode, setDemoMode] = useState(sp.get("demoMode") || "all");
  const [status, setStatus] = useState(sp.get("status") || "all");
  const [featuredOnly, setFeaturedOnly] = useState(sp.get("featured") === "true");
  const [sort, setSort] = useState(sp.get("sort") || "sortOrder");
  const [dir, setDir] = useState<"asc" | "desc">(
    sp.get("dir") === "desc" ? "desc" : "asc"
  );
  const [page, setPage] = useState(Number(sp.get("page") || "1") || 1);
  const [limit, setLimit] = useState(15);

  const [data, setData] = useState<ProjectsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(sp.get("create") === "1");
  const [editing, setEditing] = useState<AdminProjectRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectRecord | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  // Debounce search (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync URL query params cleanly
  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedSearch) next.set("search", debouncedSearch);
    if (category !== "all") next.set("category", category);
    if (demoMode !== "all") next.set("demoMode", demoMode);
    if (status !== "all") next.set("status", status);
    if (featuredOnly) next.set("featured", "true");
    if (sort !== "sortOrder") next.set("sort", sort);
    if (dir !== "asc") next.set("dir", dir);
    if (page > 1) next.set("page", String(page));
    const qs = next.toString();
    router.replace(qs ? `/admin/projects?${qs}` : "/admin/projects", {
      scroll: false,
    });
  }, [debouncedSearch, category, demoMode, status, featuredOnly, sort, dir, page, router]);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sort,
        dir,
      });
      if (debouncedSearch) qs.set("search", debouncedSearch);
      if (category !== "all") qs.set("category", category);
      if (demoMode !== "all") qs.set("demoMode", demoMode);
      if (status !== "all") qs.set("status", status);
      if (featuredOnly) qs.set("featured", "true");

      const res = await adminFetch<ProjectsResponse>(
        `/api/admin/projects?${qs.toString()}`,
        { signal: ctrl.signal }
      );
      setData(res);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Could not load projects.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, sort, dir, debouncedSearch, category, demoMode, status, featuredOnly]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSort = (field: "sortOrder" | "name" | "updatedAt") => {
    if (sort === field) {
      setDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSort(field);
      setDir("asc");
    }
    setPage(1);
  };

  const handleQuickPatch = async (
    project: AdminProjectRecord,
    patch: { isPublished?: boolean; featured?: boolean }
  ) => {
    try {
      await adminFetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      pushToast(`Updated "${project.name}"`);
      load();
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to update project",
        "error"
      );
    }
  };

  const handleReorder = async (projectId: string, direction: "up" | "down") => {
    try {
      await adminFetch("/api/admin/projects/reorder", {
        method: "POST",
        body: JSON.stringify({ projectId, direction }),
      });
      load();
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Unable to reorder project",
        "error"
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      pushToast(`Removed "${deleteTarget.name}"`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not remove project",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters =
    Boolean(debouncedSearch) ||
    category !== "all" ||
    demoMode !== "all" ||
    status !== "all" ||
    featuredOnly;

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setCategory("all");
    setDemoMode("all");
    setStatus("all");
    setFeaturedOnly(false);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
            Portfolio Catalog
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
            Projects{" "}
            {data && (
              <span className="font-mono text-base font-normal text-[#767f90] tabular-nums">
                ({data.pagination.total})
              </span>
            )}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setDrawerOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-[5px] bg-[#0e3b4d] px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#f5f3ee] uppercase transition-colors hover:bg-[#146b84]"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6c7484]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search projects by name, sector, or tagline..."
            aria-label="Search projects"
            className="w-full rounded-[6px] border border-white/[0.11] bg-[#0c0e13] py-2 pl-9 pr-3 text-xs text-[#f5f3ee] placeholder-[#6c7484] focus:border-[#1b8baa] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-[6px] border border-white/[0.11] bg-[#0c0e13] px-3 py-2 text-xs text-[#dce1ea] focus:border-[#1b8baa] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {(data?.categories ?? []).map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by demo mode"
          value={demoMode}
          onChange={(e) => {
            setDemoMode(e.target.value);
            setPage(1);
          }}
          className="rounded-[6px] border border-white/[0.11] bg-[#0c0e13] px-3 py-2 text-xs text-[#dce1ea] focus:border-[#1b8baa] focus:outline-none"
        >
          <option value="all">All Demo Modes</option>
          <option value="live-iframe">Live Interactive</option>
          <option value="interactive-sandbox">Interactive Sandbox</option>
          <option value="guided-viewport">Guided Preview</option>
          <option value="mobile-showcase">Mobile App</option>
        </select>

        <select
          aria-label="Filter by publish status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-[6px] border border-white/[0.11] bg-[#0c0e13] px-3 py-2 text-xs text-[#dce1ea] focus:border-[#1b8baa] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setFeaturedOnly((v) => !v);
            setPage(1);
          }}
          className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3 py-2 text-xs transition-colors ${
            featuredOnly
              ? "border-[#c7934b]/60 bg-[#c7934b]/15 text-[#e4b672]"
              : "border-white/[0.11] bg-[#0c0e13] text-[#9ba3b0] hover:text-[#f5f3ee]"
          }`}
        >
          <Star className="h-3.5 w-3.5" />
          <span>Featured</span>
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-mono text-[10.5px] text-[#4ec5e6] uppercase hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table States */}
      {error ? (
        <div className="rounded-[10px] border border-[#d95c5c]/40 bg-[#170c0e] p-8 text-center">
          <p className="text-sm text-[#f5f3ee]">Couldn&apos;t load projects</p>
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
      ) : loading && !data ? (
        <div className="space-y-2 rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-12 animate-pulse rounded-[5px] bg-white/[0.04]"
            />
          ))}
        </div>
      ) : data && data.items.length === 0 ? (
        <div className="rounded-[10px] border border-white/[0.08] bg-[#0c0e13] p-12 text-center">
          <p className="font-display text-lg text-[#f5f3ee]">
            {hasFilters ? "No projects match these filters" : "No projects yet"}
          </p>
          <p className="mt-1 text-xs text-[#8d96a6]">
            {hasFilters
              ? "Try broadening your search or clearing active filters."
              : "Add your first shipped project to showcase it live."}
          </p>
          <div className="mt-5">
            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-[5px] border border-white/15 px-4 py-2 font-mono text-xs text-[#f5f3ee] uppercase"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setDrawerOpen(true);
                }}
                className="rounded-[5px] bg-[#0e3b4d] px-4 py-2 font-mono text-xs font-semibold text-[#f5f3ee] uppercase"
              >
                + Add First Project
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-white/[0.08] bg-[#0c0e13]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#090b10] font-mono text-[10px] tracking-[0.12em] text-[#8d96a6] uppercase">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("sortOrder")}
                      className="inline-flex items-center gap-1 hover:text-[#f5f3ee]"
                    >
                      <span>Order</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("name")}
                      className="inline-flex items-center gap-1 hover:text-[#f5f3ee]"
                    >
                      <span>Project</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Demo Mode</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {data?.items.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-white/[0.025]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span className="w-8 font-mono text-[11px] text-[#767f90] tabular-nums">
                          {item.sortOrder}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleReorder(item.id, "up")}
                          title="Move up"
                          aria-label={`Move ${item.name} up`}
                          className="rounded p-1 text-[#767f90] hover:bg-white/10 hover:text-[#f5f3ee]"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReorder(item.id, "down")}
                          title="Move down"
                          aria-label={`Move ${item.name} down`}
                          className="rounded p-1 text-[#767f90] hover:bg-white/10 hover:text-[#f5f3ee]"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(item);
                          setDrawerOpen(true);
                        }}
                        className="flex items-center gap-3 text-left"
                      >
                        {item.screenshot || item.appIcon ? (
                          <img
                            src={item.screenshot || item.appIcon || ""}
                            alt={item.name}
                            className="h-9 w-12 shrink-0 rounded-[4px] border border-white/10 object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-9 w-12 shrink-0 items-center justify-center rounded-[4px] border border-white/10 bg-[#121620] font-mono text-[9px] text-[#767f90]">
                            NO IMG
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 font-medium text-[#f5f3ee] hover:text-[#4ec5e6]">
                            <span className="truncate">{item.name}</span>
                            {item.featured && (
                              <Star className="h-3 w-3 shrink-0 fill-[#c7934b] text-[#c7934b]" />
                            )}
                          </div>
                          <div className="truncate text-[11px] text-[#767f90]">
                            {item.sector}
                          </div>
                        </div>
                      </button>
                    </td>

                    <td className="px-4 py-3 font-mono text-[10.5px] text-[#c5ccd8]">
                      {item.category.shortLabel}
                    </td>

                    <td className="px-4 py-3 font-mono text-[10px] text-[#9ba3b0] uppercase">
                      {item.demoMode.replace("-", " ")}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickPatch(item, {
                              isPublished: !item.isPublished,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] uppercase transition-colors ${
                            item.isPublished
                              ? "border-[#2ab684]/45 bg-[#2ab684]/10 text-[#5ce0af]"
                              : "border-white/15 bg-white/[0.04] text-[#9ba3b0]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.isPublished ? "bg-[#2ab684]" : "bg-[#767f90]"
                            }`}
                          />
                          {item.isPublished ? "Live" : "Draft"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickPatch(item, { featured: !item.featured })
                          }
                          title={
                            item.featured
                              ? "Remove from Featured Bento"
                              : "Feature in Bento"
                          }
                          aria-label={`Toggle featured for ${item.name}`}
                          className={`rounded p-1 transition-colors ${
                            item.featured
                              ? "text-[#c7934b] hover:bg-white/10"
                              : "text-[#5e6675] hover:bg-white/10 hover:text-[#c7934b]"
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              item.featured ? "fill-current" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {(item.liveUrl || item.storeUrl) && (
                          <a
                            href={item.liveUrl || item.storeUrl || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open live URL"
                            className="rounded p-1.5 text-[#8d96a6] hover:bg-white/10 hover:text-[#f5f3ee]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(item);
                            setDrawerOpen(true);
                          }}
                          title="Edit project"
                          aria-label={`Edit ${item.name}`}
                          className="rounded p-1.5 text-[#8d96a6] hover:bg-white/10 hover:text-[#4ec5e6]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title="Delete project"
                          aria-label={`Delete ${item.name}`}
                          className="rounded p-1.5 text-[#8d96a6] hover:bg-[#d95c5c]/15 hover:text-[#f3a3a3]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {data && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#090b10] px-4 py-3 text-xs text-[#8d96a6]">
              <div className="tabular-nums">
                Showing{" "}
                <strong className="text-[#f5f3ee]">
                  {(data.pagination.page - 1) * data.pagination.limit + 1}–
                  {Math.min(
                    data.pagination.page * data.pagination.limit,
                    data.pagination.total
                  )}
                </strong>{" "}
                of{" "}
                <strong className="text-[#f5f3ee]">
                  {data.pagination.total}
                </strong>{" "}
                projects
              </div>

              <div className="flex items-center gap-3">
                <select
                  aria-label="Rows per page"
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded border border-white/12 bg-[#0c0e13] px-2 py-1 font-mono text-[11px] text-[#dce1ea]"
                >
                  <option value={10}>10 / page</option>
                  <option value={15}>15 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                </select>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={data.pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded border border-white/12 px-2.5 py-1 font-mono text-[11px] text-[#dce1ea] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="px-2 font-mono text-[11px] tabular-nums">
                    {data.pagination.page} / {data.pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={data.pagination.page >= data.pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 rounded border border-white/12 px-2.5 py-1 font-mono text-[11px] text-[#dce1ea] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Slide-Over Create/Edit Drawer */}
      <ProjectEditorDrawer
        open={drawerOpen}
        project={editing}
        categories={data?.categories ?? []}
        onClose={() => setDrawerOpen(false)}
        onSaved={load}
      />

      {/* Safe Destructive Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm project deletion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-[440px] rounded-[10px] border border-white/15 bg-[#0c0f15] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-semibold text-[#f5f3ee]">
              Remove &ldquo;{deleteTarget.name}&rdquo;?
            </h3>
            <p className="mt-2 text-xs leading-[1.6] text-[#9ba3b0]">
              This will immediately unpublish and archive{" "}
              <strong className="text-[#f5f3ee]">{deleteTarget.name}</strong>{" "}
              from the live portfolio and Live Demo Lab. Activity history is
              preserved in the audit log.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-[5px] border border-white/15 px-4 py-2 font-mono text-xs text-[#c5ccd8] uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-[5px] bg-[#b53737] px-4 py-2 font-mono text-xs font-semibold text-white uppercase hover:bg-[#cf4545] disabled:opacity-60"
              >
                {deleting ? "Removing..." : "Remove Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-[8px] bg-[#0c0e13]" />
      }
    >
      <ProjectsManagerInner />
    </Suspense>
  );
}
