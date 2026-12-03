import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const SITE_URL = 'https://hieudoanm.github.io/spotify.wrapped/';

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${SITE_URL}`, changeFrequency: 'weekly', priority: 1 },
  { url: `${SITE_URL}app/`, changeFrequency: 'monthly', priority: 0.8 },
  { url: `${SITE_URL}blog/`, changeFrequency: 'monthly', priority: 0.7 },
];

export default sitemap;
