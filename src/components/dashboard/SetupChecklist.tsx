'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle, Circle, ArrowRight } from 'lucide-react';

interface SetupChecklistProps {
  hasWorkspace: boolean;
  rulesCount: number;
  contentsCount: number;
  teamMembersCount: number;
}

export function SetupChecklist({
  hasWorkspace,
  rulesCount,
  contentsCount,
  teamMembersCount,
}: SetupChecklistProps) {
  const items = [
    {
      id: 'workspace',
      label: 'Create Workspace',
      completed: hasWorkspace,
      href: '/onboarding',
    },
    {
      id: 'rules',
      label: 'Add Brand Rules',
      completed: rulesCount > 0,
      href: '/dashboard/rules',
    },
    {
      id: 'review',
      label: 'Run First Review',
      completed: contentsCount > 0,
      href: '/dashboard/review',
    },
    {
      id: 'invite',
      label: 'Invite a Team Member',
      completed: teamMembersCount > 1,
      href: '/dashboard/settings',
    },
  ];

  const completedCount = items.filter((item) => item.completed).length;
  const allDone = completedCount === items.length;

  // Hide permanently once all items are completed
  if (allDone) {
    return null;
  }

  return (
    <section
      aria-label="Setup Progress Checklist"
      className="bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-sm p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)] font-serif">
            Setup progress checklist
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Complete these steps to achieve full brand governance coverage.
          </p>
        </div>
        <span className="text-sm font-semibold text-[#F47745]">
          {completedCount} of {items.length} completed
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((item) => {
          const content = (
            <div
              className={`flex items-center justify-between gap-2 p-3.5 rounded-lg border transition-colors ${
                item.completed
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--text)]'
                  : 'bg-[var(--background)] border-[var(--border)] hover:border-[#F47745] text-[var(--text)]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {item.completed ? (
                  <CheckCircle
                    aria-hidden="true"
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                  />
                ) : (
                  <Circle
                    aria-hidden="true"
                    className="w-4 h-4 text-[var(--text-muted)] shrink-0"
                  />
                )}
                <span
                  className={`text-sm font-medium truncate ${
                    item.completed ? 'line-through opacity-80' : ''
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {!item.completed && (
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 text-[var(--text-muted)] shrink-0"
                />
              )}
            </div>
          );

          if (item.completed) {
            return <div key={item.id}>{content}</div>;
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
