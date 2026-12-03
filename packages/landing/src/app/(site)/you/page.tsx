import type { Metadata } from 'next';
import HowItWorks from '@/components/routes/you/HowItWorks';
import YouUpload from '@/components/routes/you/YouUpload';

export const metadata: Metadata = {
  title: 'Your Wrapped',
  description:
    'Upload your Spotify data export ZIP and get your personal Wrapped — analyzed entirely in your browser.',
};

export default function YouPage() {
  return (
    <>
      <YouUpload />
      <HowItWorks />
    </>
  );
}
