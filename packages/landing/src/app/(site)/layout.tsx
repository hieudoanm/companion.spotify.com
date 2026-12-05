import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';

const GITHUB = 'https://github.com/hieudoanm/companion.spotify.com';
const LOGO =
  process.env.NODE_ENV === 'production'
    ? '/companion.spotify.com/logo.svg'
    : '/logo.svg';

const NAV_LINKS = [
  { label: 'Blog', href: '/blog/' },
  { label: 'Downloads', href: '/downloads/' },
];

const NAV_GROUPS = [
  {
    label: 'Apps',
    items: [
      { label: 'Your Wrapped', href: '/you/' },
      { label: 'My Wrapped', href: '/me/' },
    ],
  },
];

interface SiteLayoutProps {
  children: ReactNode;
}

const SiteLayout: FC<SiteLayoutProps> = ({ children }) => (
  <div className="bg-base-100 text-base-content min-h-dvh">
    <Navbar
      name="companion.spotify.com"
      logoSrc={LOGO}
      links={NAV_LINKS}
      groups={NAV_GROUPS}
      githubUrl={GITHUB}
    />
    {children}
    <Footer
      name="companion.spotify.com"
      tagline="your data stays yours · local-first · MIT licensed"
      githubUrl={GITHUB}
    />
  </div>
);

export default SiteLayout;
