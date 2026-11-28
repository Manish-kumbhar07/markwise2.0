'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useTheme } from 'next-themes';
import { BarChart3, Sparkles } from 'lucide-react';

export interface HealthDataPoint {
  day: string;
  verified: number;
  flagged: number;
  resolved: number;
}

export function BrandHealthChart({ data }: { data?: HealthDataPoint[] }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const chartData = data ?? [];

  if (chartData.length === 0) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center text-center rounded-2xl bg-[var(--background)]/50 border border-dashed border-[var(--border)] px-6 space-y-3">
        <div className="w-11 h-11 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--text-muted)]">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div className="space-y-1 max-w-sm">
          <p className="text-xs font-semibold text-[var(--text)]">
            No compliance scan data yet
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            Run a review on your marketing or website copy to visualize real clean drafts, policy flags, and resolved fixes here.
          </p>
        </div>
        <Link
          href="/dashboard/review"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-xs font-semibold hover:bg-[#256B4C] dark:hover:bg-[#48B07E] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Run First Review</span>
        </Link>
      </div>
    );
  }

  const isDark = resolvedTheme === 'dark';
  const textColor = isDark ? '#94ABA0' : '#52665D';
  const gridColor = isDark ? 'rgba(88, 196, 143, 0.14)' : 'rgba(46, 125, 91, 0.14)';
  const tooltipBg = isDark ? '#0E1F18' : '#FFFFFF';
  const tooltipBorder = isDark ? '#1E382D' : '#CFE4D8';
  const tooltipText = isDark ? '#ECF4EF' : '#1F2D27';

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          barGap={6}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
          <XAxis
            dataKey="day"
            tick={{ fill: textColor, fontSize: 11, fontWeight: 500 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: textColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: tooltipBg,
              borderColor: tooltipBorder,
              borderRadius: '12px',
              color: tooltipText,
              boxShadow: '0 8px 24px rgba(15,41,30,0.16)',
              fontSize: '12px',
              padding: '10px 14px',
            }}
            labelStyle={{ fontWeight: 600, color: tooltipText, marginBottom: '4px' }}
            cursor={{ fill: isDark ? 'rgba(88,196,143,0.08)' : 'rgba(46,125,91,0.06)' }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            wrapperStyle={{ paddingBottom: '16px', fontSize: '11px', color: textColor }}
          />
          <Bar
            name="Clean Drafts"
            dataKey="verified"
            fill={isDark ? '#58C48F' : '#2E7D5B'}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            name="Open Flags"
            dataKey="flagged"
            fill={isDark ? '#F59E0B' : '#D97706'}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            name="Resolved Fixes"
            dataKey="resolved"
            fill={isDark ? '#A7ECC5' : '#65A383'}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default BrandHealthChart;
