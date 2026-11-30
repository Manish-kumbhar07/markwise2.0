'use client';

import React from 'react';
import { Printer } from 'lucide-react';

export function PrintCertificateButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
    >
      <Printer className="w-4 h-4" />
      <span>Download PDF</span>
    </button>
  );
}
