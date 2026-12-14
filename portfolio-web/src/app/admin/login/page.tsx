"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Shield } from "lucide-react";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const expired = searchParams.get("expired") === "1";
  const rawNext = searchParams.get("next") || "/admin";
  // Safe relative redirect check (prevents open redirect attacks)
  const safeNext =
    rawNext.startsWith("/admin") && !rawNext.startsWith("//")
      ? rawNext
      : "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid work email address.");
      return;
    }
    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid email or password.");
        setSubmitting(false);
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMsg("Unable to reach the server. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#060709] text-[#f5f3ee] lg:grid-cols-12">
      {/* Left Brand Column */}
      <div className="hidden flex-col justify-between border-r border-white/[0.08] bg-[#080a0e] p-12 lg:col-span-5 lg:flex">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/media/brand/ess-logo-white.png"
            alt="Emperor Smart Solutions"
            width={34}
            height={34}
            className="h-8 w-8 object-contain"
          />
          <div>
            <div className="font-display text-sm font-semibold tracking-[0.14em] uppercase">
              EMPEROR
            </div>
            <div className="font-mono text-[9.5px] tracking-[0.16em] text-[#767f90] uppercase">
              SMART SOLUTIONS
            </div>
          </div>
        </Link>

        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-[#c7934b] uppercase">
            <span className="brass-diamond" />
            <span>Portfolio Management Workspace</span>
          </div>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#f5f3ee]">
            Keep every shipped project &amp; client brief live in one place.
          </h1>
          <p className="mt-4 text-sm leading-[1.7] text-[#9ba3b0]">
            Add new client launches, upload fresh screenshots, reorder category
            spotlights, update homepage details, and respond to incoming project
            inquiries directly.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10.5px] text-[#767f90]">
          <Shield className="h-3.5 w-3.5 text-[#1b8baa]" />
          <span>Emperor Smart Solutions Pvt. Ltd. · Internal Team Access</span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-7">
        <div className="mx-auto w-full max-w-[420px]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] text-[#8d96a6] uppercase transition-colors hover:text-[#f5f3ee]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="mt-8">
            <h2 className="font-display text-2xl font-semibold text-[#f5f3ee] sm:text-3xl">
              Sign in to Console
            </h2>
            <p className="mt-2 text-sm text-[#9ba3b0]">
              Enter your team credentials to manage portfolio projects,
              categories, and incoming client briefs.
            </p>
          </div>

          {expired && (
            <div
              role="status"
              className="mt-5 rounded-[6px] border border-[#c7934b]/40 bg-[#c7934b]/10 px-4 py-3 text-xs text-[#e4b672]"
            >
              Your session expired. Please sign in again to continue.
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 rounded-[6px] border border-[#d95c5c]/45 bg-[#d95c5c]/10 px-4 py-3 text-xs text-[#f3a3a3]"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-medium text-[#c5ccd8]"
              >
                Work Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@emperorsmartsolutions.com"
                className="w-full rounded-[6px] border border-white/[0.12] bg-[#0c0e13] px-3.5 py-2.5 text-sm text-[#f5f3ee] placeholder-[#5e6675] focus:border-[#1b8baa] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium text-[#c5ccd8]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={(e) =>
                    setCapsLockOn(e.getModifierState("CapsLock"))
                  }
                  placeholder="Enter your password"
                  className="w-full rounded-[6px] border border-white/[0.12] bg-[#0c0e13] py-2.5 pl-3.5 pr-11 text-sm text-[#f5f3ee] placeholder-[#5e6675] focus:border-[#1b8baa] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[4px] p-1.5 text-[#8d96a6] transition-colors hover:bg-white/10 hover:text-[#f5f3ee]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {capsLockOn && (
                <p className="mt-1.5 font-mono text-[10.5px] text-[#e4b672]">
                  Caps Lock is on.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#1b8baa]/70 bg-[#0e3b4d] py-3 text-sm font-semibold text-[#f5f3ee] transition-colors hover:bg-[#146b84] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#767f90]">
            Need a password reset? Contact the workspace owner at{" "}
            <a
              href="mailto:contact@emperorsmartsolutions.com"
              className="text-[#4ec5e6] hover:underline"
            >
              contact@emperorsmartsolutions.com
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#060709] text-sm text-[#8d96a6]">
          Loading sign-in...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
