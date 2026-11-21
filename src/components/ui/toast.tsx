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
      <div className="bg-white dark:bg-[#11212D] border border-[#CCD0CE] dark:border-[#253745] rounded-2xl p-4 shadow-[0_20px_50px_rgba(6,20,27,0.32)] flex items-start gap-3.5 relative overflow-hidden text-left">
        {/* Subtle decorative accent line on top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#11212D] via-[#4A5C6A] to-[#9BA8AB]" />

        {/* Brain icon with subtle pulse */}
        <div className="w-10 h-10 rounded-xl bg-[#11212D]/10 dark:bg-[#253745] text-[#11212D] dark:text-[#CCD0CE] flex items-center justify-center shrink-0 mt-0.5 border border-[#CCD0CE] dark:border-[#4A5C6A]/50">
          <Brain aria-hidden="true" className="w-5 h-5 text-[#11212D] dark:text-[#CCD0CE] animate-pulse" />
        </div>

        {/* Notification details */}
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#11212D] dark:text-[#CCD0CE] bg-[#E5E9E9] dark:bg-[#253745] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <Sparkles aria-hidden="true" className="w-2.5 h-2.5 text-[#4A5C6A] dark:text-[#9BA8AB]" />
              <span>{tag}</span>
            </span>
          </div>
          <h4 className="text-sm font-bold text-[#06141B] dark:text-[#CCD0CE] leading-snug font-serif">
            {title}
          </h4>
          <p className="text-xs text-[#4A5C6A] dark:text-[#9BA8AB] mt-1 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Accessible dismiss button */}
        <button
          type="button"
          onClick={onClose}
          className="text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE] p-1 rounded-lg hover:bg-[#E5E9E9] dark:hover:bg-[#253745] transition-colors cursor-pointer shrink-0 focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none"
          aria-label="Dismiss notification"
        >
          <X aria-hidden="true" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
