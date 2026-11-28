'use client';

import { useEffect } from 'react';
import { Brain, X, Sparkles } from 'lucide-react';

export interface ToastNotificationProps {
  show: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  tag?: string;
  duration?: number;
}

export function ToastNotification({
  show,
  onClose,
  title = 'Correction Saved to Brand Brain',
  description = 'Markwise will learn from this human review to flag similar issues automatically.',
  tag = 'Step 09 · Continuous Learning',
  duration = 6000,
}: ToastNotificationProps) {
  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [show, duration, onClose]);

  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 max-w-sm sm:max-w-md w-[calc(100vw-3rem)] animate-in slide-in-from-bottom-5 fade-in duration-300"
    >
      <div className="bg-white dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] rounded-2xl p-4 shadow-[0_20px_50px_rgba(31,45,39,0.22)] flex items-start gap-3.5 relative overflow-hidden text-left">
        {/* Subtle decorative accent line on top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2E7D5B] via-[#58C48F] to-[#A7ECC5]" />

        {/* Brain icon with subtle pulse */}
        <div className="w-10 h-10 rounded-xl bg-[#E6F1EB] dark:bg-[#143326] text-[#2E7D5B] dark:text-[#A7ECC5] flex items-center justify-center shrink-0 mt-0.5 border border-[#CFE4D8] dark:border-[#24523E]">
          <Brain aria-hidden="true" className="w-5 h-5 text-[#2E7D5B] dark:text-[#58C48F] animate-pulse" />
        </div>

        {/* Notification details */}
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#256B4C] dark:text-[#A7ECC5] bg-[#E6F1EB] dark:bg-[#143326] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <Sparkles aria-hidden="true" className="w-2.5 h-2.5 text-[#2E7D5B] dark:text-[#58C48F]" />
              <span>{tag}</span>
            </span>
          </div>
          <h4 className="text-sm font-bold text-[#1F2D27] dark:text-[#ECF4EF] leading-snug font-serif">
            {title}
          </h4>
          <p className="text-xs text-[#52665D] dark:text-[#94ABA0] mt-1 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Accessible dismiss button */}
        <button
          type="button"
          onClick={onClose}
          className="text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] p-1 rounded-lg hover:bg-[#E6F1EB] dark:hover:bg-[#143326] transition-colors cursor-pointer shrink-0 focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none"
          aria-label="Dismiss notification"
        >
          <X aria-hidden="true" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
