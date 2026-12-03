import type { FC } from 'react';
import ResultsPage from '@/components/routes/results/ResultsPage';
import { ME_STATS } from '@/lib/spotify/me';

const MeApp: FC = () => (
  <ResultsPage
    title="My Wrapped"
    subtitle="The maintainer's own listening history, computed from a committed export snapshot."
    stats={ME_STATS}
    empty={
      <div className="card rounded-box border border-primary/40 bg-base-200 p-8 text-center">
        <p className="text-base-content/60 m-0">
          Coming soon — the export snapshot hasn&apos;t been committed yet.
        </p>
      </div>
    }
  />
);

export default MeApp;
