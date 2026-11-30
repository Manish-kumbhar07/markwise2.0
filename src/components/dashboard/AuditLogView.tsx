'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Download, Search, History, X } from 'lucide-react';

export interface AuditLogRow {
  id: string;
  createdAt: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  metadataText: string;
}

interface AuditLogViewProps {
  events: AuditLogRow[];
  workspaceName: string;
  initialContentId?: string;
}

function escapeCsvCell(value: string): string {
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

export function AuditLogView({
  events,
  workspaceName,
  initialContentId,
}: AuditLogViewProps) {
  const [searchQuery, setSearchQuery] = useState(initialContentId || '');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const fromMs = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toMs = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null;

    return events.filter((ev) => {
      const evMs = new Date(ev.createdAt).getTime();
      if (fromMs !== null && evMs < fromMs) return false;
      if (toMs !== null && evMs > toMs) return false;

      if (!query) return true;
      return (
        ev.actorName.toLowerCase().includes(query) ||
        ev.actorEmail.toLowerCase().includes(query) ||
        ev.action.toLowerCase().includes(query) ||
        ev.entityType.toLowerCase().includes(query) ||
        ev.entityId.toLowerCase().includes(query) ||
        ev.metadataText.toLowerCase().includes(query)
      );
    });
  }, [events, searchQuery, fromDate, toDate]);

  const handleExportCsv = () => {
    const headers = ['Timestamp', 'Actor', 'Actor Email', 'Action', 'Entity Type', 'Entity ID', 'Metadata'];
    const rows = filteredEvents.map((ev) => [
      ev.createdAt,
      ev.actorName,
      ev.actorEmail,
      ev.action,
      ev.entityType,
      ev.entityId,
      ev.metadataText,
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((row) => row.map(escapeCsvCell).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `markwise-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border)] pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] font-serif">
            Audit Log
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Immutable governance activity trail for {workspaceName}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredEvents.length === 0}
          className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by actor, action, entity, or metadata..."
            className="w-full pl-9 pr-8 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <label className="flex items-center gap-1.5 text-[var(--text-muted)]">
            <span>From</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--text)] text-xs"
            />
          </label>
          <label className="flex items-center gap-1.5 text-[var(--text-muted)]">
            <span>To</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--text)] text-xs"
            />
          </label>
          {initialContentId && (
            <Link
              href="/dashboard/audit"
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              Show All
            </Link>
          )}
        </div>
      </div>

      {/* Table */}
      {filteredEvents.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center space-y-3 shadow-sm">
          <History className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
          <h2 className="text-base font-bold text-[var(--text)] font-serif">
            No matching audit events found
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Try clearing your search or date-range filters.
          </p>
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--background)] text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[var(--background)]/60 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap text-xs text-[var(--text-muted)] font-mono">
                      {new Date(ev.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-[var(--text)]">{ev.actorName}</div>
                      <div className="text-xs text-[var(--text-muted)]">{ev.actorEmail}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#2E7D5B]/10 dark:bg-[#58C48F]/10 text-[#2E7D5B] dark:text-[#58C48F]">
                        {ev.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs">
                      <span className="font-semibold text-[var(--text)]">{ev.entityType}</span>
                      <span className="text-[var(--text-muted)] font-mono ml-1.5">
                        {ev.entityId.slice(0, 12)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--text-muted)] font-mono max-w-md truncate">
                      {ev.metadataText}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
