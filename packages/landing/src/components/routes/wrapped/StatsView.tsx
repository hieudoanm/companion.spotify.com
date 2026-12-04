'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { PiArrowCounterClockwise, PiPlay } from 'react-icons/pi';
import type { FC } from 'react';
import type { WrappedStats } from '@/lib/spotify/types';
import TrendChart from './TrendChart';
import TopList from './TopList';

const StoryView = dynamic(() => import('./story/StoryView'), { ssr: false });

interface StatsViewProps {
  stats: WrappedStats;
  fileCount?: number;
  fileName?: string;
  onReset?: () => void;
}

const fmtHours = (ms: number) => {
  const h = ms / 3_600_000;
  return h >= 100 ? Math.round(h).toString() : h.toFixed(1);
};

const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' })
    : '—';

const StatCard: FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="card rounded-box border-primary/40 bg-base-200 border p-5 text-center">
    <div className="text-primary text-3xl font-bold">{value}</div>
    <div className="text-base-content/60 mt-1 text-xs font-semibold tracking-wide uppercase">
      {label}
    </div>
  </div>
);

const StatsView: FC<StatsViewProps> = ({
  stats,
  fileCount,
  fileName,
  onReset,
}) => {
  const [showStories, setShowStories] = useState(false);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base-content/60 m-0 text-sm">
          {fileName && (
            <>
              Analyzed <strong>{fileName}</strong>
              {fileCount != null && ` — ${fileCount} files`},{' '}
            </>
          )}
          {stats.events.toLocaleString()} plays, {stats.daysActive} active days
          ({fmtDate(stats.firstPlay)} → {fmtDate(stats.lastPlay)}).
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowStories(true)}
            className="btn btn-primary btn-sm gap-1.5">
            <PiPlay className="h-4 w-4" /> View stories
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="btn btn-outline btn-sm gap-1.5">
              <PiArrowCounterClockwise className="h-4 w-4" /> Analyze another
              file
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard value={fmtHours(stats.totalMs)} label="hours" />
        <StatCard value={stats.topArtists[0]?.name ?? '—'} label="#1 artist" />
        <StatCard
          value={stats.topArtists[0] ? fmtHours(stats.topArtists[0].ms) : '—'}
          label="top artist hours"
        />
        <StatCard
          value={stats.topDayOfWeek?.label ?? '—'}
          label="favorite day"
        />
        <StatCard value={stats.topHour?.label ?? '—'} label="peak hour" />
        <StatCard
          value={`${stats.longestStreakDays}d`}
          label="longest streak"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TopList title="Top artists" entries={stats.topArtists} />
        <TopList title="Top tracks" entries={stats.topTracks} />
      </div>

      <TrendChart data={stats.monthlyTrend} />

      {showStories && (
        <StoryView stats={stats} onClose={() => setShowStories(false)} />
      )}
    </div>
  );
};

export default StatsView;
