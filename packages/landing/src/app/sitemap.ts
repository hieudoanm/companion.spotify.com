import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/posts';

export const dynamic = 'force-static';

const SITE_URL = 'https://hieudoanm.github.io/companion.spotify.com/';

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${SITE_URL}`, changeFrequency: 'weekly', priority: 1 },
  { url: `${SITE_URL}you/`, changeFrequency: 'monthly', priority: 0.8 },
  { url: `${SITE_URL}me/`, changeFrequency: 'monthly', priority: 0.6 },
  { url: `${SITE_URL}downloads/`, changeFrequency: 'monthly', priority: 0.6 },
  { url: `${SITE_URL}blog/`, changeFrequency: 'monthly', priority: 0.7 },
  ...getPosts().map((post) => ({
    url: `${SITE_URL}blog/${post.slug}/`,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  })),
];

export default sitemap;
