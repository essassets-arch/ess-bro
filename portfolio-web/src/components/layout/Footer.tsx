"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

export function Footer() {
  const { settings } = usePortfolio();

  return (
    <footer className="bg-[#060709] py-14 text-sm text-[#9ba3b0]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 border-b border-white/[0.07] pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="/media/brand/ess-logo-white.png"
                alt={settings.companyName}
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <div>
                <div className="font-display text-sm font-semibold tracking-[0.12em] text-[#f5f3ee] uppercase">
                  {settings.companyName}
                </div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#767f90] uppercase">
                  {settings.tagline}
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-[400px] text-xs leading-[1.7] text-[#8d96a6]">
              {settings.officeAddress}
            </p>
          </div>

          <div className="md:col-span-4">
            <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
              Direct Contacts
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a
                  href={`mailto:${settings.salesEmail}`}
                  className="text-[#dce1ea] transition-colors hover:text-[#4ec5e6]"
                >
                  {settings.salesEmail}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-[#9ba3b0] transition-colors hover:text-[#f5f3ee]"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="text-[#9ba3b0] tabular-nums transition-colors hover:text-[#f5f3ee]"
                >
                  {settings.phone}
                </a>
              </li>
              <li>
                <a
                  href="https://emperorsmartsolutions.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#4ec5e6] hover:text-[#f5f3ee]"
                >
                  <span>emperorsmartsolutions.com</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono text-[10px] tracking-[0.16em] text-[#c7934b] uppercase">
              Legal &amp; Governance
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link
                  href="/privacy"
                  className="text-[#9ba3b0] transition-colors hover:text-[#f5f3ee]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-[#9ba3b0] transition-colors hover:text-[#f5f3ee]"
                >
                  Terms &amp; IP Ownership
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-[#767f90] transition-colors hover:text-[#4ec5e6]"
                >
                  Team Console
                </Link>
              </li>
              <li className="pt-2 font-mono text-[10.5px] text-[#767f90]">
                GSTIN: {settings.gstin}
              </li>
              <li className="font-mono text-[10.5px] text-[#767f90]">
                {settings.currenciesNote}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 font-mono text-[10.5px] text-[#6c7484]">
          <span>
            © {new Date().getFullYear()} {settings.companyName} All rights
            reserved.
          </span>
          <span>Press P anytime for Live Pitch Mode</span>
        </div>
      </div>
    </footer>
  );
}
