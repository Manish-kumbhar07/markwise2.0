'use client';

import Link from 'next/link';
import { Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#CCD0CE] dark:border-[#253745] bg-[#E5E9E9]/80 dark:bg-[#11212D] relative z-10 text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-8">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="flex items-center gap-2.5 text-[#06141B] dark:text-[#CCD0CE] text-left cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-[#11212D] dark:bg-[#06141B] border border-[#253745] flex items-center justify-center text-[#CCD0CE] shadow-2xs">
                <Shield aria-hidden="true" className="w-4 h-4 text-[#CCD0CE] stroke-[2.2]" />
              </div>
              <span className="text-lg font-bold tracking-tight text-[#06141B] dark:text-[#CCD0CE] font-serif">
                Markwise
              </span>
            </Link>
            <p className="text-xs text-[#4A5C6A] dark:text-[#9BA8AB] max-w-sm leading-relaxed">
              Enterprise AI brand-governance infrastructure. Review content before it goes live, explain every flag, link claims to approved evidence, and turn human corrections into living rules.
            </p>
            <div className="pt-1 text-[11px] text-[#4A5C6A] dark:text-[#4A5C6A]">
              San Francisco · New York · London
            </div>
          </div>

          {/* Platform Column */}
          <div className="space-y-2.5">
            <span className="block font-bold uppercase tracking-wider text-[#06141B] dark:text-[#CCD0CE] text-[11px] font-mono">
              Platform
            </span>
            <ul className="space-y-2">
              <li>
                <Link href="/how-it-works" className="hover:text-[#06141B] dark:hover:text-white font-semibold text-[#11212D] dark:text-[#CCD0CE] transition-colors">
                  How it Works (10-Step Loop)
                </Link>
              </li>
              <li>
                <Link href="#features" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
                  Living Rulebook
                </Link>
              </li>
              <li>
                <Link href="#features" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
                  Live Fact Vault
                </Link>
              </li>
              <li>
                <Link href="#pricing" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
                  Enterprise Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Developers */}
          <div className="space-y-2.5">
            <span className="block font-bold uppercase tracking-wider text-[#06141B] dark:text-[#CCD0CE] text-[11px] font-mono">
              Governance
            </span>
            <ul className="space-y-2">
              <li>
                <Link href="/docs" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
                  Architecture Docs
                </Link>
              </li>
              <li>
                <Link href="/docs" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
                  Rule YAML Syntax
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
                  Regulatory Rule Packs
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
                  Enterprise Portal Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Architecture */}
          <div className="space-y-2.5">
            <span className="block font-bold uppercase tracking-wider text-[#06141B] dark:text-[#CCD0CE] text-[11px] font-mono">
              Trust
            </span>
            <ul className="space-y-2 text-[11px] text-[#4A5C6A] dark:text-[#9BA8AB]">
              <li>
                <Link href="/trust" className="font-semibold text-[#11212D] dark:text-[#CCD0CE] hover:text-[#06141B] dark:hover:text-white transition-colors block">
                  Trust Center &rarr;
                </Link>
              </li>
              <li>
                <Link href="/trust#data-privacy" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors block">
                  Workspace Isolation &amp; Privacy
                </Link>
              </li>
              <li>
                <Link href="/trust#zero-training" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors block">
                  Zero LLM Training Guarantee
                </Link>
              </li>
              <li>
                <Link href="/trust#responsible-ai" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors block">
                  Responsible AI &amp; Human Approval
                </Link>
              </li>
              <li>
                <Link href="/trust#audit-trails" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors block">
                  SHA-256 Audit Trails
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#CCD0CE] dark:border-[#253745] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#4A5C6A] dark:text-[#9BA8AB]">
          <div>
            &copy; {new Date().getFullYear()} Markwise Technologies Inc. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/how-it-works" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
              How It Works
            </Link>
            <Link href="/trust" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
              Trust Center
            </Link>
            <Link href="/privacy" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
