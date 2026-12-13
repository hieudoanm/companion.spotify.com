import type { Metadata } from 'next';
import type { FC, ReactNode } from 'react';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('wrapped-theme');if(!t){t='wrapped-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const DESCRIPTION =
  'Spotify Companion turns your Spotify data export into a personal Wrapped — top artists, tracks, listening patterns, and more. Runs entirely in your browser.';

const BASE = process.env.NODE_ENV === 'production' ? '/companion.spotify.com' : '';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/companion.spotify.com/'),
  title: {
    default: 'Spotify Companion — your year in music',
    template: '%s — Spotify Companion',
  },
  description: DESCRIPTION,
  keywords: [
    'spotify wrapped',
    'listening stats',
    'spotify data export',
    'music analytics',
    'privacy',
    'local-first',
  ],
  authors: [
    { name: 'hieudoan', url: 'https://github.com/hieudoanm/companion.spotify.com' },
  ],
  category: 'music',
  openGraph: {
    siteName: 'Spotify Companion',
    type: 'website',
    title: 'Spotify Companion — your year in music',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/companion.spotify.com/',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
    ],
    apple: `${BASE}/logo.png`,
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Spotify Companion',
      url: 'https://hieudoanm.github.io/companion.spotify.com/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Spotify Companion',
      applicationCategory: 'MultimediaApplication',
      description: DESCRIPTION,
      url: 'https://hieudoanm.github.io/companion.spotify.com/',
      codeRepository: 'https://github.com/hieudoanm/companion.spotify.com',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en"
    data-theme="wrapped-light"
    suppressHydrationWarning
    className="scroll-smooth antialiased motion-reduce:scroll-auto">
    <body className="m-0 leading-relaxed" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      {children}
    </body>
  </html>
);

export default RootLayout;
