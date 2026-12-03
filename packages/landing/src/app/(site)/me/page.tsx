import type { Metadata } from 'next';
import MeApp from '@/components/routes/me/MeApp';

export const metadata: Metadata = {
  title: 'My Wrapped',
  description:
    "The maintainer's own listening history, computed from a committed export snapshot.",
};

export default function MePage() {
  return <MeApp />;
}
