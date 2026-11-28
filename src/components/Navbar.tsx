'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Menu, X, ArrowRight, Sun, Moon, Shield } from 'lucide-react';

interface NavbarProps {
  onOpenLogin?: () => void;
  onOpenGetStarted?: () => void;
}

const NAV_LINKS = [
  { href: '/#features', label: 'Capabilities' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/trust', label: 'Trust' },
  { href: '/docs', label: 'Docs' },
];

export function Navbar({}: NavbarProps = {}) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      router.prefetch('/login');
      router.prefetch('/how-it-works');
      router.prefetch('/trust');
      router.prefetch('/docs');
    }, 350);
    return () => clearTimeout(timer);
  }, [router]);

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="w-full sticky top-0 z-50 bg-[#F5F9F4]/90 dark:bg-[#07130E]/90 backdrop-blur-md border-b border-[#CFE4D8] dark:border-[#1E382D] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Unified Markwise Wordmark & Shield Emblem */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[#1F2D27] dark:text-[#ECF4EF] whitespace-nowrap shrink-0 group focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none rounded-lg"
          aria-label="Markwise Home"
        >
          <span className="w-8 h-8 rounded-lg bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white dark:text-[#ECF4EF] flex items-center justify-center transition-transform duration-150 group-hover:scale-[1.04]">
            <Shield aria-hidden="true" className="w-4 h-4 stroke-[2.25]" />
          </span>
          <span className="text-xl font-semibold tracking-tight font-serif">
            Markwise
          </span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-1 text-sm font-medium text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#2E7D5B] dark:after:bg-[#58C48F] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-150 focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none rounded"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Theme Switch, Quiet Sign In, Single Primary CTA */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-10 h-10 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] hover:bg-white/85 dark:hover:bg-[#0E1F18] inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none"
            aria-label="Toggle color theme"
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun aria-hidden="true" className="w-4 h-4 text-[#A7ECC5]" />
            ) : (
              <Moon aria-hidden="true" className="w-4 h-4 text-[#256B4C]" />
            )}
          </button>

          <Link
            href="/login"
            className="text-sm font-medium text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors whitespace-nowrap shrink-0 px-1 py-2 focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none rounded"
          >
            Sign In
          </Link>

          <Link
            href="/login"
            className="px-4 py-2.5 text-sm font-semibold text-white bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none"
          >
            <span>Start free review</span>
            <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Controls (Compact, >= 44px touch targets) */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-11 h-11 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] inline-flex items-center justify-center text-[#52665D] dark:text-[#94ABA0] bg-white/80 dark:bg-[#0E1F18] focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none"
            aria-label="Toggle color theme"
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun aria-hidden="true" className="w-4 h-4 text-[#A7ECC5]" />
            ) : (
              <Moon aria-hidden="true" className="w-4 h-4 text-[#256B4C]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="w-11 h-11 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] inline-flex items-center justify-center text-[#1F2D27] dark:text-[#ECF4EF] bg-white/80 dark:bg-[#0E1F18] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" className="w-5 h-5" />
            ) : (
              <Menu aria-hidden="true" className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] px-6 py-5 space-y-4">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-sm font-medium text-[#1F2D27] dark:text-[#ECF4EF] hover:text-[#2E7D5B] dark:hover:text-[#A7ECC5] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#CFE4D8] dark:border-[#1E382D] flex flex-col gap-2.5">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Start free review</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 px-4 text-sm font-medium text-center text-[#1F2D27] dark:text-[#ECF4EF] border border-[#CFE4D8] dark:border-[#1E382D] rounded-lg"
            >
              Sign In
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
