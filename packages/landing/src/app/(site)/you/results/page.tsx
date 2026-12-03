import type { Metadata } from 'next';
import YouResults from '@/components/routes/you/YouResults';

export const metadata: Metadata = {
  title: 'Your results',
  robots: { index: false },
};

export default function YouResultsPage() {
  return <YouResults />;
}
