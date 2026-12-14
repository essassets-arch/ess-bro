"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Plus, Upload, X } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { useAdminToast } from "./AdminShell";

export interface AdminCategoryOption {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
}

export interface AdminProjectRecord {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  category: AdminCategoryOption;
  featured: boolean;
  inHouse: boolean;
  isPublished: boolean;
  sortOrder: number;
  sector: string;
  tagline: string;
  problemSolved: string;
  whatWeEngineered: string;
  deliverables: string[];
  liveUrl: string | null;
  storeUrl: string | null;
  demoMode: string;
  sandboxId: string | null;
  screenshot: string | null;
  secondaryScreenshot: string | null;
  appIcon: string | null;
  updatedAt: string;
}

interface ProjectEditorDrawerProps {
  open: boolean;
  project: AdminProjectRecord | null;
  categories: AdminCategoryOption[];
  onClose: () => void;
  onSaved: () => void;
}

const SANDBOX_OPTIONS = [
  { value: "", label: "None" },
  { value: "himalaya", label: "Himalaya CRM Sandbox" },
  { value: "organic-hills", label: "Organic HILLS ERP Sandbox" },
  { value: "mel-ayurveda", label: "Mel Ayurveda CRM Sandbox" },
  { value: "penta-pure", label: "Penta Pure Ops Sandbox" },
  { value: "convoza", label: "Convoza SaaS Flow" },
  { value: "pulsedm", label: "PulseDM SaaS Flow" },
  { value: "talknex", label: "TalkNex Voice Flow" },
];

