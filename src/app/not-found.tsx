import React from 'react';
import Link from 'next/link';
import { Search, Home, LayoutDashboard } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F2F4F4] text-[#06141B] flex items-center justify-center p-6">
      <div className="max-w-md w-full p-8 rounded-3xl bg-[#FFFFFF] border border-[#CCD0CE] shadow-xl text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center">
          <Search className="w-7 h-7 stroke-[2]" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#11212D]">Page Not Found</h1>
          <p className="text-xs text-[#4A5C6A] leading-relaxed">
            The page or resource you requested does not exist or has been relocated.
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#11212D] hover:bg-[#184e3e] text-white text-xs font-semibold shadow-md transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CCD0CE] bg-[#FFFFFF] text-xs font-semibold text-[#06141B] hover:bg-[#F2F4F4] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
