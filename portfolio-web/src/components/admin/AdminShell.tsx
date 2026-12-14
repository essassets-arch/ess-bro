"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Tags,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-client";

interface ToastItem {
  id: string;
  message: string;
  tone: "success" | "error";
}

interface AdminToastContextValue {
  pushToast: (message: string, tone?: "success" | "error") => void;
}

const AdminToastContext = createContext<AdminToastContextValue>({
  pushToast: () => {},
});

export function useAdminToast() {
  return useContext(AdminToastContext);
}

interface AdminShellProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  newBriefsCount: number;
  children: React.ReactNode;
}

export function AdminShell({
  user,
  newBriefsCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await adminFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear client state regardless
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  const navGroups = [
    {
      label: "CORE",
      items: [
        { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/admin/projects", label: "Projects", icon: FolderKanban },
        {
          href: "/admin/briefs",
          label: "Client Briefs",
          icon: Inbox,
          badge: newBriefsCount > 0 ? newBriefsCount : undefined,
        },
      ],
    },
    {
      label: "MANAGEMENT",
      items: [{ href: "/admin/categories", label: "Categories", icon: Tags }],
    },
    {
      label: "SYSTEM",
      items: [
        { href: "/admin/settings", label: "Site Settings", icon: Settings },
        { href: "/admin/activity", label: "Activity Log", icon: Activity },
      ],
    },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const SidebarInner = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex h-full flex-col bg-[#080a0e]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <img
            src="/media/brand/ess-logo-white.png"
            alt="Emperor Smart Solutions"
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 object-contain"
          />
          {(!collapsed || mobile) && (
            <div className="truncate leading-none">
              <div className="font-display text-xs font-semibold tracking-[0.14em] text-[#f5f3ee] uppercase">
                EMPEROR
              </div>
              <div className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-[#c7934b] uppercase">
                Portfolio Console
              </div>
            </div>
          )}
        </Link>

        {mobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="rounded-[5px] p-1.5 text-[#8d96a6] hover:bg-white/10 hover:text-[#f5f3ee]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-[5px] p-1.5 text-[#767f90] hover:bg-white/10 hover:text-[#f5f3ee] lg:inline-flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav aria-label="Console navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navGroups.map((group, idx) => (
          <div
            key={group.label}
            className={
              idx === navGroups.length - 1
                ? "border-t border-white/[0.07] pt-5"
                : ""
            }
          >
            {(!collapsed || mobile) && (
              <div className="mb-2 px-2.5 font-mono text-[9.5px] tracking-[0.18em] text-[#6c7484] uppercase">
                {group.label}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed && !mobile ? item.label : undefined}
                    className={`flex items-center justify-between rounded-[6px] px-2.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? "border border-[#1b8baa]/45 bg-[#0e3b4d]/75 text-[#f5f3ee]"
                        : "border border-transparent text-[#9ba3b0] hover:bg-white/[0.04] hover:text-[#f5f3ee]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" />
                      {(!collapsed || mobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {item.badge !== undefined && (!collapsed || mobile) && (
                      <span className="rounded-full bg-[#c7934b] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#060709] tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Live Link & Account Anchor */}
      <div className="space-y-2 border-t border-white/[0.08] p-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-[6px] border border-white/12 bg-[#0d1016] px-2.5 py-2 font-mono text-[10px] tracking-[0.12em] text-[#dce1ea] uppercase transition-colors hover:border-[#1b8baa]/60 hover:text-[#f5f3ee]"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || mobile) && <span>View Live Portfolio</span>}
        </Link>

        <div className="flex items-center justify-between gap-2 rounded-[6px] border border-white/[0.07] bg-[#0b0d12] px-2.5 py-2">
          {(!collapsed || mobile) && (
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#f5f3ee]">
                {user.name}
              </div>
              <div className="truncate font-mono text-[9.5px] text-[#767f90]">
                {user.email}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] text-[#9ba3b0] transition-colors hover:bg-white/10 hover:text-[#f3a3a3]"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AdminToastContext.Provider value={{ pushToast }}>
      <div className="flex min-h-screen bg-[#060709] text-[#f5f3ee]">
        {/* Desktop Persistent Sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-white/[0.08] transition-all duration-200 lg:block ${
            collapsed ? "w-[70px]" : "w-[248px]"
          }`}
        >
          <div className="sticky top-0 h-screen">
            <SidebarInner />
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <div className="relative z-10 w-[264px] border-r border-white/[0.1]">
              <SidebarInner mobile />
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile Topbar */}
          <div className="flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#080a0e] px-4 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-white/12 text-[#f5f3ee]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-mono text-[11px] tracking-[0.14em] text-[#f5f3ee] uppercase">
              ESS Portfolio Console
            </span>
            <Link
              href="/"
              target="_blank"
              className="font-mono text-[10px] text-[#4ec5e6] uppercase"
            >
              Live ↗
            </Link>
          </div>

          <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
            {children}
          </main>
        </div>

        {/* Non-Blocking Toast Stack */}
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-[6px] border px-4 py-2.5 text-xs font-medium shadow-xl backdrop-blur-md ${
                t.tone === "error"
                  ? "border-[#d95c5c]/50 bg-[#210d0f]/95 text-[#f7baba]"
                  : "border-[#1b8baa]/60 bg-[#0c1d24]/95 text-[#eaf8fc]"
              }`}
            >
              {t.message}
            </div>
          ))}
        </div>
      </div>
    </AdminToastContext.Provider>
  );
}
