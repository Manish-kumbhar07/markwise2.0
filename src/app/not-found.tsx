import React from 'react';
import Link from 'next/link';
import { Search, Home, LayoutDashboard } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F5F9F4] dark:bg-[#07130E] text-[#1F2D27] dark:text-[#ECF4EF] flex items-center justify-center p-6">
      <div className="max-w-md w-full p-8 rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] shadow-xl text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E6F1EB] dark:bg-[#142920] text-[#2E7D5B] dark:text-[#58C48F] border border-[#CFE4D8] dark:border-[#1E382D] flex items-center justify-center">
          <Search className="w-7 h-7 stroke-[2]" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif">Page Not Found</h1>
          <p className="text-xs text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
            The page or resource you requested does not exist or has been relocated.
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-md transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#FFFFFF] dark:bg-[#142920] text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] hover:bg-[#F5F9F4] dark:hover:bg-[#183227] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
