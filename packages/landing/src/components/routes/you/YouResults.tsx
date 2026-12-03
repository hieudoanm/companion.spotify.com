'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { FC } from 'react';
import ResultsPage from '@/components/routes/results/ResultsPage';
import { clearResult, useStoredResult } from '@/lib/spotify/result-store';

const YouResults: FC = () => {
  const router = useRouter();
  const result = useStoredResult();

  useEffect(() => {
    if (result === null) router.replace('/you/');
  }, [result, router]);

  const onReset = () => {
    clearResult();
    router.push('/you/');
  };

  if (result === null) {
    return (
      <div className="mx-auto w-full max-w-4xl px-5 py-12 text-center">
        <span className="loading loading-spinner text-primary" />
      </div>
    );
  }

  return (
    <ResultsPage
      title="Your Wrapped"
      stats={result.stats}
      fileName={result.fileName}
      fileCount={result.fileCount}
      onReset={onReset}
    />
  );
};

export default YouResults;
