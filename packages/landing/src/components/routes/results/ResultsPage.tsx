import type { FC, ReactNode } from 'react';
import type { WrappedStats } from '@/lib/spotify/types';
import StatsView from '@/components/routes/wrapped/StatsView';

interface ResultsPageProps {
  title: string;
  subtitle?: string;
  stats: WrappedStats | null;
  fileName?: string;
  fileCount?: number;
  onReset?: () => void;
  empty?: ReactNode;
}

const ResultsPage: FC<ResultsPageProps> = ({
  title,
  subtitle,
  stats,
  fileName,
  fileCount,
  onReset,
  empty,
}) => (
  <div className="mx-auto w-full max-w-4xl px-5 py-12">
    <div className="mb-8 text-center">
      <h1 className="text-base-content m-0 text-3xl font-bold tracking-tight md:text-4xl">
        {title}
      </h1>
      {subtitle && <p className="text-base-content/60 mt-3">{subtitle}</p>}
    </div>

    {stats ? (
      <StatsView
        stats={stats}
        fileName={fileName}
        fileCount={fileCount}
        onReset={onReset}
      />
    ) : (
      (empty ?? (
        <div className="card rounded-box border border-primary/40 bg-base-200 p-8 text-center">
          <p className="text-base-content/60 m-0">
            No results yet — analyze a Spotify export first.
          </p>
        </div>
      ))
    )}
  </div>
);

export default ResultsPage;
