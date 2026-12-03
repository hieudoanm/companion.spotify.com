'use client';

import type { FC } from 'react';
import type { TopEntry } from '@/lib/spotify/types';

interface TopListProps {
  title: string;
  entries: TopEntry[];
}

const fmt = (ms: number) => {
  const h = ms / 3_600_000;
  return `${h >= 100 ? Math.round(h) : h.toFixed(1)}h`;
};

const RANK_COLORS = [
  'bg-primary text-primary-content',
  'bg-base-300 text-base-content',
  'bg-base-300 text-base-content',
];

const TopList: FC<TopListProps> = ({ title, entries }) => (
  <section className="card border-base-300 bg-base-100 border">
    <h2 className="text-base-content border-base-300 border-b px-5 py-3 text-sm font-bold tracking-wide uppercase">
      {title}
    </h2>
    <ol className="m-0 list-none p-0">
      {entries.length === 0 && (
        <li className="text-base-content/50 px-5 py-4 text-sm">No data.</li>
      )}
      {entries.map((e, i) => (
        <li
          key={e.name}
          className="border-base-300 flex items-center gap-3 border-b px-5 py-2.5 last:border-b-0">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${RANK_COLORS[i] ?? 'bg-base-300 text-base-content/70'}`}>
            {i + 1}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {e.name}
          </span>
          <span className="text-base-content/50 shrink-0 text-xs">
            {e.plays.toLocaleString()} plays
          </span>
          <span className="text-primary w-14 shrink-0 text-right text-sm font-semibold tabular-nums">
            {fmt(e.ms)}
          </span>
        </li>
      ))}
    </ol>
  </section>
);

export default TopList;