export function ProjectEditorDrawer({
  open,
  project,
  categories,
  onClose,
  onSaved,
}: ProjectEditorDrawerProps) {
  const { pushToast } = useAdminToast();
  const isEdit = Boolean(project);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sector, setSector] = useState("");
  const [tagline, setTagline] = useState("");
  const [problemSolved, setProblemSolved] = useState("");
  const [whatWeEngineered, setWhatWeEngineered] = useState("");
  const [deliverables, setDeliverables] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [demoMode, setDemoMode] = useState("live-iframe");
  const [sandboxId, setSandboxId] = useState("");
  const [screenshot, setScreenshot] = useState("");
  const [appIcon, setAppIcon] = useState("");
  const [featured, setFeatured] = useState(false);
  const [inHouse, setInHouse] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (project) {
      setName(project.name);
      setSlug(project.slug);
      setCategoryId(project.categoryId);
      setSector(project.sector);
      setTagline(project.tagline);
      setProblemSolved(project.problemSolved);
      setWhatWeEngineered(project.whatWeEngineered);
      setDeliverables(project.deliverables || []);
      setLiveUrl(project.liveUrl || "");
      setStoreUrl(project.storeUrl || "");
      setDemoMode(project.demoMode);
      setSandboxId(project.sandboxId || "");
      setScreenshot(project.screenshot || "");
      setAppIcon(project.appIcon || "");
      setFeatured(project.featured);
      setInHouse(project.inHouse);
      setIsPublished(project.isPublished);
    } else {
      setName("");
      setSlug("");
      setCategoryId(categories[0]?.id || "");
      setSector("");
      setTagline("");
      setProblemSolved("");
      setWhatWeEngineered("");
      setDeliverables([]);
      setLiveUrl("");
      setStoreUrl("");
      setDemoMode("live-iframe");
      setSandboxId("");
      setScreenshot("");
      setAppIcon("");
      setFeatured(false);
      setInHouse(false);
      setIsPublished(true);
    }
    setNewTag("");
  }, [open, project, categories]);

  if (!open) return null;

  const addDeliverable = () => {
    const t = newTag.trim();
    if (!t || deliverables.includes(t) || deliverables.length >= 8) return;
    setDeliverables((prev) => [...prev, t]);
    setNewTag("");
  };

  const handleFileUpload = async (
    file: File | undefined,
    field: "screenshot" | "appIcon"
  ) => {
    if (!file) return;
    setUploadingField(field);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await adminFetch<{ url: string }>("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      if (field === "screenshot") setScreenshot(res.url);
      else setAppIcon(res.url);
      pushToast("Image uploaded cleanly");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg(null);
    setSaving(true);

    const payload = {
      name: name.trim(),
      ...(slug.trim() ? { slug: slug.trim().toLowerCase() } : {}),
      categoryId,
      sector: sector.trim(),
      tagline: tagline.trim(),
      problemSolved: problemSolved.trim(),
      whatWeEngineered: whatWeEngineered.trim(),
      deliverables,
      liveUrl: liveUrl.trim() || null,
      storeUrl: storeUrl.trim() || null,
      demoMode,
      sandboxId: sandboxId || null,
      screenshot: screenshot.trim() || null,
      appIcon: appIcon.trim() || null,
      featured,
      inHouse,
      isPublished,
    };

    try {
      if (isEdit && project) {
        await adminFetch(`/api/admin/projects/${project.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        pushToast(`Updated "${payload.name}"`);
      } else {
        await adminFetch("/api/admin/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        pushToast(`Created "${payload.name}"`);
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save project.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? "Edit project" : "Create project"}
        className="relative z-10 flex h-full w-full max-w-[640px] flex-col border-l border-white/[0.1] bg-[#0a0c11] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
              {isEdit ? "Edit Shipped Project" : "New Portfolio Project"}
            </div>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#f5f3ee]">
              {isEdit ? project?.name : "Add Project to Portfolio"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="rounded-[5px] border border-white/12 p-2 text-[#9ba3b0] hover:text-[#f5f3ee]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-[6px] border border-[#d95c5c]/45 bg-[#d95c5c]/10 px-4 py-3 text-xs text-[#f3a3a3]"
              >
                {errorMsg}
              </div>
            )}

            {/* Section 1: Core Identity */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-name"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  Project Name <span className="text-[#c7934b]">*</span>
                </label>
                <input
                  id="proj-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Unbiased Nutrition"
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="proj-cat"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  Category <span className="text-[#c7934b]">*</span>
                </label>
                <select
                  id="proj-cat"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-sector"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  Industry / Sector <span className="text-[#c7934b]">*</span>
                </label>
                <input
                  id="proj-sector"
                  required
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="D2C Wellness Commerce"
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="proj-slug"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  URL Slug <span className="text-[#767f90]">(Optional)</span>
                </label>
                <input
                  id="proj-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-generated-from-name"
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 font-mono text-xs text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-tagline"
                className="mb-1 block text-xs font-medium text-[#c5ccd8]"
              >
                One-Line Pitch Summary <span className="text-[#c7934b]">*</span>
              </label>
              <input
                id="proj-tagline"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Clean direct-to-consumer storefront built for rapid mobile conversion."
                className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-problem"
                className="mb-1 block text-xs font-medium text-[#c5ccd8]"
              >
                Business Problem Solved <span className="text-[#c7934b]">*</span>
              </label>
              <textarea
                id="proj-problem"
                required
                rows={3}
                value={problemSolved}
                onChange={(e) => setProblemSolved(e.target.value)}
                placeholder="Explain the real client bottleneck before our work..."
                className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-built"
                className="mb-1 block text-xs font-medium text-[#c5ccd8]"
              >
                What We Engineered <span className="text-[#c7934b]">*</span>
              </label>
              <textarea
                id="proj-built"
                required
                rows={3}
                value={whatWeEngineered}
                onChange={(e) => setWhatWeEngineered(e.target.value)}
                placeholder="Describe the live system, modules, and user outcomes delivered..."
                className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
              />
            </div>

            {/* Deliverables Tags */}
            <div>
              <label
                htmlFor="proj-tag-input"
                className="mb-1 block text-xs font-medium text-[#c5ccd8]"
              >
                Key Capabilities (Up to 8 Tags)
              </label>
              <div className="flex gap-2">
                <input
                  id="proj-tag-input"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addDeliverable();
                    }
                  }}
                  placeholder="e.g. Live Checkout, Role Permissions"
                  className="flex-1 rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-xs text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addDeliverable}
                  className="inline-flex items-center gap-1 rounded-[6px] border border-white/15 bg-[#121620] px-3 py-2 font-mono text-[10.5px] text-[#f5f3ee] uppercase hover:border-[#1b8baa]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {deliverables.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {deliverables.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[10.5px] text-[#dce1ea]"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDeliverables((prev) =>
                            prev.filter((item) => item !== tag)
                          )
                        }
                        aria-label={`Remove ${tag}`}
                        className="text-[#8d96a6] hover:text-[#f3a3a3]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Live Links & Demo Lab Mode */}
            <div className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-live"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  Live Website URL
                </label>
                <input
                  id="proj-live"
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://example.com/"
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 font-mono text-xs text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="proj-store"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  App Store / Google Play URL
                </label>
                <input
                  id="proj-store"
                  type="url"
                  value={storeUrl}
                  onChange={(e) => setStoreUrl(e.target.value)}
                  placeholder="https://play.google.com/store/apps/..."
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 font-mono text-xs text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-demo-mode"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  Live Demo Lab Mode
                </label>
                <select
                  id="proj-demo-mode"
                  value={demoMode}
                  onChange={(e) => setDemoMode(e.target.value)}
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                >
                  <option value="live-iframe">Live Interactive Site</option>
                  <option value="guided-viewport">Guided Preview (Protected Host)</option>
                  <option value="interactive-sandbox">Interactive Sandbox</option>
                  <option value="mobile-showcase">Mobile App Handset</option>
                </select>
              </div>
              {demoMode === "interactive-sandbox" && (
                <div>
                  <label
                    htmlFor="proj-sandbox"
                    className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                  >
                    Sandbox Module
                  </label>
                  <select
                    id="proj-sandbox"
                    value={sandboxId}
                    onChange={(e) => setSandboxId(e.target.value)}
                    className="w-full rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 text-sm text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                  >
                    {SANDBOX_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Direct Image Uploaders */}
            <div className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-shot-url"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  Project Screenshot
                </label>
                <div className="flex gap-2">
                  <input
                    id="proj-shot-url"
                    value={screenshot}
                    onChange={(e) => setScreenshot(e.target.value)}
                    placeholder="/media/sites/... or upload"
                    className="min-w-0 flex-1 rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 font-mono text-[11px] text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-white/15 bg-[#121620] px-3 py-2 font-mono text-[10px] text-[#f5f3ee] uppercase hover:border-[#1b8baa]">
                    {uploadingField === "screenshot" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e.target.files?.[0], "screenshot")
                      }
                    />
                  </label>
                </div>
                {screenshot && (
                  <img
                    src={screenshot}
                    alt="Screenshot preview"
                    className="mt-2 h-24 w-full rounded-[5px] border border-white/10 object-cover object-top"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="proj-icon-url"
                  className="mb-1 block text-xs font-medium text-[#c5ccd8]"
                >
                  Mobile App Icon (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    id="proj-icon-url"
                    value={appIcon}
                    onChange={(e) => setAppIcon(e.target.value)}
                    placeholder="/media/apps/... or upload"
                    className="min-w-0 flex-1 rounded-[6px] border border-white/[0.12] bg-[#0e1117] px-3 py-2 font-mono text-[11px] text-[#f5f3ee] focus:border-[#1b8baa] focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-white/15 bg-[#121620] px-3 py-2 font-mono text-[10px] text-[#f5f3ee] uppercase hover:border-[#1b8baa]">
                    {uploadingField === "appIcon" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e.target.files?.[0], "appIcon")
                      }
                    />
                  </label>
                </div>
                {appIcon && (
                  <img
                    src={appIcon}
                    alt="App icon preview"
                    className="mt-2 h-14 w-14 rounded-[12px] border border-white/10 object-cover"
                  />
                )}
              </div>
            </div>

            {/* Visibility & Spotlight Flags */}
            <div className="grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#0e1117] px-3.5 py-2.5 text-xs">
                <span>Published Live</span>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#1b8baa]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#0e1117] px-3.5 py-2.5 text-xs">
                <span>Featured Bento</span>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#c7934b]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#0e1117] px-3.5 py-2.5 text-xs">
                <span>In-House Product</span>
                <input
                  type="checkbox"
                  checked={inHouse}
                  onChange={(e) => setInHouse(e.target.checked)}
                  className="h-4 w-4 accent-[#1b8baa]"
                />
              </label>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] bg-[#080a0e] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[5px] border border-white/15 px-4 py-2 font-mono text-xs text-[#c5ccd8] uppercase hover:text-[#f5f3ee]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-[5px] bg-[#0e3b4d] px-5 py-2 font-mono text-xs font-semibold text-[#f5f3ee] uppercase transition-colors hover:bg-[#146b84] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isEdit ? "Save Changes" : "Publish Project"}</span>
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
