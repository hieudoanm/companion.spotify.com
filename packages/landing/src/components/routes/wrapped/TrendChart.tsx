'use client';

import type { FC } from 'react';
import type { DayBucket } from '@/lib/spotify/types';

interface TrendChartProps {
  data: DayBucket[];
}

const TrendChart: FC<TrendChartProps> = ({ data }) => {
  if (data.length === 0) return null;
  const max = Math.max(...data.map((d) => d.ms), 1);
  return (
    <section className="card border-base-300 bg-base-100 border p-5">
      <h2 className="text-base-content m-0 mb-4 text-sm font-bold tracking-wide uppercase">
        Listening over time
      </h2>
      <div className="flex h-32 items-end gap-1.5">
        {data.map((d) => (
          <div
            key={d.label}
            className="bg-primary flex-1 rounded-t transition-all"
            style={{ height: `${Math.max(4, (d.ms / max) * 100)}%` }}
            title={`${d.label}: ${(d.ms / 3_600_000).toFixed(1)}h`}
          />
        ))}
      </div>
      <div className="text-base-content/50 mt-2 flex justify-between text-[10px]">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </section>
  );
};

export default TrendChart;
