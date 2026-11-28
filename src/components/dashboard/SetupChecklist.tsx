'use client';

import React from 'react';
import Link from 'next/link';
import {
  CheckCircle,
  BookOpen,
  Database,
  Globe,
  FileSearch,
  Award,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';

export interface SetupChecklistProps {
  rulesCount: number;
  factsCount: number;
  hasWebsiteUrl: boolean;
  contentsCount: number;
  approvedContentsCount: number;
}

export interface GovernanceMilestone {
  id: string;
  label: string;
  detail: string;
  completed: boolean;
  href: string;
  icon: LucideIcon;
}

export function SetupChecklist({
  rulesCount,
  factsCount,
  hasWebsiteUrl,
  contentsCount,
  approvedContentsCount,
}: SetupChecklistProps) {
  const milestones: GovernanceMilestone[] = [
    {
      id: 'rules',
      label: 'Install Rulebook or Brand Rule',
      detail: 'Add custom rules or an industry pack',
      completed: rulesCount > 0,
      href: '/dashboard/rules',
      icon: BookOpen,
    },
    {
      id: 'facts',
      label: 'Anchor Claim in Fact Vault',
      detail: 'Verify evidence with source & expiry',
      completed: factsCount > 0,
      href: '/dashboard/facts',
      icon: Database,
    },
    {
      id: 'website',
      label: 'Connect Brand Website URL',
      detail: 'Enable one-click webpage scanning',
      completed: hasWebsiteUrl,
      href: '/dashboard/settings',
      icon: Globe,
    },
    {
      id: 'review',
      label: 'Run First Draft Review',
      detail: 'Check marketing copy against rules',
      completed: contentsCount > 0,
      href: '/dashboard/review',
      icon: FileSearch,
    },
    {
      id: 'approval',
      label: 'Approve & Export Certificate',
      detail: 'Sign off and download audit record',
      completed: approvedContentsCount > 0,
      href: '/dashboard/approvals',
      icon: Award,
    },
  ];

  const completedCount = milestones.filter((item) => item.completed).length;
  const totalCount = milestones.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  // Auto-retire once every core governance milestone is satisfied
  if (completedCount === totalCount) {
    return null;
  }

  return (
    <section
      aria-label="Setup Progress Checklist"
      className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)] font-serif">
            Brand governance setup
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Complete these five milestones to unlock full rule enforcement, evidence grounding, and audit certificates.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono font-semibold tabular-nums text-[var(--text)]">
            {completedCount} of {totalCount} completed
          </span>
          <div
            className="w-24 h-2 rounded-full bg-[var(--border)] overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Workspace governance setup progress"
          >
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {milestones.map((item) => {
          const Icon = item.icon;
          const cardBody = (
            <div
              className={`h-full min-h-[76px] flex flex-col justify-between gap-2 p-3.5 rounded-lg border transition-colors ${
                item.completed
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--text)]'
                  : 'bg-[var(--background)] border-[var(--border)] hover:border-[#2E7D5B] dark:hover:border-[#58C48F] text-[var(--text)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {item.completed ? (
                  <CheckCircle
                    aria-hidden={true}
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                  />
                ) : (
                  <Icon
                    aria-hidden={true}
                    className="w-4 h-4 text-[var(--text-muted)] shrink-0"
                  />
                )}
                {!item.completed && (
                  <ArrowRight
                    aria-hidden={true}
                    className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0"
                  />
                )}
              </div>

              <div className="space-y-0.5">
                <span
                  className={`block text-xs font-semibold leading-snug ${
                    item.completed ? 'line-through opacity-75' : ''
                  }`}
                >
                  {item.label}
                </span>
                <span className="block text-[11px] text-[var(--text-muted)] leading-snug">
                  {item.completed ? 'Completed' : item.detail}
                </span>
              </div>
            </div>
          );

          if (item.completed) {
            return (
              <div key={item.id} aria-label={`${item.label} completed`}>
                {cardBody}
              </div>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] dark:focus-visible:ring-[#58C48F] focus-visible:ring-offset-2"
            >
              {cardBody}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
