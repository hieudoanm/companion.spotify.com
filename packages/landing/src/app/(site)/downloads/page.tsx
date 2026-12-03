import type { Metadata } from 'next';
import DownloadsView from '@/components/routes/downloads/DownloadsView';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download prebuilt spotify-wrapped CLI binaries for macOS, Linux, and Windows — or install with a one-liner.',
};

export default function DownloadsPage() {
  return <DownloadsView />;
}
