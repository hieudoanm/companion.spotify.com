import type { Metadata } from 'next';
import CTA from '@/components/molecules/CTA';
import Faq from '@/components/routes/home/Faq';
import Features from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import Terminal from '@/components/molecules/Terminal';
import {
  PiCloudArrowDown,
  PiEyeSlash,
  PiMusicNotes,
  PiPulse,
} from 'react-icons/pi';

export const metadata: Metadata = { title: 'companion.spotify.com' };

const FEATURES = [
  {
    title: 'Upload once, analyze forever',
    body: 'Drop your Spotify data export ZIP and get an instant Wrapped — top artists, tracks, listening patterns, streaks, and more.',
    icon: PiMusicNotes,
  },
  {
    title: 'Everything stays in your browser',
    body: 'Your listening history is parsed client-side with fflate. Nothing is uploaded, stored, or sent anywhere — close the tab and it is gone.',
    icon: PiEyeSlash,
  },
  {
    title: 'Streaming history, not just playlists',
    body: 'We read Streaming_History.json and extended_streaming_history — every play with timestamps, not just what you saved.',
    icon: PiCloudArrowDown,
  },
  {
    title: 'Patterns over playlists',
    body: 'Top artists by time, peak listening hours, favorite days, monthly trends, and your longest listening streak.',
    icon: PiPulse,
  },
];

const DEMO_LINES = [
  '$ spotify-wrapped analyze export.zip --top 5 --json',
  '  parsing StreamingHistory0.json … 214,382 events',
  '  {"plays": 214382, "hours": 1847, "artists": 312}',
  '  #1 artist   Tycho        312.4 h',
  '  #1 track    Awake         84.0 h',
  '  peak hour   23:00–02:00   night owl',
  '  report → http://localhost:3000/wrapped.html',
  '  done in 0.4s — 0 bytes uploaded',
];

export default function HomePage() {
  return (
    <>
      <Hero
        title={
          <>
            Your year in music,
            <br />
            <span className="text-primary">decoded locally</span>
          </>
        }
        description="companion.spotify.com is a privacy-first Wrapped for the data Spotify already gives you. Upload your export ZIP, and explore your real listening history — every play, every hour, every streak — right in your browser."
        primary={{ label: 'Launch Wrapped', href: '/you/' }}
        secondary={{ label: 'How it works', href: '/you/#how-it-works' }}
        stats={[
          { value: '0', label: 'bytes uploaded' },
          { value: '100%', label: 'client-side' },
          { value: 'MIT', label: 'licensed' },
        ]}>
        <div className="card rounded-box border-primary/40 mt-8 border p-4">
          <Terminal lines={DEMO_LINES} />
        </div>
      </Hero>

      <Features
        title="Everything Wrapped, on your terms"
        description="Spotify Wrapped tells you a story Spotify chooses. companion.spotify.com tells you yours — computed from the raw export, in your browser, under your control."
        features={FEATURES}
      />

      <Faq />

      <CTA
        title="Ready for your Wrapped?"
        description="Request your Spotify data export, unzip it, and drop it here. Your story is already waiting."
        primary={{ label: 'Open the analyzer', href: '/you/' }}
        secondary={{
          label: 'Read the blog post',
          href: '/blog/',
        }}
      />
    </>
  );
}
