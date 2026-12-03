import type { Metadata } from 'next';
import type { FC, ReactNode } from 'react';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('wrapped-theme');if(!t){t='wrapped-dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const DESCRIPTION =
  'spotify.wrapped turns your Spotify data export into a personal Wrapped — top artists, tracks, listening patterns, and more. Runs entirely in your browser.';

const BASE = process.env.NODE_ENV === 'production' ? '/spotify.wrapped' : '';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/spotify.wrapped/'),
  title: {
    default: 'spotify.wrapped — your year in music',
    template: '%s — spotify.wrapped',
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
    { name: 'hieudoan', url: 'https://github.com/hieudoanm/spotify.wrapped' },
  ],
  category: 'music',
  openGraph: {
    siteName: 'spotify.wrapped',
    type: 'website',
    title: 'spotify.wrapped — your year in music',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/spotify.wrapped/',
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
      name: 'spotify.wrapped',
      url: 'https://hieudoanm.github.io/spotify.wrapped/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareApplication',
      name: 'spotify.wrapped',
      applicationCategory: 'MultimediaApplication',
      description: DESCRIPTION,
      url: 'https://hieudoanm.github.io/spotify.wrapped/',
      codeRepository: 'https://github.com/hieudoanm/spotify.wrapped',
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
    data-theme="wrapped-dark"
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
